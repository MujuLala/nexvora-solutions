"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getConsent } from "./CookieConsent";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[][]; loaded?: boolean; version?: string; push?: unknown };
declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq }
}

/** Meta's standard snippet, started only once the visitor has accepted cookies ("Accept all"). */
function start(id: string) {
  if (window.fbq) return;
  const q: Fbq = function (...args: unknown[]) {
    if (q.callMethod) q.callMethod(...args);
    else q.queue!.push(args);
  } as Fbq;
  q.push = q; q.loaded = true; q.version = "2.0"; q.queue = [];
  window.fbq = q; window._fbq = q;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  window.fbq("init", id);
}

/**
 * Meta Pixel for ads. The Pixel ID is set in Dashboard > SEO & social; empty = nothing loads.
 * Counts a PageView on every page (also client-side navigations) and a Lead when the quote form is sent (metaLead).
 */
export function MetaPixel({ id }: { id: string }) {
  const path = usePathname();
  useEffect(() => {
    if (!id) return;
    const go = () => { if (getConsent() === "all") { start(id); window.fbq?.("track", "PageView"); } };
    go();
    const onConsent = () => go();
    window.addEventListener("nx:consent", onConsent);
    return () => window.removeEventListener("nx:consent", onConsent);
  }, [id, path]);
  return null;
}

/** A finished quote request: a "Lead" for Meta Ads (no-op when the pixel is off or cookies were declined). */
export function metaLead(details: Record<string, unknown> = {}) {
  try { window.fbq?.("track", "Lead", details); } catch { /* never block the form */ }
}
