import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check, FileText, FileX2, KeyRound, Languages, Lock, MailCheck, MonitorSmartphone, NotebookPen, Palette, Play, Server, Shirt, Store, Trash2, X } from "lucide-react";
import { JsonLd } from "@/components/site/JsonLd";
import { Line } from "@/components/site/Line";
import { TxVideo } from "@/components/tailorx/TxVideo";
import { TxIntro } from "@/components/tailorx/TxIntro";
import { TxMotion } from "@/components/tailorx/TxMotion";
import { PdfStudio } from "@/components/tailorx/PdfStudio";
import { TxPricing } from "@/components/tailorx/TxPricing";
import { TxTape } from "@/components/tailorx/TxTape";
import { getTailorxPlans } from "@/lib/tailorxPlans";
import { AppScene, AtelierScene, LanguageScene, SecureScene } from "@/components/tailorx/Scenes";
import { SpotClients, SpotHisaab, SpotMeasure, SpotOrders, SpotPanel, SpotPdf } from "@/components/tailorx/Spots";
import { TX, TX_ORG_ID, txDownloadUrl, txOrganization } from "@/lib/tailorx";
import { tailorxMetadata } from "@/lib/server/seo";
import { getSiteConfig } from "@/lib/server/store";

/** for the structured data (the meta description itself is edited in Dashboard > SEO) */
const DESCRIPTION =
  "TailorX is the complete app for tailor shops and boutiques: save client measurements with drawings, take orders with several suits, share PDF job sheets and invoices on WhatsApp, and keep employee hisaab. In English, Urdu, Hindi, Arabic, Bengali and Turkish.";

/** Meta title, description, social image and noindex come from Dashboard > SEO > "TailorX: landing". */
export async function generateMetadata(): Promise<Metadata> {
  return tailorxMetadata("tailorx", {
    keywords: ["tailor app", "tailor shop app", "tailor shop management app", "tailor measurement app", "darzi app", "silai app", "tailoring software Pakistan", "boutique management app", "stitching order app", "TailorX"],
    category: "business",
  });
}

const C = TX.colors;
const HERO = C.hero;

const GARMENTS = ["Shalwar Kameez", "Women's Suit", "Kurta", "Sherwani", "Waistcoat", "Coat / Blazer", "Pants", "Custom dress"];

const STEPS = [
  { src: "/tailorx/screen-clients.webp", title: "Add the client", text: "Name, mobile number and family members. Find anyone again in seconds." },
  { src: "/tailorx/screen-measure.webp", title: "Save the measurements", text: "Ready fields for every garment, plus your own fields and notes." },
  { src: "/tailorx/screen-invoice.webp", title: "Book the order, share the PDF", text: "Job sheet for the karigar, invoice for the client, on WhatsApp in one tap." },
];

const SECURITY = [
  { icon: Lock, title: "Encrypted connections", text: "App and server talk over HTTPS (TLS), the encryption banks use." },
  { icon: Server, title: "Encrypted storage", text: "Records are kept on Microsoft Azure, encrypted at rest." },
  { icon: KeyRound, title: "Passwords never readable", text: "Passwords are stored hashed. Nobody can read them." },
  { icon: Store, title: "Only your shop sees it", text: "Every shop is walled off from every other shop." },
  { icon: MailCheck, title: "Verified sign-in", text: "A 6-digit code on your email confirms it is really you." },
  { icon: Trash2, title: "Your data, your call", text: "Ask for a copy or deletion of your data, any time." },
];

// packages and prices: the same as in the app, from the TailorX API (see src/lib/tailorxPlans.ts)

