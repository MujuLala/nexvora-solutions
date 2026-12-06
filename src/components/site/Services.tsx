"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { Line } from "./Line";
import { SCENES } from "./ServiceScenes";
import { Heading, Txt } from "./ContentProvider";

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  { slug: "web-development", title: "Web Development", blurb: "Fast, SEO-ready websites that turn visitors into customers.", items: ["Business websites", "Landing pages", "E-commerce"] },
  { slug: "web-applications", title: "Web Applications", blurb: "SaaS platforms, portals and dashboards built to scale.", items: ["Custom web apps", "SaaS", "Automation"] },
  { slug: "cms-development", title: "CMS Development", blurb: "WordPress, Shopify or custom content systems your team owns.", items: ["WordPress", "Shopify", "Headless CMS"] },
  { slug: "digital-marketing", title: "Digital Marketing", blurb: "Meta Ads and campaigns that bring qualified leads.", items: ["Meta Ads", "Social media", "Lead generation"] },
  { slug: "ui-ux-design", title: "UI/UX Design", blurb: "Interfaces designed for clarity, speed and conversion.", items: ["Website design", "App interfaces", "Prototypes"] },
  { slug: "seo-growth", title: "SEO & Growth", blurb: "Technical and local SEO to rank higher in every market you serve.", items: ["Technical SEO", "Local SEO", "Performance"] },
];

const SHADES = ["#141414", "#171717", "#1a1a1a", "#1d1d1d", "#202020", "#232323"];

export function Services() {
  const root = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 0px)", () => {
        cards.current.forEach((card, i) => {
          if (!card) return;
          const inner = card.firstElementChild as HTMLElement | null;
          if (!inner) return;
          // each new card climbs onto the previous one with a slight rotation that settles flat
          if (i > 0) {
            gsap.fromTo(
              inner,
              { rotate: i % 2 ? 5 : -5, y: 90, transformOrigin: i % 2 ? "0% 100%" : "100% 100%" },
              { rotate: 0, y: 0, ease: "none", scrollTrigger: { trigger: card, start: "top 100%", end: "top 40%", scrub: true } },
            );
          }
          // the card underneath is pushed back: smaller, tilted a touch the other way, dimmed
          const next = cards.current[i + 1];
          if (next) {
            gsap.to(inner, {
              scale: 0.92,
              rotate: i % 2 ? 2.2 : -2.2,
              y: -18,
              filter: "brightness(0.55)",
              ease: "none",
              scrollTrigger: { trigger: next, start: "top 78%", end: "top 22%", scrub: true },
            });
          }
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="services"
      data-shape="cube"
      data-x="-0.6"
      data-y="0"
      data-scale="0.9"
      data-opacity="0.5"
      className="relative px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Heading k="home.services.title" className="display-lg" />
            <p data-fade className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              <Txt k="home.services.sub" />
            </p>
            <Link href="/services" data-fade className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-muted-foreground">
              Explore all services <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          {SERVICES.map((s, i) => {
            const Scene = SCENES[i]!;
            return (
              <article
                key={s.slug}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                className="sticky mb-6 last:mb-0 md:mb-10"
                style={{ top: `calc(6.5rem + ${i * 0.9}rem)` }}
              >
                <Link
                  href={`/services#${s.slug}`}
                  className="group grid gap-5 rounded-[1.75rem] p-5 will-change-transform md:grid-cols-[1fr_190px] md:items-stretch md:gap-8 md:p-7"
                  style={{ background: SHADES[i], boxShadow: "0 -30px 60px -30px rgb(0 0 0 / 0.8)" }}
                >
                  <span className="flex flex-col justify-between gap-6">
                    <span>
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-primary px-2.5 text-xs font-bold text-primary-foreground">0{i + 1}</span>
                        <span className="text-sm text-muted-foreground">of 06</span>
                      </span>
                      <span className="display-md mt-5 block">{s.title}</span>
                      <span className="mt-2.5 block max-w-sm text-[0.95rem] leading-relaxed text-muted-foreground">{s.blurb}</span>
                    </span>
                    <span className="flex flex-wrap items-center justify-between gap-3">
                      <span className="flex flex-wrap gap-2">
                        {s.items.map((it) => (
                          <span key={it} className="rounded-full bg-white/[0.06] px-3 py-1.5 text-[0.8rem] text-foreground/80">
                            {it}
                          </span>
                        ))}
                      </span>
                      <span className="flex size-10 items-center justify-center rounded-full bg-white/10 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <ArrowUpRight className="size-4" />
                      </span>
                    </span>
                  </span>
                  <span className="mx-auto block aspect-square w-full max-w-[150px] rounded-[1.25rem] bg-black/30 p-2.5 md:mx-0 md:max-w-none md:self-center">
                    <Scene />
                  </span>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
