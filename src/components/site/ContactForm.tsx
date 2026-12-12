"use client";

import { useRef, useState, type FormEvent } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { CtaButton } from "./CtaButton";
import { Txt } from "./ContentProvider";
import { SERVICE_LINKS, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-2xl bg-graphite px-5 py-4 text-[0.95rem] text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:bg-[#242424]";

/** Short enquiry form (name, email, phone, services, message). Posts to /api/contact. */
export function ContactForm({ className }: { className?: string }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const wrap = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (status === "done") gsap.from("[data-done]", { y: 30, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.1 });
    },
    { scope: wrap, dependencies: [status] },
  );

  const toggle = (t: string) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const err: Record<string, string> = {};
    if (v("name").length < 2) err["name"] = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) err["email"] = "Please enter a valid email";
    if (v("message").length < 10) err["message"] = "Tell us a little about your project";
    setErrors(err);
    if (Object.keys(err).length) return;

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "contact", name: v("name"), email: v("email"), phone: v("phone"), message: v("message"), services: picked, website: v("website") }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) throw new Error(data.error);
      setStatus("done");
    } catch (error) {
      setStatus("idle");
      toast.error(error instanceof Error && error.message ? error.message : `Something went wrong. Please call ${SITE.phoneDisplay}.`);
    }
  };

  if (status === "done") {
    return (
      <div ref={wrap} className={cn("flex min-h-[420px] flex-col items-start justify-center gap-5 rounded-[2rem] bg-charcoal p-8 md:p-12", className)}>
        <span data-done className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-7" />
        </span>
        <h3 data-done className="display-md">Thank you. Message received.</h3>
        <p data-done className="max-w-md text-muted-foreground">
          Our team will reply within one working day. In a hurry? Call us on {SITE.phoneDisplay}.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={cn("space-y-4 rounded-[2rem] bg-charcoal p-6 md:p-10", className)}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mono-label mb-2 block">Your name</span>
          <input name="name" autoComplete="name" placeholder="Ayesha Khan" className={field} aria-invalid={!!errors["name"]} />
          {errors["name"] && <span className="mt-1.5 block text-sm text-destructive">{errors["name"]}</span>}
        </label>
        <label className="block">
          <span className="mono-label mb-2 block">Email</span>
          <input name="email" type="email" autoComplete="email" placeholder="you@company.com" className={field} aria-invalid={!!errors["email"]} />
          {errors["email"] && <span className="mt-1.5 block text-sm text-destructive">{errors["email"]}</span>}
        </label>
      </div>
      <label className="block">
        <span className="mono-label mb-2 block">Phone or WhatsApp (optional)</span>
        <input name="phone" type="tel" autoComplete="tel" placeholder="+92 3XX XXXXXXX" className={field} />
      </label>

      <fieldset>
        <legend className="mono-label mb-2">What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {SERVICE_LINKS.map((s) => (
            <button
              type="button"
              key={s.slug}
              aria-pressed={picked.includes(s.title)}
              onClick={() => toggle(s.title)}
              className={cn("rounded-full px-4 py-2.5 text-sm transition-colors duration-300", picked.includes(s.title) ? "bg-primary text-primary-foreground" : "bg-graphite text-foreground/80 hover:bg-[#262626]")}
            >
              {s.title}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="mono-label mb-2 block">Tell us about your project</span>
        <textarea name="message" rows={5} placeholder="Goals, timeline, anything that helps us help you" className={cn(field, "resize-none")} aria-invalid={!!errors["message"]} />
        {errors["message"] && <span className="mt-1.5 block text-sm text-destructive">{errors["message"]}</span>}
      </label>

      {/* honeypot */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="mono-label max-w-xs">
          <Txt k="contact.form.note" />
        </p>
        <CtaButton type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : <Txt k="contact.form.submit" />}
        </CtaButton>
      </div>
    </form>
  );
}
