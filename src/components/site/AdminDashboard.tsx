"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Activity, AlertTriangle, ArrowDown, ArrowUp, Bot, Check, ChevronRight, Download, ExternalLink, Eye, EyeOff, FileText, FolderKanban, Inbox, KeyRound,
  FileEdit, Gauge, MousePointerClick, LayoutDashboard, LogOut, Palette, Globe2, Mail, Menu, MessageSquare, Pencil, Plus, Search, Send, Settings as SettingsIcon, Trash2, Upload, UserCog, Users, X,
} from "lucide-react";
import { Logo } from "./Logo";
import { VisualEditor } from "./VisualEditor";
import { AnalyticsTab } from "./AdminAnalytics";
import { BrandingTab, CacheCard, ContentTab, ImageField, SeoTab } from "./AdminSite";
import { api, fail, inp, btn, btnPrimary, btnGhost, Label, Card, Section, Avatar, Switch, Modal } from "./admin-ui";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

/* ───────── types (mirror the server) ───────── */
type PUser = { id: string; name: string; email: string; role: "admin" | "editor"; createdAt: string; mustChangePassword?: boolean };
type Lead = { id: string; createdAt: string; kind: "contact" | "quote"; name: string; email: string; phone: string; message: string; services: string[]; details: Record<string, string>; status: "new" | "contacted" | "closed"; notes?: string; emailLog?: string[] };
type Tpl = { id: string; name: string; subject: string; body: string; builtIn?: boolean };
type Settings = {
  provider: "none" | "smtp" | "resend"; fromName: string; fromEmail: string; notifyTo: string; autoReply: boolean; autoReplyTemplateId: string; notifyTemplateId: string;
  smtp: { host: string; port: number; secure: boolean; user: string; pass: string }; resendApiKey: string;
};
type ChatEntry = { id: string; question: string; keywords: string[]; answer: string; ctaLabel?: string; ctaHref?: string };
type Chat = { enabled: boolean; greeting: string; quick: string[]; fallback: string; entries: ChatEntry[] };

const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/* ───────── PDF export (jsPDF, loaded on demand) ───────── */
async function leadsPdf(leads: Lead[], single: boolean) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: single ? "portrait" : "landscape" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  const INK: [number, number, number] = [20, 20, 22];
  const MUTE: [number, number, number] = [110, 110, 116];
  const RULE: [number, number, number] = [222, 222, 226];
  let y = M;

  const header = (title: string, sub: string) => {
    doc.setFont("helvetica", "bold").setFontSize(15).setTextColor(...INK).text("Nexvora Solutions", M, y);
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(...MUTE).text("Serving clients worldwide  |  +92 311 1141995  |  nexvorasolutions.tech", W - M, y, { align: "right" });
    y += 14;
    doc.setDrawColor(...RULE).setLineWidth(0.8).line(M, y, W - M, y);
    y += 34;
    doc.setFont("helvetica", "bold").setFontSize(22).setTextColor(...INK).text(title, M, y);
    y += 18;
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(...MUTE).text(sub, M, y);
    y += 26;
  };
  const ensure = (need: number) => {
    if (y + need > H - M - 20) {
      doc.addPage();
      y = M;
    }
  };

  if (single) {
    const l = leads[0]!;
    header(l.name, `${l.kind === "quote" ? "Quote request" : "Contact enquiry"}  |  received ${fmt(l.createdAt)}  |  status: ${l.status}`);
    const rows: [string, string][] = [["Email", l.email], ["Phone", l.phone || "-"], ["Services", l.services.join(", ") || "-"], ...Object.entries(l.details)];
    rows.forEach(([k, v]) => {
      const lines = doc.splitTextToSize(v, W - M * 2 - 130) as string[];
      ensure(lines.length * 14 + 14);
      doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(...MUTE).text(k.toUpperCase(), M, y);
      doc.setFontSize(11).setTextColor(...INK).text(lines, M + 130, y);
      y += lines.length * 14 + 6;
      doc.setDrawColor(...RULE).setLineWidth(0.5).line(M, y - 3, W - M, y - 3);
      y += 8;
    });
    const block = (label: string, text: string) => {
      if (!text) return;
      y += 6;
      ensure(40);
      doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(...INK).text(label, M, y);
      y += 16;
      doc.setFont("helvetica", "normal").setFontSize(11).setTextColor(...INK);
      (doc.splitTextToSize(text, W - M * 2) as string[]).forEach((ln) => {
        ensure(16);
        doc.text(ln, M, y);
        y += 15;
      });
    };
    block("Message", l.message);
    block("Internal notes", l.notes ?? "");
    if (l.emailLog?.length) block("Email log", l.emailLog.join("\n"));
  } else {
    header("Leads report", `${leads.length} lead${leads.length === 1 ? "" : "s"}  |  generated ${fmt(new Date().toISOString())}`);
    const cols: [string, number][] = [["Date", 80], ["Name", 120], ["Email", 170], ["Phone", 100], ["Services", 190], ["Status", 60]];
    const head = () => {
      doc.setFont("helvetica", "bold").setFontSize(8.5).setTextColor(...MUTE);
      let x = M;
      cols.forEach(([c, w]) => {
        doc.text(c.toUpperCase(), x, y);
        x += w;
      });
      y += 8;
      doc.setDrawColor(...INK).setLineWidth(0.8).line(M, y, W - M, y);
      y += 16;
    };
    head();
    leads.forEach((l) => {
      const cells = [day(l.createdAt), l.name, l.email, l.phone || "-", l.services.join(", ") || "-", l.status];
      const wrapped = cells.map((c, i) => doc.splitTextToSize(c, cols[i]![1] - 8) as string[]);
      const h = Math.max(...wrapped.map((w) => w.length)) * 12;
      if (y + h > H - M - 20) {
        doc.addPage();
        y = M;
        head();
      }
      doc.setFont("helvetica", "normal").setFontSize(9.5).setTextColor(...INK);
      let x = M;
      wrapped.forEach((w, i) => {
        doc.text(w, x, y);
        x += cols[i]![1];
      });
      y += h + 6;
      doc.setDrawColor(...RULE).setLineWidth(0.5).line(M, y - 3, W - M, y - 3);
      y += 8;
    });
  }

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...MUTE).text(`Page ${i} of ${pages}`, W - M, H - 24, { align: "right" });
    doc.text("Confidential. Generated from the Nexvora dashboard.", M, H - 24);
  }
  doc.save(single ? `lead-${leads[0]!.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf` : "nexvora-leads.pdf");
}

