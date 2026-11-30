"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

/** Case-study carousel: 4 cards in view on large screens, drag / swipe / arrows, progress bar. */
export function WorkCarousel({ projects }: { projects: Project[] }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 });
  const [thumb, setThumb] = useState({ w: 100, l: 0 });
  const [can, setCan] = useState({ prev: false, next: false });
  const [index, setIndex] = useState(1);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setThumb({ w: Math.min(100, (el.clientWidth / el.scrollWidth) * 100), l: (el.scrollLeft / el.scrollWidth) * 100 });
    setCan({ prev: el.scrollLeft > 4, next: el.scrollLeft < max - 4 });
    const first = el.firstElementChild as HTMLElement | null;
    if (first) setIndex(Math.min(projects.length, Math.round(el.scrollLeft / (first.offsetWidth + 16)) + 1));
  }, [projects.length]);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const by = (dir: number) => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (el && first) el.scrollBy({ left: dir * (first.offsetWidth + 16), behavior: "smooth" });
  };

  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !track.current) return;
    drag.current = { down: true, moved: false, x: e.clientX, left: track.current.scrollLeft };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (!d.down || !el) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) {
      d.moved = true;
      el.classList.remove("snap-x", "snap-mandatory");
      el.scrollLeft = d.left - dx;
    }
  };
  const end = () => {
    const el = track.current;
    if (drag.current.down && el) {
      el.classList.add("snap-x", "snap-mandatory");
      if (drag.current.moved) {
        // settle onto the nearest card
        const first = el.firstElementChild as HTMLElement | null;
        if (first) {
          const step = first.offsetWidth + 16;
          el.scrollTo({ left: Math.round(el.scrollLeft / step) * step, behavior: "smooth" });
        }
      }
    }
    drag.current.down = false;
    setTimeout(() => (drag.current.moved = false), 0);
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <span className="mono-label tabular-nums">
          {String(index).padStart(2, "0")} <span className="opacity-50">/ {String(projects.length).padStart(2, "0")}</span>
        </span>
        <div className="flex gap-2">
          {[
            { dir: -1, ok: can.prev, Icon: ArrowLeft, label: "Previous case study" },
            { dir: 1, ok: can.next, Icon: ArrowRight, label: "Next case study" },
          ].map(({ dir, ok, Icon, label }) => (
            <button key={dir} onClick={() => by(dir)} disabled={!ok} aria-label={label} className="flex size-12 items-center justify-center rounded-full bg-graphite transition-colors hover:bg-foreground hover:text-background disabled:opacity-35 disabled:hover:bg-graphite disabled:hover:text-foreground">
              <Icon className="size-5" />
            </button>
          ))}
        </div>
      </div>

      <div
        ref={track}
        onScroll={measure}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={end}
        onPointerLeave={end}
        onClickCapture={(e) => drag.current.moved && (e.preventDefault(), e.stopPropagation())}
        className="flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/portfolio/${p.slug}`}
            draggable={false}
            className="group relative aspect-[3/4] shrink-0 basis-[82%] snap-start overflow-hidden rounded-[1.75rem] bg-charcoal sm:basis-[46%] lg:basis-[31.5%] xl:basis-[calc((100%-3rem)/4)]"
          >
            <Image
              src={p.image || "/images/work-saas.webp"}
              alt={`${p.title}, ${p.type} case study by Nexvora Solutions`}
              fill
              loading="eager"
              draggable={false}
              sizes="(min-width: 1280px) 24vw, (min-width: 1024px) 32vw, (min-width: 640px) 46vw, 82vw"
              className="object-cover transition-transform duration-[900ms] ease-[var(--ease-expo)] group-hover:scale-[1.06]"
            />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />

            <span className="absolute inset-x-5 top-5 flex items-center justify-between">
              <span className="rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-medium backdrop-blur">{p.category}</span>
              <span className="text-sm font-medium tabular-nums text-white/80">0{i + 1}</span>
            </span>

            <span className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
              <span className="min-w-0">
                <span className="block text-sm text-white/70">{p.type}</span>
                <span className="mt-1 block text-[1.6rem] font-semibold leading-tight tracking-tight">{p.title}</span>
                <span className="mt-2 line-clamp-2 block text-sm leading-snug text-white/75">{p.tagline}</span>
              </span>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-black transition-colors duration-300 group-hover:bg-primary">
                <ArrowUpRight className="size-5" />
              </span>
            </span>
          </Link>
        ))}
      </div>

    </div>
  );
}