const FAQS = [
  ["What is TailorX?", "TailorX is a tailor shop management app for Android, made in Pakistan. It keeps your clients, their measurements, stitching orders, payments, PDF invoices and employee hisaab in one place on your phone."],
  ["Can I save measurements for shalwar kameez and women's suits?", "Yes. Ready forms with the names tailors use: shalwar kameez, women's suit, kurta, sherwani, waistcoat, coat and pants, each with a drawing that shows where every size is taken. Shirt and shalwar sizes are kept separately, and you can add your own fields and notes."],
  ["Does TailorX work in Urdu?", "Yes. The whole app works in Urdu, English, Hindi, Arabic, Bengali and Turkish, and you can switch the language in one tap."],
  ["Do I need a computer?", "No. TailorX runs on your Android phone. Everything, from measurements to invoices, is done in the app."],
  ["Will I lose my data if I change my phone?", "No. Clients, orders and payments of an online shop are saved on our server, so you can log in on another phone and continue."],
  ["Can I send measurements and bills on WhatsApp?", "Yes. Every measurement, suit, job sheet and invoice opens as a PDF that you can share on WhatsApp, email or print."],
  ["Can I change how my invoices look?", "Yes. Choose one of 10 templates and 12 colour sets or your own colour codes, add your shop logo, a footer note and your invoice terms."],
  ["Is there a free plan?", "Yes. The Free plan has 30 clients, 30 orders and 2 employees and does not expire. Upgrade when your shop grows."],
  ["Is my data safe?", "Yes. Connections are encrypted, data is stored encrypted on Microsoft Azure, passwords are hashed and each shop can only see its own data."],
  ["How do I delete my account?", "In the app open Settings, then Delete my account. You can also do it on tailorx.nexvorasolutions.tech/delete-account. Your clients, orders and payments are erased from our server at once."],
] as const;

/* ───────── building blocks ───────── */

/** A modern phone: titanium rim, thin black bezel, the Dynamic Island and side buttons, all CSS. */
function Phone({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <span aria-hidden className="absolute -left-[2px] top-[17%] h-[5%] w-[3px] rounded-l-sm bg-[#9EA3A7]" />
      <span aria-hidden className="absolute -left-[2px] top-[25%] h-[9%] w-[3px] rounded-l-sm bg-[#9EA3A7]" />
      <span aria-hidden className="absolute -left-[2px] top-[36%] h-[9%] w-[3px] rounded-l-sm bg-[#9EA3A7]" />
      <span aria-hidden className="absolute -right-[2px] top-[28%] h-[13%] w-[3px] rounded-r-sm bg-[#9EA3A7]" />
      <div className="rounded-[2.6rem] p-[3px] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)]" style={{ background: "linear-gradient(150deg, #E4E6E8 0%, #9A9FA3 30%, #D6D9DB 55%, #8C9195 80%, #CDD0D2 100%)" }}>
        <div className="rounded-[2.45rem] bg-black p-[6px]">
          {/* the screen: a status bar in the app header colour with the Dynamic Island, then the screenshot */}
          <div className="overflow-hidden rounded-[2.05rem]" style={{ background: "#11322C" }}>
            <div aria-hidden className="relative flex h-7 items-center justify-between px-6 text-[10px] font-semibold text-white">
              <span>9:41</span>
              <span className="absolute left-1/2 top-[6px] h-[18px] w-[34%] -translate-x-1/2 rounded-full bg-black" />
              <span className="flex items-center gap-1">
                <svg viewBox="0 0 16 10" className="h-2 w-auto" fill="currentColor"><rect x="0" y="6" width="3" height="4" rx="0.6" /><rect x="4.3" y="4" width="3" height="6" rx="0.6" /><rect x="8.6" y="2" width="3" height="8" rx="0.6" /><rect x="12.9" y="0" width="3" height="10" rx="0.6" /></svg>
                <svg viewBox="0 0 24 11" className="h-2.5 w-auto"><rect x="0.5" y="0.5" width="20" height="10" rx="3" fill="none" stroke="currentColor" strokeOpacity="0.5" /><rect x="2" y="2" width="15" height="7" rx="1.6" fill="currentColor" /><rect x="21.5" y="3.5" width="1.6" height="4" rx="0.8" fill="currentColor" fillOpacity="0.5" /></svg>
              </span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} width={560} height={1212} loading="lazy" decoding="async" className="block h-auto w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Section heading: each row slides up out of a mask (SiteShell animates [data-lines] > [data-line]). */
function Head({ lines, sub, center = false, light = false, as: Tag = "h2" }: { lines: ReactNode[]; sub?: ReactNode; center?: boolean; light?: boolean; as?: "h2" | "h3" }) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      <Tag data-lines className="text-[1.65rem] font-bold leading-[1.18] tracking-tight sm:text-[2.1rem] lg:text-[2.35rem]" style={{ color: light ? "#fff" : C.ink }}>
        {lines.map((l, i) => (
          <Line key={i}>{l}</Line>
        ))}
      </Tag>
      {sub && (
        <p data-fade className="mt-4 text-[15px] leading-relaxed sm:text-base" style={{ color: light ? "rgb(255 255 255 / 0.68)" : C.inkSoft }}>
          {sub}
        </p>
      )}
    </div>
  );
}