/* ───────── login ───────── */
function Login({ onDone }: { onDone: (u: PUser) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          try {
            onDone((await api<{ user: PUser }>("login", { body: { email, password } })).user);
          } catch (x) {
            setErr(x instanceof Error ? x.message : "Sign in failed");
          } finally {
            setBusy(false);
          }
        }}
        className="w-full max-w-sm space-y-4 rounded-[2rem] bg-charcoal p-8"
      >
        <Logo className="mb-6 w-32" />
        <h1 className="display-md">Dashboard sign in</h1>
        <div><Label>Email</Label><input className={inp} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div><Label>Password</Label><input className={inp} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button className={cn(btnPrimary, "w-full")} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}

const StatusPill = ({ s }: { s: Lead["status"] }) => (
  <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium capitalize", s === "new" ? "bg-primary/15 text-primary" : s === "contacted" ? "bg-[#26344d] text-[#a9c4ff]" : "bg-graphite text-muted-foreground")}>
    <span className={cn("size-1.5 rounded-full", s === "new" ? "bg-primary" : s === "contacted" ? "bg-[#a9c4ff]" : "bg-muted-foreground")} />{s}
  </span>
);

/* ───────── overview ───────── */
function Overview({ me, leads, projects, users, settings, chat, go }: { me: PUser; leads: Lead[]; projects: Project[]; users: PUser[]; settings: Settings | null; chat: Chat | null; go: (t: string, sub?: string) => void }) {
  const week = leads.filter((l) => Date.now() - new Date(l.createdAt).getTime() < 7 * 864e5).length;
  const stats = [
    { label: "New leads", value: leads.filter((l) => l.status === "new").length, sub: "Waiting for a reply", icon: Inbox, tab: "leads" },
    { label: "Leads this week", value: week, sub: `${leads.length} in total`, icon: MessageSquare, tab: "leads" },
    { label: "Live projects", value: projects.filter((p) => p.published).length, sub: `${projects.length - projects.filter((p) => p.published).length} drafts`, icon: FolderKanban, tab: "portfolio" },
    { label: "Team", value: users.length || 1, sub: me.role === "admin" ? "Manage users" : "Members", icon: Users, tab: me.role === "admin" ? "users" : "overview" },
  ];
  const checklist = [
    { done: !me.mustChangePassword, label: "Change your temporary password", tab: "settings", sub: "account" },
    { done: !!settings && settings.provider !== "none", label: "Connect email (SMTP or Resend)", tab: "settings", sub: "email", admin: true },
    { done: !!chat && chat.entries.length > 0, label: "Teach the AI assistant a few answers", tab: "settings", sub: "assistant", admin: true },
    { done: projects.some((p) => p.published), label: "Publish a portfolio project", tab: "portfolio" },
  ].filter((c) => !c.admin || me.role === "admin");
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <button key={s.label} onClick={() => go(s.tab)} className="group rounded-3xl bg-charcoal p-5 text-left transition-colors hover:bg-graphite">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-graphite transition-colors group-hover:bg-charcoal"><s.icon className="size-[18px]" /></span>
            <p className="mt-5 text-3xl font-semibold tabular-nums">{s.value}</p>
            <p className="mt-1 text-sm">{s.label}</p>
            <p className="text-xs text-muted-foreground">{s.sub}</p>
          </button>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Section title="Latest leads" hint="From the contact and quote forms" action={<button className="text-sm text-muted-foreground hover:text-foreground" onClick={() => go("leads")}>View all</button>}>
          {leads.length === 0 ? <p className="rounded-2xl bg-graphite p-6 text-sm text-muted-foreground">No leads yet. They appear here the moment someone submits a form.</p> : (
            <ul className="space-y-2">
              {leads.slice(0, 6).map((l) => (
                <li key={l.id}>
                  <button onClick={() => go("leads")} className="flex w-full items-center gap-3 rounded-2xl bg-graphite/60 px-4 py-3 text-left transition-colors hover:bg-graphite">
                    <Avatar name={l.name} />
                    <span className="min-w-0 flex-1"><span className="block truncate font-medium">{l.name}</span><span className="block truncate text-xs text-muted-foreground">{l.kind === "quote" ? "Quote request" : "Enquiry"} · {fmt(l.createdAt)}</span></span>
                    <StatusPill s={l.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Setup checklist" hint={`${checklist.filter((c) => c.done).length} of ${checklist.length} done`}>
          <ul className="space-y-2">
            {checklist.map((c) => (
              <li key={c.label}>
                <button onClick={() => go(c.tab, c.sub)} className="flex w-full items-center gap-3 rounded-2xl bg-graphite/60 px-4 py-3 text-left text-sm transition-colors hover:bg-graphite">
                  <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", c.done ? "bg-primary text-primary-foreground" : "bg-charcoal")}>{c.done ? <Check className="size-3.5" /> : <AlertTriangle className="size-3 text-muted-foreground" />}</span>
                  <span className={cn("flex-1", c.done && "text-muted-foreground line-through")}>{c.label}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}

/* ───────── leads ───────── */
function Leads({ leads, templates, reload }: { leads: Lead[]; templates: Tpl[]; reload: () => void }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState<Lead | null>(null);
  const list = useMemo(() => leads.filter((l) => (status === "all" || l.status === status) && `${l.name} ${l.email} ${l.message} ${l.services.join(" ")}`.toLowerCase().includes(q.toLowerCase())), [leads, q, status]);
  const csv = () => {
    const rows = [["Date", "Type", "Name", "Email", "Phone", "Services", "Status", "Message"], ...leads.map((l) => [l.createdAt, l.kind, l.name, l.email, l.phone, l.services.join("; "), l.status, l.message.replace(/\n/g, " ")])];
    const blob = new Blob([rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nexvora-leads.csv";
    a.click();
  };
  const pdf = (ls: Lead[], single: boolean) => leadsPdf(ls, single).catch(fail);
  const count = (s: string) => (s === "all" ? leads.length : leads.filter((l) => l.status === s).length);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1.5 rounded-full bg-charcoal p-1.5">
          {["all", "new", "contacted", "closed"].map((s) => (
            <button key={s} onClick={() => setStatus(s)} className={cn("rounded-full px-4 py-2 text-sm font-medium capitalize transition-colors", status === s ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>{s} <span className="ml-1 text-xs opacity-60">{count(s)}</span></button>
          ))}
        </div>
        <div className="relative min-w-[200px] flex-1"><Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input className={cn(inp, "bg-charcoal pl-11")} placeholder="Search name, email, message…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <button className={btnGhost} onClick={() => pdf(list, false)} disabled={!list.length}><FileText className="size-4" /> Export PDF</button>
        <button className={btnGhost} onClick={csv}><Download className="size-4" /> CSV</button>
      </div>
      <Card className="p-2 md:p-3">
        {list.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">No leads match.</p> : (
          <>
            <div className="hidden grid-cols-[2fr_1.4fr_1.3fr_110px_90px] gap-4 px-4 py-2 text-xs font-medium text-muted-foreground md:grid"><span>Lead</span><span>Services</span><span>Received</span><span>Status</span><span /></div>
            <ul>
              {list.map((l) => (
                <li key={l.id} className="group flex items-center gap-2 rounded-2xl pr-3 transition-colors hover:bg-graphite">
                  <button onClick={() => setOpen(l)} className="grid min-w-0 flex-1 items-center gap-4 px-4 py-3.5 text-left md:grid-cols-[2fr_1.4fr_1.3fr_110px]">
                    <span className="flex min-w-0 items-center gap-3"><Avatar name={l.name} /><span className="min-w-0"><span className="block truncate font-medium">{l.name}</span><span className="block truncate text-xs text-muted-foreground">{l.email}</span></span></span>
                    <span className="hidden truncate text-sm text-muted-foreground md:block">{l.services.join(", ") || (l.kind === "quote" ? "Quote request" : "Enquiry")}</span>
                    <span className="hidden text-sm text-muted-foreground md:block">{day(l.createdAt)}</span>
                    <span><StatusPill s={l.status} /></span>
                  </button>
                  <button onClick={() => pdf([l], true)} aria-label={`Export ${l.name} as PDF`} title="Export PDF" className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-charcoal hover:text-foreground"><FileText className="size-4" /></button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
      {open && <LeadModal lead={leads.find((l) => l.id === open.id) ?? open} templates={templates} onClose={() => setOpen(null)} reload={reload} onPdf={() => pdf([open], true)} />}
    </div>
  );
}

function LeadModal({ lead, templates, onClose, reload, onPdf }: { lead: Lead; templates: Tpl[]; onClose: () => void; reload: () => void; onPdf: () => void }) {
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [tpl, setTpl] = useState(templates.find((t) => t.id !== "tpl-lead-notify" && t.id !== "tpl-user-welcome")?.id ?? "");
  const [busy, setBusy] = useState(false);
  const patch = async (body: object) => {
    try {
      await api(`leads/${lead.id}`, { method: "PATCH", body });
      reload();
      toast.success("Saved");
    } catch (e) {
      fail(e);
    }
  };
  return (
    <Modal title={lead.name} onClose={onClose} wide>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 text-sm">
          <dl className="grid grid-cols-[100px_1fr] gap-x-3 gap-y-2.5">
            {[["Received", fmt(lead.createdAt)], ["Type", lead.kind], ["Email", lead.email], ["Phone", lead.phone || "-"], ["Services", lead.services.join(", ") || "-"], ...Object.entries(lead.details)].map(([k, v]) => (
              <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="break-words">{v}</dd></div>
            ))}
          </dl>
          {lead.message && <div className="rounded-2xl bg-graphite p-4 leading-relaxed">{lead.message}</div>}
          {lead.emailLog && lead.emailLog.length > 0 && (<div><Label>Email log</Label><ul className="space-y-1 text-xs text-muted-foreground">{lead.emailLog.map((e, i) => <li key={i}>{e}</li>)}</ul></div>)}
        </div>
        <div className="space-y-5">
          <div><Label>Status</Label><div className="flex gap-2">{(["new", "contacted", "closed"] as const).map((s) => <button key={s} onClick={() => patch({ status: s })} className={cn("flex-1 rounded-full px-3 py-2 text-sm font-medium capitalize", lead.status === s ? "bg-foreground text-background" : "bg-graphite hover:bg-[#2a2a2a]")}>{s}</button>)}</div></div>
          <div><Label>Internal notes</Label><textarea className={cn(inp, "min-h-24 resize-none")} value={notes} onChange={(e) => setNotes(e.target.value)} /><button className={cn(btnGhost, "mt-2")} onClick={() => patch({ notes })}>Save notes</button></div>
          <div>
            <Label>Send an email template</Label>
            <div className="flex gap-2"><select className={inp} value={tpl} onChange={(e) => setTpl(e.target.value)}>{templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
              <button className={btnPrimary} disabled={busy || !tpl} onClick={async () => { setBusy(true); try { await api(`leads/${lead.id}/email`, { body: { templateId: tpl } }); toast.success("Email sent"); reload(); } catch (e) { fail(e); } finally { setBusy(false); } }}><Send className="size-4" /></button></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={btnPrimary} onClick={onPdf}><FileText className="size-4" /> Export PDF</button>
            <a className={btnGhost} href={`mailto:${lead.email}`}><Mail className="size-4" /> Mail app</a>
            {lead.phone && <a className={btnGhost} href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            <button className={cn(btnGhost, "ml-auto text-destructive")} onClick={async () => { if (!confirm("Delete this lead?")) return; try { await api(`leads/${lead.id}`, { method: "DELETE" }); reload(); onClose(); } catch (e) { fail(e); } }}><Trash2 className="size-4" /></button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ───────── portfolio CMS ───────── */
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const csvList = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

function Portfolio({ projects, reload }: { projects: Project[]; reload: () => void }) {
  const [edit, setEdit] = useState<Project | "new" | null>(null);
  const move = async (i: number, d: number) => {
    const ids = projects.map((p) => p.id);
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    try { await api("projects/reorder", { body: { ids } }); reload(); } catch (e) { fail(e); }
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">Everything here appears on the public Portfolio and the homepage instantly.</p><div className="flex gap-2"><a href="/portfolio" target="_blank" className={btnGhost}><ExternalLink className="size-4" /> View page</a><button className={btnPrimary} onClick={() => setEdit("new")}><Plus className="size-4" /> Add project</button></div></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((p, i) => (
          <div key={p.id} className="group overflow-hidden rounded-3xl bg-charcoal">
            <div className="relative aspect-[16/10] bg-graphite">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" className="size-full object-cover" />
              <span className={cn("absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium backdrop-blur", p.published ? "bg-black/60 text-[#8be2ad]" : "bg-black/60 text-muted-foreground")}>{p.published ? "Published" : "Draft"}</span>
            </div>
            <div className="p-4">
              <p className="truncate font-semibold">{p.title}</p>
              <p className="truncate text-xs text-muted-foreground">{p.category} · /{p.slug}</p>
              <div className="mt-3 flex items-center gap-1">
                <button onClick={() => setEdit(p)} className={cn(btnGhost, "!px-4 !py-2")}><Pencil className="size-3.5" /> Edit</button>
                <span className="ml-auto flex">
                  <button aria-label="Move up" onClick={() => move(i, -1)} className="flex size-8 items-center justify-center rounded-full hover:bg-graphite"><ArrowUp className="size-4" /></button>
                  <button aria-label="Move down" onClick={() => move(i, 1)} className="flex size-8 items-center justify-center rounded-full hover:bg-graphite"><ArrowDown className="size-4" /></button>
                  <button aria-label="Delete" onClick={async () => { if (!confirm(`Delete "${p.title}"?`)) return; try { await api(`projects/${p.id}`, { method: "DELETE" }); reload(); } catch (e) { fail(e); } }} className="flex size-8 items-center justify-center rounded-full text-destructive hover:bg-graphite"><Trash2 className="size-4" /></button>
                </span>
              </div>
            </div>
          </div>
        ))}
        <button onClick={() => setEdit("new")} className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-3xl bg-charcoal text-muted-foreground transition-colors hover:bg-graphite hover:text-foreground"><span className="flex size-12 items-center justify-center rounded-full bg-graphite"><Plus className="size-5" /></span>Add project</button>
      </div>
      {edit && <ProjectEditor project={edit === "new" ? null : edit} onClose={() => setEdit(null)} done={() => { setEdit(null); reload(); }} />}
    </div>
  );
}

/** A text field or textarea. Defined at module level: a component created inside the editor would be a new type on every
 *  keystroke, React would remount the input and it would lose focus after each letter. */
function PField({ label, value, onChange, rows }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <div>
      <Label>{label}</Label>
      {rows ? <textarea rows={rows} className={cn(inp, "resize-y")} value={value} onChange={(e) => onChange(e.target.value)} /> : <input className={inp} value={value} onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}

function ProjectEditor({ project, onClose, done }: { project: Project | null; onClose: () => void; done: () => void }) {
  const [f, setF] = useState(() => ({
    title: project?.title ?? "", slug: project?.slug ?? "", category: project?.category ?? "Web Apps", type: project?.type ?? "", tagline: project?.tagline ?? "", image: project?.image ?? "", detailImage: project?.detailImage ?? "", liveUrl: project?.liveUrl ?? "",
    overview: project?.overview ?? "", challenge: project?.challenge ?? "", solution: project?.solution ?? "", services: (project?.services ?? []).join(", "), stack: (project?.stack ?? []).join(", "),
    highlights: (project?.highlights ?? []).join("\n"), outcomes: (project?.outcomes ?? []).join("\n"), published: project?.published ?? true,
    seoTitle: project?.seoTitle ?? "", seoDescription: project?.seoDescription ?? "", ogImage: project?.ogImage ?? "",
  }));
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string | boolean) => setF((s) => ({ ...s, [k]: v, ...(k === "title" && !project && typeof v === "string" ? { slug: slugify(v) } : {}) }));
  const save = async () => {
    setBusy(true);
    try {
      const body = { slug: f.slug, title: f.title, category: f.category, type: f.type, tagline: f.tagline, image: f.image, detailImage: f.detailImage, liveUrl: f.liveUrl, overview: f.overview, challenge: f.challenge, solution: f.solution, services: csvList(f.services), stack: csvList(f.stack), highlights: lines(f.highlights), outcomes: lines(f.outcomes), published: f.published, seoTitle: f.seoTitle, seoDescription: f.seoDescription, ogImage: f.ogImage };
      await (project ? api(`projects/${project.id}`, { method: "PUT", body }) : api("projects", { body }));
      toast.success("Project saved");
      done();
    } catch (e) { fail(e); } finally { setBusy(false); }
  };
  const T = ({ k, label, rows }: { k: keyof typeof f; label: string; rows?: number }) => <PField label={label} value={f[k] as string} onChange={(v) => set(k, v)} rows={rows} />;
  return (
    <Modal title={project ? "Edit project" : "Add project"} onClose={onClose} wide>
      <div className="grid gap-4 md:grid-cols-2">
        {/* T is only a thin wrapper around the module-level PField, called as a function (not as <T/>) so inputs keep focus */}
        {T({ k: "title", label: "Title" })}{T({ k: "slug", label: "URL slug" })}{T({ k: "category", label: "Category (filter)" })}{T({ k: "type", label: "Type (e.g. SaaS platform)" })}
        <div className="md:col-span-2">{T({ k: "tagline", label: "Tagline" })}</div>
        <div className="md:col-span-2">
          {T({ k: "liveUrl", label: "Website link (optional): adds a “Visit website” button on the project page" })}
          <p className="mt-1.5 text-xs text-muted-foreground">Example: https://stackline.com . Leave empty to hide the button.</p>
        </div>
        <div className="md:col-span-2 grid gap-4 md:grid-cols-2">
          <ImageField label="Card image (portfolio list and homepage)" value={f.image} onChange={(v) => set("image", v)} hint="Shown on the portfolio cards. 4:5 or 16:10 both work." />
          <ImageField label="Project page image (the big image on the case study page)" value={f.detailImage} onChange={(v) => set("detailImage", v)} hint="Best size 1600 × 900. Leave empty to reuse the card image." />
        </div>
        <div className="md:col-span-2">{T({ k: "overview", label: "Overview", rows: 2 })}</div>
        {T({ k: "challenge", label: "Challenge", rows: 4 })}{T({ k: "solution", label: "Solution", rows: 4 })}
        {T({ k: "services", label: "Services (comma separated)" })}{T({ k: "stack", label: "Built with (comma separated)" })}
        {T({ k: "highlights", label: "Highlights (one per line)", rows: 4 })}{T({ k: "outcomes", label: "What it delivers (one per line)", rows: 4 })}
        <div className="md:col-span-2"><p className="mb-1 mt-2 text-sm font-semibold">SEO &amp; social sharing (optional)</p><p className="text-xs text-muted-foreground">Leave empty to generate them from the project details.</p></div>
        {T({ k: "seoTitle", label: "Meta title" })}
        <ImageField label="Social thumbnail (defaults to the card image)" value={f.ogImage} onChange={(v) => set("ogImage", v)} hint="Best size 1200 × 630." />
        <div className="md:col-span-2">{T({ k: "seoDescription", label: "Meta description", rows: 2 })}</div>
        <div className="md:col-span-2"><Switch on={f.published} onChange={(v) => set("published", v)} label="Published on the website" /></div>
      </div>
      <div className="mt-6 flex justify-end gap-2"><button className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} disabled={busy} onClick={save}>{busy ? "Saving…" : "Save project"}</button></div>
    </Modal>
  );
}

/* ───────── settings: email / templates / AI assistant / account ───────── */
function SettingsTab({ me, settings, templates, chat, sub, setSub, reload }: { me: PUser; settings: Settings | null; templates: Tpl[]; chat: Chat | null; sub: string; setSub: (s: string) => void; reload: () => void }) {
  const isAdmin = me.role === "admin";
  const items = [
    { id: "email", label: "Email", icon: Mail, admin: true },
    { id: "templates", label: "Email templates", icon: FileText },
    { id: "assistant", label: "AI assistant", icon: Bot, admin: true },
    { id: "performance", label: "Cache & speed", icon: Gauge, admin: true },
    { id: "account", label: "Account", icon: UserCog },
  ].filter((i) => !i.admin || isAdmin);
  const cur = items.some((i) => i.id === sub) ? sub : items[0]!.id;
  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {items.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setSub(id)} className={cn("flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors", cur === id ? "bg-charcoal text-foreground" : "text-muted-foreground hover:bg-charcoal/60 hover:text-foreground")}><Icon className="size-4" />{label}</button>
        ))}
      </nav>
      <div className="min-w-0">
        {cur === "email" && settings && <SettingsForm initial={settings} templates={templates} reload={reload} />}
        {cur === "templates" && <Templates templates={templates} isAdmin={isAdmin} reload={reload} />}
        {cur === "assistant" && chat && <ChatTab initial={chat} reload={reload} />}
        {cur === "performance" && <CacheCard />}
        {cur === "account" && <Account me={me} reload={reload} />}
      </div>
    </div>
  );
}

function SettingsForm({ initial, templates, reload }: { initial: Settings; templates: Tpl[]; reload: () => void }) {
  const [s, setS] = useState(initial);
  const [test, setTest] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  useEffect(() => setS(initial), [initial]);
  const up = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((x) => ({ ...x, [k]: v }));
  return (
    <div className="space-y-5">
      <Section title="Email provider" hint="How the website sends lead notifications, auto-replies and template emails.">
        <div className="grid gap-2 sm:grid-cols-3">{(["none", "smtp", "resend"] as const).map((p) => <button key={p} onClick={() => up("provider", p)} className={cn("rounded-2xl px-4 py-3.5 text-left transition-colors", s.provider === p ? "bg-foreground text-background" : "bg-graphite hover:bg-[#2a2a2a]")}><span className="block font-semibold">{p === "none" ? "Off" : p === "smtp" ? "SMTP" : "Resend"}</span><span className={cn("text-xs", s.provider === p ? "text-background/70" : "text-muted-foreground")}>{p === "none" ? "Save leads only" : p === "smtp" ? "Gmail, Zoho, cPanel…" : "API key, no server"}</span></button>)}</div>
        {s.provider === "smtp" && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div><Label>SMTP host</Label><input className={inp} placeholder="smtp.gmail.com" value={s.smtp.host} onChange={(e) => up("smtp", { ...s.smtp, host: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3"><div><Label>Port</Label><input className={inp} type="number" value={s.smtp.port} onChange={(e) => up("smtp", { ...s.smtp, port: Number(e.target.value) })} /></div><div className="flex items-end pb-3"><Switch on={s.smtp.secure} onChange={(v) => up("smtp", { ...s.smtp, secure: v })} label="SSL (465)" /></div></div>
            <div><Label>Username</Label><input className={inp} autoComplete="off" value={s.smtp.user} onChange={(e) => up("smtp", { ...s.smtp, user: e.target.value })} /></div>
            <div><Label>Password / app password</Label><div className="relative"><input className={inp} type={show ? "text" : "password"} autoComplete="new-password" value={s.smtp.pass} onChange={(e) => up("smtp", { ...s.smtp, pass: e.target.value })} /><button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div></div>
          </div>
        )}
        {s.provider === "resend" && <div className="mt-5"><Label>Resend API key</Label><input className={inp} type="password" autoComplete="new-password" placeholder="re_..." value={s.resendApiKey} onChange={(e) => up("resendApiKey", e.target.value)} /></div>}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div><Label>From name</Label><input className={inp} value={s.fromName} onChange={(e) => up("fromName", e.target.value)} /></div>
          <div><Label>From email</Label><input className={inp} type="email" value={s.fromEmail} onChange={(e) => up("fromEmail", e.target.value)} /></div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Gmail: host smtp.gmail.com, port 587, and an App Password. The from address must belong to a domain your provider has verified.</p>
      </Section>
      <Section title="Automation" hint="What happens automatically when someone submits a form.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Label>Send new-lead notifications to</Label><input className={inp} placeholder="you@company.com, team@company.com" value={s.notifyTo} onChange={(e) => up("notifyTo", e.target.value)} /></div>
          <div><Label>Notification template</Label><select className={inp} value={s.notifyTemplateId} onChange={(e) => up("notifyTemplateId", e.target.value)}>{templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
          <div><Label>Auto-reply template</Label><select className={inp} value={s.autoReplyTemplateId} onChange={(e) => up("autoReplyTemplateId", e.target.value)}>{templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
          <div className="sm:col-span-2"><Switch on={s.autoReply} onChange={(v) => up("autoReply", v)} label="Auto-reply to the customer" /></div>
        </div>
      </Section>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-charcoal p-5">
        <div className="flex min-w-[260px] flex-1 gap-2"><input className={inp} type="email" placeholder="Send a test email to…" value={test} onChange={(e) => setTest(e.target.value)} /><button className={btnGhost} disabled={!test} onClick={async () => { try { await api("settings", { method: "PUT", body: s }); await api("settings/test", { body: { to: test } }); toast.success("Test email sent"); } catch (e) { fail(e); } }}><Send className="size-4" /> Test</button></div>
        <button className={btnPrimary} disabled={busy} onClick={async () => { setBusy(true); try { await api("settings", { method: "PUT", body: s }); toast.success("Email settings saved"); reload(); } catch (e) { fail(e); } finally { setBusy(false); } }}>Save settings</button>
      </div>
    </div>
  );
}

const VARS = ["name", "email", "phone", "company", "services", "message", "kind", "site", "phoneDisplay", "password"];
function Templates({ templates, isAdmin, reload }: { templates: Tpl[]; isAdmin: boolean; reload: () => void }) {
  const [sel, setSel] = useState<string | "new">(templates[0]?.id ?? "new");
  const cur = templates.find((t) => t.id === sel);
  const [f, setF] = useState({ name: cur?.name ?? "", subject: cur?.subject ?? "", body: cur?.body ?? "" });
  const [preview, setPreview] = useState("");
  const body = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const t = templates.find((x) => x.id === sel); setF({ name: t?.name ?? "", subject: t?.subject ?? "", body: t?.body ?? "" }); }, [sel, templates]);
  useEffect(() => {
    if (!isAdmin) return;
    const h = setTimeout(() => api<{ html: string }>("templates/preview", { body: f }).then((r) => setPreview(r.html)).catch(() => {}), 350);
    return () => clearTimeout(h);
  }, [f, isAdmin]);
  const insert = (v: string) => { const el = body.current; const tag = `{{${v}}}`; if (!el) return setF((x) => ({ ...x, body: x.body + tag })); const { selectionStart: a, selectionEnd: b } = el; setF((x) => ({ ...x, body: x.body.slice(0, a) + tag + x.body.slice(b) })); };
  if (!isAdmin) return <Card><p className="text-sm text-muted-foreground">Only admins can edit templates. You can send them to leads from the Leads tab.</p></Card>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {templates.map((t) => <button key={t.id} onClick={() => setSel(t.id)} className={cn("rounded-full px-4 py-2 text-sm font-medium", sel === t.id ? "bg-foreground text-background" : "bg-charcoal text-muted-foreground hover:text-foreground")}>{t.name}</button>)}
        <button className={cn(btnGhost, "!py-2")} onClick={() => { setSel("new"); setF({ name: "", subject: "", body: "<p>Hi {{name}},</p>\n<p></p>" }); }}><Plus className="size-4" /> New</button>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="space-y-3">
          <div><Label>Template name</Label><input className={inp} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div><Label>Subject</Label><input className={inp} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
          <div><Label>Body (HTML)</Label><textarea ref={body} rows={12} className={cn(inp, "resize-y font-mono text-xs")} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
          <div className="flex flex-wrap gap-1.5">{VARS.map((v) => <button key={v} onClick={() => insert(v)} className="rounded-full bg-graphite px-3 py-1 text-xs hover:bg-[#2a2a2a]">{`{{${v}}}`}</button>)}</div>
          <div className="flex justify-between gap-2">
            {cur && !cur.builtIn ? <button className={cn(btnGhost, "text-destructive")} onClick={async () => { if (!confirm("Delete template?")) return; try { await api(`templates/${cur.id}`, { method: "DELETE" }); setSel(templates[0]?.id ?? "new"); reload(); } catch (e) { fail(e); } }}><Trash2 className="size-4" /></button> : <span />}
            <button className={btnPrimary} onClick={async () => { try { if (sel === "new") { const r = await api<{ template: Tpl }>("templates", { body: f }); setSel(r.template.id); } else await api(`templates/${sel}`, { method: "PUT", body: f }); toast.success("Template saved"); reload(); } catch (e) { fail(e); } }}>Save template</button>
          </div>
        </Card>
        <Card className="p-3"><p className="mb-2 px-2 text-xs text-muted-foreground">Live preview with sample data</p><iframe title="Email preview" srcDoc={preview} className="h-[560px] w-full rounded-2xl bg-white" /></Card>
      </div>
    </div>
  );
}

/** Questions and answers for the website chat assistant (Nex). */
function ChatTab({ initial, reload }: { initial: Chat; reload: () => void }) {
  const [c, setC] = useState<Chat>(initial);
  const [busy, setBusy] = useState(false);
  const [chip, setChip] = useState("");
  useEffect(() => setC(initial), [initial]);
  const upEntry = (id: string, patch: Partial<ChatEntry>) => setC((x) => ({ ...x, entries: x.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const save = async () => {
    setBusy(true);
    try {
      await api("chat", { method: "PUT", body: { ...c, entries: c.entries.filter((e) => e.question.trim() && e.answer.trim()) } });
      toast.success("Assistant updated. Live on the website now.");
      reload();
    } catch (e) { fail(e); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-5">
      <Section title="Assistant" hint="Nex, the chat character in the corner of the website." action={<Switch on={c.enabled} onChange={(v) => setC({ ...c, enabled: v })} label={c.enabled ? "Online" : "Offline"} />}>
        <div className="space-y-4">
          <div><Label>Greeting message</Label><textarea rows={2} className={cn(inp, "resize-none")} value={c.greeting} onChange={(e) => setC({ ...c, greeting: e.target.value })} /></div>
          <div>
            <Label>Quick-reply buttons (up to 8)</Label>
            <div className="flex flex-wrap gap-2">
              {c.quick.map((q, i) => <span key={i} className="inline-flex items-center gap-2 rounded-full bg-graphite py-1.5 pl-4 pr-2 text-sm">{q}<button onClick={() => setC({ ...c, quick: c.quick.filter((_, k) => k !== i) })} aria-label="Remove" className="flex size-6 items-center justify-center rounded-full hover:bg-charcoal"><X className="size-3.5" /></button></span>)}
              {c.quick.length < 8 && <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (chip.trim()) { setC({ ...c, quick: [...c.quick, chip.trim()] }); setChip(""); } }}><input className={cn(inp, "!w-56 !py-2")} placeholder="Add a button…" value={chip} onChange={(e) => setChip(e.target.value)} /><button className={cn(btnGhost, "!py-2")}><Plus className="size-4" /></button></form>}
            </div>
          </div>
          <div><Label>When Nex does not know the answer</Label><textarea rows={2} className={cn(inp, "resize-none")} value={c.fallback} onChange={(e) => setC({ ...c, fallback: e.target.value })} /></div>
        </div>
      </Section>

      <Section title="Questions and answers" hint="Visitors asking about these topics get your exact answer. Add keywords people might type (Urdu or English)." action={<button className={btnGhost} onClick={() => setC({ ...c, entries: [...c.entries, { id: crypto.randomUUID(), question: "", keywords: [], answer: "" }] })}><Plus className="size-4" /> Add answer</button>}>
        {c.entries.length === 0 ? <p className="rounded-2xl bg-graphite p-6 text-sm text-muted-foreground">No custom answers yet. Example: question &quot;Do you work with Shopify?&quot;, keywords &quot;shopify, store, ecommerce&quot;.</p> : (
          <ul className="space-y-3">
            {c.entries.map((e, i) => (
              <li key={e.id} className="space-y-3 rounded-2xl bg-graphite/60 p-4">
                <div className="flex items-center justify-between"><span className="text-xs font-medium text-muted-foreground">Answer {i + 1}</span><button onClick={() => setC({ ...c, entries: c.entries.filter((x) => x.id !== e.id) })} aria-label="Delete" className="flex size-8 items-center justify-center rounded-full text-destructive hover:bg-charcoal"><Trash2 className="size-4" /></button></div>
                <div className="grid gap-3 md:grid-cols-2">
                  <div><Label>Question</Label><input className={cn(inp, "bg-charcoal")} value={e.question} onChange={(ev) => upEntry(e.id, { question: ev.target.value })} placeholder="What is your delivery time?" /></div>
                  <div><Label>Keywords (comma separated)</Label><input className={cn(inp, "bg-charcoal")} value={e.keywords.join(", ")} onChange={(ev) => upEntry(e.id, { keywords: ev.target.value.split(",").map((k) => k.trim()).filter(Boolean) })} placeholder="delivery, time, how long, kitna time" /></div>
                </div>
                <div><Label>Answer</Label><textarea rows={3} className={cn(inp, "resize-y bg-charcoal")} value={e.answer} onChange={(ev) => upEntry(e.id, { answer: ev.target.value })} /></div>
                <div className="grid gap-3 md:grid-cols-2">
                  <div><Label>Button label (optional)</Label><input className={cn(inp, "bg-charcoal")} value={e.ctaLabel ?? ""} onChange={(ev) => upEntry(e.id, { ctaLabel: ev.target.value })} placeholder="Get a free quote" /></div>
                  <div><Label>Button link (optional)</Label><input className={cn(inp, "bg-charcoal")} value={e.ctaHref ?? ""} onChange={(ev) => upEntry(e.id, { ctaHref: ev.target.value })} placeholder="/get-quote" /></div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <div className="flex justify-end"><button className={btnPrimary} disabled={busy} onClick={save}>{busy ? "Saving…" : "Save assistant"}</button></div>
    </div>
  );
}

/* ───────── users + account ───────── */
const genPw = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 54]).join("");

function UsersTab({ me, users, reload }: { me: PUser; users: PUser[]; reload: () => void }) {
  const [f, setF] = useState({ name: "", email: "", password: genPw(), role: "editor" as "admin" | "editor", sendWelcome: false });
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <Section title="Team members" hint="Admins manage everything. Editors handle leads and the portfolio.">
        <ul className="space-y-2">
          {users.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-graphite/60 px-4 py-3">
              <Avatar name={u.name} />
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{u.name}{u.id === me.id && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}</span><span className="block truncate text-xs text-muted-foreground">{u.email} · joined {day(u.createdAt)}</span></span>
              <select disabled={u.id === me.id} value={u.role} onChange={async (e) => { try { await api(`users/${u.id}`, { method: "PATCH", body: { role: e.target.value } }); reload(); } catch (x) { fail(x); } }} className="rounded-full bg-charcoal px-3 py-1.5 text-xs"><option value="admin">admin</option><option value="editor">editor</option></select>
              <button title="Reset password" onClick={async () => { const p = prompt(`New password for ${u.name} (min 8 characters)`, genPw()); if (!p) return; try { await api(`users/${u.id}`, { method: "PATCH", body: { password: p } }); toast.success("Password reset. Share it securely."); } catch (x) { fail(x); } }} className="flex size-8 items-center justify-center rounded-full hover:bg-charcoal"><KeyRound className="size-4" /></button>
              <button title="Delete" disabled={u.id === me.id} onClick={async () => { if (!confirm(`Delete ${u.name}?`)) return; try { await api(`users/${u.id}`, { method: "DELETE" }); reload(); } catch (x) { fail(x); } }} className="flex size-8 items-center justify-center rounded-full text-destructive hover:bg-charcoal disabled:opacity-30"><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Add a user">
        <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { const r = await api<{ mail?: string }>("users", { body: f }); toast.success(r.mail ?? "User created"); setF({ name: "", email: "", password: genPw(), role: "editor", sendWelcome: false }); reload(); } catch (x) { fail(x); } finally { setBusy(false); } }}>
          <div><Label>Full name</Label><input className={inp} required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div><Label>Email</Label><input className={inp} type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><Label>Temporary password</Label><div className="flex gap-2"><input className={inp} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} minLength={8} required /><button type="button" className={btnGhost} onClick={() => setF({ ...f, password: genPw() })}>New</button></div></div>
          <div><Label>Role</Label><select className={inp} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as "admin" | "editor" })}><option value="editor">Editor: leads and portfolio</option><option value="admin">Admin: everything</option></select></div>
          <Switch on={f.sendWelcome} onChange={(v) => setF({ ...f, sendWelcome: v })} label="Email the login details" />
          <button className={cn(btnPrimary, "w-full")} disabled={busy}>Create user</button>
        </form>
      </Section>
    </div>
  );
}

function Account({ me, reload }: { me: PUser; reload: () => void }) {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  return (
    <Section title="Your account" hint={`${me.name} · ${me.email} · ${me.role}`}>
      <form className="max-w-md space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await api("password", { body: { current: cur, next } }); toast.success("Password changed"); setCur(""); setNext(""); reload(); } catch (x) { fail(x); } }}>
        <div><Label>Current password</Label><input className={inp} type="password" autoComplete="current-password" required value={cur} onChange={(e) => setCur(e.target.value)} /></div>
        <div><Label>New password (8+ characters)</Label><input className={inp} type="password" autoComplete="new-password" minLength={8} required value={next} onChange={(e) => setNext(e.target.value)} /></div>
        <button className={btnPrimary}>Change password</button>
      </form>
    </Section>
  );
}

/* ───────── shell ───────── */
const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, desc: "What needs your attention today" },
  { id: "leads", label: "Leads", icon: Inbox, desc: "Enquiries and quote requests from the website" },
  { id: "analytics", label: "Visitors", icon: Activity, desc: "Who visits the site, which pages they open and where they come from", admin: true },
  { id: "portfolio", label: "Portfolio", icon: FolderKanban, desc: "Case studies shown on the website" },
  { id: "visual", label: "Edit with Visual", icon: MousePointerClick, desc: "Click text on the real page and edit it live" },
  { id: "content", label: "Content & menu", icon: FileEdit, desc: "Edit the text of every page, the menu, footer links and business details" },
  { id: "seo", label: "SEO & social", icon: Globe2, desc: "Meta titles, descriptions, social thumbnails and schema for each page" },
  { id: "branding", label: "Branding", icon: Palette, desc: "Logo and favicon" },
  { id: "users", label: "Users", icon: Users, desc: "Who can sign in to this dashboard", admin: true },
  { id: "settings", label: "Settings", icon: SettingsIcon, desc: "Email, templates, AI assistant and your account" },
];

export function AdminDashboard() {
  const [me, setMe] = useState<PUser | null | undefined>(undefined);
  const [tab, setTab] = useState("overview");
  const [sub, setSub] = useState("email");
  const [nav, setNav] = useState(false);
  const [visual, setVisual] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<PUser[]>([]);
  const [templates, setTemplates] = useState<Tpl[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);

  const load = useCallback(async (u: PUser) => {
    try {
      const [l, p, t] = await Promise.all([api<{ leads: Lead[] }>("leads"), api<{ projects: Project[] }>("projects"), api<{ templates: Tpl[] }>("templates")]);
      setLeads(l.leads); setProjects(p.projects); setTemplates(t.templates);
      if (u.role === "admin") {
        const [us, st, ch] = await Promise.all([api<{ users: PUser[] }>("users"), api<{ settings: Settings }>("settings"), api<{ chat: Chat }>("chat")]);
        setUsers(us.users); setSettings(st.settings); setChat(ch.chat);
      }
    } catch (e) { fail(e); }
  }, []);
  const refreshMe = useCallback(async () => { try { const r = await api<{ user: PUser }>("me"); setMe(r.user); return r.user; } catch { setMe(null); return null; } }, []);
  useEffect(() => { refreshMe().then((u) => u && load(u)); }, [refreshMe, load]);
  const reload = () => { if (me) { refreshMe(); load(me); } };
  const go = (t: string, s?: string) => { if (t === "visual") { setVisual(true); setNav(false); return; } setTab(t); if (s) setSub(s); setNav(false); window.scrollTo({ top: 0 }); };

  if (me === undefined) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  if (!me) return <Login onDone={(u) => { setMe(u); load(u); }} />;

  const tabs = TABS.filter((t) => !t.admin || me.role === "admin");
  const active = tabs.find((t) => t.id === tab) ?? tabs[0]!;
  const newCount = leads.filter((l) => l.status === "new").length;
  const signOut = async () => { await api("logout", { method: "POST" }).catch(() => {}); setMe(null); };

  const Nav = (
    <nav className="space-y-1">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button key={id} onClick={() => go(id)} className={cn("relative flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors", tab === id ? "bg-graphite text-foreground" : "text-muted-foreground hover:bg-graphite/50 hover:text-foreground")}>
          {tab === id && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-primary" />}
          <Icon className="size-[18px]" /> {label}
          {id === "leads" && newCount > 0 && <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">{newCount}</span>}
        </button>
      ))}
    </nav>
  );
  const Profile = (
    <div className="space-y-2">
      <div className="flex items-center gap-3 rounded-2xl bg-graphite/60 p-3"><Avatar name={me.name} /><span className="min-w-0"><span className="block truncate text-sm font-medium">{me.name}</span><span className="block text-xs capitalize text-muted-foreground">{me.role}</span></span></div>
      <a href="/" target="_blank" className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"><ExternalLink className="size-4" /> View website</a>
      <button onClick={signOut} className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"><LogOut className="size-4" /> Sign out</button>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col justify-between bg-charcoal p-5 lg:flex">
        <div><Logo className="mb-9 ml-2 mt-1 w-32" />{Nav}</div>
        {Profile}
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 bg-ink/90 px-5 py-5 backdrop-blur-xl lg:px-10">
          <div className="flex items-center gap-3">
            <button className="flex size-10 items-center justify-center rounded-full bg-charcoal lg:hidden" onClick={() => setNav(true)} aria-label="Menu"><Menu className="size-5" /></button>
            <div><h1 className="text-xl font-semibold leading-tight md:text-2xl">{tab === "overview" ? `Welcome back, ${me.name.split(" ")[0]}` : active.label}</h1><p className="text-sm text-muted-foreground">{active.desc}</p></div>
          </div>
        </header>
        <main className="mx-auto max-w-[1240px] px-5 pb-20 pt-3 lg:px-10">
          {me.mustChangePassword && tab !== "settings" && (
            <button onClick={() => go("settings", "account")} className="mb-5 flex w-full items-center gap-3 rounded-2xl bg-primary/12 px-5 py-4 text-left text-sm text-primary"><AlertTriangle className="size-5 shrink-0" /> You are using a temporary password. Change it now.</button>
          )}
          {/* each tab fades up when opened */}
          <div key={tab} className="adm-in">
            {tab === "overview" && <Overview me={me} leads={leads} projects={projects} users={users} settings={settings} chat={chat} go={go} />}
            {tab === "leads" && <Leads leads={leads} templates={templates} reload={reload} />}
            {tab === "analytics" && me.role === "admin" && <AnalyticsTab />}
            {tab === "portfolio" && <Portfolio projects={projects} reload={reload} />}
            {tab === "content" && <ContentTab />}
            {tab === "seo" && <SeoTab />}
            {tab === "branding" && <BrandingTab />}
            {tab === "users" && me.role === "admin" && <UsersTab me={me} users={users} reload={reload} />}
            {tab === "settings" && <SettingsTab me={me} settings={settings} templates={templates} chat={chat} sub={sub} setSub={setSub} reload={reload} />}
          </div>
        </main>
      </div>

      {visual && <VisualEditor onClose={() => setVisual(false)} />}

      {nav && (
        <div className="fixed inset-0 z-[80] lg:hidden" onClick={() => setNav(false)}>
          <div className="absolute inset-0 bg-black/70" />
          <aside className="relative flex h-full w-72 flex-col justify-between bg-charcoal p-5" onClick={(e) => e.stopPropagation()}>
            <div><div className="mb-8 flex items-center justify-between"><Logo className="w-28" /><button onClick={() => setNav(false)} aria-label="Close"><X className="size-5" /></button></div>{Nav}</div>
            {Profile}
          </aside>
        </div>
      )}
    </div>
  );
}
