"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { getConsent } from "./CookieConsent";

/**
 * Reports every page view to /api/track (first-party, no external script). Skipped inside the dashboard and the Visual
 * editor preview. The visitor's cookie choice is sent along: only "Accept all cookies" gives a persistent visitor id.
 */
export function Analytics() {
  const pathname = usePathname();
  const last = useRef<{ path: string; t: number } | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    if (window.self !== window.top && new URLSearchParams(window.location.search).has("nx-edit")) return;
    const now = Date.now();
    if (last.current && last.current.path === pathname && now - last.current.t < 1500) return; // React strict mode runs effects twice
    last.current = { path: pathname, t: now };

    // an outside referrer only counts on the first page of a visit
    let ref = "";
    if (first.current) {
      first.current = false;
      try {
        if (document.referrer && new URL(document.referrer).host !== window.location.host) ref = document.referrer;
      } catch {}
    }
    const body = JSON.stringify({ path: pathname, ref, consent: getConsent() === "all", scr: `${window.innerWidth}x${window.innerHeight}`, lang: navigator.language });
    try {
      if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "text/plain" }))) throw new Error("beacon");
    } catch {
      void fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
    }
  }, [pathname]);

  return null;
}
