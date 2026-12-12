import { randomUUID } from "crypto";
import { addLead, getSettings, getTemplates, updateLead, type Lead } from "./store";
import { effectiveSettings, renderTemplate, sendMail } from "./mailer";

export const leadVars = (l: Pick<Lead, "name" | "email" | "phone" | "message" | "services" | "kind" | "details">) => ({
  name: l.name,
  firstName: l.name.trim().split(/\s+/)[0] ?? l.name,
  email: l.email,
  phone: l.phone || "-",
  company: l.details["Company"] ?? "-",
  services: l.services.join(", ") || "-",
  message: l.message || "-",
  kind: l.kind === "quote" ? "quote request" : "enquiry",
});

/** Store a lead, then email the team and (optionally) auto-reply to the customer. Email problems never lose the lead. */
export async function createLead(input: Omit<Lead, "id" | "createdAt" | "status" | "emailLog">): Promise<Lead> {
  const lead: Lead = { ...input, id: randomUUID(), createdAt: new Date().toISOString(), status: "new", emailLog: [] };
  await addLead(lead);

  const [saved, templates] = await Promise.all([getSettings(), getTemplates()]);
  const settings = effectiveSettings(saved); // SMTP_* environment variables win over the dashboard
  if (settings.provider === "none") return lead;
  const log: string[] = [];
  const vars = leadVars(lead);

  const notify = templates.find((t) => t.id === settings.notifyTemplateId);
  if (notify && settings.notifyTo) {
    const m = renderTemplate(notify, vars);
    const r = await sendMail({ to: settings.notifyTo, subject: m.subject, html: m.html, replyTo: lead.email });
    log.push(r.ok ? "Team notified" : `Team notification failed: ${r.error}`);
  }
  const ack = templates.find((t) => t.id === settings.autoReplyTemplateId);
  if (settings.autoReply && ack) {
    const m = renderTemplate(ack, vars);
    // replies go to the team inbox, not to the no-reply style sender address
    const r = await sendMail({ to: lead.email, subject: m.subject, html: m.html, replyTo: settings.notifyTo || settings.fromEmail, auto: true });
    log.push(r.ok ? "Auto-reply sent" : `Auto-reply failed: ${r.error}`);
  }
  if (log.length) await updateLead(lead.id, (l) => void (l.emailLog = log));
  return lead;
}
