"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Globe2, Laptop, MapPin, MousePointerClick, RefreshCw, Smartphone, Tablet, UserRound, Users } from "lucide-react";
import { api, fail, btnGhost, Card, Modal, Section } from "./admin-ui";
import { cn } from "@/lib/utils";

/* ───────── types (mirror lib/server/analytics.ts) ───────── */
type Count = { name: string; count: number };
type Page = { ts: string; path: string; host: string; ref: string };
type VisitorRow = { key: string; name: string; email: string; first: string; last: string; views: number; sessions: number; ip: string; country: string; city: string; device: "desktop" | "mobile" | "tablet"; browser: string; os: string; ref: string; pages: Page[] };
type Recent = { ts: string; key: string; name: string; path: string; host: string; ip: string; country: string; city: string; device: string; browser: string; ref: string };
type Data = {
  days: number;
  generatedAt: string;
  totals: { visitors: number; views: number; sessions: number; live: number; identified: number };
  daily: { date: string; views: number; visitors: number }[];
  pages: (Count & { visitors: number })[];
  countries: Count[];
  cities: Count[];
  referrers: Count[];
  devices: Count[];
  browsers: Count[];
  systems: Count[];
  live: { key: string; name: string; path: string; country: string; city: string }[];
  visitors: VisitorRow[];
  recent: Recent[];
};

/* ───────── helpers ───────── */
const names = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
const countryName = (c: string) => (!c || c === "??" ? "Unknown" : (names?.of(c) ?? c));
const flag = (c: string) => (/^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65)) : "🌐");
const ago = (iso: string, now = Date.now()) => {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 45) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
};
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const who = (v: { name: string; key: string }) => v.name || `Visitor ${v.key.replace(/^[av]-/, "").slice(0, 4).toUpperCase()}`;
const place = (city: string, country: string) => [city, country && countryName(country)].filter(Boolean).join(", ") || "Unknown location";
const DeviceIcon = ({ d, className }: { d: string; className?: string }) => (d === "mobile" ? <Smartphone className={className} /> : d === "tablet" ? <Tablet className={className} /> : <Laptop className={className} />);

