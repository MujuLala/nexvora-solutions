"use client";

import { useEffect, useRef } from "react";
import { holdEase, makeShape, scrollProgress, YELLOW_RATIO, type ShapeName } from "@/lib/particle-shapes";

/**
 * One fixed, full-screen dot field. Sections opt in with data-shape="…" (+ data-x, data-y,
 * data-scale, data-opacity). As you scroll, the dots travel between sections and re-form
 * into that section's shape.
 */
type Anchor = { el: HTMLElement; shape: ShapeName; x: number; y: number; scale: number; opacity: number; face: boolean; fitR: number };

const vertex = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aRand;
  attribute float aYellow;
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uMotion;
  varying float vYellow;
  varying float vDepth;
  void main() {
    float t = clamp(uProgress * 1.7 - aRand * 0.7, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 p = mix(aFrom, aTo, t);
    // swirl outward mid-flight so the morph feels like a flock, not a cross-fade
    float mid = sin(t * 3.14159);
    vec3 dir = normalize(p + vec3(0.0001));
    p += dir * mid * (0.35 + aRand * 0.9);
    p.y += mid * (aRand - 0.5) * 0.8;
    // idle breathing loop
    float ph = aRand * 40.0;
    p += vec3(sin(uTime * 0.9 + ph), cos(uTime * 0.7 + ph * 1.3), sin(uTime * 0.6 + ph * 0.7)) * 0.022 * uMotion;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.75 + 0.25 * sin(uTime * 2.0 + ph);
    gl_PointSize = uSize * (0.55 + aRand * 0.9) * (1.0 + aYellow * 0.9) * twinkle * uPixelRatio / -mv.z;
    vYellow = aYellow;
    vDepth = clamp((-mv.z - 7.0) / 6.0, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uYellow;
  varying float vYellow;
  varying float vDepth;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.15, d);
    vec3 white = vec3(0.86);
    vec3 col = mix(white, uYellow, vYellow);
    float alpha = a * uOpacity * mix(1.0, 0.35, vDepth) * mix(0.7, 1.0, vYellow);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function ParticleField() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const reduce = false;
      const isMobile = () => window.innerWidth < 900;
      const N = window.innerWidth < 700 ? 2600 : 6200;

      const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
      const dpr = Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0);
      wrap.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.set(0, 0, 10);

      // anchors
      const anchors: Anchor[] = Array.from(document.querySelectorAll<HTMLElement>("[data-shape]")).map((el) => ({
        el,
        shape: el.dataset["shape"] as ShapeName,
        x: parseFloat(el.dataset["x"] ?? "0"),
        y: parseFloat(el.dataset["y"] ?? "0"),
        scale: parseFloat(el.dataset["scale"] ?? "1"),
        opacity: parseFloat(el.dataset["opacity"] ?? "1"),
        face: el.dataset["face"] === "true",
        // data-fit-r: world radius of the shape; the field then keeps its right edge on the page gutter
        fitR: parseFloat(el.dataset["fitR"] ?? "0"),
      }));
      const firstAnchor = anchors[0];
      if (!firstAnchor) return;

      const cache = new Map<ShapeName, Float32Array>();
      const shapeOf = (s: ShapeName) => {
        let v = cache.get(s);
        if (!v) {
          v = makeShape(s, N);
          cache.set(s, v);
        }
        return v;
      };

      const geo = new THREE.BufferGeometry();
      const from = new Float32Array(shapeOf(firstAnchor.shape));
      const to = new Float32Array(shapeOf((anchors[1] ?? firstAnchor).shape));
      const rand = new Float32Array(N);
      const yellow = new Float32Array(N);
      const yellowCount = Math.floor(N * YELLOW_RATIO);
      for (let i = 0; i < N; i++) {
        rand[i] = Math.random();
        yellow[i] = i < yellowCount ? 1 : 0;
      }
      const fromAttr = new THREE.BufferAttribute(from, 3);
      const toAttr = new THREE.BufferAttribute(to, 3);
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      geo.setAttribute("aFrom", fromAttr);
      geo.setAttribute("aTo", toAttr);
      geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
      geo.setAttribute("aYellow", new THREE.BufferAttribute(yellow, 1));
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);

      const uniforms = {
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: window.innerWidth < 700 ? 26 : 30 },
        uPixelRatio: { value: dpr },
        uOpacity: { value: 1 },
        uMotion: { value: reduce ? 0 : 1 },
        uYellow: { value: new THREE.Color("#F5ED00") },
      };
      const mat = new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const points = new THREE.Points(geo, mat);
      const group = new THREE.Group();
      group.add(points);
      scene.add(group);

      let pair = -1;
      const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
      const onMove = (e: PointerEvent) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", onResize);

      const cur = { x: 0, y: 0, s: 1, o: 0 };
      let spin = 0;
      let lastScroll = window.scrollY;
      let vel = 0;
      const timer = new THREE.Timer();
      let raf = 0;
      let first = true;

      const tick = () => {
        raf = requestAnimationFrame(tick);
        timer.update();
        const dt = Math.min(timer.getDelta(), 0.05);
        const time = timer.getElapsed();

        // scroll → which pair of shapes, and how far between them
        const vh = window.innerHeight;
        const offsets = anchors.map((a) => {
          const r = a.el.getBoundingClientRect();
          return r.top + r.height / 2 - vh / 2;
        });
        const [i, raw] = scrollProgress(offsets);
        const j = Math.min(i + 1, anchors.length - 1);
        const A = anchors[i] ?? firstAnchor;
        const B = anchors[j] ?? A;
        if (i !== pair) {
          from.set(shapeOf(A.shape));
          to.set(shapeOf(B.shape));
          fromAttr.needsUpdate = true;
          toAttr.needsUpdate = true;
          pair = i;
        }
        const t = holdEase(raw);
        uniforms.uProgress.value = t;
        uniforms.uTime.value = time;

        // placement on screen
        const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
        const halfW = halfH * camera.aspect;
        const mob = isMobile();
        const unit = (a: Anchor) => a.scale * (mob ? 0.62 : Math.min(1, camera.aspect / 1.5));
        const fitX = (a: Anchor) => {
          if (!a.fitR) return a.x;
          const pxPerUnit = vh / (2 * halfH);
          const centerPx = window.innerWidth - (window.innerWidth - document.documentElement.clientWidth) - (window.innerWidth < 768 ? 20 : 48) - a.fitR * unit(a) * pxPerUnit * 1.18;
          return (centerPx - window.innerWidth / 2) / pxPerUnit / (halfW * 0.92);
        };
        const ax = mob ? 0 : fitX(A), bx = mob ? 0 : fitX(B);
        const tx = (ax + (bx - ax) * t) * halfW * 0.92;
        const ty = (A.y + (B.y - A.y) * t) * halfH;
        const ts = (A.scale + (B.scale - A.scale) * t) * (mob ? 0.62 : Math.min(1, camera.aspect / 1.5));
        const to_ = (A.opacity + (B.opacity - A.opacity) * t) * (mob ? 0.5 : 1);
        const k = first ? 1 : 1 - Math.exp(-6 * dt);
        cur.x += (tx - cur.x) * k;
        cur.y += (ty - cur.y) * k;
        cur.s += (ts - cur.s) * k;
        cur.o += (to_ - cur.o) * (1 - Math.exp(-3 * dt));
        first = false;

        const sy = window.scrollY;
        vel += (sy - lastScroll - vel) * 0.1;
        lastScroll = sy;
        if (!reduce) spin += dt * (0.12 + Math.min(Math.abs(vel) * 0.004, 0.8));

        mouse.sx += (mouse.x - mouse.sx) * 0.05;
        mouse.sy += (mouse.y - mouse.sy) * 0.05;

        group.position.set(cur.x, cur.y, 0);
        group.scale.setScalar(cur.s);
        // shapes marked data-face keep facing the viewer (e.g. the logo "o")
        const TAU = Math.PI * 2;
        const wrapped = ((spin % TAU) + TAU) % TAU;
        const spinAngle = wrapped > Math.PI ? wrapped - TAU : wrapped;
        const faceAngle = Math.sin(time * 0.5) * 0.25;
        const yaw = (s: boolean) => (s ? faceAngle : spinAngle);
        const rotY = yaw(A.face) + (yaw(B.face) - yaw(A.face)) * t;
        const tilt = (s: boolean) => (s ? 0 : 0.18);
        group.rotation.y = rotY + mouse.sx * 0.35;
        group.rotation.x = tilt(A.face) + (tilt(B.face) - tilt(A.face)) * t + mouse.sy * 0.2;
        uniforms.uOpacity.value = cur.o;

        renderer.render(scene, camera);
        if (!wrap.dataset["sceneReady"]) wrap.dataset["sceneReady"] = "true";
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", onResize);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={wrapRef} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
