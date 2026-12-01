"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowUpRight, Check } from "lucide-react";

/* Packages as in the app (tailor-management: src/constants/plans.ts): monthly PKR price, 10% off for 3 months,
 * 20% off for 12 months. The big number is the price per month for the chosen period. */

const DURATIONS = [
  { months: 1, label: "1 month", off: 0 },
  { months: 3, label: "3 months", off: 0.1 },
  { months: 12, label: "12 months", off: 0.2 },
] as const;

type Plan = { name: string; monthly: number; note: string; items: string[]; popular?: boolean; icon: "spool" | "machine" | "crown" };

const PLANS: Plan[] = [
  { name: "Free", monthly: 0, note: "Start small, try the app", icon: "spool", items: ["30 clients", "30 orders", "2 employees", "Customer invoice PDF"] },
  {
    name: "Standard",
    monthly: 300,
    note: "For a growing tailor shop",
    popular: true,
    icon: "machine",
    items: ["300 clients", "500 orders", "6 employees", "Job sheet & invoice PDFs", "Digital invoice", "Reference pictures", "Staff hisaab & reports"],
  },
  {
    name: "Premium",
    monthly: 700,
    note: "Unlimited, with full analysis",
    icon: "crown",
    items: ["Unlimited clients & orders", "Unlimited employees", "Everything in Standard", "Staff PDF, profile & ID card", "Data analysis dashboard", "Priority support"],
  },
];

const fmt = (n: number) => n.toLocaleString("en-PK");

function PlanIcon({ kind, dark }: { kind: Plan["icon"]; dark: boolean }) {
  const a = dark ? "#0E6B5A" : "#6FD8C0";
  const b = dark ? "#E3F1EC" : "rgb(111 216 192 / 0.14)";
  return (
    <span className="flex size-14 items-center justify-center rounded-2xl" style={{ background: b }}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        {kind === "spool" && (
          <>
            <rect x="9" y="6" width="14" height="3" rx="1.5" fill={a} />
            <rect x="9" y="23" width="14" height="3" rx="1.5" fill={a} />
            <rect x="11" y="9" width="10" height="14" rx="1" fill="#C9962B" />
            <path d="M11 13 L21 13 M11 17 L21 17 M11 21 L21 21" stroke="#8A5A00" strokeWidth="0.8" opacity="0.5" />
            <path d="M21 14 Q28 18 25 27" stroke="#C9962B" strokeWidth="1.2" fill="none" />
          </>
        )}
        {kind === "machine" && (
          <>
            <rect x="4" y="23" width="24" height="4" rx="1.5" fill={a} />
            <path d="M22 23 L22 9 Q22 6 19 6 L9 6 Q7 6 7 8 L7 13 L12 13 L12 10 L17 10 L17 23 Z" fill={a} />
            <rect x="8.5" y="13" width="2" height="7" rx="0.8" fill="#C9962B" />
            <circle cx="24.5" cy="13" r="3" fill="#C9962B" />
          </>
        )}
        {kind === "crown" && (
          <>
            <path d="M5 11 L10 17 L16 8 L22 17 L27 11 L25 24 L7 24 Z" fill="#C9962B" />
            <rect x="7" y="24" width="18" height="3" rx="1.5" fill={a} />
            <circle cx="5" cy="11" r="2" fill={a} />
            <circle cx="16" cy="8" r="2" fill={a} />
            <circle cx="27" cy="11" r="2" fill={a} />
          </>
        )}
      </svg>
    </span>
  );
}

