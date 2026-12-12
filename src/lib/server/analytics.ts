import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { db, hasDb } from "./db";
import { DATA_DIR, getIdentities, withLock, type Identity } from "./store";

/**
 * Visitor analytics kept by the site itself (no third-party script). Every page view the tracker reports becomes one
 * row: who (visitor key), where from (IP + country/city from the host's geo headers), which page, from which site,
 * on which device. With DATABASE_URL (Vercel) rows live in the nx_visits table; locally in DATA_DIR/visits.jsonl.
 * A visitor who accepted cookies gets a persistent id (cookie nx_vid); everyone else is grouped by a daily hash of
 * IP + browser, so counts work without following anybody across days.
 */
export type Visit = {
  ts: string;
  key: string;
  ip: string;
  country: string;
  region: string;
  city: string;
  host: string;
  path: string;
  ref: string;
  device: "desktop" | "mobile" | "tablet";
  browser: string;
  os: string;
  lang: string;
  scr: string;
};

/* ───────── user agent ───────── */

export const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|vercel|uptime|monitor|curl|wget|python|axios|node-fetch|preview|facebookexternalhit|whatsapp|telegram|discord|embedly|go-http/i.test(ua);

export function parseUa(ua: string): { device: Visit["device"]; browser: string; os: string } {
  const os = /windows nt/i.test(ua) ? "Windows" : /android/i.test(ua) ? "Android" : /iphone|ipad|ipod/i.test(ua) ? "iOS" : /mac os x/i.test(ua) ? "macOS" : /cros/i.test(ua) ? "ChromeOS" : /linux/i.test(ua) ? "Linux" : "Other";
  const browser = /edg\//i.test(ua) ? "Edge" : /opr\/|opera/i.test(ua) ? "Opera" : /samsungbrowser/i.test(ua) ? "Samsung Internet" : /firefox|fxios/i.test(ua) ? "Firefox" : /chrome|crios/i.test(ua) ? "Chrome" : /safari/i.test(ua) ? "Safari" : "Other";
  const device: Visit["device"] = /ipad|tablet|(android(?!.*mobile))/i.test(ua) ? "tablet" : /mobi|iphone|ipod|android/i.test(ua) ? "mobile" : "desktop";
  return { device, browser, os };
}

/** The visitor's real IP. Behind Cloudflare it is cf-connecting-ip (x-forwarded-for would be Cloudflare's own address). */
export function clientIp(h: Headers): string {
  const ip = h.get("cf-connecting-ip") || h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  return ip === "::1" || ip === "127.0.0.1" || !ip ? "127.0.0.1" : ip;
}

/** Country / region / city from the host's geo headers (Vercel; Cloudflare when "Add visitor location headers" is on). */
export function geo(h: Headers): { country: string; region: string; city: string } {
  const dec = (v: string | null) => {
    if (!v) return "";
    try {
      return decodeURIComponent(v);
    } catch {
      return v;
    }
  };
  const country = (h.get("x-vercel-ip-country") || h.get("cf-ipcountry") || "").toUpperCase();
  return {
    country: country === "XX" || country === "T1" ? "" : country,
    region: dec(h.get("x-vercel-ip-country-region") || h.get("cf-region-code") || h.get("cf-region")),
    city: dec(h.get("x-vercel-ip-city") || h.get("cf-ipcity")),
  };
}

export const visitorKey = (vid: string | null, ip: string, ua: string) => (vid ? `v-${vid}` : `a-${createHash("sha256").update(`${ip}|${ua}|${new Date().toISOString().slice(0, 10)}`).digest("hex").slice(0, 14)}`);

/* ───────── storage ───────── */

