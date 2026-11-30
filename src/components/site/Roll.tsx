"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";

/**
 * Rolling-text hover. The label slides up and a yellow copy rolls in from below (GSAP).
 * It listens on the nearest <a>/<button>, so drop it inside any link or button.
 */
export function Roll({ children, className, tone = "text-primary" }: { children: string; className?: string; tone?: string }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const a = useRef<HTMLSpanElement>(null);
  const b = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = wrap.current?.closest<HTMLElement>("a, button");
    if (!host || !a.current || !b.current) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    // the offset lives only in GSAP (a Tailwind translate class would stack with it and leave the text off-screen)
    gsap.set(b.current, { yPercent: 110, opacity: 1 });
    const tl = gsap.timeline({ paused: true, defaults: { duration: 0.5, ease: "expo.inOut" } });
    tl.to(a.current, { yPercent: -110 }, 0).to(b.current, { yPercent: 0 }, 0);
    const over = () => tl.play();
    const out = () => tl.reverse();
    host.addEventListener("pointerenter", over);
    host.addEventListener("pointerleave", out);
    host.addEventListener("focus", over);
    host.addEventListener("blur", out);
    return () => {
      host.removeEventListener("pointerenter", over);
      host.removeEventListener("pointerleave", out);
      host.removeEventListener("focus", over);
      host.removeEventListener("blur", out);
      tl.kill();
      gsap.set([a.current, b.current], { clearProps: "transform" });
    };
  }, []);

  return (
    <span ref={wrap} className={cn("relative inline-flex overflow-hidden pb-[0.12em] -mb-[0.12em] align-top leading-[1.25]", className)}>
      <span ref={a} className="block">
        {children}
      </span>
      <span ref={b} aria-hidden className={cn("absolute inset-x-0 top-0 block opacity-0", tone)}>
        {children}
      </span>
    </span>
  );
}