function Bars({ rows, fmt = (n: string) => n, sub }: { rows: Count[]; fmt?: (n: string) => string; sub?: (r: Count) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  if (!rows.length) return <p className="text-sm text-muted-foreground">No data yet.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{fmt(r.name)}</span>
            <span className="shrink-0 tabular-nums text-muted-foreground">{sub ? sub(r) : r.count}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-graphite">
            <div className="h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${(r.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ───────── tab ───────── */
export function AnalyticsTab() {
  const [days, setDays] = useState(7);
  const [d, setD] = useState<Data | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<VisitorRow | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(
    async (quiet = false) => {
      if (!quiet) setBusy(true);
      try {
        setD(await api<Data>(`analytics?days=${days}`));
        setNow(Date.now());
      } catch (e) {
        if (!quiet) fail(e);
      } finally {
        setBusy(false);
      }
    },
    [days],
  );
  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(true), 15000); // live: refreshes itself
    return () => window.clearInterval(t);
  }, [load]);

  const maxDay = useMemo(() => Math.max(1, ...(d?.daily.map((x) => x.views) ?? [1])), [d]);
  if (!d) return <Card><p className="text-sm text-muted-foreground">Loading visitors…</p></Card>;
  const t = d.totals;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[1, 7, 30, 90].map((n) => (
            <button key={n} onClick={() => setDays(n)} className={cn("rounded-full px-4 py-2 text-sm font-medium transition-colors", days === n ? "bg-primary text-primary-foreground" : "bg-charcoal text-muted-foreground hover:text-primary")}>
              {n === 1 ? "Today" : `${n} days`}
            </button>
          ))}
        </div>
        <button onClick={() => load()} className={btnGhost} disabled={busy}>
          <RefreshCw className={cn("size-4", busy && "animate-spin")} /> Refresh
        </button>
      </div>

      {/* totals */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Visitors", value: t.visitors, icon: Users, note: `${t.sessions} visits` },
          { label: "Page views", value: t.views, icon: MousePointerClick, note: t.visitors ? `${(t.views / t.visitors).toFixed(1)} pages per visitor` : "" },
          { label: "On the site now", value: t.live, icon: Globe2, note: "active in the last 5 minutes", live: true },
          { label: "Known by name", value: t.identified, icon: UserRound, note: "sent a form after accepting cookies" },
        ].map((c) => (
          <Card key={c.label} className="!p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">{c.label}</span>
              <span className="relative">
                <c.icon className="size-4" />
                {c.live && t.live > 0 && <span className="absolute -right-1 -top-1 size-2 animate-pulse rounded-full bg-[#4ade80]" />}
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums">{c.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
          </Card>
        ))}
      </div>

      {/* who is here now */}
      {d.live.length > 0 && (
        <Card className="!p-5">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><span className="size-2 animate-pulse rounded-full bg-[#4ade80]" /> On the site right now</p>
          <ul className="flex flex-wrap gap-2">
            {d.live.map((l) => (
              <li key={l.key} className="flex items-center gap-2 rounded-full bg-graphite px-3 py-1.5 text-sm">
                <span>{flag(l.country)}</span>
                <span className="font-medium">{who(l)}</span>
                <span className="text-muted-foreground">on {l.path}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* per day */}
      <Section title="Visits per day" hint="Page views per day. Point at a bar for the exact views and visitors.">
        <div className="flex h-44 items-end gap-1.5 sm:gap-2" role="img" aria-label="Page views per day">
          {d.daily.map((x) => (
            <div key={x.date} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2" title={`${x.date}: ${x.views} views, ${x.visitors} visitors`}>
              <span className="text-[10px] tabular-nums text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">{x.views}</span>
              <div className="w-full rounded-t-lg bg-primary/80 transition-all duration-700 group-hover:bg-primary" style={{ height: `${Math.max(x.views ? 6 : 2, (x.views / maxDay) * 100)}%` }} />
              <span className="w-full truncate text-center text-[10px] text-muted-foreground">{d.days <= 14 ? new Date(x.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric" }) : x.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Pages visited" hint="Which pages people open, and how many different visitors each one had.">
          <Bars rows={d.pages} sub={(r) => `${r.count} views · ${d.pages.find((p) => p.name === r.name)?.visitors ?? 0} visitors`} />
        </Section>
        <Section title="Where visitors come from" hint="Country of the visitor, taken from their IP address.">
          <Bars rows={d.countries} fmt={(n) => `${flag(n)}  ${countryName(n)}`} />
        </Section>
        <Section title="Cities">
          <Bars rows={d.cities} fmt={(n) => n} />
        </Section>
        <Section title="How they found you" hint="The website a visitor came from. Direct means typed address, bookmark or an app.">
          <Bars rows={d.referrers} />
        </Section>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Section title="Devices"><Bars rows={d.devices} fmt={(n) => n[0]!.toUpperCase() + n.slice(1)} /></Section>
        <Section title="Browsers"><Bars rows={d.browsers} /></Section>
        <Section title="Systems"><Bars rows={d.systems} /></Section>
      </div>

      {/* visitors */}
      <Section title="Visitors" hint="Open a visitor to see every page they viewed, their IP address and where they came from.">
        {d.visitors.length === 0 ? (
          <p className="text-sm text-muted-foreground">No visits recorded yet. They appear here a moment after someone opens a page.</p>
        ) : (
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="px-2 pb-3 font-medium">Visitor</th>
                  <th className="px-2 pb-3 font-medium">Location</th>
                  <th className="px-2 pb-3 font-medium">Device</th>
                  <th className="px-2 pb-3 font-medium">Pages</th>
                  <th className="px-2 pb-3 font-medium">Last seen</th>
                </tr>
              </thead>
              <tbody>
                {d.visitors.map((v) => (
                  <tr key={v.key} onClick={() => setOpen(v)} className="cursor-pointer rounded-2xl transition-colors hover:bg-graphite/60">
                    <td className="rounded-l-2xl px-2 py-3">
                      <span className="font-medium">{who(v)}</span>
                      {v.name ? <span className="block text-xs text-muted-foreground">{v.email}</span> : <span className="block text-xs text-muted-foreground">{v.ip}</span>}
                    </td>
                    <td className="px-2 py-3"><span className="mr-1.5">{flag(v.country)}</span>{place(v.city, v.country)}</td>
                    <td className="px-2 py-3"><span className="inline-flex items-center gap-1.5"><DeviceIcon d={v.device} className="size-4 text-muted-foreground" />{v.browser}</span></td>
                    <td className="px-2 py-3 tabular-nums">{v.views}</td>
                    <td className="rounded-r-2xl px-2 py-3 text-muted-foreground">{ago(v.last, now)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* live feed */}
      <Section title="Latest activity" hint="Every page view as it happens.">
        <ul className="space-y-1">
          {d.recent.map((r, i) => (
            <li key={`${r.ts}-${i}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl px-3 py-2.5 text-sm odd:bg-graphite/40">
              <span className="w-20 shrink-0 text-xs text-muted-foreground">{ago(r.ts, now)}</span>
              <span className="min-w-0 flex-1 truncate"><b className="font-medium">{who(r)}</b> opened <span className="text-primary">{r.path}</span>{r.host.startsWith("tailorx") ? <span className="ml-1.5 rounded-full bg-graphite px-2 py-0.5 text-[10px] text-muted-foreground">TailorX</span> : null}</span>
              <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" />{flag(r.country)} {place(r.city, r.country)} · {r.ip}</span>
            </li>
          ))}
          {d.recent.length === 0 && <li className="text-sm text-muted-foreground">Nothing yet.</li>}
        </ul>
      </Section>

      <p className="px-2 text-xs leading-relaxed text-muted-foreground">
        Page views are counted by the site itself, without any outside tracking script. Location comes from the visitor&apos;s IP address via the host (Vercel or Cloudflare), so it is the city of their internet provider, not an exact address. A visitor&apos;s name appears only after they send a form and had accepted cookies. Bots, the dashboard and the editor preview are not counted. Details older than 180 days are removed.
      </p>

      {open && (
        <Modal title={who(open)} onClose={() => setOpen(null)} wide>
          <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            {[
              ["Name", open.name || "Not known (has not sent a form)"],
              ["Email", open.email || "-"],
              ["IP address", open.ip],
              ["Location", `${flag(open.country)} ${place(open.city, open.country)}`],
              ["Device", `${open.device[0]!.toUpperCase()}${open.device.slice(1)} · ${open.browser} on ${open.os}`],
              ["Came from", open.ref || "Direct"],
              ["First seen", when(open.first)],
              ["Last seen", `${when(open.last)} (${ago(open.last, now)})`],
              ["Visits / page views", `${open.sessions} / ${open.views}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 sm:block">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="break-words font-medium sm:mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>
          <h4 className="mb-3 mt-8 text-sm font-semibold">Pages viewed, newest first</h4>
          <ol className="space-y-1.5">
            {open.pages.map((p, i) => (
              <li key={i} className="flex items-center gap-4 rounded-xl bg-graphite/50 px-4 py-2.5 text-sm">
                <span className="w-32 shrink-0 text-xs text-muted-foreground">{when(p.ts)}</span>
                <span className="min-w-0 flex-1 truncate text-primary">{p.path}</span>
                {p.ref && <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">from {p.ref}</span>}
              </li>
            ))}
          </ol>
        </Modal>
      )}
    </div>
  );
}
