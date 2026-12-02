"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { TX } from "@/lib/tailorx";

const C = TX.colors;
const TOPICS = ["Signing in / my account", "Clients & measurements", "Orders & PDFs", "Employees & hisaab", "Packages", "Delete my account", "Something else"];

/**
 * TailorX support message. It goes to the same inbox as the website's contact form (Dashboard > Leads),
 * marked as "TailorX support" with the shop name and topic.
 */
export function TxSupportForm() {
  const [f, setF] = useState({ name: "", email: "", phone: "", shop: "", topic: TOPICS[0]!, message: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (f.name.trim().length < 2) return setError("Please write your name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return setError("Please write a valid email so we can reply.");
    if (f.message.trim().length < 5) return setError("Please tell us a little about the problem.");
    setState("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "contact",
          name: f.name,
          email: f.email,
          phone: f.phone,
          message: f.message,
          services: ["TailorX support"],
          details: { App: "TailorX", Shop: f.shop || "-", Topic: f.topic },
          website: f.website,
        }),
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!r.ok || !j.ok) throw new Error(j.error || "We could not send that. Please try WhatsApp.");
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not send that. Please try WhatsApp.");
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-[0_18px_50px_-30px_rgb(17_51_43/0.45)]">
        <CheckCircle2 className="mx-auto size-12" style={{ color: C.primary }} />
        <h2 className="mt-4 text-2xl font-bold">Message sent</h2>
        <p className="mt-2" style={{ color: C.inkSoft }}>
          Thank you. We usually reply within one working day on email{f.phone ? " or WhatsApp" : ""}.
        </p>
      </div>
    );
  }

  const input = "w-full rounded-xl border px-4 py-3 text-[15px] outline-none transition focus:ring-2";
  const ring = { borderColor: C.border, background: "#F0EDE4", ["--tw-ring-color" as string]: C.primaryLight };
  return (
    <form onSubmit={submit} noValidate className="rounded-2xl bg-white p-6 shadow-[0_18px_50px_-30px_rgb(17_51_43/0.45)] sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Your name *</span>
          <input className={input} style={ring} value={f.name} onChange={set("name")} autoComplete="name" maxLength={120} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Shop name</span>
          <input className={input} style={ring} value={f.shop} onChange={set("shop")} maxLength={120} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Email *</span>
          <input className={input} style={ring} type="email" value={f.email} onChange={set("email")} autoComplete="email" maxLength={200} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Mobile / WhatsApp</span>
          <input className={input} style={ring} type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" maxLength={40} placeholder="03XX-XXXXXXX" />
        </label>
      </div>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm font-semibold">What do you need help with?</span>
        <select className={input} style={ring} value={f.topic} onChange={set("topic")}>
          {TOPICS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm font-semibold">Message *</span>
        <textarea className={`${input} min-h-36`} style={ring} value={f.message} onChange={set("message")} maxLength={5000} placeholder="Tell us what happened. A screenshot description helps." />
      </label>
      {/* honeypot for bots: people never see or fill it */}
      <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} className="hidden" aria-hidden />
      {error ? <p className="mt-4 text-sm font-semibold" style={{ color: "#D6453D" }}>{error}</p> : null}
      <button
        type="submit"
        disabled={state === "sending"}
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60 sm:w-auto sm:px-8"
        style={{ background: C.primary }}
      >
        {state === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
