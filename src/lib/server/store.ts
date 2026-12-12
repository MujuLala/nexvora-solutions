import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { SEED_PROJECTS, type Project } from "@/lib/projects";
import { DEFAULT_TEMPLATES } from "./templates";
import { hashPassword } from "./auth";
import { dbRead, dbReadMedia, dbSaveMedia, dbWrite, hasDb } from "./db";

/**
 * Tiny store. With DATABASE_URL (Vercel) it keeps everything in Postgres (Neon); without it, JSON files in
 * ./.data (or DATA_DIR) on a persistent disk, which is handy for local development.
 */
export const DATA_DIR = process.env["DATA_DIR"] ?? path.join(process.cwd(), ".data");

export type Role = "admin" | "editor";
export type User = { id: string; name: string; email: string; passwordHash: string; role: Role; createdAt: string; mustChangePassword?: boolean };
export type LeadStatus = "new" | "contacted" | "closed";
export type Lead = {
  id: string;
  createdAt: string;
  kind: "contact" | "quote";
  name: string;
  email: string;
  phone: string;
  message: string;
  services: string[];
  details: Record<string, string>;
  status: LeadStatus;
  notes?: string;
  emailLog?: string[];
};
export type Template = { id: string; name: string; subject: string; body: string; builtIn?: boolean };
export type Settings = {
  provider: "none" | "smtp" | "resend";
  fromName: string;
  fromEmail: string;
  notifyTo: string;
  autoReply: boolean;
  autoReplyTemplateId: string;
  notifyTemplateId: string;
  smtp: { host: string; port: number; secure: boolean; user: string; pass: string };
  resendApiKey: string;
};

export const DEFAULT_SETTINGS: Settings = {
  provider: "none",
  fromName: "Nexvora Solutions",
  fromEmail: "hello@nexvorasolutions.tech",
  notifyTo: "hello@nexvorasolutions.tech",
  autoReply: true,
  autoReplyTemplateId: "tpl-lead-ack-v2",
  notifyTemplateId: "tpl-lead-notify-v2",
  smtp: { host: "", port: 587, secure: false, user: "", pass: "" },
  resendApiKey: "",
};

const locks = new Map<string, Promise<unknown>>();
/** Serialise read-modify-write per file so concurrent requests do not clobber each other. */
export function withLock<T>(name: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(name) ?? Promise.resolve();
  const next = prev.then(fn, fn);
  locks.set(name, next.catch(() => {}));
  return next;
}

