"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Line } from "./Line";
import { CtaButton } from "./CtaButton";
import { CMS_ICONS } from "@/lib/cms-icons";
import { SITE } from "@/lib/site";
import { Heading, Txt } from "./ContentProvider";

gsap.registerPlugin(ScrollTrigger);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/**
 * One row of round platform logos with a macOS Dock magnification, driven by GSAP.
 * The pointer magnifies the icons under it. With no pointer, a looping wave sweeps
 * across the row so the dock is always alive.
 */
export function CmsOrbit() {
  const stage = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(CMS_ICONS.length);
  const icons = CMS_ICONS.slice(0, count);

  useEffect(() => {
    const onResize = () => setCount(window.innerWidth < 640 ? 7 : window.innerWidth < 1024 ? 11 : CMS_ICONS.length);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const host = stage.current;
    if (!host) return;
    const items = Array.from(host.querySelectorAll<HTMLElement>("[data-dock]"));
    const labels = items.map((i) => i.querySelector<HTMLElement>("[data-label]"));
    const n = items.length;
    if (!n) return;

    let W = 0;
    let base = 56;
    let startX = 0;
    const layout = () => {
      W = host.clientWidth;
      base = clamp((W - 48) / n / 1.04, 34, 62);
      startX = (W - n * base) / 2;
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(host);

    const proxy = { x: -200 };
    const sigma = () => base * 1.9;
    const maxScale = () => clamp(2.25, 1.6, 2.4);

    const render = () => {
      const sg = sigma();
      items.forEach((el, i) => {
        const cx = startX + i * base + base / 2;
        const d = cx - proxy.x;
        const f = Math.exp(-(d * d) / (2 * sg * sg));
        const s = 1 + (maxScale() - 1) * f;
        const size = base * s;
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        const lab = labels[i];
        if (lab) lab.style.opacity = String(clamp((f - 0.88) / 0.1));
      });
    };

    let sweep: gsap.core.Tween | null = null;
    const startSweep = (from: number) => {
      sweep?.kill();
      const speed = Math.max(220, W * 0.22);
      const lo = -180;
      const hi = W + 180;
      sweep = gsap.to(proxy, {
        x: hi,
        duration: Math.max(0.2, (hi - from) / speed),
        ease: "none",
        onComplete: () => {
          sweep = gsap.to(proxy, { x: lo, duration: (hi - lo) / speed, ease: "none", repeat: -1, yoyo: true });
        },
      });
    };

    const qx = gsap.quickTo(proxy, "x", { duration: 0.28, ease: "power3.out" });
    let inside = false;
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      if (!inside) {
        inside = true;
        sweep?.kill();
        gsap.killTweensOf(proxy);
      }
      qx(e.clientX - r.left);
    };
    const onLeave = () => {
      inside = false;
      gsap.killTweensOf(proxy);
      startSweep(proxy.x);
    };
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointercancel", onLeave);

    gsap.ticker.add(render);
    startSweep(-180);

    const intro = gsap.from(items, {
      y: 70,
      opacity: 0,
      duration: 0.9,
      ease: "back.out(1.6)",
      stagger: 0.05,
      scrollTrigger: { trigger: host, start: "top 88%" },
    });

    return () => {
      gsap.ticker.remove(render);
      sweep?.kill();
      gsap.killTweensOf(proxy);
      // revert (not just kill) so icons are never left stuck at opacity 0 when the count changes
      intro.scrollTrigger?.kill();
      intro.revert();
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointercancel", onLeave);
    };
  }, [count]);

  return (
    <section id="platforms" className="relative overflow-hidden px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-12 lg:items-end">
        <Heading k="home.cms.title" className="display-lg lg:col-span-7" />
        <p data-fade className="max-w-md text-lg leading-relaxed text-muted-foreground lg:col-span-5">
          <Txt k="home.cms.sub" />
        </p>
      </div>

      <div
        ref={stage}
        role="img"
        aria-label="Content management platforms we build with: WordPress, Shopify, Webflow, Wix, Squarespace, Strapi, Contentful, Sanity, Ghost, Drupal, Joomla, Magento, WooCommerce and Elementor"
        className="relative mx-auto mt-12 flex h-[190px] max-w-[1440px] touch-pan-y select-none items-end justify-center md:h-[210px]"
      >
        <div className="absolute inset-x-0 bottom-0 h-[78px] rounded-[2rem] bg-charcoal" aria-hidden />
        <div className="relative flex items-end justify-center pb-3">
          {icons.map((icon) => (
            <div key={icon.name} data-dock aria-hidden className="relative shrink-0 p-[3px]" style={{ width: 56, height: 56 }}>
              <span
                data-label
                className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background"
                style={{ opacity: 0 }}
              >
                {icon.name}
              </span>
              <div className="flex size-full items-center justify-center rounded-full bg-graphite shadow-[0_10px_24px_-8px_rgb(0_0_0/0.8)]">
                <svg viewBox="0 0 24 24" className="size-[52%]" fill={icon.color} role="presentation">
                  <path d={icon.path} />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ul className="sr-only">
        {CMS_ICONS.map((c) => (
          <li key={c.name}>{c.name} development for clients worldwide</li>
        ))}
      </ul>

      <div data-fade className="mx-auto mt-10 flex max-w-[1440px] flex-wrap items-center gap-4">
        <CtaButton href="/get-quote">
          <Txt k="home.cms.cta" />
        </CtaButton>
        <CtaButton variant="outline" href={`tel:${SITE.phone}`}>
          <Txt k="home.cms.call" /> {SITE.phoneDisplay}
        </CtaButton>
      </div>
    </section>
  );
}
