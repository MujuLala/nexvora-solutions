"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { ProjectCard } from "./ProjectCard";
import { Roll } from "./Roll";
import { scrollToId } from "@/lib/smooth-scroll";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 8; // two rows of four on desktop

export function PortfolioGrid({ projects: PROJECTS }: { projects: Project[] }) {
  const CATEGORIES = useMemo(() => ["All", ...Array.from(new Set(PROJECTS.map((p) => p.category)))], [PROJECTS]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const grid = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return PROJECTS.filter(
      (p) =>
        (cat === "All" || p.category === cat) &&
        (!needle || [p.title, p.tagline, p.type, p.category, ...p.services, ...p.stack].join(" ").toLowerCase().includes(needle)),
    );
  }, [PROJECTS, cat, q]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const list = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  useEffect(() => setPage(1), [cat, q]);

  // cards rise in whenever the visible set changes (explicit fromTo, safe under strict mode)
  useGSAP(
    () => {
      gsap.fromTo(
        grid.current?.children ?? [],
        { y: 36, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "expo.out", stagger: 0.06, clearProps: "transform,opacity" },
      );
    },
    { scope: grid, dependencies: [cat, q, current], revertOnUpdate: true },
  );

  const goPage = (n: number) => {
    setPage(n);
    scrollToId("portfolio-grid");
  };

  return (
    <div id="portfolio-grid" className="scroll-mt-28">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0" role="tablist" aria-label="Filter case studies">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-300",
                cat === c ? "bg-primary text-primary-foreground" : "bg-charcoal text-muted-foreground hover:bg-graphite hover:text-primary",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search projects…"
            className="h-11 w-full rounded-full bg-charcoal pl-11 pr-4 text-sm outline-none placeholder:text-muted-foreground/70 focus:bg-graphite"
          />
        </label>
      </div>

      <p className="mono-label mt-6" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "project" : "projects"}
        {cat !== "All" && ` in ${cat}`}
      </p>

      {list.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">No projects match your search. Try another word or category.</p>
      ) : (
        <div ref={grid} className="mt-6 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <ProjectCard key={p.slug} reveal={false} compact ratio="aspect-[4/5]" project={p} index={PROJECTS.indexOf(p)} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Portfolio pages" className="mt-14 flex items-center justify-center gap-2">
          <button
            onClick={() => goPage(current - 1)}
            disabled={current === 1}
            aria-label="Previous page"
            className="flex size-11 items-center justify-center rounded-full bg-charcoal transition-colors hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-30"
          >
            <ArrowLeft className="size-4" />
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => goPage(n)}
              aria-current={n === current ? "page" : undefined}
              className={cn(
                "flex size-11 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                n === current ? "bg-primary text-primary-foreground" : "bg-charcoal text-muted-foreground hover:text-primary",
              )}
            >
              <Roll>{String(n)}</Roll>
            </button>
          ))}
          <button
            onClick={() => goPage(current + 1)}
            disabled={current === pages}
            aria-label="Next page"
            className="flex size-11 items-center justify-center rounded-full bg-charcoal transition-colors hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-30"
          >
            <ArrowRight className="size-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
