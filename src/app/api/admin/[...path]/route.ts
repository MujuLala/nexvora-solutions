import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { z } from "zod";
import { SITE } from "@/lib/site";
import type { Project } from "@/lib/projects";
import { hashPassword, sessionMaxAge, signSession, SESSION_COOKIE, throttle, verifyPassword } from "@/lib/server/auth";
import { currentUser, toPublic } from "@/lib/server/guard";
import {
  getAllProjects, getChat, getSiteConfig, saveSiteConfig, clearStoreCache, saveChat, getLeads, getSettings, getTemplates, getUsers, saveLeads, saveProjects, saveSettings, saveTemplates, saveUsers,
  updateLead, saveUpload, type Settings, type Template, type User,
} from "@/lib/server/store";
import { baseVars, renderTemplate, sendMail } from "@/lib/server/mailer";
import { leadVars } from "@/lib/server/leads";
import { analytics } from "@/lib/server/analytics";
import { FIELD_MAP, mergeSiteConfig } from "@/lib/content";
import sharp from "sharp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MASK = "********";
const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
const bad = (msg: string, status = 400) => json({ error: msg }, status);
const refreshSite = () => revalidatePath("/", "layout");

const projectSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can use lowercase letters, numbers and hyphens"),
  title: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(60),
  type: z.string().trim().max(120).default(""),
  tagline: z.string().trim().max(200).default(""),
  image: z.string().trim().max(500).default(""),
  detailImage: z.string().trim().max(500).default(""),
  // empty, or a full http(s) link: "example.com" is completed to https://example.com
  liveUrl: z
    .string()
    .trim()
    .max(300)
    .default("")
    .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
    .refine((v) => !v || /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v), "Website link must look like https://example.com"),
  services: z.array(z.string().trim().max(80)).max(20).default([]),
  stack: z.array(z.string().trim().max(60)).max(30).default([]),
  overview: z.string().trim().max(2000).default(""),
  challenge: z.string().trim().max(3000).default(""),
  solution: z.string().trim().max(3000).default(""),
  highlights: z.array(z.string().trim().max(200)).max(20).default([]),
  outcomes: z.array(z.string().trim().max(200)).max(20).default([]),
  published: z.boolean().default(true),
  seoTitle: z.string().trim().max(120).default(""),
  seoDescription: z.string().trim().max(320).default(""),
  ogImage: z.string().trim().max(500).default(""),
});

const link = z.object({ label: z.string().trim().min(1).max(40), href: z.string().trim().min(1).max(300), mega: z.boolean().optional() });
const pageSeo = z.object({ title: z.string().trim().max(160), description: z.string().trim().max(400), ogImage: z.string().trim().max(500), noindex: z.boolean() });
const siteSchema = z.object({
  logoUrl: z.string().trim().max(500),
  faviconUrl: z.string().trim().max(500),
  business: z.object({ phone: z.string().trim().min(3).max(30), phoneDisplay: z.string().trim().min(3).max(40), whatsapp: z.string().trim().max(300), email: z.string().trim().email(), address: z.string().trim().max(300) }),
  nav: z.array(link).min(1).max(8),
  footerLinks: z.array(link).max(12),
  text: z.record(z.string().max(2000)),
  seo: z.object({
    siteName: z.string().trim().min(1).max(80),
    titleTemplate: z.string().trim().min(1).max(120),
    defaultOgImage: z.string().trim().max(500),
    twitterHandle: z.string().trim().max(60),
    keywords: z.string().max(1000),
    sameAs: z.array(z.string().trim().max(300)).max(20),
    priceRange: z.string().trim().max(10),
    customSchema: z.string().max(20000),
    pages: z.record(pageSeo),
  }),
  faqs: z.array(z.object({ q: z.string().trim().min(1).max(300), a: z.string().trim().min(1).max(2000) })).max(40),
  // TailorX store links: empty, or a full https:// link (Google Play / App Store)
  apps: z
    .object({
      tailorxPlayStore: z.string().trim().max(500).refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "Use a full https:// link"),
      tailorxAppStore: z.string().trim().max(500).refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "Use a full https:// link"),
    })
    .default({ tailorxPlayStore: "", tailorxAppStore: "" }),
  // Meta Pixel ID: digits only (empty = off)
  tracking: z.object({ metaPixelId: z.string().trim().regex(/^\d{0,20}$/, "Pixel ID is numbers only") }).default({ metaPixelId: "" }),
});

