import nodemailer from "nodemailer";
import { SITE } from "@/lib/site";
import { TEMPLATE_VARIABLES } from "./templates";
import { getSettings, type Settings, type Template } from "./store";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Replace {{vars}} in a template string. Values are HTML-escaped; unknown vars become empty. */
export function render(text: string, vars: Record<string, string>, escape = true): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k: string) => {
    const v = vars[k] ?? "";
    return escape ? esc(v).replace(/\n/g, "<br>") : v;
  });
}

export const baseVars = (v: Record<string, string>): Record<string, string> => {
  const all: Record<string, string> = Object.fromEntries(TEMPLATE_VARIABLES.map((k) => [k, ""]));
  const merged: Record<string, string> = { ...all, site: SITE.url, phoneDisplay: SITE.phoneDisplay, ...v };
  if (!merged["firstName"]) merged["firstName"] = (merged["name"] ?? "").trim().split(/\s+/)[0] ?? "";
  return merged;
};

/* ───────── layout ───────── */

const BRAND = "#0a0a0a";
const YELLOW = "#F5ED00";

/**
 * Branded HTML shell for every outgoing email: table layout that works in Gmail, Outlook and phones, a hidden preheader
 * (the grey preview line next to the subject), no remote images, and a footer that says who sent the mail and why.
 * Plain, readable emails with a real footer are what mail providers trust.
 */