function Cta({ children, href, tone = "mint", className = "" }: { children: ReactNode; href: string; tone?: "mint" | "primary" | "white" | "glass"; className?: string }) {
  const s =
    tone === "mint"
      ? { background: C.mint, color: HERO }
      : tone === "primary"
        ? { background: C.primary, color: "#fff" }
        : tone === "white"
          ? { background: "#fff", color: C.primary }
          : { background: "rgb(255 255 255 / 0.1)", color: "#fff" };
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`group inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold transition-transform duration-300 hover:-translate-y-0.5 sm:h-14 ${className}`}
      style={s}
    >
      {children}
    </a>
  );
}


/* ───────── page ───────── */

export default async function TailorXPage() {
  const [cfg, plans] = await Promise.all([getSiteConfig(), getTailorxPlans()]);
  // the free plan's limits, as set in the app, in the FAQ and the closing line
  const free = plans[0]!;
  const faqs = FAQS.map(([q, a]) => (q === "Is there a free plan?" ? [q, `Yes. The Free plan has ${free.items[0]}, ${free.items[1]} and ${free.items[2]} and does not expire. Upgrade when your shop grows.`] : [q, a]));
  const download = txDownloadUrl(cfg.apps.tailorxPlayStore); // Dashboard > SEO > TailorX: landing > App links
  const stores = [cfg.apps.tailorxPlayStore, cfg.apps.tailorxAppStore].filter(Boolean);
  // One graph: the app, its maker, the site and the page, so Google can show an app result with prices and FAQs.
  // No ratings are added: they must come from real reviews (Google Play shows those itself).
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["SoftwareApplication", "MobileApplication"],
        "@id": `${TX.url}/#app`,
        name: TX.name,
        alternateName: [TX.fullName, "TailorX Tailor Shop App"],
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "Tailor shop management",
        operatingSystem: "Android",
        description: DESCRIPTION,
        url: `${TX.url}/`,
        image: `${TX.url}/tailorx/og.jpg`,
        screenshot: ["dashboard", "clients", "measure", "invoice", "staff"].map((s) => `${TX.url}/tailorx/screen-${s}.webp`),
        inLanguage: ["en", "ur", "hi", "ar", "bn", "tr"],
        isAccessibleForFree: true,
        featureList: [
          "Client and family member records",
          "Measurements for shalwar kameez, women's suits, kurta, sherwani, waistcoat, coat and pants, with drawings",
          "Stitching orders with several suits, styles and delivery dates",
          "PDF job sheets for the tailor and invoices for the client, shared on WhatsApp",
          "Digital invoices for walk-in customers",
          "Employee daily work, advances and weekly hisaab",
          "Six languages: English, Urdu, Hindi, Arabic, Bengali and Turkish",
        ],
        offers: plans.map((p) => ({ "@type": "Offer", name: `${p.name} package`, price: String(p.monthly), priceCurrency: "PKR", url: download })),
        ...(stores.length ? { downloadUrl: stores[0], installUrl: stores[0], sameAs: stores } : {}),
        publisher: { "@id": TX_ORG_ID },
        author: { "@id": TX_ORG_ID },
      },
      txOrganization(),
      { "@type": "WebSite", "@id": `${TX.url}/#website`, name: "TailorX", url: `${TX.url}/`, publisher: { "@id": TX_ORG_ID }, inLanguage: "en" },
      { "@type": "WebPage", "@id": `${TX.url}/#webpage`, url: `${TX.url}/`, name: cfg.seo.pages["tailorx"]?.title, description: cfg.seo.pages["tailorx"]?.description, isPartOf: { "@id": `${TX.url}/#website` }, about: { "@id": `${TX.url}/#app` }, primaryImageOfPage: `${TX.url}/tailorx/og.jpg` },
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <>
      <JsonLd data={[schema, faqSchema]} />
      <TxIntro />
      <TxMotion />

      {/* ───────── Hero (pulled up under the floating header, so the header pill sits on the dark green) ───────── */}
      <section className="relative -mt-[72px] overflow-hidden pt-[72px] sm:-mt-[84px] sm:pt-[84px]" style={{ background: HERO }}>

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-24 pt-10 sm:px-6 sm:pb-32 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-36 lg:pt-16">
          <div className="text-white">
            <p data-hero-fade className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
              Tailor shop management app
            </p>
            <h1 data-lines="hero" className="text-[2.1rem] font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.15rem]">
              <Line>Your tailor shop,</Line>
              <Line>now on your phone.</Line>
            </h1>
            <p data-hero-fade className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/70 sm:text-base">
              The tailor shop app for clients, measurements, stitching orders, PDF invoices and employee hisaab, in Urdu or English. No more lost registers, no more guessing who paid.
            </p>
            <div data-hero-fade className="mt-8 flex flex-wrap gap-3">
              <Cta href={download}>
                Get TailorX free <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" />
              </Cta>
              <Cta href="#video" tone="glass">
                <Play className="size-4 fill-current" /> Watch the video
              </Cta>
            </div>
            {download !== TX.apkUrl && (
              <p data-hero-fade className="mt-4 text-sm text-white/60">
                Android phone?{" "}
                <a href={TX.apkUrl} className="font-semibold underline underline-offset-4" style={{ color: C.mint }}>
                  Download the APK
                </a>
              </p>
            )}
            <ul data-hero-fade className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/70">
              {["Free plan, no card", "Urdu & English", "PDFs on WhatsApp"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="flex size-5 items-center justify-center rounded-full" style={{ background: "rgb(111 216 192 / 0.15)", color: C.mint }}>
                    <Check className="size-3.5" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none" data-depth="18">
            <AtelierScene className="block h-auto w-full lg:-my-6 lg:scale-[1.12]" />
          </div>
        </div>
      </section>

      {/* ───────── Stats ───────── */}
      <section className="relative z-10 -mt-14 px-4 sm:px-6">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 rounded-[1.75rem] bg-white p-3 shadow-[0_12px_30px_-22px_rgb(17_51_43/0.35)] md:grid-cols-4" data-stagger>
          {(
            [
              [Languages, 6, "", "App languages"],
              [FileText, 10, "", "PDF templates"],
              [Palette, 12, "", "Colour sets"],
              [Shirt, 10, "+", "Garment types"],
            ] as const
          ).map(([I, n, suf, l]) => (
            <div key={l} className="flex items-center gap-3 rounded-2xl px-3.5 py-4 sm:gap-4 sm:px-5 sm:py-5" style={{ background: "#EEF5F2" }}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl text-white sm:size-12" style={{ background: C.primary }}>
                <I className="size-[18px] sm:size-5" />
              </span>
              <span className="flex min-w-0 flex-col justify-center">
                <span className="block text-[1.4rem] font-extrabold leading-none tracking-tight sm:text-3xl" style={{ color: C.ink }}>
                  <span data-count={n}>{n}</span>
                  {suf}
                </span>
                <span className="mt-1.5 block text-xs font-medium leading-tight sm:text-sm" style={{ color: C.inkSoft }}>
                  {l}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── A tailor's measuring tape ───────── */}
      <TxTape />

      {/* ───────── Before / after ───────── */}
      <section className="px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto max-w-6xl">
          <Head center lines={["Registers get lost. Slips get torn.", "TailorX keeps it all."]} sub="Most shops still run on paper. One wet register or a lost slip, and a client's measurements are gone." />
          <div className="relative mt-12 grid gap-5 md:grid-cols-2 md:gap-8">
            <span aria-hidden className="absolute left-1/2 top-1/2 z-10 hidden size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full md:flex" style={{ background: C.paper }}>
              <span className="flex size-12 items-center justify-center rounded-full text-white" style={{ background: C.primary }}>
                <ArrowRight className="size-5" />
              </span>
            </span>
            <div className="rounded-3xl bg-white p-7 sm:p-9" data-fade>
              <p className="text-lg font-bold" style={{ color: C.muted }}>
                The old way
              </p>
              <ul className="mt-6 space-y-5">
                {(
                  [
                    [NotebookPen, "Measurements on loose slips", "Easy to lose, hard to read"],
                    [FileX2, "Orders in a register", "One book, one place, no backup"],
                    [X, "Who paid, who owes?", "Nobody remembers"],
                  ] as const
                ).map(([I, t, s]) => (
                  <li key={t} className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl" style={{ background: "#F6E3E1", color: "#C0453D" }}>
                      <I className="size-5" />
                    </span>
                    <span>
                      <span className="block font-semibold line-through decoration-[#D6453D]/70 decoration-2" style={{ color: C.ink }}>
                        {t}
                      </span>
                      <span className="text-sm" style={{ color: C.muted }}>
                        {s}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative overflow-hidden rounded-3xl p-7 text-white sm:p-9" style={{ background: C.primary }} data-fade>
              <p className="relative text-lg font-bold">With TailorX</p>
              <ul className="relative mt-6 space-y-5">
                {[
                  ["Every measurement, saved forever", "For the client and each family member"],
                  ["Every order, on every phone", "Synced to the cloud, safe if a phone is lost"],
                  ["Every rupee, accounted for", "Advance, balance and employee hisaab worked out"],
                ].map(([t, s]) => (
                  <li key={t} className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl" style={{ background: "rgb(255 255 255 / 0.12)", color: C.mint }}>
                      <Check className="size-5" />
                    </span>
                    <span>
                      <span className="block font-semibold">{t}</span>
                      <span className="text-sm text-white/65">{s}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Video ───────── */}
      <section id="video" className="relative scroll-mt-16 overflow-hidden px-4 py-14 sm:px-6 md:py-20" style={{ background: HERO }}>
        <div className="relative mx-auto max-w-5xl">
          <Head center light lines={["See TailorX in two minutes"]} sub="Watch a shop add a client, save measurements, book an order and share the PDF, all inside the real app." />
          <div className="mt-12" data-fade>
            <TxVideo />
          </div>
        </div>
      </section>

      {/* ───────── Features (bento) ───────── */}
      <section id="features" className="scroll-mt-20 px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto max-w-6xl">
          <Head center lines={["Everything your shop needs.", "Nothing it doesn’t."]} sub="Made for the way a tailor shop really works: by client, by suit, by week." />

          <div className="mt-12 grid gap-5 lg:grid-cols-3" data-stagger>
            <article data-tilt className="grid items-center gap-6 rounded-3xl bg-white p-7 sm:grid-cols-[1fr_0.9fr] sm:p-9 lg:col-span-2">
              <div>
                <h3 className="text-xl font-bold tracking-tight sm:text-2xl">Measurements for every garment</h3>
                <p className="mt-3 text-sm leading-relaxed sm:text-[15px]" style={{ color: C.inkSoft }}>
                  Ready forms with the names tailors use, in inches. Add your own fields and notes like &ldquo;shirt thori loose&rdquo;.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {GARMENTS.map((g) => (
                    <span key={g} className="rounded-full px-3 py-1 text-xs font-medium" style={{ background: C.paper, color: C.inkSoft }}>
                      {g}
                    </span>
                  ))}
                </div>
              </div>
              <SpotPanel>
                <SpotMeasure />
              </SpotPanel>
            </article>
            <Feature spot={<SpotClients />} title="Clients & their families" text="One profile per client with every family member, each with their own sizes and order history." />
            <Feature spot={<SpotOrders />} title="One order, many suits" text="Each suit with its own person, garment, styles, stitching instructions and delivery date." />
            <Feature spot={<SpotPdf />} title="PDFs on WhatsApp" text="Job sheets with a structure drawing for the karigar, invoices with your logo for the client." />
            <Feature spot={<SpotHisaab />} title="Employee hisaab, done" text="Daily work, dehari and expenses for every employee. Saturday's payment is worked out for you." />
          </div>
        </div>
      </section>

      {/* ───────── Web app ───────── */}
      <WebAppSection />

      {/* ───────── How it works ───────── */}
      <section className="px-4 py-14 sm:px-6 md:py-20" style={{ background: HERO }}>
        <div className="mx-auto max-w-6xl">
          <Head center light lines={["From first visit to delivery in three steps"]} sub="No training needed. If you can use WhatsApp, you can use TailorX." />
          <ol className="mt-10 grid gap-5 sm:mt-12 md:grid-cols-3 lg:gap-6" data-stagger>
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex flex-col overflow-hidden rounded-3xl" style={{ background: "#173E35" }}>
                <div className="px-6 pt-6 sm:px-7 sm:pt-7">
                  <span className="text-sm font-bold tabular-nums tracking-[0.2em]" style={{ color: C.mint }}>
                    STEP {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-lg font-bold tracking-tight text-white sm:text-xl">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{s.text}</p>
                </div>
                {/* the phone rises out of the card's bottom edge */}
                <div className="mt-auto h-[19rem] overflow-hidden px-6 pt-8 sm:h-[20rem]">
                  <Phone src={s.src} alt={`TailorX: ${s.title}`} className="mx-auto w-[13.5rem] sm:w-[14.5rem]" />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── PDFs for karigar & client ───────── */}
      <section className="overflow-hidden px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_1.05fr]">
          <div className="relative mx-auto w-full max-w-md lg:order-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-parallax="-40" src="/tailorx/pdf-invoice.webp" alt="TailorX invoice PDF" width={820} height={1160} loading="lazy" className="absolute left-0 top-10 w-[58%] -rotate-6 rounded-xl shadow-2xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-fade src="/tailorx/pdf-suit.webp" alt="TailorX suit job sheet PDF with structure drawing" width={820} height={1160} loading="lazy" className="relative ml-auto w-[76%] rotate-2 rounded-xl shadow-2xl" />
          </div>
          <div className="lg:order-1">
            <Head lines={["The karigar sees the drawing.", "The client gets the bill."]} sub="Every suit gets its own job sheet with a structure drawing, measurements, styles and stitching instructions. Invoices carry your logo and colours." />
            <ul className="mt-8 grid gap-3 sm:grid-cols-2" data-stagger>
              {["Job sheet for every suit", "Structure drawing", "Measurement PDF per person", "Share, save or print"].map((t) => (
                <li key={t} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-sm font-semibold">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg" style={{ background: "#E3F1EC", color: C.primary }}>
                    <Check className="size-4" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── PDF design studio ───────── */}
      <section className="px-4 py-14 sm:px-6 md:py-20" style={{ background: C.paperDeep }}>
        <div className="mx-auto max-w-6xl">
          <Head
            center
            lines={["Your PDFs, in your", "shop’s own colours."]}
            sub="Pick one of 10 templates and 12 colour sets, or type your own colour codes. Add your logo, a footer note and your invoice terms. Every PDF the app makes follows your design. Try it:"
          />
          <div className="mt-10">
            <PdfStudio />
          </div>
        </div>
      </section>

      {/* ───────── Security ───────── */}
      <section className="relative overflow-hidden px-4 py-14 sm:px-6 md:py-20" style={{ background: HERO }}>
        <div className="relative mx-auto max-w-6xl">
          <Head center light lines={["Your shop's data is", "locked and safe."]} sub="Client details and measurements are your business. We protect them like a bank protects money." />
          <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_1.05fr_1fr] lg:gap-8">
            <SecurityList items={SECURITY.slice(0, 3)} align="right" />
            <div className="mx-auto w-full max-w-sm lg:max-w-none" data-fade>
              <SecureScene className="block h-auto w-full lg:scale-[1.15]" />
            </div>
            <SecurityList items={SECURITY.slice(3)} align="left" />
          </div>
        </div>
      </section>

      {/* ───────── Languages ───────── */}
      <section className="px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 rounded-[2rem] bg-white p-7 sm:p-12 lg:grid-cols-2">
          <div>
            <Head lines={["Speak to your team", "in their language."]} sub="Switch the whole app in one tap. Your currency follows your country automatically." />
            <div className="mt-7 flex flex-wrap gap-2" data-stagger>
              {[
                ["English", "en"],
                ["اردو", "ur"],
                ["हिन्दी", "hi"],
                ["العربية", "ar"],
                ["বাংলা", "bn"],
                ["Türkçe", "tr"],
              ].map(([n, l], i) => (
                <span key={l} lang={l} className="rounded-xl px-4 py-2 text-sm font-semibold" style={i === 0 ? { background: C.primary, color: "#fff" } : { background: C.paper, color: C.ink }}>
                  {n}
                </span>
              ))}
            </div>
          </div>
          <div className="relative mx-auto w-full overflow-hidden rounded-3xl px-6 py-8" style={{ background: HERO }} data-fade>
            <LanguageScene className="relative mx-auto block h-auto w-full max-w-sm" />
          </div>
        </div>
      </section>

      {/* ───────── Pricing ───────── */}
      <section id="pricing" className="relative scroll-mt-20 overflow-hidden px-4 py-14 sm:px-6 md:py-20" style={{ background: HERO }}>
        <div className="relative mx-auto max-w-6xl">
          <Head center light lines={["Start free.", "Grow when you are ready."]} sub="Prices in Pakistani rupees. Pay for 3 or 12 months and save up to 20%." />
          <div className="mt-10">
            <TxPricing href={TX.plansUrl} plans={plans} />
          </div>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section id="faq" className="scroll-mt-24 px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className="lg:sticky lg:top-28">
            <Head lines={["Questions tailors ask us"]} sub="The short answers. Anything else, ask us on WhatsApp and a real person replies." />
            <div className="mt-8 rounded-3xl p-6 text-white sm:p-7" style={{ background: HERO }} data-fade>
              <p className="text-lg font-bold">Still have a question?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-white/65">Our Lahore team answers in Urdu or English.</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Cta href={TX.whatsapp} className="!h-11 !px-5 !text-sm">
                  Ask on WhatsApp
                </Cta>
                <a href={`${TX.url}/privacy-policy`} className="text-sm font-semibold text-white/80 underline-offset-4 hover:underline">
                  Privacy policy
                </a>
              </div>
            </div>
          </div>
          <div className="divide-y divide-black/[0.07] rounded-3xl bg-white px-5 sm:px-8" data-stagger>
            {faqs.map(([q, a], i) => (
              <details key={q} open={i === 0} className="tx-faq group py-1">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-4 sm:gap-5 sm:py-5">
                  <span className="w-6 shrink-0 text-xs font-bold tabular-nums" style={{ color: "#2A9D86" }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-[15px] font-semibold leading-snug transition-colors group-open:text-[#0E6B5A] sm:text-base">{q}</span>
                  {/* plus that turns into a minus */}
                  <span aria-hidden className="relative size-9 shrink-0 rounded-full bg-[#F1EEE6] transition-colors duration-300 group-open:bg-[#0E6B5A]">
                    <span className="absolute left-1/2 top-1/2 h-0.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0E6B5A] transition-colors group-open:bg-white" />
                    <span className="absolute left-1/2 top-1/2 h-3.5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0E6B5A] transition-transform duration-300 group-open:rotate-90 group-open:bg-white" />
                  </span>
                </summary>
                <p className="pb-5 pl-10 pr-2 text-sm leading-relaxed sm:pl-11 sm:pr-12" style={{ color: C.inkSoft }}>
                  {a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="px-4 pb-14 sm:px-6 md:pb-20">
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 overflow-hidden rounded-[2rem] px-7 py-12 text-white sm:px-12 sm:py-14 lg:grid-cols-[1.1fr_0.9fr]" style={{ background: C.primary }}>
          <div className="relative">
            <h2 data-lines className="text-[1.7rem] font-bold leading-[1.15] tracking-tight sm:text-4xl">
              <Line>Put the register away.</Line>
              <Line>Open TailorX.</Line>
            </h2>
            <p data-fade className="mt-4 max-w-md text-[15px] text-white/75 sm:text-base">
              Start on the free plan today.{/^[0-9]/.test(free.items[0]!) ? ` Your first ${free.items[0]} are on us.` : ""}
            </p>
            <div data-fade className="mt-8 flex flex-wrap gap-3">
              <Cta href={download} tone="white">
                Get TailorX free <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" />
              </Cta>
              <Cta href={TX.whatsapp} tone="glass">
                Talk to us
              </Cta>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md" data-fade>
            <AppScene className="block h-auto w-full" />
          </div>
        </div>
      </section>
    </>
  );
}

function SecurityList({ items, align }: { items: typeof SECURITY; align: "left" | "right" }) {
  const right = align === "right";
  return (
    <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 lg:grid-rows-3" data-stagger>
      {items.map(({ icon: I, title, text }) => (
        <div key={title} className={`flex h-full items-center gap-4 rounded-2xl p-5 ${right ? "lg:flex-row-reverse lg:text-right" : ""}`} style={{ background: "rgb(255 255 255 / 0.05)" }}>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl" style={{ background: "rgb(111 216 192 / 0.14)", color: C.mint }}>
            <I className="size-5" />
          </span>
          <div>
            <p className="font-semibold text-white">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-white/60">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Feature({ spot, title, text }: { spot: ReactNode; title: string; text: string }) {
  return (
    <article data-tilt className="flex flex-col rounded-3xl bg-white p-7">
      <SpotPanel>{spot}</SpotPanel>
      <h3 className="mt-6 text-xl font-bold tracking-tight">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed" style={{ color: C.inkSoft }}>
        {text}
      </p>
    </article>
  );
}

/** The web app: the same shop in a browser, shown in a browser window with the real dashboard. */
function WebAppSection() {
  return (
    <section id="web-app" className="scroll-mt-20 bg-white px-4 py-14 sm:px-6 md:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: C.primary }}>
            <MonitorSmartphone className="size-4" /> Web application
          </span>
          <div className="mt-4">
            <Head lines={["Your shop on the computer too"]} sub="Open TailorX in any browser on your laptop or shop computer. Log in with the same account and every client, order and payment is already there." />
          </div>
          <ul className="mt-7 grid gap-3 text-sm font-medium sm:grid-cols-2 lg:grid-cols-1" data-stagger>
            {["Same account as the phone app", "Big screen with a sidebar", "Print invoices from your PC", "Nothing to install"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full" style={{ background: "#E3F1EC", color: C.primary }}>
                  <Check className="size-3.5" />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8" data-fade>
            <Cta href={TX.webAppUrl} tone="primary" className="!h-12">
              Open the web app <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
            </Cta>
          </div>
        </div>
        <div data-fade className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_40px_80px_-40px_rgb(17_51_43/0.45)]">
          <div className="flex items-center gap-3 border-b border-black/[0.06] px-4 py-3" style={{ background: "#F3F4F3" }}>
            <span className="flex gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-[#FF5F57]" />
              <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="size-2.5 rounded-full bg-[#28C840]" />
            </span>
            <span className="min-w-0 flex-1 truncate rounded-md bg-white px-3 py-1 text-center text-[11px] font-medium sm:text-xs" style={{ color: C.inkSoft }}>
              app.tailorx.nexvorasolutions.tech
            </span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tailorx/web-app.webp" alt="TailorX web app: the shop dashboard in a browser" width={1600} height={1000} loading="lazy" decoding="async" className="block h-auto w-full" />
        </div>
      </div>
    </section>
  );
}
