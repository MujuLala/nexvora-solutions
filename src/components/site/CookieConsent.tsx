"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Cookie } from "lucide-react";

const KEY = "nx-consent";
export type Consent = "all" | "necessary";

/** Read the visitor's choice (for analytics scripts): "all", "necessary" or null when not chosen yet. */
export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "all" || v === "necessary" ? v : null;
  } catch {
    return null;
  }
}

/** Cookie banner: Accept all / Necessary only. Re-open it from the footer's "Cookie settings" link. */
export function CookieConsent() {
  const [show, setShow] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (getConsent() === null) {
      const t = window.setTimeout(() => setShow(true), 1800); // after the intro curtain
      return () => window.clearTimeout(t);
    }
  }, []);
  useEffect(() => {
    const open = () => setShow(true);
    window.addEventListener("nx:cookie-settings", open);
    return () => window.removeEventListener("nx:cookie-settings", open);
  }, []);

  useEffect(() => {
    if (show && box.current) gsap.fromTo(box.current, { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "expo.out", transformOrigin: "0% 100%" });
  }, [show]);

  const choose = (v: Consent) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {}
    window.dispatchEvent(new CustomEvent("nx:consent", { detail: v }));
    if (box.current) gsap.to(box.current, { y: 30, opacity: 0, duration: 0.4, ease: "power3.in", onComplete: () => setShow(false) });
    else setShow(false);
  };

  if (!show) return null;
  return (
    <div
      ref={box}
      role="dialog"
      aria-live="polite"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 z-[65] w-[min(26rem,calc(100vw-2rem))] rounded-[1.5rem] bg-charcoal p-5 opacity-0 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.95)] max-sm:bottom-3 max-sm:left-3 max-sm:w-[calc(100vw-1.5rem)]"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-graphite text-primary">
          <Cookie className="size-5" />
        </span>
        <div>
          <p className="font-medium leading-tight">We use cookies</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Necessary cookies keep the site working. With your OK we also use cookies to understand how the site is used and to improve it.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => choose("all")} className="flex-1 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white">
          Accept all cookies
        </button>
        <button onClick={() => choose("necessary")} className="flex-1 rounded-full bg-graphite px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[#2a2a2a] hover:text-primary">
          Necessary only
        </button>
      </div>
    </div>
  );
}
