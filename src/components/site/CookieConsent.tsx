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
      // phones: a card pinned between the two side margins (inset-x) so it is always centred; from sm up it sits bottom-left
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[65] rounded-[1.5rem] bg-charcoal p-4 opacity-0 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.95)] sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[26rem] sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-graphite text-primary sm:size-10">
          <Cookie className="size-[18px] sm:size-5" />
        </span>
        <div className="min-w-0">
          <p className="font-medium leading-tight">We use cookies</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground sm:mt-1.5 sm:text-sm">
            Necessary cookies keep the site working. With your OK we also use cookies to understand how the site is used and to improve it.
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={() => choose("all")} className="whitespace-nowrap rounded-full bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white sm:px-5">
          Accept <span className="hidden min-[400px]:inline">all </span>cookies
        </button>
        <button onClick={() => choose("necessary")} className="whitespace-nowrap rounded-full bg-graphite px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-[#2a2a2a] hover:text-primary sm:px-5">
          Necessary only
        </button>
      </div>
    </div>
  );
}
