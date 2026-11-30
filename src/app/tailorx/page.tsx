import type { Metadata } from "next";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  FileText,
  Globe2,
  Languages,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";
import { JsonLd } from "@/components/site/JsonLd";
import { TxVideo } from "@/components/tailorx/TxVideo";
import { SITE } from "@/lib/site";
import { TX, txDownloadUrl } from "@/lib/tailorx";

const TITLE = "TailorX – Tailor Shop Management App | Measurements, Orders & Invoices";
const DESCRIPTION =
  "TailorX is the complete app for your tailor shop: save client measurements, take orders with several suits, share PDF job sheets and invoices on WhatsApp, and keep staff hisaab. In English, Urdu, Hindi, Arabic and more.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["tailor app", "tailor shop management", "tailor measurement app", "darzi app", "tailoring software Pakistan", "TailorX"],
  alternates: { canonical: TX.path },
  openGraph: { type: "website", url: `${SITE.url}${TX.path}`, siteName: "TailorX", title: TITLE, description: DESCRIPTION, images: [{ url: "/tailorx/og.jpg", width: 1200, height: 630, alt: "TailorX app" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/tailorx/og.jpg"] },
};

const C = TX.colors;

const FEATURES = [
  { icon: Users, title: "Clients & families", text: "Every client with their family members, phone number and full order history in one place." },
  { icon: Ruler, title: "Measurements", text: "Ready forms for shalwar kameez, suits, kurta, sherwani, coat and more. Add your own fields and notes." },
  { icon: ShoppingBag, title: "Orders with many suits", text: "One order, several suits: each with its own person, garment, styles, stitching instructions and delivery date." },
  { icon: FileText, title: "PDF job sheets & invoices", text: "Clean PDFs with a structure drawing for the karigar and an invoice for the client. Share on WhatsApp or print." },
  { icon: Wallet, title: "Staff hisaab", text: "Daily work, dehari and expenses for every employee, with the weekly amount to pay worked out for you." },
  { icon: Languages, title: "Your language", text: "Use the app in English, Urdu, Hindi, Arabic, Bangla or Turkish. Prices show in your own currency." },
];

const SCREENS = [
  { src: "/tailorx/screen-dashboard.webp", label: "Dashboard" },
  { src: "/tailorx/screen-measure.webp", label: "Measurements" },
  { src: "/tailorx/screen-invoice.webp", label: "Invoice" },
  { src: "/tailorx/screen-staff.webp", label: "Staff hisaab" },
];

const PLANS = [
  { name: "Free", price: "Rs. 0", note: "Start small, try the app", items: ["30 clients", "30 orders", "2 employees", "Customer invoice PDF"] },
  {
    name: "Standard",
    price: "Rs. 300",
    note: "For a growing tailor shop",
    popular: true,
    items: ["300 clients", "500 orders", "6 employees", "Job sheet & invoice PDFs", "Digital invoice", "Reference pictures", "Staff hisaab & reports"],
  },
  {
    name: "Premium",
    price: "Rs. 700",
    note: "Unlimited, with full analysis",
    items: ["Unlimited clients & orders", "Unlimited employees", "Everything in Standard", "Staff PDF, profile & ID card", "Data analysis dashboard", "Priority support"],
  },
];

const FAQS = [
  ["Do I need a computer?", "No. TailorX runs on your Android phone. Everything, from measurements to invoices, is done in the app."],
  ["Will I lose my data if I change my phone?", "No. Clients, orders and payments of an online shop are saved on our server, so you can log in on another phone and continue."],
  ["Can I send measurements and bills on WhatsApp?", "Yes. Every measurement, suit, job sheet and invoice opens as a PDF that you can share on WhatsApp, email or print."],
  ["Can I change how my invoices look?", "Yes. Choose a template, your colours, add your shop logo, a footer note and your own invoice terms."],
  ["Is there a free plan?", "Yes. The Free plan has 30 clients, 30 orders and 2 employees and does not expire. Upgrade when your shop grows."],
  ["Is my data private?", "Each shop can only see its own data. Connections are encrypted and we never sell your data. Read the privacy policy for details."],
] as const;

function Phone({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`rounded-[2.2rem] p-2 shadow-[0_40px_80px_-30px_rgb(17_51_43/0.55)] ${className}`} style={{ background: C.ink }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={560} height={1212} loading="lazy" decoding="async" className="block h-auto w-full rounded-[1.75rem]" />
    </div>
  );
}

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: light ? C.mint : C.primary }}>
      <span className="h-[3px] w-5 rounded-full" style={{ background: light ? C.mint : C.primaryLight }} />
      {children}
    </span>
  );
}

