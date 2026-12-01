"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * TailorX-only motion on top of SiteShell's global reveals (data-lines / data-fade / data-stagger / data-parallax):
 * - [data-pop] parts of the hero illustration build up one after another
 * - [data-depth] layers follow the pointer (hero)
 * - [data-count] numbers count up when they scroll in
 * - [data-marquee] tracks scroll forever and speed up with scroll velocity
 * - [data-tilt] cards lean towards the pointer
 */
export function TxMotion() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      // hero illustration builds up
      const pops = gsap.utils.toArray<SVGElement>("[data-pop]");
      if (pops.length)
        gsap.fromTo(pops, { opacity: 0, y: 40, scale: 0.92, transformOrigin: "50% 100%" }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "back.out(1.6)", stagger: 0.09, delay: 0.1, clearProps: "all" });

      // count up
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const to = parseFloat(el.dataset["count"] ?? "0");
        const o = { n: 0 };
        gsap.to(o, {
          n: to,
          duration: 1.6,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => (el.textContent = String(Math.round(o.n))),
        });
      });

      // marquee: loops forever, scroll speed pushes it
      gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((track) => {
        const dir = track.dataset["marquee"] === "right" ? 1 : -1;
        const tw = gsap.fromTo(track, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 38, ease: "none", repeat: -1 });
        const speed = { s: 1 };
        ScrollTrigger.create({
          trigger: track,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (st) => {
            const boost = 1 + Math.min(Math.abs(st.getVelocity()) / 300, 6);
            if (boost <= speed.s) return;
            gsap.killTweensOf(speed);
            speed.s = boost;
            tw.timeScale(boost);
            gsap.to(speed, { s: 1, duration: 1.4, ease: "power2.out", onUpdate: () => void tw.timeScale(speed.s) });
          },
        });
      });
    });

    // pointer parallax + tilt (only with a real mouse)
    const cleanups: (() => void)[] = [];
    if (window.matchMedia("(hover: hover)").matches) {
      const layers = gsap.utils.toArray<HTMLElement>("[data-depth]");
      const movers = layers.map((el) => ({
        d: parseFloat(el.dataset["depth"] ?? "10"),
        x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
      }));
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => {
          m.x(nx * m.d);
          m.y(ny * m.d);
        });
      };
      window.addEventListener("pointermove", onMove);
      cleanups.push(() => window.removeEventListener("pointermove", onMove));

      gsap.utils.toArray<HTMLElement>("[data-tilt]").forEach((card) => {
        const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
        const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
        gsap.set(card, { transformPerspective: 900 });
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 8);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
        };
        const leave = () => {
          rx(0);
          ry(0);
        };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        });
      });
    }

    return () => {
      cleanups.forEach((f) => f());
      ctx.revert();
    };
  }, []);
  return null;
}