export function TxPricing({ href }: { href: string }) {
  const [d, setD] = useState<(typeof DURATIONS)[number]>(DURATIONS[0]);
  const nums = useRef<(HTMLSpanElement | null)[]>([]);
  const prev = useRef<number[]>(PLANS.map((p) => p.monthly));
  const pill = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // price count animation
  useEffect(() => {
    PLANS.forEach((p, i) => {
      const el = nums.current[i];
      if (!el) return;
      const to = Math.round(p.monthly * (1 - d.off));
      const o = { n: prev.current[i]! };
      gsap.to(o, { n: to, duration: 0.8, ease: "power3.out", onUpdate: () => (el.textContent = fmt(Math.round(o.n))) });
      prev.current[i] = to;
    });
  }, [d]);

  // sliding pill behind the chosen period
  useEffect(() => {
    const i = DURATIONS.indexOf(d);
    const t = tabs.current[i];
    if (t && pill.current) gsap.to(pill.current, { x: t.offsetLeft - 6, width: t.offsetWidth, duration: 0.5, ease: "expo.out" });
  }, [d]);

  return (
    <div>
      <div className="flex justify-center">
        <div className="relative inline-flex rounded-2xl p-1.5" style={{ background: "rgb(255 255 255 / 0.08)" }}>
          <span ref={pill} aria-hidden className="absolute bottom-1.5 left-1.5 top-1.5 rounded-xl" style={{ background: "#6FD8C0", width: 0 }} />
          {DURATIONS.map((x, i) => (
            <button
              key={x.months}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              onClick={() => setD(x)}
              className="relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors sm:px-5"
              style={{ color: d === x ? "#11332B" : "rgb(255 255 255 / 0.75)" }}
            >
              {x.label}
              {x.off > 0 && (
                <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold" style={d === x ? { background: "#11332B", color: "#6FD8C0" } : { background: "rgb(201 150 43 / 0.25)", color: "#F7D774" }}>
                  -{x.off * 100}%
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-3 md:items-stretch" data-stagger>
        {PLANS.map((p, i) => {
          const light = !!p.popular;
          const total = Math.round(p.monthly * d.months * (1 - d.off));
          return (
            <div
              key={p.name}
              data-tilt
              className={`relative flex flex-col overflow-hidden rounded-3xl p-7 sm:p-8 ${light ? "md:-my-5 md:py-12" : ""}`}
              style={light ? { background: "#fff", color: "#16130E" } : { background: "rgb(255 255 255 / 0.06)", color: "#fff" }}
            >
              {light && <span aria-hidden className="absolute -right-16 -top-16 size-44 rounded-full" style={{ background: "#E3F1EC" }} />}
              <div className="relative flex items-start justify-between gap-4">
                <PlanIcon kind={p.icon} dark={light} />
                {light && (
                  <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "#0E6B5A" }}>
                    Most popular
                  </span>
                )}
              </div>
              <p className="relative mt-6 text-xl font-bold">{p.name}</p>
              <p className="relative mt-1 text-sm" style={{ color: light ? "#948C7C" : "rgb(255 255 255 / 0.6)" }}>
                {p.note}
              </p>
              <p className="relative mt-6 flex items-baseline gap-1.5">
                <span className="text-lg font-semibold opacity-70">Rs.</span>
                <span
                  ref={(el) => {
                    nums.current[i] = el;
                  }}
                  className="text-5xl font-extrabold tabular-nums tracking-tight"
                >
                  {fmt(p.monthly)}
                </span>
                <span className="text-sm opacity-60">/ month</span>
              </p>
              <p className="relative mt-1 h-5 text-xs" style={{ color: light ? "#0E6B5A" : "#6FD8C0" }}>
                {p.monthly > 0 && d.months > 1 ? `Rs. ${fmt(total)} for ${d.label}` : p.monthly === 0 ? "Free forever" : "Billed monthly"}
              </p>
              <ul className="relative mt-6 flex-1 space-y-3 text-sm">
                {p.items.map((it) => (
                  <li key={it} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full" style={{ background: light ? "#E3F1EC" : "rgb(111 216 192 / 0.15)" }}>
                      <Check className="size-3" style={{ color: light ? "#0E6B5A" : "#6FD8C0" }} />
                    </span>
                    {it}
                  </li>
                ))}
              </ul>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold transition-transform duration-300 hover:-translate-y-0.5"
                style={light ? { background: "#0E6B5A", color: "#fff" } : { background: "#6FD8C0", color: "#11332B" }}
              >
                {p.monthly === 0 ? "Start free" : `Choose ${p.name}`}
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