export default function TailorXPage() {
  const download = txDownloadUrl();
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: TX.fullName,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Android",
    description: DESCRIPTION,
    url: `${SITE.url}${TX.path}`,
    image: `${SITE.url}/tailorx/og.jpg`,
    inLanguage: ["en", "ur", "hi", "ar", "bn", "tr"],
    offers: [
      { "@type": "Offer", name: "Free", price: "0", priceCurrency: "PKR" },
      { "@type": "Offer", name: "Standard", price: "300", priceCurrency: "PKR" },
      { "@type": "Offer", name: "Premium", price: "700", priceCurrency: "PKR" },
    ],
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <>
      <JsonLd data={[schema, faqSchema]} />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden" style={{ background: C.hero }}>
        <div aria-hidden className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
        <div aria-hidden className="absolute -right-40 -top-40 size-[34rem] rounded-full" style={{ background: "rgb(42 157 134 / 0.12)" }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-0 pt-14 sm:px-6 md:pt-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8 lg:pb-20">
          <div className="text-white">
            <span data-hero-fade className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white/80">
              <span className="size-1.5 rounded-full" style={{ background: C.mint }} /> For tailor shops & boutiques
            </span>
            <h1 data-hero-fade className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.25rem]">
              Your tailor shop,
              <br />
              <span style={{ color: C.mint }}>now on your phone.</span>
            </h1>
            <p data-hero-fade className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              TailorX keeps your clients, measurements, orders, invoices and staff hisaab in one simple app. No more lost registers, no more
              guessing who paid.
            </p>
            <div data-hero-fade className="mt-8 flex flex-wrap gap-3">
              <a
                href={download}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold transition-transform hover:-translate-y-0.5 sm:h-14 sm:text-base"
                style={{ background: C.mint, color: C.hero }}
              >
                Get TailorX free <ArrowUpRight className="size-5" />
              </a>
              <a
                href="#video"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:h-14 sm:text-base"
              >
                Watch the video
              </a>
            </div>
            <ul data-hero-fade className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/65">
              {["Free plan, no card", "Works in Urdu & English", "PDFs on WhatsApp"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="size-4" style={{ color: C.mint }} /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div data-hero-fade className="relative mx-auto w-[min(17rem,72vw)] translate-y-10 lg:w-[19rem] lg:translate-y-0">
            <Phone src="/tailorx/screen-dashboard.webp" alt="TailorX dashboard with clients, orders and revenue" />
            <div className="absolute -left-14 top-16 hidden rounded-xl bg-white px-4 py-3 shadow-xl sm:block">
              <p className="text-[11px] font-medium" style={{ color: C.muted }}>
                Ready today
              </p>
              <p className="text-sm font-bold" style={{ color: C.primary }}>
                1 order for delivery
              </p>
            </div>
            <div className="absolute -right-10 bottom-24 hidden rounded-xl bg-white px-4 py-3 shadow-xl sm:block">
              <p className="text-[11px] font-medium" style={{ color: C.muted }}>
                Revenue
              </p>
              <p className="text-sm font-bold" style={{ color: C.ink }}>
                Rs. 202,600
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Video ── */}
      <section id="video" className="scroll-mt-20 px-4 pb-16 pt-24 sm:px-6 md:pb-24 md:pt-28">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center" data-fade>
            <Eyebrow>See it in action</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Two minutes. Your whole shop.</h2>
            <p className="mt-4 leading-relaxed" style={{ color: C.inkSoft }}>
              Watch how a shop adds a client, saves measurements, books an order and shares the PDF, all inside the real app.
            </p>
          </div>
          <div className="mt-10" data-fade>
            <TxVideo />
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="px-4 py-16 sm:px-6 md:py-24" style={{ background: C.paperDeep }}>
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl" data-fade>
            <Eyebrow>Everything in one app</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Built for the way tailor shops really work.</h2>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-stagger>
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-white p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-7">
                <span className="flex size-12 items-center justify-center rounded-xl" style={{ background: "#E3F1EC", color: C.primary }}>
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: C.inkSoft }}>
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Screens ── */}
      <section className="overflow-hidden px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center" data-fade>
            <Eyebrow>Inside the app</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Simple screens. Big buttons. No training.</h2>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4" data-stagger>
            {SCREENS.map((s) => (
              <figure key={s.label}>
                <Phone src={s.src} alt={`TailorX ${s.label} screen`} />
                <figcaption className="mt-4 text-center text-sm font-semibold" style={{ color: C.inkSoft }}>
                  {s.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── PDFs ── */}
      <section className="px-4 py-16 sm:px-6 md:py-24" style={{ background: C.hero }}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div className="text-white" data-fade>
            <Eyebrow light>PDF job sheets & invoices</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">The karigar sees the drawing. The client gets the bill.</h2>
            <p className="mt-5 leading-relaxed text-white/70">
              Every suit gets its own job sheet with a structure drawing, measurements, styles and stitching instructions. Invoices carry your
              logo and colours. Share them on WhatsApp in one tap, or print.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-white/80">
              {["5 invoice templates with your own colours", "Shop logo, footer note and invoice terms", "Measurement PDF for every family member"].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <Check className="mt-0.5 size-4 shrink-0" style={{ color: C.mint }} /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative mx-auto w-full max-w-md" data-fade>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/tailorx/pdf-invoice.webp" alt="TailorX invoice PDF" width={820} height={1160} loading="lazy" className="absolute left-0 top-8 w-[62%] -rotate-6 rounded-lg shadow-2xl sm:-left-10" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/tailorx/pdf-suit.webp" alt="TailorX suit job sheet PDF with structure drawing" width={820} height={1160} loading="lazy" className="relative ml-auto w-[78%] rotate-2 rounded-lg shadow-2xl" />
          </div>
        </div>
      </section>

      {/* ── Languages ── */}
      <section className="px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 rounded-3xl bg-white p-8 sm:p-10 md:flex-row md:items-center md:justify-between" data-fade>
          <div className="max-w-lg">
            <span className="flex size-12 items-center justify-center rounded-xl" style={{ background: "#E3F1EC", color: C.primary }}>
              <Globe2 className="size-6" />
            </span>
            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">Speak to your staff in their language.</h2>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: C.inkSoft }}>
              Switch the whole app in one tap. Your currency follows your country automatically.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {[
              ["English", "English"],
              ["اردو", "Urdu"],
              ["हिन्दी", "Hindi"],
              ["العربية", "Arabic"],
              ["বাংলা", "Bangla"],
              ["Türkçe", "Turkish"],
            ].map(([n, l], i) => (
              <span
                key={l}
                className="flex min-w-[6.5rem] flex-col items-center rounded-2xl border px-4 py-2.5"
                style={i === 0 ? { background: C.primary, borderColor: C.primary, color: "#fff" } : { borderColor: C.border }}
              >
                <span className="text-base font-semibold" lang={l.slice(0, 2).toLowerCase()}>
                  {n}
                </span>
                <span className="text-xs" style={{ color: i === 0 ? "rgb(255 255 255 / 0.75)" : C.muted }}>
                  {l}
                </span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="px-4 py-16 sm:px-6 md:py-24" style={{ background: C.paperDeep }}>
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center" data-fade>
            <Eyebrow>Packages</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Start free. Grow when you are ready.</h2>
            <p className="mt-4 text-sm" style={{ color: C.inkSoft }}>
              Monthly prices in Pakistani rupees. Save 10% on 3 months and 20% on 12 months.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3" data-stagger>
            {PLANS.map((p) => (
              <div
                key={p.name}
                className="relative flex flex-col rounded-3xl p-7 sm:p-8"
                style={p.popular ? { background: C.primary, color: "#fff" } : { background: "#fff" }}
              >
                {p.popular && (
                  <span className="absolute right-6 top-6 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: C.mint, color: C.hero }}>
                    Most popular
                  </span>
                )}
                <p className="text-lg font-semibold">{p.name}</p>
                <p className="mt-1 text-sm" style={{ color: p.popular ? "rgb(255 255 255 / 0.7)" : C.muted }}>
                  {p.note}
                </p>
                <p className="mt-6 text-4xl font-extrabold tracking-tight">
                  {p.price}
                  <span className="ml-1 text-sm font-medium opacity-70">/ month</span>
                </p>
                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {p.items.map((it) => (
                    <li key={it} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0" style={{ color: p.popular ? C.mint : C.primary }} /> {it}
                    </li>
                  ))}
                </ul>
                <a
                  href={download}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex h-12 items-center justify-center rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
                  style={p.popular ? { background: "#fff", color: C.primary } : { background: C.primary, color: "#fff" }}
                >
                  {p.price === "Rs. 0" ? "Start free" : `Choose ${p.name}`}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div data-fade>
            <Eyebrow>Questions</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Good to know</h2>
            <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed" style={{ color: C.inkSoft }}>
              <ShieldCheck className="mt-0.5 size-4 shrink-0" style={{ color: C.primary }} />
              <span>
                Your data stays yours. Read our{" "}
                <a href={`${TX.path}/privacy-policy`} className="font-semibold underline underline-offset-4" style={{ color: C.primary }}>
                  privacy policy
                </a>
                .
              </span>
            </p>
          </div>
          <div className="space-y-3" data-stagger>
            {FAQS.map(([q, a]) => (
              <details key={q} className="group rounded-2xl bg-white px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {q}
                  <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" style={{ color: C.primary }} />
                </summary>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: C.inkSoft }}>
                  {a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl px-6 py-14 text-center text-white sm:px-12 sm:py-20" style={{ background: C.primary }} data-fade>
          <div aria-hidden className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tailorx/logo.webp" alt="" width={72} height={72} className="relative mx-auto size-16 rounded-2xl ring-4 ring-white/15 sm:size-[4.5rem]" />
          <h2 className="relative mx-auto mt-6 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">Put your register away. Open TailorX.</h2>
          <p className="relative mx-auto mt-4 max-w-lg text-white/75">Start on the free plan today. Your first 30 clients are on us.</p>
          <a
            href={download}
            target="_blank"
            rel="noopener noreferrer"
            className="relative mt-8 inline-flex h-14 items-center gap-2 rounded-xl bg-white px-7 font-semibold transition-transform hover:-translate-y-0.5"
            style={{ color: C.primary }}
          >
            Get TailorX free <ArrowUpRight className="size-5" />
          </a>
        </div>
      </section>
    </>
  );
}
