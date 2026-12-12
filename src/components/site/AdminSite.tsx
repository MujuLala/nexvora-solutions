"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Check, Eraser, Plus, RotateCcw, Trash2, Upload } from "lucide-react";
import { FAQS } from "@/lib/site";
import { FIELDS, PAGE_LABELS, SEO_PAGES, parseLine, textOf, type NavLink, type SiteConfig } from "@/lib/content";
import { api, btnGhost, btnPrimary, Card, fail, inp, Label, Section, Switch } from "./admin-ui";
import { cn } from "@/lib/utils";

/* ───────── shared: load + save the whole site config ───────── */
function useSiteConfig() {
  const [cfg, setCfg] = useState<SiteConfig | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api<{ site: SiteConfig }>("site").then((r) => setCfg(r.site)).catch(fail);
  }, []);
  const save = async (next: SiteConfig = cfg!) => {
    setBusy(true);
    try {
      await api("site", { method: "PUT", body: next });
      setCfg(next);
      toast.success("Saved. The website is updated.");
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  return { cfg, setCfg, save, busy };
}

const SaveBar = ({ busy, onSave, label = "Save changes" }: { busy: boolean; onSave: () => void; label?: string }) => (
  <div className="sticky bottom-4 z-20 mt-6 flex justify-end">
    <button className={cn(btnPrimary, "px-7 py-3 shadow-[0_20px_50px_-15px_rgb(0_0_0/0.9)]")} disabled={busy} onClick={onSave}>
      <Check className="size-4" /> {busy ? "Saving…" : label}
    </button>
  </div>
);

/** Image field: URL box + upload (rasters are converted to WebP on the server). */
export function ImageField({ label, value, onChange, kind, hint, svg }: { label: string; value: string; onChange: (v: string) => void; kind?: "logo"; hint?: string; svg?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (file: File) => {
    const form = new FormData();
    form.set("file", file);
    if (kind) form.set("kind", kind);
    setBusy(true);
    try {
      const r = await api<{ url: string; saved: number }>("upload", { form });
      onChange(r.url);
      if (r.saved > 2048) toast.success(`Uploaded. Optimised, ${Math.round(r.saved / 1024)} KB smaller.`);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        {value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-14 w-20 shrink-0 rounded-xl bg-graphite object-contain p-1.5" />
        )}
        <input className={inp} placeholder="Image URL or upload" value={value} onChange={(e) => onChange(e.target.value)} />
        <input ref={input} type="file" accept={svg ? "image/svg+xml,image/png,image/jpeg,image/webp" : "image/png,image/jpeg,image/webp,image/avif,image/gif"} hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <button type="button" className={btnGhost} disabled={busy} onClick={() => input.current?.click()}>
          <Upload className="size-4" /> {busy ? "…" : "Upload"}
        </button>
        {value && (
          <button type="button" className={btnGhost} onClick={() => onChange("")} aria-label="Remove image">
            <Eraser className="size-4" />
          </button>
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/* ───────── links editor (menu / footer) ───────── */
function LinksEditor({ links, onChange, allowMega }: { links: NavLink[]; onChange: (l: NavLink[]) => void; allowMega?: boolean }) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= links.length) return;
    const n = links.slice();
    [n[i], n[j]] = [n[j]!, n[i]!];
    onChange(n);
  };
  const set = (i: number, patch: Partial<NavLink>) => onChange(links.map((l, k) => (k === i ? { ...l, ...patch } : l)));
  return (
    <div className="space-y-2">
      {links.map((l, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 max-sm:grid-cols-1">
          <input className={inp} value={l.label} onChange={(e) => set(i, { label: e.target.value })} placeholder="Label" aria-label="Link label" />
          <input className={inp} value={l.href} onChange={(e) => set(i, { href: e.target.value })} placeholder="/page or /#section or https://…" aria-label="Link address" />
          <div className="flex items-center gap-1">
            {allowMega && (
              <button type="button" onClick={() => set(i, { mega: !l.mega })} title="Open the Services mega menu on hover" className={cn("rounded-full px-3 py-2 text-xs font-semibold", l.mega ? "bg-primary text-primary-foreground" : "bg-graphite text-muted-foreground")}>
                Mega
              </button>
            )}
            <button type="button" className="flex size-9 items-center justify-center rounded-full bg-graphite hover:bg-[#2a2a2a]" onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="size-4" /></button>
            <button type="button" className="flex size-9 items-center justify-center rounded-full bg-graphite hover:bg-[#2a2a2a]" onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="size-4" /></button>
            <button type="button" className="flex size-9 items-center justify-center rounded-full bg-graphite text-destructive hover:bg-[#2a2a2a]" onClick={() => onChange(links.filter((_, k) => k !== i))} aria-label="Remove link"><Trash2 className="size-4" /></button>
          </div>
        </div>
      ))}
      <button type="button" className={btnGhost} onClick={() => onChange([...links, { label: "New link", href: "/" }])}><Plus className="size-4" /> Add link</button>
    </div>
  );
}

/* ───────── CONTENT: every page's text, menu, business details, FAQ ───────── */
export function ContentTab() {
  const { cfg, setCfg, save, busy } = useSiteConfig();
  const [page, setPage] = useState("home");
  if (!cfg) return <Card><p className="text-sm text-muted-foreground">Loading…</p></Card>;

  const groups = [...Object.keys(PAGE_LABELS), "menu", "business", "faq"];
  const label = (g: string) => PAGE_LABELS[g] ?? ({ menu: "Menu & footer links", business: "Business details", faq: "FAQ" } as Record<string, string>)[g]!;
  const setText = (key: string, v: string) => setCfg({ ...cfg, text: { ...cfg.text, [key]: v } });
  const resetText = (key: string) => {
    const t = { ...cfg.text };
    delete t[key];
    setCfg({ ...cfg, text: t });
  };
  const biz = (k: keyof SiteConfig["business"], v: string) => setCfg({ ...cfg, business: { ...cfg.business, [k]: v } });
  const faqs = cfg.faqs.length ? cfg.faqs : FAQS.map(([q, a]) => ({ q, a }));

  return (
    <div className="space-y-5">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Page to edit">
        {groups.map((g) => (
          <button key={g} role="tab" aria-selected={page === g} onClick={() => setPage(g)} className={cn("shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-colors", page === g ? "bg-primary text-primary-foreground" : "bg-charcoal text-muted-foreground hover:text-primary")}>
            {label(g)}
          </button>
        ))}
      </div>

      {PAGE_LABELS[page] && (
        <Section title={label(page)} hint="Change the words on this page. Leave a box as it is to keep the original wording.">
          <div className="space-y-5">
            {FIELDS.filter((f) => f.page === page).map((f) => {
              const v = textOf(cfg, f.key);
              const changed = !!cfg.text[f.key]?.trim() && cfg.text[f.key] !== f.def;
              return (
                <div key={f.key}>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <Label>{f.label}</Label>
                    {changed && (
                      <button type="button" onClick={() => resetText(f.key)} className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary">
                        <RotateCcw className="size-3" /> Restore original
                      </button>
                    )}
                  </div>
                  {f.kind === "image" ? (
                    <ImageField label="" value={v} onChange={(x) => setText(f.key, x)} hint="Portrait photo, best 800 × 1000. Uploads are converted to WebP automatically." />
                  ) : f.kind === "line" ? (
                    <input className={inp} value={v} onChange={(e) => setText(f.key, e.target.value)} />
                  ) : (
                    <textarea rows={f.kind === "heading" ? Math.max(2, v.split("\n").length) : 4} className={cn(inp, "resize-y")} value={v} onChange={(e) => setText(f.key, e.target.value)} />
                  )}
                  {f.kind === "heading" && (
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      One line per row. Put <b className="text-foreground">*stars*</b> around a word to make it the light accent style and <b className="text-foreground">~tildes~</b> around words to dim them. Preview:{" "}
                      <span className="text-foreground">
                        {v.split("\n").map((row, i) => (
                          <span key={i}>
                            {i > 0 && " / "}
                            {parseLine(row).map((p, j) => (
                              <span key={j} className={cn(p.tone === "accent" && "italic text-primary", p.tone === "muted" && "text-muted-foreground")}>{p.text}</span>
                            ))}
                          </span>
                        ))}
                      </span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {page === "menu" && (
        <>
          <Section title="Main menu" hint="Top navigation and mobile menu. Use /#process style links to scroll to a section on the homepage.">
            <LinksEditor links={cfg.nav} onChange={(nav) => setCfg({ ...cfg, nav })} allowMega />
          </Section>
          <Section title="Extra footer links" hint="Shown under “Navigate” in the footer, after the main menu links.">
            <LinksEditor links={cfg.footerLinks} onChange={(footerLinks) => setCfg({ ...cfg, footerLinks })} />
          </Section>
        </>
      )}

      {page === "business" && (
        <Section title="Business details" hint="Used in the header, footer, contact page and search-engine schema.">
          <div className="grid gap-4 md:grid-cols-2">
            <div><Label>Phone (for tap-to-call, digits and +)</Label><input className={inp} value={cfg.business.phone} onChange={(e) => biz("phone", e.target.value)} /></div>
            <div><Label>Phone (as shown)</Label><input className={inp} value={cfg.business.phoneDisplay} onChange={(e) => biz("phoneDisplay", e.target.value)} /></div>
            <div><Label>Email</Label><input className={inp} value={cfg.business.email} onChange={(e) => biz("email", e.target.value)} /></div>
            <div><Label>WhatsApp link</Label><input className={inp} value={cfg.business.whatsapp} onChange={(e) => biz("whatsapp", e.target.value)} placeholder="https://wa.me/923111141995" /></div>
            <div className="md:col-span-2"><Label>Address (footer and contact page)</Label><textarea rows={3} className={cn(inp, "resize-y")} value={cfg.business.address} onChange={(e) => biz("address", e.target.value)} /></div>
          </div>
        </Section>
      )}

      {page === "faq" && (
        <Section title="Frequently asked questions" hint="Shown on the homepage and sent to Google as FAQ rich results." action={<button className={btnGhost} onClick={() => setCfg({ ...cfg, faqs: [...faqs, { q: "New question?", a: "Answer." }] })}><Plus className="size-4" /> Add question</button>}>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div key={i} className="space-y-2 rounded-2xl bg-graphite/60 p-4">
                <input className={inp} value={f.q} onChange={(e) => setCfg({ ...cfg, faqs: faqs.map((x, k) => (k === i ? { ...x, q: e.target.value } : x)) })} aria-label="Question" />
                <textarea rows={3} className={cn(inp, "resize-y")} value={f.a} onChange={(e) => setCfg({ ...cfg, faqs: faqs.map((x, k) => (k === i ? { ...x, a: e.target.value } : x)) })} aria-label="Answer" />
                <button className="flex items-center gap-1.5 text-xs text-destructive" onClick={() => setCfg({ ...cfg, faqs: faqs.filter((_, k) => k !== i) })}><Trash2 className="size-3" /> Remove</button>
              </div>
            ))}
          </div>
        </Section>
      )}

      <SaveBar busy={busy} onSave={() => save()} />
    </div>
  );
}

/* ───────── SEO: meta, social thumbnails, schema ───────── */
const Counter = ({ n, max }: { n: number; max: number }) => <span className={cn("text-xs", n > max ? "text-destructive" : "text-muted-foreground")}>{n}/{max}</span>;

export function SeoTab() {
  const { cfg, setCfg, save, busy } = useSiteConfig();
  const [page, setPage] = useState("home");
  if (!cfg) return <Card><p className="text-sm text-muted-foreground">Loading…</p></Card>;

  const p = cfg.seo.pages[page]!;
  const setPage_ = (patch: Partial<typeof p>) => setCfg({ ...cfg, seo: { ...cfg.seo, pages: { ...cfg.seo.pages, [page]: { ...p, ...patch } } } });
  const setSeo = (patch: Partial<SiteConfig["seo"]>) => setCfg({ ...cfg, seo: { ...cfg.seo, ...patch } });
  const path = SEO_PAGES.find((x) => x.key === page)!.path;
  // TailorX pages live on their own domain and use their title exactly as typed (no Nexvora template)
  const tailorx = SEO_PAGES.find((x) => x.key === page)!.brand === "tailorx";
  const shownHost = tailorx ? path.replace(/^https?:\/\//, "").replace(/\/$/, "") : `nexvorasolutions.tech${path === "/" ? "" : path}`;
  const shownTitle = tailorx || p.title.toLowerCase().includes("nexvora") ? p.title : cfg.seo.titleTemplate.replace("%s", p.title);
  const apps = cfg.apps;
  const setApps = (patch: Partial<SiteConfig["apps"]>) => setCfg({ ...cfg, apps: { ...apps, ...patch } });
  const image = p.ogImage || (tailorx ? "/tailorx/og.jpg" : cfg.seo.defaultOgImage);
  let schemaState: ReactNode = <span className="text-xs text-muted-foreground">Empty (optional)</span>;
  if (cfg.seo.customSchema.trim()) {
    try {
      JSON.parse(cfg.seo.customSchema);
      schemaState = <span className="text-xs text-emerald-400">Valid JSON</span>;
    } catch {
      schemaState = <span className="text-xs text-destructive">Not valid JSON yet</span>;
    }
  }

  return (
    <div className="space-y-5">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Page SEO">
        {SEO_PAGES.map((s) => (
          <button key={s.key} role="tab" aria-selected={page === s.key} onClick={() => setPage(s.key)} className={cn("shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-colors", page === s.key ? "bg-primary text-primary-foreground" : "bg-charcoal text-muted-foreground hover:text-primary")}>
            {s.label}
          </button>
        ))}
      </div>

      {tailorx ? (
        <Section title="TailorX app links" hint="Where every “Get the app” button on the TailorX pages goes, and the download link in Google's app data. Leave empty to download the Android APK instead.">
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <Label>Google Play link</Label>
              <input className={inp} value={apps.tailorxPlayStore} placeholder="https://play.google.com/store/apps/details?id=…" onChange={(e) => setApps({ tailorxPlayStore: e.target.value.trim() })} />
            </div>
            <div>
              <Label>App Store link (optional)</Label>
              <input className={inp} value={apps.tailorxAppStore} placeholder="https://apps.apple.com/…" onChange={(e) => setApps({ tailorxAppStore: e.target.value.trim() })} />
            </div>
          </div>
        </Section>
      ) : null}

      <Section title="Meta Pixel (Facebook & Instagram ads)" hint="Paste the Pixel ID from Meta Events Manager (numbers only), then Save. Every page view is counted, and each sent quote form (/get-quote) is counted as a Lead. It loads only for visitors who accept cookies. Leave empty to turn it off.">
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <Label>Pixel ID</Label>
            <input className={inp} inputMode="numeric" value={cfg.tracking.metaPixelId} placeholder="e.g. 123456789012345" onChange={(e) => setCfg({ ...cfg, tracking: { metaPixelId: e.target.value.replace(/D/g, "").slice(0, 20) } })} />
          </div>
          <p className="self-end pb-3 text-sm text-muted-foreground">{cfg.tracking.metaPixelId ? "On: the pixel is added to the website after you save." : "Off: no pixel on the website."}</p>
        </div>
      </Section>

      <Section title={`${SEO_PAGES.find((x) => x.key === page)!.label}: meta tags`} hint="What Google shows in results and what appears when the page is shared on WhatsApp, Facebook, LinkedIn or X.">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between"><Label>Meta title</Label><Counter n={p.title.length} max={60} /></div>
              <input className={inp} value={p.title} onChange={(e) => setPage_({ title: e.target.value })} />
            </div>
            <div>
              <div className="flex items-center justify-between"><Label>Meta description</Label><Counter n={p.description.length} max={160} /></div>
              <textarea rows={4} className={cn(inp, "resize-y")} value={p.description} onChange={(e) => setPage_({ description: e.target.value })} />
            </div>
            <ImageField label="Social thumbnail (Open Graph image)" value={p.ogImage} onChange={(v) => setPage_({ ogImage: v })} hint="Best size 1200 × 630. Leave empty to use the default image below." />
            <Switch on={p.noindex} onChange={(v) => setPage_({ noindex: v })} label="Hide this page from search engines (noindex)" />
          </div>
          <div className="space-y-4">
            <div>
              <Label>Google preview</Label>
              <div className="rounded-2xl bg-ink p-4">
                <p className="truncate text-xs text-muted-foreground">{shownHost}</p>
                <p className="mt-1 text-lg leading-snug text-[#8ab4f8]">{shownTitle || "Title"}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.description || "Description"}</p>
              </div>
            </div>
            <div>
              <Label>Social share preview</Label>
              <div className="overflow-hidden rounded-2xl bg-ink">
                <div className="flex aspect-[1.91/1] items-center justify-center bg-graphite">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="text-xs text-muted-foreground">Default logo image is used</span>
                  )}
                </div>
                <div className="p-3">
                  <p className="text-[0.7rem] uppercase tracking-wide text-muted-foreground">{tailorx ? "tailorx.nexvorasolutions.tech" : "nexvorasolutions.tech"}</p>
                  <p className="truncate font-medium">{shownTitle}</p>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Site-wide SEO" hint="Applies to every page unless a page overrides it.">
        <div className="grid gap-4 md:grid-cols-2">
          <div><Label>Site name</Label><input className={inp} value={cfg.seo.siteName} onChange={(e) => setSeo({ siteName: e.target.value })} /></div>
          <div><Label>Title template (%s = page title)</Label><input className={inp} value={cfg.seo.titleTemplate} onChange={(e) => setSeo({ titleTemplate: e.target.value })} /></div>
          <div className="md:col-span-2"><ImageField label="Default social thumbnail" value={cfg.seo.defaultOgImage} onChange={(v) => setSeo({ defaultOgImage: v })} hint="Used on every page that has no thumbnail of its own. 1200 × 630 works best." /></div>
          <div><Label>X / Twitter handle</Label><input className={inp} value={cfg.seo.twitterHandle} onChange={(e) => setSeo({ twitterHandle: e.target.value })} placeholder="@nexvora" /></div>
          <div><Label>Price range (schema)</Label><input className={inp} value={cfg.seo.priceRange} onChange={(e) => setSeo({ priceRange: e.target.value })} placeholder="$$" /></div>
          <div className="md:col-span-2"><Label>Keywords (comma separated)</Label><textarea rows={3} className={cn(inp, "resize-y")} value={cfg.seo.keywords} onChange={(e) => setSeo({ keywords: e.target.value })} /></div>
          <div className="md:col-span-2">
            <Label>Social profiles (one URL per line, added to schema as sameAs)</Label>
            <textarea rows={3} className={cn(inp, "resize-y")} value={cfg.seo.sameAs.join("\n")} onChange={(e) => setSeo({ sameAs: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })} placeholder={"https://www.linkedin.com/company/…\nhttps://www.facebook.com/…"} />
          </div>
        </div>
      </Section>

      <Section title="Schema (structured data)" hint="Added automatically: Organization, LocalBusiness and WebSite on every page, FAQPage on the homepage, BreadcrumbList on inner pages, ItemList on the portfolio and CreativeWork on each case study.">
        <div className="flex items-center justify-between"><Label>Extra JSON-LD for every page (optional)</Label>{schemaState}</div>
        <textarea rows={8} spellCheck={false} className={cn(inp, "resize-y font-mono text-xs")} value={cfg.seo.customSchema} onChange={(e) => setSeo({ customSchema: e.target.value })} placeholder={'{\n  "@context": "https://schema.org",\n  "@type": "Service",\n  "name": "…"\n}'} />
      </Section>

      <SaveBar busy={busy} onSave={() => save()} />
    </div>
  );
}

/* ───────── BRANDING: logo + favicon ───────── */
export function BrandingTab() {
  const { cfg, setCfg, save, busy } = useSiteConfig();
  if (!cfg) return <Card><p className="text-sm text-muted-foreground">Loading…</p></Card>;
  return (
    <div className="space-y-5">
      <Section title="Logo" hint="Shown in the header, footer, dashboard and mobile menu. SVG is best (sharp at every size). Leave empty to keep the built-in Nexvora wordmark.">
        <ImageField label="Logo file" kind="logo" svg value={cfg.logoUrl} onChange={(v) => setCfg({ ...cfg, logoUrl: v })} hint="SVG, PNG or WebP with a transparent background. PNG/JPG uploads are converted to WebP automatically." />
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[{ bg: "bg-ink", name: "On dark" }, { bg: "bg-white", name: "On light" }].map((b) => (
            <div key={b.name} className={cn("flex h-28 items-center justify-center rounded-2xl p-6", b.bg)}>
              {cfg.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cfg.logoUrl} alt="Logo preview" className="max-h-full max-w-[220px] object-contain" />
              ) : (
                <span className={cn("text-sm", b.bg === "bg-white" ? "text-black/60" : "text-muted-foreground")}>Built-in wordmark ({b.name.toLowerCase()})</span>
              )}
            </div>
          ))}
        </div>
      </Section>
      <Section title="Favicon" hint="The small icon in the browser tab. Square PNG, WebP or SVG, at least 192 × 192.">
        <ImageField label="Favicon" kind="logo" svg value={cfg.faviconUrl} onChange={(v) => setCfg({ ...cfg, faviconUrl: v })} />
      </Section>
      <SaveBar busy={busy} onSave={() => save()} />
    </div>
  );
}

/* ───────── PERFORMANCE: cache ───────── */
export function CacheCard() {
  const [busy, setBusy] = useState(false);
  const clear = async () => {
    setBusy(true);
    try {
      const r = await api<{ images: number }>("cache", { method: "POST", body: {} });
      toast.success(r.images ? `Cache cleared (${r.images} cached images removed). Pages rebuild on the next visit.` : "Cache cleared. Pages rebuild on the next visit.");
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section title="Cache" hint="Edits in the dashboard already refresh the site. Use this if a visitor still sees an old version, or after replacing files on the server.">
      <ul className="mb-5 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        <li>Rebuilds every page and menu from the saved content.</li>
        <li>Deletes the optimised image cache (images are re-optimised to WebP/AVIF on demand).</li>
        <li>Nothing you wrote is deleted: leads, portfolio, content and uploads stay as they are.</li>
      </ul>
      <button className={btnPrimary} disabled={busy} onClick={clear}><Eraser className="size-4" /> {busy ? "Clearing…" : "Clear cache now"}</button>
    </Section>
  );
}
