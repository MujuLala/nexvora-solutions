"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Line } from "./Line";
import { TOOL_GROUPS } from "@/lib/tool-icons";
import { Heading, Txt } from "./ContentProvider";

gsap.registerPlugin(ScrollTrigger);

export function Stack() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-tool-card]");
      // cards roll in one after another, like turning over on a table
      gsap.from(cards, {
        rotateY: -80,
        rotateZ: 6,
        y: 70,
        opacity: 0,
        transformOrigin: "50% 100%",
        duration: 1.1,
        ease: "back.out(1.3)",
        stagger: 0.12,
        scrollTrigger: { trigger: "[data-tool-grid]", start: "top 85%" },
        clearProps: "opacity",
      });

      if (!window.matchMedia("(pointer: fine)").matches) return;
      // hover: the card rolls toward the pointer in 3D and a light follows it
      cards.forEach((card) => {
        const rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
        const ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
        const lift = gsap.quickTo(card, "y", { duration: 0.5, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 16);
          rx(-py * 16);
          lift(-8);
          card.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
          card.style.setProperty("--my", `${(py + 0.5) * 100}%`);
        };
        const leave = () => {
          rx(0);
          ry(0);
          lift(0);
        };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="stack"
      data-shape="planet"
      data-x="0"
      data-y="0"
      data-scale="0.8"
      data-opacity="0.4"
      className="relative px-5 py-14 md:px-10 md:py-20"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <Heading k="home.stack.title" className="display-lg" />
          <p data-fade className="max-w-sm text-lg text-muted-foreground">
            <Txt k="home.stack.sub" />
          </p>
        </div>

        <div data-tool-grid className="mt-10 grid gap-3 [perspective:1400px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {TOOL_GROUPS.map((g, gi) => (
            <article
              key={g.title}
              data-tool-card
              className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-[1.5rem] bg-charcoal p-5 will-change-transform [transform-style:preserve-3d]"
              style={{ backgroundImage: "radial-gradient(260px circle at var(--mx,50%) var(--my,0%), rgba(255,255,255,0.07), transparent 65%)" }}
            >
              <div>
                <p className="mono-label">0{gi + 1}</p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight">{g.title}</h3>
                <p className="mt-2 text-[0.8rem] leading-relaxed text-muted-foreground">{g.blurb}</p>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {g.tools.map((t) => (
                  <li key={t.name} className="flex items-center gap-2 rounded-full bg-graphite py-1 pl-1 pr-3 text-[0.8rem] transition-colors duration-300 group-hover:bg-[#262626]">
                    <span className="flex size-7 items-center justify-center rounded-full bg-ink">
                      <svg viewBox="0 0 24 24" className="size-3.5" fill={t.color} role="presentation">
                        <path d={t.path} />
                      </svg>
                    </span>
                    {t.name.replace("Google Search Console", "Search Console")}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
