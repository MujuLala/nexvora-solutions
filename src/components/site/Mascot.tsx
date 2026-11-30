"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";

/**
 * "Nex", the Nexvora assistant: a small friendly robot. Eyes follow the pointer,
 * blink on their own, and the antenna pulses. Pure SVG + GSAP.
 */
export function Mascot({ className, talking = false, happy = false }: { className?: string; talking?: boolean; happy?: boolean }) {
  const eyes = useRef<SVGGElement>(null);
  const mouth = useRef<SVGPathElement>(null);
  const antenna = useRef<SVGCircleElement>(null);
  const smileEyes = useRef<SVGGElement>(null);
  const cheeks = useRef<SVGGElement>(null);

  useEffect(() => {
    const g = eyes.current;
    if (!g) return;
    const qx = gsap.quickTo(g, "x", { duration: 0.35, ease: "power3.out" });
    const qy = gsap.quickTo(g, "y", { duration: 0.35, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = g.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 220);
      qx((dx / d) * 5 * k);
      qy((dy / d) * 3.5 * k);
    };
    window.addEventListener("pointermove", move, { passive: true });
    const pulse = antenna.current ? gsap.to(antenna.current, { scale: 1.35, transformOrigin: "50% 50%", repeat: -1, yoyo: true, duration: 0.9, ease: "sine.inOut" }) : null;
    return () => {
      window.removeEventListener("pointermove", move);
      pulse?.kill();
    };
  }, []);

  // happy: eyes turn into ^ ^ arcs, a big smile and brighter cheeks (GSAP)
  useEffect(() => {
    if (!eyes.current || !smileEyes.current || !cheeks.current) return;
    gsap.to(eyes.current.children, { opacity: happy ? 0 : 1, duration: 0.2 });
    gsap.to(smileEyes.current, { opacity: happy ? 1 : 0, scale: happy ? 1 : 0.6, transformOrigin: "50% 50%", duration: 0.35, ease: "back.out(2)" });
    gsap.to(cheeks.current, { opacity: happy ? 1 : 0.55, duration: 0.3 });
    if (!talking && mouth.current) gsap.to(mouth.current, { attr: { d: happy ? "M38 61 Q50 74 62 61" : "M40 62 Q50 69 60 62" }, duration: 0.35, ease: "back.out(2)" });
    if (happy && antenna.current) gsap.fromTo(antenna.current, { y: 0 }, { y: -3, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut" });
  }, [happy, talking]);

  useEffect(() => {
    const m = mouth.current;
    if (!m) return;
    if (!talking) {
      gsap.to(m, { attr: { d: "M40 62 Q50 69 60 62" }, duration: 0.3 });
      return;
    }
    const tl = gsap.timeline({ repeat: -1, yoyo: true });
    tl.to(m, { attr: { d: "M42 62 Q50 74 58 62" }, duration: 0.18 }).to(m, { attr: { d: "M43 64 Q50 66 57 64" }, duration: 0.18 });
    return () => {
      tl.kill();
    };
  }, [talking]);

  return (
    <svg viewBox="0 0 100 110" role="img" aria-label="Nex, the Nexvora assistant" className={cn("overflow-visible", className)}>
      {/* antenna */}
      <rect x="48.5" y="8" width="3" height="14" rx="1.5" fill="#bdbdc2" />
      <circle ref={antenna} cx="50" cy="8" r="5" fill="#F5ED00" />
      {/* ears */}
      <rect x="6" y="46" width="9" height="20" rx="4.5" fill="#d9d9dd" />
      <rect x="85" y="46" width="9" height="20" rx="4.5" fill="#d9d9dd" />
      {/* head */}
      <rect x="12" y="22" width="76" height="62" rx="26" fill="#f5f5f4" />
      {/* face screen */}
      <rect x="20" y="31" width="60" height="44" rx="20" fill="#0f0f10" />
      <g ref={eyes}>
        <rect className="anim-blink" x="34" y="43" width="9" height="13" rx="4.5" fill="#f5f5f4" />
        <rect className="anim-blink" x="57" y="43" width="9" height="13" rx="4.5" fill="#f5f5f4" />
      </g>
      <g ref={smileEyes} opacity="0">
        <path d="M32 49 Q38.5 38 45 49" fill="none" stroke="#f5f5f4" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M55 49 Q61.5 38 68 49" fill="none" stroke="#f5f5f4" strokeWidth="3.4" strokeLinecap="round" />
      </g>
      <path ref={mouth} d="M40 62 Q50 69 60 62" fill="none" stroke="#f5f5f4" strokeWidth="2.6" strokeLinecap="round" />
      {/* cheeks */}
      <g ref={cheeks} opacity="0.55">
        <circle cx="28" cy="62" r="3.2" fill="#F5ED00" />
        <circle cx="72" cy="62" r="3.2" fill="#F5ED00" />
      </g>
      {/* body */}
      <path d="M30 88 Q50 80 70 88 L74 106 Q50 112 26 106 Z" fill="#d9d9dd" />
      <circle cx="50" cy="97" r="3" fill="#0f0f10" />
    </svg>
  );
}