export function layout(inner: string, preheader = ""): string {
  const pre = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px">${esc(preheader)}${"&nbsp;&zwnj;".repeat(40)}</div>`
    : "";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Nexvora Solutions</title></head>
<body style="margin:0;padding:0;background:#f3f3f1;font-family:-apple-system,'Segoe UI',Roboto,Arial,Helvetica,sans-serif;color:#1a1a1a;-webkit-text-size-adjust:100%">
${pre}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f3f1;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:${BRAND};padding:22px 32px">
<span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:-0.5px">nexvora</span><span style="color:${YELLOW};font-size:22px;font-weight:700">.</span>
<span style="color:#a1a1a6;font-size:12px;margin-left:8px;letter-spacing:0.3px">Solutions</span>
</td></tr>
<tr><td style="padding:34px 32px 30px;font-size:15px;line-height:1.7;color:#1a1a1a">${inner}</td></tr>
<tr><td style="background:#f8f8f6;padding:22px 32px;font-size:12px;line-height:1.7;color:#6b6b70">
<strong style="color:#3a3a3c">Nexvora Solutions</strong> · Lahore, Pakistan · serving clients worldwide<br>
<a href="tel:${SITE.phone}" style="color:#6b6b70;text-decoration:none">${SITE.phoneDisplay}</a> · <a href="mailto:${SITE.email}" style="color:#6b6b70;text-decoration:none">${SITE.email}</a> · <a href="${SITE.url}" style="color:#6b6b70;text-decoration:none">${SITE.domain}</a><br>
<span style="color:#8b8b90">You are getting this email because you contacted us through ${SITE.domain}. Just reply to it if you have any question.</span>
</td></tr>
</table></td></tr></table></body></html>`;
}

/** A call-to-action button for templates: {{button}} is not needed, templates can use this markup directly. */
export const BUTTON_STYLE = `display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:13px 24px;border-radius:999px`;

/** A template may start with <!--preheader: text--> to set the preview line; it is removed from the body. */
function splitPreheader(body: string): { body: string; preheader: string } {
  const m = body.match(/^\s*<!--\s*preheader:(.*?)-->\s*/is);
  return m ? { body: body.slice(m[0].length), preheader: m[1]!.trim() } : { body, preheader: "" };
}

export function renderTemplate(tpl: Template, vars: Record<string, string>) {
  const v = baseVars(vars);
  const { body, preheader } = splitPreheader(tpl.body);
  return { subject: render(tpl.subject, v, false), html: layout(render(body, v, true), render(preheader, v, false)) };
}

/** Readable plain-text twin of the HTML mail. A mail with both parts is far less likely to be treated as spam. */
export function htmlToText(html: string): string {
  return html
    .replace(/<head[\s\S]*?<\/head>/gi, "")
    .replace(/<div style="display:none[\s\S]*?<\/div>/gi, "")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, text: string) => {
      const label = text.replace(/<[^>]+>/g, "").trim();
      const url = href.replace(/^mailto:|^tel:/i, "");
      return !label || label === url || href.startsWith("tel:") || href.startsWith("mailto:") ? label || url : `${label} (${href})`;
    })
    .replace(/<\/(p|h[1-6]|div|tr|li|table)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<\/t[dh]>/gi, "  ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;|&zwnj;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/* ───────── sending ───────── */

/**
 * Settings from the dashboard, with environment variables on top. On Vercel put the SMTP login in Environment
 * Variables, not in the dashboard: that keeps the password out of the database.
 *   SMTP_HOST SMTP_PORT SMTP_SECURE(true for port 465) SMTP_USER SMTP_PASS
 *   EMAIL_FROM (address) EMAIL_FROM_NAME NOTIFY_TO
 */
export function effectiveSettings(s: Settings): Settings {
  const env = process.env;
  if (!env["SMTP_HOST"]) return s;
  const port = Number(env["SMTP_PORT"] ?? s.smtp.port) || 587;
  return {
    ...s,
    provider: "smtp",
    fromEmail: env["EMAIL_FROM"] || s.fromEmail,
    fromName: env["EMAIL_FROM_NAME"] || s.fromName,
    notifyTo: env["NOTIFY_TO"] || s.notifyTo,
    smtp: { host: env["SMTP_HOST"], port, secure: env["SMTP_SECURE"] ? env["SMTP_SECURE"] === "true" : port === 465, user: env["SMTP_USER"] ?? "", pass: env["SMTP_PASS"] ?? "" },
  };
}
export const emailConfigured = (s: Settings) => effectiveSettings(s).provider !== "none";

type Mail = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  /** an automatic acknowledgement (not written by a person): marked so other auto-responders do not answer it */
  auto?: boolean;
};

export async function sendMail(mail: Mail): Promise<{ ok: boolean; error?: string }> {
  const s = effectiveSettings(await getSettings());
  const from = `${s.fromName} <${s.fromEmail}>`;
  const text = htmlToText(mail.html);
  const replyTo = mail.replyTo ?? (s.notifyTo || s.fromEmail);
  try {
    if (s.provider === "smtp") {
      if (!s.smtp.host) throw new Error("SMTP host is not set");
      const domain = s.fromEmail.split("@")[1] ?? SITE.domain;
      const dkimKey = process.env["DKIM_PRIVATE_KEY"]?.replace(/\\n/g, "\n");
      const t = nodemailer.createTransport({
        host: s.smtp.host,
        port: s.smtp.port,
        secure: s.smtp.secure,
        requireTLS: !s.smtp.secure,
        name: domain, // what we call ourselves in EHLO: our own domain, not a random server name
        auth: s.smtp.user ? { user: s.smtp.user, pass: s.smtp.pass } : undefined,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 20000,
        tls: { minVersion: "TLSv1.2", servername: s.smtp.host },
        ...(dkimKey ? { dkim: { domainName: process.env["DKIM_DOMAIN"] || domain, keySelector: process.env["DKIM_SELECTOR"] || "default", privateKey: dkimKey } } : {}),
      });
      await t.sendMail({
        from,
        to: mail.to,
        subject: mail.subject,
        html: mail.html,
        text,
        replyTo,
        envelope: { from: s.fromEmail, to: mail.to },
        headers: mail.auto ? { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" } : undefined,
      });
      return { ok: true };
    }
    if (s.provider === "resend") {
      if (!s.resendApiKey) throw new Error("Resend API key is not set");
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${s.resendApiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, html: mail.html, text, reply_to: replyTo, headers: mail.auto ? { "Auto-Submitted": "auto-replied" } : undefined }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`Resend responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return { ok: true };
    }
    return { ok: false, error: "Email provider is not configured (Dashboard > Email > Settings, or SMTP_* environment variables)" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Send failed" };
  }
}
