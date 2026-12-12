"use client";

import { metaLead } from "./MetaPixel";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, BarChart2, Check, FileText, Globe, Layout, Pen, Send, TrendingUp } from "lucide-react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Txt } from "./ContentProvider";

/* ─── Storage (read by /admin) ─────────────────────────────────────────── */
export interface Submission {
  id: string;
  createdAt: string;
  companyName: string;
  website?: string;
  industry: string;
  companySize: string;
  services: string[];
  budget: string;
  timeline: string;
  projectDescription: string;
  goals: string[];
  contactName: string;
  email: string;
  phone: string;
  role?: string;
  preferredContact: string;
  referral: string;
}

export function saveSubmission(data: Omit<Submission, "id" | "createdAt">): Submission {
  const submission: Submission = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...data };
  try {
    const existing: Submission[] = JSON.parse(localStorage.getItem("nexvora_submissions") ?? "[]");
    existing.push(submission);
    localStorage.setItem("nexvora_submissions", JSON.stringify(existing));
  } catch {
    /* storage unavailable: the email/API copy still goes out */
  }
  return submission;
}

/* ─── Data ─────────────────────────────────────────────────────────────── */
type Values = {
  services: string[];
  budget: string;
  projectDescription: string;
  timeline: string;
  goals: string[];
  companyName: string;
  website: string;
  industry: string;
  companySize: string;
  contactName: string;
  email: string;
  phone: string;
  role: string;
  preferredContact: string;
  referral: string;
};

const INITIAL: Values = {
  services: [], budget: "", projectDescription: "", timeline: "", goals: [], companyName: "", website: "", industry: "",
  companySize: "", contactName: "", email: "", phone: "", role: "", preferredContact: "WhatsApp", referral: "",
};

const SERVICES = [
  { label: "Web Development", sub: "Websites, landing pages, e-commerce", icon: Globe },
  { label: "Web Application / SaaS", sub: "Portals, dashboards, platforms", icon: Layout },
  { label: "CMS Development", sub: "WordPress, Shopify, headless", icon: FileText },
  { label: "Digital Marketing", sub: "Meta Ads, social, lead generation", icon: TrendingUp },
  { label: "UI/UX Design", sub: "Interfaces, prototypes, systems", icon: Pen },
  { label: "SEO & Growth", sub: "Technical and local SEO", icon: BarChart2 },
];
const BUDGETS = ["Under $1K", "$1K – $5K", "$5K – $15K", "$15K – $50K", "$50K+"];
const TIMELINES = ["ASAP", "1 – 2 months", "3 – 6 months", "Flexible"];
const GOALS = ["More leads", "More sales", "Brand refresh", "Automate work", "Better SEO", "Launch a product"];
const INDUSTRIES = ["Technology", "E-commerce", "Real Estate", "Healthcare", "Education", "Finance", "Food & Beverage", "Fashion", "Other"];
const SIZES = ["Solo", "2–10", "11–50", "51–200", "200+"];
const CONTACT_METHODS = ["WhatsApp", "Phone call", "Email"];
const REFERRALS = ["Google", "Social media", "Referral", "Other"];

const SCHEMAS = [
  z.object({ services: z.array(z.string()).min(1, "Pick at least one service"), budget: z.string().min(1, "Choose a budget range") }),
  z.object({
    projectDescription: z.string().min(20, "Describe your project in at least 20 characters"),
    timeline: z.string().min(1, "Choose a timeline"),
    goals: z.array(z.string()).max(3, "Select up to 3 goals"),
  }),
  z.object({
    companyName: z.string().min(2, "Company name is required"),
    website: z.string().refine((v) => !v || z.string().url().safeParse(v).success, "Enter a valid URL, e.g. https://example.com"),
    industry: z.string().min(1, "Select your industry"),
    companySize: z.string().min(1, "Select your company size"),
  }),
  z.object({
    contactName: z.string().min(2, "Your name is required"),
    email: z.string().email("Enter a valid email"),
    phone: z.string().min(7, "Enter a valid phone number"),
    preferredContact: z.string().min(1, "Choose how we should reach you"),
    referral: z.string().min(1, "Tell us how you found us"),
  }),
];
const STEPS = ["Services", "Project", "Company", "Contact", "Review"];

