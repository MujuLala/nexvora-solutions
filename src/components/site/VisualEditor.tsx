"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, ChevronDown, Monitor, MousePointerClick, RotateCcw, Smartphone, Tablet, Undo2, X } from "lucide-react";
import { FIELD_MAP, SEO_PAGES, textOf, type PageSeo, type SiteConfig } from "@/lib/content";
import { api, btnGhost, btnPrimary, fail, inp, Label } from "./admin-ui";
import { ImageField } from "./AdminSite";
import { cn } from "@/lib/utils";

const DEVICES = [
  { id: "desktop", label: "Desktop", w: "100%", icon: Monitor },
  { id: "tablet", label: "Tablet", w: "820px", icon: Tablet },
  { id: "mobile", label: "Mobile", w: "390px", icon: Smartphone },
] as const;

/**
 * Visual editor (Elementor / Webflow style): the real website is shown in a frame, click any text on the
 * page to edit it in the side panel and watch it change live, switch between desktop / tablet / mobile
 * widths, edit the page's SEO, then Save & publish.
 */
export function VisualEditor({ onClose }: { onClose: () => void }) {
  const [base, setBase] = useState<SiteConfig | null>(null); // as saved
  const [text, setText] = useState<Record<string, string>>({});
  const [seo, setSeo] = useState<Record<string, PageSeo>>({});
  const [path, setPath] = useState("/");
  const [device, setDevice] = useState<(typeof DEVICES)[number]["id"]>("desktop");
  const [selected, setSelected] = useState<string | null>(null);
  const [keys, setKeys] = useState<string[]>([]);
  const [tab, setTab] = useState<"element" | "page">("element");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const textRef = useRef(text);
  textRef.current = text;

  useEffect(() => {
    api<{ site: SiteConfig }>("site")
      .then((r) => {
        setBase(r.site);
        setText(r.site.text);
        setSeo(r.site.seo.pages);
      })
      .catch(fail);
  }, []);

  const post = useCallback((m: unknown) => frame.current?.contentWindow?.postMessage(m, window.location.origin), []);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as { type?: string; key?: string; keys?: string[] } | null;
      if (d?.type === "nx-ready") {
        setKeys(d.keys ?? []);
        setLoaded(true);
        post({ type: "nx-bulk", text: textRef.current }); // re-apply unsaved edits after a page change
      }
      if (d?.type === "nx-select" && d.key) {
        setSelected(d.key);
        setTab("element");
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [post]);

  const cfgNow = useMemo(() => (base ? ({ ...base, text } as SiteConfig) : null), [base, text]);
  const dirty = useMemo(() => {
    if (!base) return false;
    const keysAll = new Set([...Object.keys(text), ...Object.keys(base.text)]);
    for (const k of keysAll) if (textOf({ text }, k) !== textOf(base, k)) return true;
    return JSON.stringify(seo) !== JSON.stringify(base.seo.pages);
  }, [base, text, seo]);

  const edit = (key: string, value: string) => {
    setText((t) => ({ ...t, [key]: value }));
    post({ type: "nx-draft", key, value });
  };
  const restore = (key: string) => {
    const def = FIELD_MAP[key]?.def ?? "";
    setText((t) => {
      const n = { ...t };
      delete n[key];
      return n;
    });
    post({ type: "nx-draft", key, value: def });
  };
  const discard = () => {
    if (!base) return;
    setText(base.text);
    setSeo(base.seo.pages);
    post({ type: "nx-bulk", text: base.text });
    // keys removed vs. saved need their saved value back
    Object.keys(text).forEach((k) => !(k in base.text) && post({ type: "nx-draft", key: k, value: FIELD_MAP[k]?.def ?? "" }));
  };

  const save = async () => {
    if (!base) return;
    setBusy(true);
    try {
      const next: SiteConfig = { ...base, text, seo: { ...base.seo, pages: seo } };
      await api("site", { method: "PUT", body: next });
      setBase(next);
      toast.success("Published. The live website is updated.");
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  const close = () => {
    if (dirty && !window.confirm("You have unpublished changes. Close the editor and lose them?")) return;
    onClose();
  };
  const go = (p: string) => {
    if (p === path) return;
    setLoaded(false);
    setKeys([]);
    setSelected(null);
    setPath(p);
  };

  const pageKey = SEO_PAGES.find((p) => p.path === path)?.key ?? "home";
  const sel = selected ? FIELD_MAP[selected] : null;
  const value = selected && cfgNow ? textOf(cfgNow, selected) : "";
  const changed = !!selected && !!text[selected]?.trim() && text[selected] !== FIELD_MAP[selected]?.def;
  const device_ = DEVICES.find((d) => d.id === device)!;
  const p = seo[pageKey];
  const setP = (patch: Partial<PageSeo>) => p && setSeo((s) => ({ ...s, [pageKey]: { ...p, ...patch } }));

  return (
    <div className="fixed inset-0 z-[95] flex flex-col bg-ink text-foreground">
      {/* top bar */}
      <div className="flex h-14 shrink-0 items-center gap-2 bg-charcoal px-3 sm:gap-3 sm:px-4">
        <button onClick={close} aria-label="Close editor" className="flex size-9 items-center justify-center rounded-full bg-graphite hover:bg-primary hover:text-primary-foreground">
          <X className="size-4" />
        </button>
        <span className="hidden text-sm font-semibold sm:block">Visual editor</span>
        <label className="relative">
          <span className="sr-only">Page</span>
          <select value={path} onChange={(e) => go(e.target.value)} className="h-9 appearance-none rounded-full bg-graphite pl-4 pr-9 text-sm outline-none">
            {/* TailorX pages live on their own domain and are not text-editable here */}
            {SEO_PAGES.filter((s) => !s.brand).map((s) => (
              <option key={s.key} value={s.path}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </label>
        <div className="mx-auto flex items-center gap-1 rounded-full bg-graphite p-1">
          {DEVICES.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setDevice(id)} aria-label={label} title={label} className={cn("flex size-8 items-center justify-center rounded-full transition-colors", device === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-primary")}>
              <Icon className="size-4" />
            </button>
          ))}
        </div>
        {dirty && <span className="hidden text-xs text-primary md:block">Unpublished changes</span>}
        <button onClick={discard} disabled={!dirty} className={cn(btnGhost, "!px-3 !py-2 disabled:opacity-30")} title="Discard changes">
          <Undo2 className="size-4" />
          <span className="hidden md:inline">Discard</span>
        </button>
        <button onClick={save} disabled={!dirty || busy} className={cn(btnPrimary, "!py-2 disabled:opacity-40")}>
          <Check className="size-4" /> {busy ? "Publishing…" : "Save & publish"}
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1">
        {/* navigator */}
        <aside className="hidden w-64 shrink-0 flex-col bg-charcoal/60 lg:flex">
          <p className="px-4 pb-2 pt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Navigator</p>
          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-4" data-lenis-prevent>
            {keys.length === 0 && <p className="px-2 text-sm text-muted-foreground">{loaded ? "Nothing editable here yet." : "Loading page…"}</p>}
            {keys.map((k) => (
              <button
                key={k}
                onClick={() => {
                  setSelected(k);
                  setTab("element");
                  post({ type: "nx-focus", key: k });
                }}
                className={cn("block w-full rounded-xl px-3 py-2 text-left text-sm transition-colors", selected === k ? "bg-primary text-primary-foreground" : "hover:bg-graphite")}
              >
                <span className="block font-medium">{FIELD_MAP[k]?.label ?? k}</span>
                <span className={cn("block truncate text-xs", selected === k ? "text-primary-foreground/70" : "text-muted-foreground")}>{cfgNow ? textOf(cfgNow, k).replace(/[*~]/g, "").replace(/\n/g, " / ") : ""}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* canvas */}
        <div className="relative min-w-0 flex-1 overflow-auto bg-[#050505] p-0 sm:p-4" data-lenis-prevent>
          <div className={cn("mx-auto h-full overflow-hidden bg-ink transition-[width] duration-500 ease-[var(--ease-expo)] sm:rounded-2xl", device !== "desktop" && "shadow-[0_0_0_1px_#262626]")} style={{ width: device_.w, maxWidth: "100%" }}>
            {base && <iframe ref={frame} key={path} title="Website preview" src={`${path}?nx-edit=1`} onLoad={() => post({ type: "nx-ping" })} className="size-full border-0" />}
          </div>
          {!selected && loaded && (
            <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
              <span className="flex items-center gap-2 rounded-full bg-charcoal/95 px-4 py-2 text-sm text-muted-foreground shadow-xl">
                <MousePointerClick className="size-4 text-primary" /> Click any text on the page to edit it
              </span>
            </div>
          )}
        </div>

        {/* inspector */}
        <aside className="flex w-80 shrink-0 flex-col bg-charcoal max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-10 max-lg:h-[46%] max-lg:w-auto max-lg:rounded-t-3xl max-lg:shadow-[0_-30px_60px_-20px_rgb(0_0_0/0.9)]">
          <div className="flex gap-1 p-3">
            {([["element", "Element"], ["page", "Page SEO"]] as const).map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} className={cn("flex-1 rounded-full px-3 py-2 text-sm font-medium transition-colors", tab === id ? "bg-graphite text-foreground" : "text-muted-foreground hover:text-primary")}>
                {label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-5" data-lenis-prevent>
            {tab === "element" &&
              (sel && selected ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{sel.label}</p>
                      <p className="text-xs text-muted-foreground">{sel.kind === "heading" ? "Heading" : sel.kind === "line" ? "Button / label" : sel.kind === "image" ? "Photo" : "Paragraph"}</p>
                    </div>
                    {changed && (
                      <button onClick={() => restore(selected)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary">
                        <RotateCcw className="size-3" /> Original
                      </button>
                    )}
                  </div>
                  {sel.kind === "image" ? (
                    <ImageField label="" value={value} onChange={(v) => edit(selected, v)} hint="Upload a photo or paste an image URL. Best 800 × 1000." />
                  ) : sel.kind === "line" ? (
                    <input className={inp} value={value} onChange={(e) => edit(selected, e.target.value)} autoFocus />
                  ) : (
                    <textarea rows={sel.kind === "heading" ? Math.max(3, value.split("\n").length + 1) : 8} className={cn(inp, "resize-y")} value={value} onChange={(e) => edit(selected, e.target.value)} autoFocus />
                  )}
                  {sel.kind === "heading" && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Each line is one row of the heading. <b className="text-foreground">*word*</b> makes a word the light accent style, <b className="text-foreground">~words~</b> dims them.
                    </p>
                  )}
                </>
              ) : (
                <div className="rounded-2xl bg-graphite/60 p-4 text-sm text-muted-foreground">
                  <MousePointerClick className="mb-2 size-5 text-primary" />
                  Select text on the page, or pick it from the Navigator, to edit it here. Changes show instantly; nothing goes live until you press <b className="text-foreground">Save &amp; publish</b>.
                </div>
              ))}

            {tab === "page" && p && (
              <>
                <div>
                  <div className="flex items-center justify-between">
                    <Label>Meta title</Label>
                    <span className={cn("text-xs", p.title.length > 60 ? "text-destructive" : "text-muted-foreground")}>{p.title.length}/60</span>
                  </div>
                  <input className={inp} value={p.title} onChange={(e) => setP({ title: e.target.value })} />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <Label>Meta description</Label>
                    <span className={cn("text-xs", p.description.length > 160 ? "text-destructive" : "text-muted-foreground")}>{p.description.length}/160</span>
                  </div>
                  <textarea rows={4} className={cn(inp, "resize-y")} value={p.description} onChange={(e) => setP({ description: e.target.value })} />
                </div>
                <ImageField label="Social thumbnail" value={p.ogImage} onChange={(v) => setP({ ogImage: v })} hint="1200 × 630 works best." />
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" checked={p.noindex} onChange={(e) => setP({ noindex: e.target.checked })} className="size-4 accent-[#F5ED00]" />
                  Hide this page from search engines
                </label>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
