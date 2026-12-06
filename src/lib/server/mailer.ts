import nodemailer from "nodemailer";
import { SITE } from "@/lib/site";
import { TEMPLATE_VARIABLES } from "./templates";
import { getSettings, type Template } from "./store";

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
  return { ...all, site: SITE.url, phoneDisplay: SITE.phoneDisplay, ...v };
};

/** Branded HTML shell for every outgoing email. */
export function layout(inner: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f2f2f0;font-family:Arial,Helvetica,sans-serif;color:#141414">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f0;padding:28px 12px"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:18px;overflow:hidden">
<tr><td style="background:#0a0a0a;padding:22px 32px"><span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:-0.5px">nexvora</span><span style="color:#F5ED00;font-size:22px;font-weight:700">.</span><span style="color:#9a9a9f;font-size:12px;margin-left:10px">Solutions</span></td></tr>
<tr><td style="padding:32px;font-size:15px;line-height:1.65">${inner}</td></tr>
<tr><td style="background:#f7f7f5;padding:20px 32px;font-size:12px;color:#6b6b70">Nexvora Solutions · Serving clients worldwide · <a href="tel:${SITE.phone}" style="color:#6b6b70">${SITE.phoneDisplay}</a> · <a href="${SITE.url}" style="color:#6b6b70">${SITE.domain}</a></td></tr>
</table></td></tr></table></body></html>`;
}

export function renderTemplate(tpl: Template, vars: Record<string, string>) {
  const v = baseVars(vars);
  return { subject: render(tpl.subject, v, false), html: layout(render(tpl.body, v, true)) };
}

type Mail = { to: string; subject: string; html: string; replyTo?: string };

export async function sendMail(mail: Mail): Promise<{ ok: boolean; error?: string }> {
  const s = await getSettings();
  const from = `${s.fromName} <${s.fromEmail}>`;
  try {
    if (s.provider === "smtp") {
      if (!s.smtp.host) throw new Error("SMTP host is not set");
      const t = nodemailer.createTransport({
        host: s.smtp.host,
        port: s.smtp.port,
        secure: s.smtp.secure,
        auth: s.smtp.user ? { user: s.smtp.user, pass: s.smtp.pass } : undefined,
      });
      await t.sendMail({ from, to: mail.to, subject: mail.subject, html: mail.html, replyTo: mail.replyTo });
      return { ok: true };
    }
    if (s.provider === "resend") {
      if (!s.resendApiKey) throw new Error("Resend API key is not set");
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${s.resendApiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, html: mail.html, reply_to: mail.replyTo }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`Resend responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return { ok: true };
    }
    return { ok: false, error: "Email provider is not configured (Dashboard > Email > Settings)" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Send failed" };
  }
}
