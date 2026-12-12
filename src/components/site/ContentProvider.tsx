"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ElementType, type ReactNode } from "react";
import { DEFAULT_SITE_CONFIG, FIELD_MAP, parseLine, textOf, type SiteConfig } from "@/lib/content";
import { Line } from "./Line";
import { cn } from "@/lib/utils";

const Ctx = createContext<SiteConfig>(DEFAULT_SITE_CONFIG);
const EditCtx = createContext(false);

/**
 * Makes the dashboard-managed config (text, nav, logo, business info) available to every component.
 * Inside the Visual editor (the site loaded in an iframe with ?nx-edit=1) it also accepts live text
 * drafts from the editor window, so typing in the side panel updates the page instantly.
 */
export function ContentProvider({ config, children }: { config: SiteConfig; children: ReactNode }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    const inFrame = window.self !== window.top;
    if (!inFrame || !new URLSearchParams(window.location.search).has("nx-edit")) return;
    setEditing(true);
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const d = e.data as { type?: string; key?: string; value?: string; text?: Record<string, string> } | null;
      if (d?.type === "nx-draft" && d.key) setDraft((s) => ({ ...s, [d.key!]: d.value ?? "" }));
      if (d?.type === "nx-bulk" && d.text) setDraft(d.text);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const value = useMemo(() => (editing ? { ...config, text: { ...config.text, ...draft } } : config), [config, draft, editing]);
  return (
    <EditCtx.Provider value={editing}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </EditCtx.Provider>
  );
}
export const useSite = () => useContext(Ctx);
/** true only inside the Visual editor's preview frame */
export const useEditMode = () => useContext(EditCtx);

/** Plain editable text. Carries data-edit-key so the Visual editor can select it. */
export function Txt({ k }: { k: string }) {
  return (
    <span data-edit-key={k} data-edit-label={FIELD_MAP[k]?.label}>
      {textOf(useSite(), k)}
    </span>
  );
}

/**
 * Editable picture (key kind "image"). Shows `fallback` (e.g. initials) while no image is set; in the Visual editor an
 * empty slot is still a clickable box, so it can be filled from the side panel.
 */
export function Pic({ k, alt, className, initialsOf }: { k: string; alt: string; className?: string; initialsOf?: string }) {
  const site = useSite();
  const src = textOf(site, k);
  const editing = useEditMode();
  if (!src) {
    const initials = initialsOf
      ? textOf(site, initialsOf)
          .split(/\s+/)
          .map((w) => w[0] ?? "")
          .join("")
          .replace(/[^\p{L}]/gu, "")
          .slice(0, 2)
          .toUpperCase()
      : "";
    return (
      <span data-edit-key={k} data-edit-label={FIELD_MAP[k]?.label} className={cn("flex select-none items-center justify-center", className)}>
        <span aria-hidden className="display-xl text-muted-foreground/30">
          {initials}
        </span>
        {editing && <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">Click to add a photo</span>}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img data-edit-key={k} data-edit-label={FIELD_MAP[k]?.label} src={src} alt={alt} loading="lazy" decoding="async" className={className} />;
}

/** Editable heading: one <Line> per row; *word* = accent, ~word~ = muted. GSAP reveals it via data-lines. */
export function Heading({ k, as: Tag = "h2", className, lines = "" }: { k: string; as?: ElementType; className?: string; lines?: string }) {
  const raw = textOf(useSite(), k);
  return (
    <Tag data-lines={lines} data-edit-key={k} data-edit-label={FIELD_MAP[k]?.label} className={className}>
      {raw.split("\n").map((row, i) => (
        <Line key={i}>
          {parseLine(row).map((p, j) => (
            <span key={j} className={cn(p.tone === "accent" && "accent", p.tone === "muted" && "text-muted-foreground")}>
              {p.text}
            </span>
          ))}
        </Line>
      ))}
    </Tag>
  );
}
