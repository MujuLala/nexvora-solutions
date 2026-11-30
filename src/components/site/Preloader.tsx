"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { LOGO_DOT, LOGO_LETTERS, LOGO_VIEWBOX } from "@/lib/logo-paths";

/**
 * Intro curtain on every full page load: only the logo. Its letters spin one after
 * another in a loop until the page has loaded, then the curtain lifts.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const letters = Array.from(svg.current?.querySelectorAll<SVGPathElement>("[data-letter]") ?? []);
    let loaded = document.readyState === "complete";
    let finished = false;
    let exiting = false;
    const t0 = performance.now();
    const MIN = 1500;
    const onLoad = () => (loaded = true);
    window.addEventListener("load", onLoad);

    const finish = () => {
      if (finished) return;
      finished = true;
      html.style.overflow = "";
      window.dispatchEvent(new Event("nx:ready"));
      onDone();
    };
    const exit = () => {
      if (exiting) return;
      exiting = true;
      gsap
        .timeline({ onComplete: finish })
        .to(letters, { scale: 1, rotation: 0, duration: 0.35, ease: "power2.out", stagger: 0.03 })
        .to(svg.current, { y: -24, opacity: 0, duration: 0.5, ease: "power2.in" }, "+=0.1")
        .to(root.current, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, "-=0.2");
    };

    // entrance, then letters spin one by one, forever (until loaded)
    gsap.set(letters, { transformOrigin: "50% 50%" }); // each letter spins around its own centre
    const intro = gsap.from(letters, { opacity: 0, y: 28, duration: 0.7, ease: "expo.out", stagger: 0.07 });
    const spin = gsap.timeline({ repeat: -1, repeatDelay: 0.25, delay: 0.5 });
    letters.forEach((l, i) => {
      spin.to(l, { rotation: 360, duration: 0.7, ease: "power2.inOut" }, i * 0.16).set(l, { rotation: 0 }, i * 0.16 + 0.71);
    });

    const check = setInterval(() => {
      if (loaded && performance.now() - t0 > MIN) {
        clearInterval(check);
        spin.pause();
        exit();
      }
    }, 120);
    const failsafe = setTimeout(() => {
      clearInterval(check);
      spin.pause();
      exit();
    }, 8000);

    return () => {
      clearInterval(check);
      clearTimeout(failsafe);
      intro.kill();
      spin.kill();
      window.removeEventListener("load", onLoad);
      html.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={root} id="nx-pre" className="fixed inset-0 z-[200] flex items-center justify-center bg-ink px-6">
      <noscript>
        <style>{`#nx-pre{display:none!important}`}</style>
      </noscript>
      <svg ref={svg} viewBox={LOGO_VIEWBOX} role="img" aria-label="Nexvora Solutions" className="w-[min(320px,72vw)] overflow-visible text-foreground">
        {LOGO_LETTERS.map((d, i) => (
          <path key={i} data-letter d={d} fill="currentColor" fillRule="evenodd" />
        ))}
        <path d={LOGO_DOT} fill="#F5ED00" fillRule="evenodd" />
      </svg>
    </div>
  );
}