let ready: Promise<void> | null = null;
async function table() {
  const sql = await db();
  if (!ready) {
    ready = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS nx_visits (id bigserial PRIMARY KEY, ts timestamptz NOT NULL DEFAULT now(), vkey text NOT NULL, ip text, country text, region text, city text, host text, path text NOT NULL, ref text, device text, browser text, os text, lang text, scr text)`;
      await sql`CREATE INDEX IF NOT EXISTS nx_visits_ts ON nx_visits (ts DESC)`;
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  await ready;
  return sql;
}

const FILE = () => path.join(DATA_DIR, "visits.jsonl");
const KEEP_DAYS = 180;

export async function recordVisit(v: Visit): Promise<void> {
  if (hasDb()) {
    const sql = await table();
    await sql`INSERT INTO nx_visits (ts, vkey, ip, country, region, city, host, path, ref, device, browser, os, lang, scr)
              VALUES (${v.ts}, ${v.key}, ${v.ip}, ${v.country}, ${v.region}, ${v.city}, ${v.host}, ${v.path}, ${v.ref}, ${v.device}, ${v.browser}, ${v.os}, ${v.lang}, ${v.scr})`;
    // keep the table small: about one insert in fifty also removes rows older than the retention window
    if (Math.random() < 0.02) await sql`DELETE FROM nx_visits WHERE ts < now() - make_interval(days => ${KEEP_DAYS})`;
    return;
  }
  await withLock("visits", async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.appendFile(FILE(), JSON.stringify(v) + "\n");
  });
}

export async function readVisits(sinceMs: number, limit = 20000): Promise<Visit[]> {
  if (hasDb()) {
    const sql = await table();
    const rows = (await sql`SELECT ts, vkey AS key, ip, country, region, city, host, path, ref, device, browser, os, lang, scr FROM nx_visits WHERE ts >= ${new Date(sinceMs).toISOString()} ORDER BY ts DESC LIMIT ${limit}`) as unknown as (Omit<Visit, "ts"> & { ts: string | Date })[];
    return rows.map((r) => ({ ...r, ts: new Date(r.ts).toISOString() }));
  }
  try {
    const lines = (await fs.readFile(FILE(), "utf8")).split("\n").filter(Boolean).slice(-limit);
    return lines
      .map((l) => JSON.parse(l) as Visit)
      .filter((v) => Date.parse(v.ts) >= sinceMs)
      .reverse();
  } catch {
    return [];
  }
}

/* ───────── summary for the dashboard ───────── */

const SESSION_GAP = 30 * 60 * 1000;
const LIVE_WINDOW = 5 * 60 * 1000;

export type VisitorRow = {
  key: string;
  name: string; // "" when we do not know who it is
  email: string;
  first: string;
  last: string;
  views: number;
  sessions: number;
  ip: string;
  country: string;
  city: string;
  device: Visit["device"];
  browser: string;
  os: string;
  ref: string;
  pages: { ts: string; path: string; host: string; ref: string }[]; // newest first, max 60
};

const countBy = <T,>(items: T[], pick: (t: T) => string | null | undefined) => {
  const m = new Map<string, number>();
  for (const i of items) {
    const k = pick(i);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
};

export async function analytics(days: number) {
  const now = Date.now();
  const since = now - days * 86400000;
  const [visits, ident] = await Promise.all([readVisits(since), getIdentities()]);

  // group by visitor
  const by = new Map<string, Visit[]>();
  for (const v of visits) {
    const a = by.get(v.key);
    if (a) a.push(v);
    else by.set(v.key, [v]);
  }
  const visitors: VisitorRow[] = [...by.entries()].map(([key, vs]) => {
    const chron = [...vs].reverse(); // oldest first
    let sessions = 1;
    for (let i = 1; i < chron.length; i++) if (Date.parse(chron[i]!.ts) - Date.parse(chron[i - 1]!.ts) > SESSION_GAP) sessions++;
    const last = vs[0]!;
    const who: Identity | undefined = key.startsWith("v-") ? ident[key.slice(2)] : undefined;
    return {
      key,
      name: who?.name ?? "",
      email: who?.email ?? "",
      first: chron[0]!.ts,
      last: last.ts,
      views: vs.length,
      sessions,
      ip: last.ip,
      country: last.country,
      city: last.city,
      device: last.device,
      browser: last.browser,
      os: last.os,
      ref: chron.find((v) => v.ref)?.ref ?? "",
      pages: vs.slice(0, 60).map((v) => ({ ts: v.ts, path: v.path, host: v.host, ref: v.ref })),
    };
  });
  visitors.sort((a, b) => Date.parse(b.last) - Date.parse(a.last));

  // per day (local to the server's UTC day; the dashboard shows them as dates)
  const daily: { date: string; views: number; visitors: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * 86400000).toISOString().slice(0, 10);
    const dayVisits = visits.filter((v) => v.ts.startsWith(d));
    daily.push({ date: d, views: dayVisits.length, visitors: new Set(dayVisits.map((v) => v.key)).size });
  }

  const pageStats = countBy(visits, (v) => v.path).slice(0, 15).map((p) => ({
    ...p,
    visitors: new Set(visits.filter((v) => v.path === p.name).map((v) => v.key)).size,
  }));

  // one count per visitor for place / device lists
  const vOnce = visitors;
  const ext = (r: string) => (r ? r.replace(/^www\./, "") : "");
  const live = visitors.filter((v) => now - Date.parse(v.last) <= LIVE_WINDOW);

  return {
    days,
    generatedAt: new Date(now).toISOString(),
    totals: {
      visitors: visitors.length,
      views: visits.length,
      sessions: visitors.reduce((n, v) => n + v.sessions, 0),
      live: live.length,
      identified: visitors.filter((v) => v.name).length,
    },
    daily,
    pages: pageStats,
    countries: countBy(vOnce, (v) => v.country || "??").slice(0, 12),
    cities: countBy(vOnce, (v) => (v.city ? `${v.city}${v.country ? `, ${v.country}` : ""}` : "")).slice(0, 10),
    referrers: countBy(vOnce, (v) => ext(v.ref) || "Direct").slice(0, 10),
    devices: countBy(vOnce, (v) => v.device),
    browsers: countBy(vOnce, (v) => v.browser).slice(0, 6),
    systems: countBy(vOnce, (v) => v.os).slice(0, 6),
    live: live.map((v) => ({ key: v.key, name: v.name, path: v.pages[0]?.path ?? "/", country: v.country, city: v.city })),
    visitors: visitors.slice(0, 200),
    recent: visits.slice(0, 60).map((v) => ({
      ts: v.ts,
      key: v.key,
      name: by.get(v.key) ? visitors.find((x) => x.key === v.key)?.name ?? "" : "",
      path: v.path,
      host: v.host,
      ip: v.ip,
      country: v.country,
      city: v.city,
      device: v.device,
      browser: v.browser,
      ref: v.ref,
    })),
  };
}