async function handle(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const seg = (await ctx.params).path;
  const [root, id, sub] = seg;
  const method = req.method;

  /* ── public auth endpoints ── */
  if (root === "login" && method === "POST") {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    if (!throttle(`login:${ip}`)) return bad("Too many attempts. Try again in a few minutes.", 429);
    const body = z.object({ email: z.string(), password: z.string() }).safeParse(await req.json().catch(() => ({})));
    if (!body.success) return bad("Enter your email and password");
    const user = (await getUsers()).find((u) => u.email === body.data.email.trim().toLowerCase());
    if (!user || !verifyPassword(body.data.password, user.passwordHash)) return bad("Wrong email or password", 401);
    const res = json({ user: toPublic(user) });
    res.cookies.set(SESSION_COOKIE, await signSession(user.id), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: sessionMaxAge });
    return res;
  }
  if (root === "logout" && method === "POST") {
    const res = json({ ok: true });
    res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
    return res;
  }

  /* ── everything below needs a signed-in user ── */
  const me = await currentUser();
  if (!me) return bad("Not signed in", 401);
  const isAdmin = me.role === "admin";
  const adminOnly = () => (isAdmin ? null : bad("Admins only", 403));

  if (root === "me" && method === "GET") return json({ user: toPublic(me) });

  /* ── visitor analytics (admins only: it contains IP addresses) ── */
  if (root === "analytics" && method === "GET") {
    const deny = adminOnly();
    if (deny) return deny;
    const days = Math.min(90, Math.max(1, Number(new URL(req.url).searchParams.get("days") ?? 7) || 7));
    return json(await analytics(days));
  }

  if (root === "password" && method === "POST") {
    const b = z.object({ current: z.string(), next: z.string().min(8, "Use at least 8 characters").max(100) }).safeParse(await req.json().catch(() => ({})));
    if (!b.success) return bad(b.error.issues[0]?.message ?? "Invalid input");
    if (!verifyPassword(b.data.current, me.passwordHash)) return bad("Current password is wrong", 401);
    const users = await getUsers();
    const u = users.find((x) => x.id === me.id)!;
    u.passwordHash = hashPassword(b.data.next);
    delete u.mustChangePassword;
    await saveUsers(users);
    return json({ ok: true });
  }

  /* ── users ── */
  if (root === "users") {
    const deny = adminOnly();
    if (deny) return deny;
    const users = await getUsers();
    if (method === "GET") return json({ users: users.map(toPublic) });
    if (method === "POST") {
      const b = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(), password: z.string().min(8).max(100), role: z.enum(["admin", "editor"]), sendWelcome: z.boolean().optional() }).safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad(b.error.issues[0]?.message ?? "Invalid input");
      if (users.some((u) => u.email === b.data.email)) return bad("A user with that email already exists", 409);
      const u: User = { id: randomUUID(), name: b.data.name, email: b.data.email, passwordHash: hashPassword(b.data.password), role: b.data.role, createdAt: new Date().toISOString(), mustChangePassword: true };
      await saveUsers([...users, u]);
      let mail: string | undefined;
      if (b.data.sendWelcome) {
        const tpl = (await getTemplates()).find((t) => t.id === "tpl-user-welcome");
        if (tpl) {
          const m = renderTemplate(tpl, { name: u.name, email: u.email, password: b.data.password });
          const r = await sendMail({ to: u.email, subject: m.subject, html: m.html });
          mail = r.ok ? "Welcome email sent" : `Welcome email failed: ${r.error}`;
        }
      }
      return json({ user: toPublic(u), mail }, 201);
    }
    if (id && method === "PATCH") {
      const b = z.object({ name: z.string().trim().min(2).max(80).optional(), role: z.enum(["admin", "editor"]).optional(), password: z.string().min(8).max(100).optional() }).safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad(b.error.issues[0]?.message ?? "Invalid input");
      const u = users.find((x) => x.id === id);
      if (!u) return bad("User not found", 404);
      if (b.data.role && b.data.role !== "admin" && u.role === "admin" && users.filter((x) => x.role === "admin").length < 2) return bad("Keep at least one admin");
      if (b.data.name) u.name = b.data.name;
      if (b.data.role) u.role = b.data.role;
      if (b.data.password) {
        u.passwordHash = hashPassword(b.data.password);
        u.mustChangePassword = true;
      }
      await saveUsers(users);
      return json({ user: toPublic(u) });
    }
    if (id && method === "DELETE") {
      const u = users.find((x) => x.id === id);
      if (!u) return bad("User not found", 404);
      if (u.id === me.id) return bad("You cannot delete your own account");
      if (u.role === "admin" && users.filter((x) => x.role === "admin").length < 2) return bad("Keep at least one admin");
      await saveUsers(users.filter((x) => x.id !== id));
      return json({ ok: true });
    }
  }

  /* ── leads ── */
  if (root === "leads") {
    if (method === "GET") return json({ leads: await getLeads() });
    if (id && method === "PATCH") {
      const b = z.object({ status: z.enum(["new", "contacted", "closed"]).optional(), notes: z.string().max(4000).optional() }).safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad("Invalid input");
      const l = await updateLead(id, (x) => {
        if (b.data.status) x.status = b.data.status;
        if (b.data.notes !== undefined) x.notes = b.data.notes;
      });
      return l ? json({ lead: l }) : bad("Lead not found", 404);
    }
    if (id && method === "DELETE") {
      await saveLeads((await getLeads()).filter((l) => l.id !== id));
      return json({ ok: true });
    }
    if (id && sub === "email" && method === "POST") {
      const b = z.object({ templateId: z.string() }).safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad("Choose a template");
      const lead = (await getLeads()).find((l) => l.id === id);
      const tpl = (await getTemplates()).find((t) => t.id === b.data.templateId);
      if (!lead || !tpl) return bad("Lead or template not found", 404);
      const m = renderTemplate(tpl, leadVars(lead));
      const r = await sendMail({ to: lead.email, subject: m.subject, html: m.html });
      await updateLead(id, (l) => {
        l.emailLog = [...(l.emailLog ?? []), r.ok ? `Sent "${tpl.name}" by ${me.name}` : `Failed "${tpl.name}": ${r.error}`];
        if (r.ok && l.status === "new") l.status = "contacted";
      });
      return r.ok ? json({ ok: true }) : bad(r.error ?? "Send failed", 502);
    }
  }

  /* ── portfolio CMS ── */
  if (root === "projects") {
    const all = await getAllProjects();
    if (method === "GET") return json({ projects: all });
    if (method === "POST") {
      const b = projectSchema.safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad(b.error.issues[0]?.message ?? "Invalid input");
      if (all.some((p) => p.slug === b.data.slug)) return bad("That slug is already used", 409);
      const p: Project = { ...b.data, id: randomUUID(), order: Math.max(0, ...all.map((x) => x.order)) + 1 };
      await saveProjects([...all, p]);
      refreshSite();
      return json({ project: p }, 201);
    }
    if (id && method === "PUT") {
      const b = projectSchema.safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad(b.error.issues[0]?.message ?? "Invalid input");
      const i = all.findIndex((p) => p.id === id);
      if (i < 0) return bad("Project not found", 404);
      if (all.some((p) => p.slug === b.data.slug && p.id !== id)) return bad("That slug is already used", 409);
      all[i] = { ...all[i]!, ...b.data };
      await saveProjects(all);
      refreshSite();
      return json({ project: all[i] });
    }
    if (id && method === "DELETE") {
      await saveProjects(all.filter((p) => p.id !== id));
      refreshSite();
      return json({ ok: true });
    }
    if (id === "reorder" && method === "POST") {
      const b = z.object({ ids: z.array(z.string()) }).safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad("Invalid input");
      b.data.ids.forEach((pid, n) => {
        const p = all.find((x) => x.id === pid);
        if (p) p.order = n + 1;
      });
      await saveProjects(all);
      refreshSite();
      return json({ ok: true });
    }
  }

  /* ── image upload (portfolio, logo, social thumbnails). Raster images are converted to WebP. ── */
  if (root === "upload" && method === "POST") {
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return bad("Choose an image");
    const logo = form?.get("kind") === "logo";
    const RASTER = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif"];
    const isSvg = file.type === "image/svg+xml";
    if (!RASTER.includes(file.type) && !(isSvg && logo)) return bad(logo ? "Use an SVG, PNG, JPG or WebP logo" : "Use a PNG, JPG, WebP, AVIF or GIF image");
    if (file.size > 6 * 1024 * 1024) return bad("Image must be under 6 MB");
    const input = Buffer.from(await file.arrayBuffer());
    let out: Buffer;
    let ext: string;
    if (isSvg) {
      const text = input.toString("utf8");
      if (!/<svg[\s>]/i.test(text) || /<script|\son[a-z]+\s*=|javascript:|<foreignObject/i.test(text)) return bad("That SVG contains scripts or is not a valid SVG");
      out = input;
      ext = "svg";
    } else if (file.type === "image/gif") {
      out = input; // keep animation
      ext = "gif";
    } else {
      try {
        // logos keep transparency and their size; photos are capped at 2400px wide
        out = await sharp(input).rotate().resize({ width: logo ? 1200 : 2400, withoutEnlargement: true }).webp({ quality: logo ? 92 : 82, effort: 5 }).toBuffer();
        ext = "webp";
      } catch {
        return bad("That image could not be read");
      }
    }
    const name = `${randomUUID()}.${ext}`;
    await saveUpload(name, out); // the database on Vercel, the data folder locally
    return json({ url: `/api/media/${name}`, bytes: out.length, saved: Math.max(0, file.size - out.length) }, 201);
  }

  /* ── site content, navigation, branding and SEO ── */
  if (root === "site") {
    if (method === "GET") return json({ site: await getSiteConfig() });
    if (method === "PUT") {
      const b = siteSchema.safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad(`${b.error.issues[0]?.path.join(".")}: ${b.error.issues[0]?.message ?? "Invalid input"}`);
      const cs = b.data.seo.customSchema.trim();
      if (cs) {
        try {
          JSON.parse(cs);
        } catch {
          return bad("Custom schema is not valid JSON");
        }
      }
      // drop text overrides for unknown keys or ones identical to the default
      const text: Record<string, string> = {};
      for (const [k, v] of Object.entries(b.data.text)) if (FIELD_MAP[k] && v.trim() && v !== FIELD_MAP[k]!.def) text[k] = v;
      await saveSiteConfig(mergeSiteConfig({ ...b.data, text }));
      refreshSite();
      return json({ ok: true });
    }
  }

  /* ── cache ── */
  if (root === "cache" && method === "POST") {
    const deny = adminOnly();
    if (deny) return deny;
    clearStoreCache();
    refreshSite();
    let images = 0;
    // optimised-image cache of Next.js (rebuilt automatically on the next request)
    const dist = process.env["NEXT_DIST_DIR"] || ".next";
    try {
      const dir = path.join(process.cwd(), dist, "cache", "images");
      images = (await fs.readdir(dir).catch(() => [])).length;
      await fs.rm(dir, { recursive: true, force: true });
    } catch {
      /* nothing to clear */
    }
    return json({ ok: true, images });
  }

  /* ── email settings ── */
  if (root === "settings") {
    const deny = adminOnly();
    if (deny) return deny;
    const s = await getSettings();
    const masked = { ...s, smtp: { ...s.smtp, pass: s.smtp.pass ? MASK : "" }, resendApiKey: s.resendApiKey ? MASK : "" };
    if (method === "GET") return json({ settings: masked });
    if (method === "PUT") {
      const b = z
        .object({
          provider: z.enum(["none", "smtp", "resend"]),
          fromName: z.string().trim().max(100),
          fromEmail: z.string().trim().email(),
          notifyTo: z.string().trim().max(200),
          autoReply: z.boolean(),
          autoReplyTemplateId: z.string(),
          notifyTemplateId: z.string(),
          smtp: z.object({ host: z.string().trim().max(200), port: z.coerce.number().int().min(1).max(65535), secure: z.boolean(), user: z.string().max(200), pass: z.string().max(300) }),
          resendApiKey: z.string().max(300),
        })
        .safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad(b.error.issues[0]?.message ?? "Invalid settings");
      const next: Settings = { ...b.data, smtp: { ...b.data.smtp, pass: b.data.smtp.pass === MASK ? s.smtp.pass : b.data.smtp.pass }, resendApiKey: b.data.resendApiKey === MASK ? s.resendApiKey : b.data.resendApiKey };
      await saveSettings(next);
      return json({ ok: true });
    }
    if (id === "test" && method === "POST") {
      const b = z.object({ to: z.string().email() }).safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad("Enter a valid test address");
      const tpl = (await getTemplates()).find((t) => t.id === "tpl-lead-ack");
      const m = tpl ? renderTemplate(tpl, { name: "Test", kind: "test message", services: "Sample service" }) : { subject: "Nexvora test email", html: "<p>It works.</p>" };
      const r = await sendMail({ to: b.data.to, subject: `[Test] ${m.subject}`, html: m.html });
      return r.ok ? json({ ok: true }) : bad(r.error ?? "Send failed", 502);
    }
  }

  /* ── AI assistant content ── */
  if (root === "chat") {
    const deny = adminOnly();
    if (deny) return deny;
    if (method === "GET") return json({ chat: await getChat() });
    if (method === "PUT") {
      const b = z
        .object({
          enabled: z.boolean(),
          greeting: z.string().trim().min(1).max(600),
          quick: z.array(z.string().trim().min(1).max(120)).max(8),
          fallback: z.string().trim().min(1).max(600),
          entries: z
            .array(z.object({ id: z.string().max(60), question: z.string().trim().min(1).max(300), keywords: z.array(z.string().trim().min(1).max(60)).max(30), answer: z.string().trim().min(1).max(1500), ctaLabel: z.string().trim().max(60).optional(), ctaHref: z.string().trim().max(300).optional() }))
            .max(200),
        })
        .safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad(b.error.issues[0]?.message ?? "Invalid assistant content");
      await saveChat(b.data);
      return json({ ok: true });
    }
  }

  /* ── email templates ── */
  if (root === "templates") {
    const tpls = await getTemplates();
    if (method === "GET") return json({ templates: tpls });
    const deny = adminOnly();
    if (deny) return deny;
    const schema = z.object({ name: z.string().trim().min(1).max(100), subject: z.string().trim().min(1).max(200), body: z.string().min(1).max(20000) });
    if (method === "POST" && id === "preview") {
      const b = schema.safeParse(await req.json().catch(() => ({})));
      if (!b.success) return json({ html: "" });
      const m = renderTemplate({ id: "preview", ...b.data }, { name: "Ayesha Khan", email: "ayesha@example.com", phone: "+92 300 1234567", company: "Acme Traders", services: "Web Development, SEO & Growth", message: "We need a new website and better search rankings.", kind: "quote request", password: "Temp#2026" });
      return json({ subject: m.subject, html: m.html });
    }
    if (method === "POST") {
      const b = schema.safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad("Fill in the name, subject and body");
      const t: Template = { id: `tpl-${randomUUID().slice(0, 8)}`, ...b.data };
      await saveTemplates([...tpls, t]);
      return json({ template: t }, 201);
    }
    if (id && method === "PUT") {
      const b = schema.safeParse(await req.json().catch(() => ({})));
      if (!b.success) return bad("Fill in the name, subject and body");
      const i = tpls.findIndex((t) => t.id === id);
      if (i < 0) return bad("Template not found", 404);
      tpls[i] = { ...tpls[i]!, ...b.data };
      await saveTemplates(tpls);
      return json({ template: tpls[i] });
    }
    if (id && method === "DELETE") {
      const t = tpls.find((x) => x.id === id);
      if (t?.builtIn) return bad("Built-in templates can be edited but not deleted");
      await saveTemplates(tpls.filter((x) => x.id !== id));
      return json({ ok: true });
    }
  }

  return bad(`Not found: ${method} /${seg.join("/")}`, 404);
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
void SITE;
void baseVars;
