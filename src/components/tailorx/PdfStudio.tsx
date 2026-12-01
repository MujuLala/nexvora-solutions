"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Check } from "lucide-react";

/* The app's PDF Design screen in miniature: the same 10 templates and 12 colour sets
 * (tailor-management: src/services/pdf/theme.ts), with a live invoice preview. */

type Header = "band" | "typo" | "wave" | "blob" | "split";
type Tpl = { id: string; name: string; mode: "light" | "dark"; header: Header; serif?: boolean; bg: string; card: string; ink: string; muted: string; primary: string; accent: string };

const TEMPLATES: Tpl[] = [
  { id: "aurora", name: "Aurora", mode: "light", header: "band", bg: "#FFFFFF", card: "#F3F5F4", ink: "#14201C", muted: "#6B7772", primary: "#0E6B5A", accent: "#E0A526" },
  { id: "ivory", name: "Ivory", mode: "light", header: "typo", serif: true, bg: "#FBF8F2", card: "#F2ECE0", ink: "#231E17", muted: "#7A6F5F", primary: "#1F2A37", accent: "#B08D57" },
  { id: "wave", name: "Wave", mode: "light", header: "wave", bg: "#FFFFFF", card: "#F1F6F6", ink: "#10201F", muted: "#64777A", primary: "#0F766E", accent: "#F59E0B" },
  { id: "atelier", name: "Atelier", mode: "light", header: "blob", bg: "#FFFDFB", card: "#F7EFEA", ink: "#2A1517", muted: "#86706F", primary: "#7A1F2B", accent: "#D4A373" },
  { id: "clean", name: "Clean", mode: "light", header: "split", bg: "#FFFFFF", card: "#F2F4F6", ink: "#1C2430", muted: "#6C7684", primary: "#33414E", accent: "#7C98AB" },
  { id: "midnight", name: "Midnight", mode: "dark", header: "band", bg: "#0B1220", card: "#141D30", ink: "#EEF2FA", muted: "#93A0B8", primary: "#3B82F6", accent: "#F59E0B" },
  { id: "onyx", name: "Onyx", mode: "dark", header: "typo", serif: true, bg: "#0E0E0E", card: "#1A1A1A", ink: "#F5F1E6", muted: "#A39A86", primary: "#C9A227", accent: "#F5E6B8" },
  { id: "emerald", name: "Emerald Night", mode: "dark", header: "wave", bg: "#0A1C18", card: "#12302A", ink: "#E8F4F0", muted: "#8DB3A8", primary: "#2A9D86", accent: "#E0A526" },
  { id: "graphite", name: "Graphite", mode: "dark", header: "split", bg: "#15171C", card: "#20242C", ink: "#F1F3F5", muted: "#9AA2AE", primary: "#84CC16", accent: "#22D3EE" },
  { id: "velvet", name: "Velvet", mode: "dark", header: "blob", serif: true, bg: "#1A0F1E", card: "#2A1830", ink: "#F6ECF3", muted: "#B49AAE", primary: "#B76E79", accent: "#C9A227" },
];

const PRESETS = [
  { name: "Emerald", primary: "#0E6B5A", accent: "#E0A526" },
  { name: "Teal", primary: "#0F766E", accent: "#F59E0B" },
  { name: "Navy", primary: "#1D3557", accent: "#E63946" },
  { name: "Royal", primary: "#4A1D3B", accent: "#C9A227" },
  { name: "Charcoal", primary: "#1F2A37", accent: "#2A9D86" },
  { name: "Maroon", primary: "#7A1F2B", accent: "#D4A373" },
  { name: "Indigo", primary: "#3730A3", accent: "#F472B6" },
  { name: "Forest", primary: "#2D4A22", accent: "#B5893B" },
  { name: "Ocean", primary: "#075985", accent: "#38BDF8" },
  { name: "Plum", primary: "#5B2A86", accent: "#F2B134" },
  { name: "Gold", primary: "#C9A227", accent: "#F5E6B8" },
  { name: "Neon", primary: "#84CC16", accent: "#22D3EE" },
];

/** black or white text on a colour */
function onColor(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.45 ? "#111111" : "#FFFFFF";
}

const T = { transition: "background-color .5s, color .5s, fill .5s" } as const;

