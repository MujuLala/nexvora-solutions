"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Toaster } from "sonner";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Cursor } from "./Cursor";
import { AiAgent } from "./AiAgent";
import { Preloader } from "./Preloader";
import { CookieConsent } from "./CookieConsent";
import { EditBridge } from "./EditBridge";
import { useEditMode } from "./ContentProvider";
import { scrollToId, setLenis, getLenis } from "@/lib/smooth-scroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * App-wide chrome: smooth scroll, page-wide GSAP reveals, scroll progress, header, footer, AI agent.
 * Pages only render their sections; reveals are found globally via data-lines / data-fade / data-stagger.
 * Animations always run (they do not depend on the OS reduced-motion flag, which many
 * Windows / remote-desktop setups switch on by default).
 */
export function SiteShell({ children, productHost = false }: { children: ReactNode; productHost?: boolean }) {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  // the dashboard and the TailorX product pages bring their own chrome (no Nexvora header, footer, agent, cookie
  // banner or curtain); on tailorx.nexvorasolutions.tech every path is a TailorX page
  const bare = productHost || pathname.startsWith("/admin") || pathname.startsWith("/tailorx");
  const edit = useEditMode(); // true inside the Visual editor preview
  // the intro curtain shows on every full page load (not on in-app navigation)
  const [loading, setLoading] = useState(!bare);
  const loadingRef = useRef(loading);
  loadingRef.current = loading;

  // the Visual editor preview skips the intro curtain
  useEffect(() => {
    if (!edit) return;
    setLoading(false);
    document.documentElement.style.overflow = "";
    window.dispatchEvent(new Event("nx:ready"));
  }, [edit]);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, anchors: true, easing: (t) => 1 - Math.pow(1 - t, 4) });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [bare]);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      const t = window.setTimeout(() => scrollToId(hash), 500);
      return () => window.clearTimeout(t);
    }
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  useGSAP(
    () => {
      const heroTweens: gsap.core.Tween[] = [];
      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((h) => {
        const lines = h.querySelectorAll("[data-line]");
        const isHero = h.dataset["lines"] === "hero";
        const vars: gsap.TweenVars = { yPercent: 110, rotate: 2, duration: 1.2, ease: "expo.out", stagger: 0.08 };
        if (isHero) Object.assign(vars, { duration: 1.4, delay: 0.15, paused: loadingRef.current });
        else vars.scrollTrigger = { trigger: h, start: "top 88%" };
        const tw = gsap.from(lines, vars);
        if (isHero) heroTweens.push(tw);
      });
      gsap.utils.toArray<HTMLElement>("[data-fade]").forEach((el) => {
        gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%" } });
      });
      // groups: children rise in one after another
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
        gsap.from(group.children, {
          y: 46,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: group, start: "top 88%" },
        });
      });
      // soft parallax drift
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amt = parseFloat(el.dataset["parallax"] ?? "40");
        gsap.fromTo(el, { y: -amt }, { y: amt, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
      heroTweens.push(gsap.from("[data-hero-fade]", { y: 36, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.09, delay: 0.55, paused: loadingRef.current }));
      const onReady = () => heroTweens.forEach((t) => t.play());
      window.addEventListener("nx:ready", onReady);

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      const t = window.setTimeout(refresh, 700);
      return () => {
        window.removeEventListener("load", refresh);
        window.removeEventListener("nx:ready", onReady);
        window.clearTimeout(t);
      };
    },
    { scope: root, dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <div ref={root} className="relative">
      <Toaster position="bottom-center" toastOptions={{ style: { background: "#1b1b1b", border: "none", color: "#f5f5f4" } }} />
      {loading && <Preloader onDone={() => setLoading(false)} />}
      {bare ? (
        children
      ) : (
        <>
          <div ref={bar} aria-hidden className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left scale-x-0 bg-foreground" />
          {!edit && <Cursor />}
          <Header />
          <main className="relative">{children}</main>
          <Footer />
          {edit ? <EditBridge /> : (
            <>
              <AiAgent />
              <CookieConsent />
            </>
          )}
        </>
      )}
    </div>
  );
}
