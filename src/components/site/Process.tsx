"use client";

import { useRef, type PointerEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Compass, Map as MapIcon, PenTool, Rocket, Sprout } from "lucide-react";
import { Line } from "./Line";
import { CtaButton } from "./CtaButton";
import { Heading, Txt } from "./ContentProvider";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  { t: "Discover", when: "Week 1", d: "We learn your business, audience and goals before a single pixel is drawn.", chips: ["Kick-off call", "Audience research", "Competitor audit"], Icon: Compass },
  { t: "Strategize", when: "Week 1 to 2", d: "Scope, stack and success metrics agreed in writing, so everyone aims at the same target.", chips: ["Roadmap", "Sitemap", "KPIs"], Icon: MapIcon },
  { t: "Design & Build", when: "Weeks 2 to 6", d: "Design and development in weekly sprints, with a demo you can click through every Friday.", chips: ["Prototypes", "Weekly demos", "QA on real devices"], Icon: PenTool },
  { t: "Launch", when: "Go-live", d: "Tested on every screen, tuned for speed and search, then deployed with tracking switched on.", chips: ["Speed checks", "SEO setup", "Analytics"], Icon: Rocket },
  { t: "Grow", when: "Ongoing", d: "Support, reporting and campaigns that compound month after month as you scale.", chips: ["Monthly reports", "Meta Ads", "SEO growth"], Icon: Sprout },
];

export function Process() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      /* ── timeline ── */
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
      steps.forEach((s, i) => {
        const seg = s.querySelector("[data-seg-fill]");
        if (seg) gsap.fromTo(seg, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: s, start: "top 60%", end: "bottom 60%", scrub: 0.4 } });
        gsap.from(s.querySelector("[data-card]"), { y: 70, opacity: 0, rotate: i % 2 ? 1.5 : -1.5, duration: 1.1, ease: "expo.out", clearProps: "opacity,transform", scrollTrigger: { trigger: s, start: "top 88%" } });
        ScrollTrigger.create({
          trigger: s,
          start: "top 58%",
          end: "bottom 58%",
          onToggle: (self) => {
            if (!self.isActive) return;
            steps.forEach((o, k) => {
              o.toggleAttribute("data-done", k < i);
              o.toggleAttribute("data-current", k === i);
            });
            if (counter.current) counter.current.textContent = `0${i + 1}`;
          },
        });
      });
    },
    { scope: root },
  );

  /** card spotlight follows the pointer */
  const spot = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section
      ref={root}
      id="process"
      data-shape="wave"
      data-x="-0.5"
      data-y="0"
      data-scale="1"
      data-opacity="0.3"
      className="relative px-5 py-16 md:px-10 md:py-24"
    >
      <div className="relative z-10 mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Heading k="home.process.title" className="display-lg" />
            <p data-fade className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              <Txt k="home.process.sub" />
            </p>
            <div data-fade className="mt-10 hidden items-end gap-3 lg:flex">
              <span ref={counter} className="display-xl tabular-nums leading-none">01</span>
              <span className="mono-label pb-2">/ 05</span>
            </div>
            <div data-fade className="mt-8">
              <CtaButton href="/get-quote">
                <Txt k="home.process.cta" />
              </CtaButton>
            </div>
          </div>
        </div>

        <ol ref={list} className="relative lg:col-span-7">

          {STEPS.map(({ t, when, d, chips, Icon }, i) => (
            <li key={t} data-step className="group relative grid grid-cols-[3rem_1fr] gap-4 pb-4 last:pb-0 md:gap-6">
              {i < STEPS.length - 1 && (
                <>
                  <span aria-hidden className="absolute bottom-[-0.5rem] left-[1.45rem] top-[3.5rem] w-[2px] rounded bg-white/10" />
                  <span aria-hidden data-seg-fill className="absolute bottom-[-0.5rem] left-[1.45rem] top-[3.5rem] w-[2px] origin-top rounded bg-white/70" />
                </>
              )}
              <span className="relative z-10 mt-2 flex size-[3rem] items-center justify-center rounded-full bg-graphite text-sm font-semibold text-muted-foreground transition-all duration-500 group-data-[done]:bg-white group-data-[done]:text-background group-data-[current]:scale-110 group-data-[current]:bg-white group-data-[current]:text-background group-data-[current]:shadow-[0_0_0_7px_rgb(255_255_255/0.1)]">
                0{i + 1}
                <span className="absolute -right-0.5 -top-0.5 size-3 scale-0 rounded-full bg-primary transition-transform duration-500 group-data-[current]:scale-100" />
              </span>

              <article
                data-card
                onPointerMove={spot}
                className="group/card relative overflow-hidden rounded-2xl bg-charcoal p-4 opacity-60 transition-[opacity,background-color,transform] duration-500 hover:-translate-y-0.5 group-data-[current]:bg-[#1b1b1b] group-data-[current]:opacity-100 group-data-[done]:opacity-90 md:p-5"
                style={{ backgroundImage: "radial-gradient(300px circle at var(--mx,80%) var(--my,0%), rgba(255,255,255,0.06), transparent 60%)" }}
              >
                <div className="relative flex items-center gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] transition-transform duration-500 group-hover/card:rotate-6 group-hover/card:scale-110">
                    <Icon className="size-[18px]" />
                  </span>
                  <h3 className="flex-1 text-lg font-semibold tracking-tight md:text-xl">{t}</h3>
                  <span className="shrink-0 rounded-full bg-white/[0.07] px-3 py-1 text-xs font-medium text-foreground/80">{when}</span>
                </div>
                <p className="relative mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{d}</p>
                <ul className="relative mt-3 flex flex-wrap gap-1.5">
                  {chips.map((c) => (
                    <li key={c} className="rounded-full bg-white/[0.06] px-3 py-1 text-xs text-foreground/80">
                      {c}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