// With DATABASE_URL (Vercel) every collection is one row in Postgres; otherwise one JSON file in DATA_DIR.
async function readJson<T>(name: string, fallback: T): Promise<T> {
  if (hasDb()) {
    const v = await dbRead<T>(name);
    return v === undefined || v === null ? fallback : v;
  }
  try {
    return JSON.parse(await fs.readFile(path.join(DATA_DIR, `${name}.json`), "utf8")) as T;
  } catch {
    return fallback;
  }
}
async function writeJson(name: string, data: unknown) {
  if (hasDb()) return dbWrite(name, data);
  await fs.mkdir(DATA_DIR, { recursive: true });
  const file = path.join(DATA_DIR, `${name}.json`);
  const tmp = `${file}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, file);
}

/* ── users (seeded with a default admin on first run) ── */
export async function getUsers(): Promise<User[]> {
  const users = await readJson<User[] | null>("users", null);
  if (users && users.length) return users;
  return withLock("users", async () => {
    const again = await readJson<User[] | null>("users", null);
    if (again && again.length) return again;
    const seed: User = {
      id: randomUUID(),
      name: "Administrator",
      email: (process.env["ADMIN_EMAIL"] ?? "admin@nexvorasolutions.tech").toLowerCase(),
      passwordHash: hashPassword(process.env["ADMIN_PASSWORD"] ?? "nexvora2026"),
      role: "admin",
      createdAt: new Date().toISOString(),
      mustChangePassword: !process.env["ADMIN_PASSWORD"],
    };
    await writeJson("users", [seed]);
    return [seed];
  });
}
export const saveUsers = (u: User[]) => withLock("users", () => writeJson("users", u));

/* ── leads ── */
export const getLeads = () => readJson<Lead[]>("leads", []);
export const saveLeads = (l: Lead[]) => withLock("leads", () => writeJson("leads", l));
export async function addLead(lead: Lead) {
  await withLock("leads", async () => {
    const all = await readJson<Lead[]>("leads", []);
    all.unshift(lead);
    await writeJson("leads", all);
  });
}
export async function updateLead(id: string, fn: (l: Lead) => void) {
  return withLock("leads", async () => {
    const all = await readJson<Lead[]>("leads", []);
    const l = all.find((x) => x.id === id);
    if (!l) return null;
    fn(l);
    await writeJson("leads", all);
    return l;
  });
}

/* ── visitor identities: who a tracked visitor turned out to be (set when they send a form) ── */
export type Identity = { name: string; email: string; at: string };
export const getIdentities = () => readJson<Record<string, Identity>>("identities", {});
export const setIdentity = (vid: string, who: Identity) =>
  withLock("identities", async () => {
    const all = await readJson<Record<string, Identity>>("identities", {});
    all[vid] = who;
    await writeJson("identities", all);
  });

/* ── projects (portfolio CMS) ── */
export async function getAllProjects(): Promise<Project[]> {
  const p = await readJson<Project[] | null>("projects", null);
  // projects saved before the images were converted to WebP still point at the old .jpg names
  const fix = (img: string) => img.replace(/^(\/images\/work-[a-z]+)\.jpg$/, "$1.webp");
  return (p ?? SEED_PROJECTS).map((x) => ({ ...x, image: fix(x.image) })).sort((a, b) => a.order - b.order);
}
export const getPublishedProjects = async () => (await getAllProjects()).filter((p) => p.published);
export const getProjectBySlug = async (slug: string) => (await getPublishedProjects()).find((p) => p.slug === slug);
export const saveProjects = (p: Project[]) => withLock("projects", () => writeJson("projects", p));

/* ── settings + templates ── */
/** the built-in templates that replaced older ones: settings still pointing at an old default move to the new one */
const TEMPLATE_UPGRADES: Record<string, string> = { "tpl-lead-ack": "tpl-lead-ack-v2", "tpl-lead-notify": "tpl-lead-notify-v2" };

export async function getSettings(): Promise<Settings> {
  const s = await readJson<Partial<Settings>>("settings", {});
  const merged = { ...DEFAULT_SETTINGS, ...s, smtp: { ...DEFAULT_SETTINGS.smtp, ...(s.smtp ?? {}) } };
  merged.autoReplyTemplateId = TEMPLATE_UPGRADES[merged.autoReplyTemplateId] ?? merged.autoReplyTemplateId;
  merged.notifyTemplateId = TEMPLATE_UPGRADES[merged.notifyTemplateId] ?? merged.notifyTemplateId;
  return merged;
}
export const saveSettings = (s: Settings) => withLock("settings", () => writeJson("settings", s));

export async function getTemplates(): Promise<Template[]> {
  const saved = await readJson<Template[] | null>("templates", null);
  if (!saved) return DEFAULT_TEMPLATES;
  // built-in templates added later (new designs) appear for everyone; edited or custom ones are left as they are
  const have = new Set(saved.map((t) => t.id));
  return [...saved, ...DEFAULT_TEMPLATES.filter((t) => !have.has(t.id))];
}
export const saveTemplates = (t: Template[]) => withLock("templates", () => writeJson("templates", t));

/* ── AI assistant (Nex) content ── */
export type ChatEntry = { id: string; question: string; keywords: string[]; answer: string; ctaLabel?: string; ctaHref?: string };
export type ChatConfig = { enabled: boolean; greeting: string; quick: string[]; fallback: string; entries: ChatEntry[] };
export const DEFAULT_CHAT: ChatConfig = {
  enabled: true,
  greeting: "Hi, I am Nex, the Nexvora assistant. Ask me about our services, pricing, the process, or how to reach our team.",
  quick: ["What services do you offer?", "How much does a website cost?", "Where are you based?", "I want a quote"],
  fallback: "I may not have the full answer to that. Our team can help directly on +92 311 1141995, or send us your project details for a proposal.",
  entries: [],
};
export async function getChat(): Promise<ChatConfig> {
  return { ...DEFAULT_CHAT, ...(await readJson<Partial<ChatConfig>>("chat", {})) };
}
export const saveChat = (c: ChatConfig) => withLock("chat", () => writeJson("chat", c));

/* ── uploads (Postgres with DATABASE_URL, otherwise files in DATA_DIR/uploads) ── */
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const MEDIA_TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", avif: "image/avif", gif: "image/gif", svg: "image/svg+xml" };
export async function saveUpload(name: string, bytes: Buffer): Promise<void> {
  if (hasDb()) return dbSaveMedia(name, MEDIA_TYPES[name.split(".").pop() ?? ""] ?? "application/octet-stream", bytes);
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
}
export async function readUpload(name: string): Promise<Buffer | null> {
  if (hasDb()) return (await dbReadMedia(name))?.bytes ?? null;
  try {
    return await fs.readFile(path.join(UPLOAD_DIR, name));
  } catch {
    return null;
  }
}

/* ── site content / SEO / branding (edited from the dashboard) ── */
import { mergeSiteConfig, type SiteConfig } from "@/lib/content";
let siteCache: { at: number; cfg: SiteConfig } | null = null;
/** Cached for a few seconds so layout + page + metadata do not each hit the disk. */
export async function getSiteConfig(): Promise<SiteConfig> {
  if (siteCache && Date.now() - siteCache.at < 4000) return siteCache.cfg;
  const cfg = mergeSiteConfig(await readJson<Partial<SiteConfig>>("site", {}));
  siteCache = { at: Date.now(), cfg };
  return cfg;
}
export async function saveSiteConfig(c: SiteConfig) {
  await withLock("site", () => writeJson("site", c));
  siteCache = null;
}
/** Dashboard "Clear cache": drops every in-memory copy kept by this module. */
export function clearStoreCache() {
  siteCache = null;
}