export function PdfStudio() {
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [tpl, setTpl] = useState<Tpl>(TEMPLATES[0]!);
  const [col, setCol] = useState({ primary: TEMPLATES[0]!.primary, accent: TEMPLATES[0]!.accent });
  const [logo, setLogo] = useState(true);
  const [footer, setFooter] = useState(true);
  const [terms, setTerms] = useState(true);
  const page = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (page.current) gsap.fromTo(page.current, { y: 18, rotateX: 10, scale: 0.97, opacity: 0.55 }, { y: 0, rotateX: 0, scale: 1, opacity: 1, duration: 0.7, ease: "expo.out", transformPerspective: 1000, transformOrigin: "50% 0%" });
  }, [tpl.id]);

  const pick = (t: Tpl) => {
    setTpl(t);
    setCol({ primary: t.primary, accent: t.accent });
  };
  const P = col.primary;
  const A = col.accent;
  const on = onColor(P);
  const serif = tpl.serif ? { fontFamily: "Georgia, 'Times New Roman', serif" } : undefined;
  const line = (w: string, c = tpl.muted, h = 5) => <span className="block rounded-full" style={{ width: w, height: h, background: c, opacity: 0.55, ...T }} />;

  const LogoMark = ({ bg = A }: { bg?: string }) =>
    logo ? (
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold" style={{ background: bg, color: onColor(bg), ...T }}>
        DT
      </span>
    ) : null;

  const shopName = (c: string) => (
    <span className="min-w-0">
      <span className="block truncate text-[15px] font-bold leading-tight" style={{ color: c, ...serif, ...T }}>
        Demo Tailors
      </span>
      <span className="block text-[9px] opacity-75" style={{ color: c, ...T }}>
        0300-1234567 · Lahore
      </span>
    </span>
  );
  const invNo = (c: string) => (
    <span className="ml-auto shrink-0 text-right">
      <span className="block text-[8px] font-bold tracking-[0.2em] opacity-80" style={{ color: c, ...T }}>
        INVOICE
      </span>
      <span className="block text-[12px] font-bold" style={{ color: c, ...T }}>
        DT-000200
      </span>
    </span>
  );

  const header = () => {
    switch (tpl.header) {
      case "band":
        return (
          <div className="relative flex items-center gap-3 overflow-hidden px-5 py-5" style={{ background: P, ...T }}>
            <span className="absolute -right-8 -top-10 size-28 rounded-full opacity-35" style={{ background: A, ...T }} />
            <LogoMark />
            {shopName(on)}
            <span className="relative ml-auto">{invNo(on)}</span>
          </div>
        );
      case "wave":
        return (
          <div className="relative overflow-hidden px-5 pb-9 pt-5" style={{ background: P, ...T }}>
            <div className="relative flex items-center gap-3">
              <LogoMark />
              {shopName(on)}
              {invNo(on)}
            </div>
            <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-8 w-full">
              <path d="M0 26 Q100 2 200 22 T400 14 L400 40 L0 40 Z" fill={tpl.bg} style={T} />
            </svg>
          </div>
        );
      case "blob":
        return (
          <div className="relative flex items-center gap-3 overflow-hidden px-5 py-6">
            <span className="absolute -right-12 -top-16 size-40 rounded-full" style={{ background: P, ...T }} />
            <span className="absolute right-24 -top-4 size-10 rounded-full" style={{ background: A, ...T }} />
            <LogoMark bg={P} />
            {shopName(tpl.ink)}
            <span className="relative ml-auto">{invNo(on)}</span>
          </div>
        );
      case "split":
        return (
          <div className="flex items-stretch">
            <div className="flex flex-[1.3] items-center gap-3 rounded-br-3xl px-5 py-5" style={{ background: P, ...T }}>
              <LogoMark />
              {shopName(on)}
            </div>
            <div className="flex flex-1 items-center justify-end px-5">{invNo(P)}</div>
          </div>
        );
      default:
        return (
          <div className="px-5 pb-2 pt-6">
            <div className="flex items-center gap-3">
              <LogoMark bg={P} />
              {shopName(tpl.ink)}
              {invNo(P)}
            </div>
            <span className="mt-3 block h-[3px] w-12 rounded-full" style={{ background: A, ...T }} />
          </div>
        );
    }
  };

  const rows = [
    ["Shalwar Kameez", "2", "3,000"],
    ["Waistcoat", "1", "2,500"],
    ["Kurta", "1", "1,500"],
  ];

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
      {/* controls */}
      <div className="order-2 lg:order-1">
        <div className="inline-flex rounded-2xl bg-white p-1.5">
          {(["light", "dark"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                pick(TEMPLATES.find((t) => t.mode === m)!);
              }}
              className="rounded-xl px-5 py-2 text-sm font-semibold capitalize transition-colors"
              style={mode === m ? { background: "#0E6B5A", color: "#fff" } : { color: "#5C564A" }}
            >
              {m} templates
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {TEMPLATES.filter((t) => t.mode === mode).map((t) => {
            const active = t.id === tpl.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => pick(t)}
                className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5"
                style={active ? { background: "#16130E", color: "#fff" } : { background: "#fff", color: "#16130E" }}
              >
                <span className="flex size-5 overflow-hidden rounded-md">
                  <span className="flex-1" style={{ background: t.primary }} />
                  <span className="w-1.5" style={{ background: t.accent }} />
                </span>
                {t.name}
              </button>
            );
          })}
        </div>

        <p className="mt-8 text-sm font-semibold" style={{ color: "#16130E" }}>
          Colours
        </p>
        <div className="mt-3 grid grid-cols-6 gap-2.5 sm:max-w-sm">
          {PRESETS.map((p) => {
            const active = p.primary === col.primary && p.accent === col.accent;
            return (
              <button
                key={p.name}
                type="button"
                title={p.name}
                aria-label={`${p.name} colours`}
                onClick={() => setCol({ primary: p.primary, accent: p.accent })}
                className="group relative aspect-square overflow-hidden rounded-xl transition-transform duration-300 hover:scale-110"
                style={{ background: p.primary, transform: active ? "scale(1.1)" : undefined }}
              >
                <span className="absolute bottom-0 right-0 size-1/2 rounded-tl-xl" style={{ background: p.accent }} />
                {active && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Check className="size-4" style={{ color: onColor(p.primary) }} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs" style={{ color: "#948C7C" }}>
          Or type your own colour codes in the app.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {[
            ["Shop logo", logo, setLogo],
            ["Footer note", footer, setFooter],
            ["Invoice terms", terms, setTerms],
          ].map(([label, val, set]) => (
            <button
              key={label as string}
              type="button"
              onClick={() => (set as (b: boolean) => void)(!(val as boolean))}
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors"
              style={val ? { background: "#E3F1EC", color: "#0E6B5A" } : { background: "#fff", color: "#948C7C" }}
            >
              <span className="flex size-4 items-center justify-center rounded" style={{ background: val ? "#0E6B5A" : "#ECE7DA" }}>
                {val ? <Check className="size-3 text-white" /> : null}
              </span>
              {label as string}
            </button>
          ))}
        </div>
      </div>

      {/* live preview */}
      <div className="order-1 lg:order-2" style={{ perspective: 1200 }}>
        <div ref={page} className="mx-auto w-full max-w-[26rem] overflow-hidden rounded-2xl shadow-[0_50px_100px_-40px_rgb(17_51_43/0.55)]" style={{ background: tpl.bg, ...T }}>
          {header()}
          <div className="space-y-4 px-5 pb-5 pt-4">
            <div className="grid grid-cols-3 gap-2">
              {["Client", "Order date", "Delivery"].map((l, i) => (
                <div key={l} className="rounded-lg px-2.5 py-2" style={{ background: i === 2 ? P : tpl.card, ...T }}>
                  <span className="block text-[7px] font-bold uppercase tracking-wider" style={{ color: i === 2 ? on : tpl.muted, ...T }}>
                    {l}
                  </span>
                  <span className="mt-0.5 block text-[10px] font-bold" style={{ color: i === 2 ? on : tpl.ink, ...T }}>
                    {["Ahmed Raza", "01 Dec", "05 Dec"][i]}
                  </span>
                </div>
              ))}
            </div>
            <div className="overflow-hidden rounded-lg">
              <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-3 py-2 text-[8px] font-bold uppercase tracking-wider" style={{ background: P, color: on, ...T }}>
                <span>Item</span>
                <span>Qty</span>
                <span>Amount</span>
              </div>
              {rows.map((r, i) => (
                <div key={r[0]} className="grid grid-cols-[1fr_auto_auto] gap-4 px-3 py-2 text-[10px]" style={{ background: i % 2 ? "transparent" : tpl.card, color: tpl.ink, ...T }}>
                  <span className="font-medium">{r[0]}</span>
                  <span>{r[1]}</span>
                  <span className="w-12 text-right font-semibold">{r[2]}</span>
                </div>
              ))}
            </div>
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1.5">
                {terms && (
                  <>
                    <span className="block text-[8px] font-bold uppercase tracking-wider" style={{ color: A, ...T }}>
                      Terms
                    </span>
                    {line("7.5rem")}
                    {line("6rem")}
                    {line("6.8rem")}
                  </>
                )}
              </div>
              <div className="rounded-lg px-4 py-2.5 text-right" style={{ background: P, color: on, ...T }}>
                <span className="block text-[8px] font-bold uppercase tracking-wider opacity-80">Total</span>
                <span className="block text-[15px] font-extrabold" style={serif}>
                  Rs. 10,000
                </span>
              </div>
            </div>
            {footer && (
              <p className="pt-1 text-center text-[9px]" style={{ color: tpl.muted, ...T }}>
                Thank you for your trust. · <b style={{ color: tpl.ink }}>Demo Tailors</b>
              </p>
            )}
          </div>
        </div>
        <p className="mt-4 text-center text-xs" style={{ color: "#948C7C" }}>
          {tpl.name} template · live preview
        </p>
      </div>
    </div>
  );
}