/* ─── UI atoms ─────────────────────────────────────────────────────────── */
const input = "w-full rounded-2xl bg-graphite px-5 py-4 text-[0.95rem] text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:bg-[#242424]";

const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" onClick={onClick} aria-pressed={on} className={cn("rounded-full px-5 py-3 text-sm font-medium transition-colors duration-300", on ? "bg-primary text-primary-foreground" : "bg-graphite text-foreground/80 hover:bg-[#262626]")}>
    {children}
  </button>
);
const Field = ({ label, error, children }: { label: string; error?: string | undefined; children: React.ReactNode }) => (
  <div>
    <span className="mono-label mb-2 block">{label}</span>
    {children}
    {error && <span className="mt-1.5 block text-sm text-destructive">{error}</span>}
  </div>
);

/* ─── Form ─────────────────────────────────────────────────────────────── */
export function MultiStepForm() {
  const [step, setStep] = useState(0);
  const [v, setV] = useState<Values>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const dir = useRef(1);

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((s) => ({ ...s, [k]: val }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };
  const toggle = (k: "services" | "goals", item: string) => set(k, v[k].includes(item) ? v[k].filter((x) => x !== item) : [...v[k], item]);

  // progress bar + step content transition
  useEffect(() => {
    // Every tween is fromTo with explicit end values and is reverted on cleanup. A plain gsap.from() runs
    // twice under React strict mode and the 2nd run reads the already-hidden state as its end state,
    // which left the whole form stuck at ~0 opacity after arriving from another page.
    const ctx = gsap.context(() => {
      if (fill.current) gsap.to(fill.current, { scaleX: (step + 1) / STEPS.length, duration: 0.8, ease: "expo.out" });
      if (body.current) {
        gsap.fromTo(body.current, { x: 60 * dir.current, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: "expo.out", clearProps: "transform,opacity" });
        gsap.fromTo(
          body.current.querySelectorAll("[data-in]"),
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.05, delay: 0.08, clearProps: "transform,opacity" },
        );
      }
    }, root);
    return () => ctx.revert();
  }, [step, done]);

  const validate = (i: number) => {
    const schema = SCHEMAS[i];
    if (!schema) return true;
    const res = schema.safeParse(v);
    if (res.success) return true;
    const map: Record<string, string> = {};
    res.error.issues.forEach((is) => (map[String(is.path[0])] ??= is.message));
    setErrors(map);
    return false;
  };

  const go = (to: number) => {
    dir.current = to > step ? 1 : -1;
    const out = body.current;
    const apply = () => {
      setStep(to);
      root.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (out) gsap.to(out, { x: -40 * dir.current, opacity: 0, duration: 0.25, ease: "power2.in", onComplete: apply });
    else apply();
  };
  const next = () => validate(step) && go(step + 1);

  const submit = async () => {
    if (![0, 1, 2, 3].every(validate)) {
      toast.error("Some details are missing. Please review the earlier steps.");
      return;
    }
    setBusy(true);
    try {
      saveSubmission({ ...v, website: v.website || undefined, role: v.role || undefined } as Omit<Submission, "id" | "createdAt">);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "quote",
          name: v.contactName,
          email: v.email,
          phone: v.phone,
          message: v.projectDescription,
          services: v.services,
          details: {
            Company: v.companyName, Website: v.website || "-", Industry: v.industry, "Company size": v.companySize,
            Budget: v.budget, Timeline: v.timeline, Goals: v.goals.join(", ") || "-", Role: v.role || "-",
            "Preferred contact": v.preferredContact, "Found us via": v.referral,
          },
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) throw new Error(data.error);
      metaLead({ content_name: "Get a quote", content_category: v.services.join(", ") });
      setDone(true);
    } catch (e) {
      toast.error(e instanceof Error && e.message ? e.message : `Something went wrong. Please call ${SITE.phoneDisplay}.`);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div ref={root} className="rounded-[2rem] bg-charcoal p-8 text-center md:p-14">
        <div ref={body}>
          <span data-in className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-9" />
          </span>
          <h2 data-in className="display-md mt-8">Request received. Thank you!</h2>
          <p data-in className="mx-auto mt-4 max-w-md text-muted-foreground">
            We will review your project and send a tailored proposal within 48 hours. Prefer to talk now? Call or WhatsApp {SITE.phoneDisplay}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={root} className="scroll-mt-28">
      {/* tracker */}
      <div className="mb-6">
        <div className="mb-4 flex items-center justify-between">
          {STEPS.map((s, i) => (
            <button key={s} type="button" disabled={i > step} onClick={() => i < step && go(i)} className="group flex items-center gap-2.5 disabled:cursor-default">
              <span className={cn("flex size-8 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-500", i < step ? "bg-primary text-primary-foreground" : i === step ? "bg-primary text-primary-foreground" : "bg-graphite text-muted-foreground")}>
                {i < step ? <Check className="size-4" /> : i + 1}
              </span>
              <span className={cn("hidden text-sm font-medium transition-colors sm:block", i <= step ? "text-foreground" : "text-muted-foreground")}>{s}</span>
            </button>
          ))}
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-graphite">
          <div ref={fill} className="h-full origin-left rounded-full bg-primary" style={{ transform: "scaleX(0.2)" }} />
        </div>
      </div>

      <div className="overflow-hidden rounded-[2rem] bg-charcoal p-6 md:p-10">
        <div ref={body} className="min-h-[340px]">
          {step === 0 && (
            <div className="space-y-8">
              <div data-in>
                <h2 className="display-md">What do you need?</h2>
                <p className="mt-2 text-muted-foreground">Pick one or more services.</p>
              </div>
              <div data-in className="grid gap-3 sm:grid-cols-2">
                {SERVICES.map(({ label, sub, icon: Icon }) => {
                  const on = v.services.includes(label);
                  return (
                    <button key={label} type="button" onClick={() => toggle("services", label)} aria-pressed={on} className={cn("flex items-start gap-4 rounded-2xl p-5 text-left transition-colors duration-300", on ? "bg-primary text-primary-foreground" : "bg-graphite hover:bg-[#262626]")}>
                      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", on ? "bg-black/10" : "bg-ink")}>
                        <Icon className="size-5" />
                      </span>
                      <span>
                        <span className="block font-medium">{label}</span>
                        <span className={cn("mt-0.5 block text-sm", on ? "text-primary-foreground/70" : "text-muted-foreground")}>{sub}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors["services"] && <p className="text-sm text-destructive">{errors["services"]}</p>}
              <div data-in>
                <p className="mono-label mb-3">Estimated budget</p>
                <div className="flex flex-wrap gap-2">
                  {BUDGETS.map((b) => (
                    <Chip key={b} on={v.budget === b} onClick={() => set("budget", b)}>{b}</Chip>
                  ))}
                </div>
                {errors["budget"] && <p className="mt-2 text-sm text-destructive">{errors["budget"]}</p>}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-8">
              <div data-in>
                <h2 className="display-md">Tell us about the project</h2>
                <p className="mt-2 text-muted-foreground">A few lines is enough. We will ask the rest on a call.</p>
              </div>
              <div data-in>
                <Field label="Project description" error={errors["projectDescription"]}>
                  <textarea rows={5} value={v.projectDescription} onChange={(e) => set("projectDescription", e.target.value)} placeholder="What are you building, and what should it achieve?" className={cn(input, "resize-none")} />
                </Field>
              </div>
              <div data-in>
                <p className="mono-label mb-3">Timeline</p>
                <div className="flex flex-wrap gap-2">
                  {TIMELINES.map((t) => (
                    <Chip key={t} on={v.timeline === t} onClick={() => set("timeline", t)}>{t}</Chip>
                  ))}
                </div>
                {errors["timeline"] && <p className="mt-2 text-sm text-destructive">{errors["timeline"]}</p>}
              </div>
              <div data-in>
                <p className="mono-label mb-3">Main goals (up to 3)</p>
                <div className="flex flex-wrap gap-2">
                  {GOALS.map((g) => (
                    <Chip key={g} on={v.goals.includes(g)} onClick={() => (v.goals.includes(g) || v.goals.length < 3) && toggle("goals", g)}>{g}</Chip>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div data-in>
                <h2 className="display-md">About your company</h2>
              </div>
              <div data-in className="grid gap-5 md:grid-cols-2">
                <Field label="Company name" error={errors["companyName"]}>
                  <input value={v.companyName} onChange={(e) => set("companyName", e.target.value)} placeholder="Acme Traders" className={input} />
                </Field>
                <Field label="Website (optional)" error={errors["website"]}>
                  <input value={v.website} onChange={(e) => set("website", e.target.value)} placeholder="https://example.com" className={input} />
                </Field>
              </div>
              <div data-in>
                <p className="mono-label mb-3">Industry</p>
                <div className="flex flex-wrap gap-2">
                  {INDUSTRIES.map((i) => (
                    <Chip key={i} on={v.industry === i} onClick={() => set("industry", i)}>{i}</Chip>
                  ))}
                </div>
                {errors["industry"] && <p className="mt-2 text-sm text-destructive">{errors["industry"]}</p>}
              </div>
              <div data-in>
                <p className="mono-label mb-3">Company size</p>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((s) => (
                    <Chip key={s} on={v.companySize === s} onClick={() => set("companySize", s)}>{s}</Chip>
                  ))}
                </div>
                {errors["companySize"] && <p className="mt-2 text-sm text-destructive">{errors["companySize"]}</p>}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div data-in>
                <h2 className="display-md">How can we reach you?</h2>
              </div>
              <div data-in className="grid gap-5 md:grid-cols-2">
                <Field label="Full name" error={errors["contactName"]}>
                  <input value={v.contactName} onChange={(e) => set("contactName", e.target.value)} autoComplete="name" placeholder="Ayesha Khan" className={input} />
                </Field>
                <Field label="Role (optional)">
                  <input value={v.role} onChange={(e) => set("role", e.target.value)} placeholder="Founder, Marketing Lead…" className={input} />
                </Field>
                <Field label="Email" error={errors["email"]}>
                  <input type="email" value={v.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="you@company.com" className={input} />
                </Field>
                <Field label="Phone / WhatsApp" error={errors["phone"]}>
                  <input type="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="+92 3XX XXXXXXX" className={input} />
                </Field>
              </div>
              <div data-in>
                <p className="mono-label mb-3">Preferred contact</p>
                <div className="flex flex-wrap gap-2">
                  {CONTACT_METHODS.map((c) => (
                    <Chip key={c} on={v.preferredContact === c} onClick={() => set("preferredContact", c)}>{c}</Chip>
                  ))}
                </div>
              </div>
              <div data-in>
                <p className="mono-label mb-3">How did you hear about us?</p>
                <div className="flex flex-wrap gap-2">
                  {REFERRALS.map((r) => (
                    <Chip key={r} on={v.referral === r} onClick={() => set("referral", r)}>{r}</Chip>
                  ))}
                </div>
                {errors["referral"] && <p className="mt-2 text-sm text-destructive">{errors["referral"]}</p>}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div data-in>
                <h2 className="display-md">Review and send</h2>
                <p className="mt-2 text-muted-foreground">Check your details. You will get a proposal within 48 hours.</p>
              </div>
              <dl data-in className="grid gap-3 sm:grid-cols-2">
                {[
                  ["Services", v.services.join(", ")],
                  ["Budget", v.budget],
                  ["Timeline", v.timeline],
                  ["Goals", v.goals.join(", ") || "-"],
                  ["Company", `${v.companyName} (${v.industry}, ${v.companySize})`],
                  ["Contact", `${v.contactName}, ${v.email}, ${v.phone}`],
                ].map(([k, val]) => (
                  <div key={k} className="rounded-2xl bg-graphite p-4">
                    <dt className="mono-label">{k}</dt>
                    <dd className="mt-1 text-[0.95rem]">{val}</dd>
                  </div>
                ))}
                <div className="rounded-2xl bg-graphite p-4 sm:col-span-2">
                  <dt className="mono-label">Project</dt>
                  <dd className="mt-1 text-[0.95rem] leading-relaxed">{v.projectDescription}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="flex items-center gap-2 rounded-full bg-graphite px-5 py-3 text-sm font-medium transition-colors hover:bg-[#262626] disabled:invisible">
            <ArrowLeft className="size-4" /> <Txt k="quote.form.back" />
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" onClick={next} className="flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition-colors hover:bg-white">
              <Txt k="quote.form.next" /> <ArrowRight className="size-4" />
            </button>
          ) : (
            <button type="button" onClick={submit} disabled={busy} className="flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition-colors hover:bg-white disabled:opacity-60">
              {busy ? "Sending…" : <Txt k="quote.form.submit" />} <Send className="size-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
