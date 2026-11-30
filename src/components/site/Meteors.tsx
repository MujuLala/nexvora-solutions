"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/** Occasional shooting stars (shahab-e-saqib) crossing the hero like meteors in a night sky. */
export function Meteors() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;

    const shoot = () => {
      if (!alive || document.hidden) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const len = 140 + Math.random() * 160;
      const dx = -(w * (0.5 + Math.random() * 0.35));
      const dy = h * (0.3 + Math.random() * 0.3);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const startX = w * (0.45 + Math.random() * 0.6);
      const startY = -20 + Math.random() * h * 0.35;

      const m = document.createElement("div");
      m.style.cssText =
        `position:absolute;left:0;top:0;width:${len}px;height:2px;border-radius:2px;transform-origin:100% 50%;opacity:0;` +
        "background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.55) 70%,#fff);" +
        "box-shadow:0 0 10px 1px rgba(255,255,255,.45)";
      const head = document.createElement("span");
      head.style.cssText =
        "position:absolute;right:-2px;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:#fff;box-shadow:0 0 14px 4px rgba(245,237,0,.65)";
      m.appendChild(head);
      el.appendChild(m);

      gsap.set(m, { x: startX, y: startY, rotation: angle });
      gsap
        .timeline({ onComplete: () => m.remove() })
        .to(m, { opacity: 1, duration: 0.15 }, 0)
        .to(m, { x: startX + dx, y: startY + dy, duration: 1.1 + Math.random() * 0.7, ease: "power1.in" }, 0)
        .to(m, { opacity: 0, duration: 0.4 }, "-=0.4");
    };

    const loop = () => {
      shoot();
      if (Math.random() < 0.3) setTimeout(shoot, 250 + Math.random() * 400);
      timer = setTimeout(loop, 2800 + Math.random() * 4200);
    };
    timer = setTimeout(loop, 2200);
    return () => {
      alive = false;
      clearTimeout(timer);
      gsap.killTweensOf(Array.from(el.children));
      el.replaceChildren();
    };
  }, []);

  return <div ref={host} aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" />;
}
