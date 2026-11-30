import type { Metadata } from "next";
import { Heading, Txt } from "@/components/site/ContentProvider";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/server/seo";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { CtaButton } from "@/components/site/CtaButton";
import { SITE } from "@/lib/site";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("services");

type Service = {
  slug: string;
  number: string;
  name: string;
  tagline: string;
  paragraphs: string[];
  deliverables: string[];
  price: string;
};

const SERVICES: Service[] = [
  {
    number: "01",
    slug: "web-development",
    name: "Web Development",
    tagline: "Business websites, landing pages, e-commerce.",
    paragraphs: [
      "We build pixel-perfect, lightning-fast websites that convert visitors into customers. Every project is hand-coded with performance as a first principle — no bloated page builders, no shortcuts.",
      "From brand-new sites to full redesigns, we sweat every detail: typography, micro-interactions, mobile layout, and load speed. The result is a site your users love and Google rewards.",
      "Whether you need a sleek marketing site, a high-converting landing page, or a fully integrated e-commerce store, we have you covered from concept to launch and beyond.",
    ],
    deliverables: ["Custom responsive design", "CMS integration", "Speed optimisation", "Analytics setup", "3 months support"],
    price: "Websites from $1,200",
  },
  {
    number: "02",
    slug: "web-applications",
    name: "Web Applications",
    tagline: "Custom web apps, SaaS platforms, dashboards.",
    paragraphs: [
      "Turn your business logic into a powerful tool. We architect and build scalable web applications — from internal dashboards and booking systems to full multi-tenant SaaS platforms.",
      "Great UX is non-negotiable. We design flows that make complex processes feel simple, then back them with robust, well-tested back-end infrastructure that scales as you do.",
      "Our stack is chosen for longevity and performance. We work iteratively with you to ship an MVP fast, then continue building features based on real user feedback.",
    ],
    deliverables: ["User authentication", "Database design", "API integrations", "Admin dashboard", "Deployment & DevOps"],
    price: "Applications from $4,500",
  },
  {
    number: "03",
    slug: "cms-development",
    name: "CMS Development",
    tagline: "WordPress, custom CMS, content systems.",
    paragraphs: [
      "Your team should be able to update content without calling a developer. We build intuitive CMS solutions that give editors full control while protecting design integrity.",
      "Whether it's a headless CMS powering a React front-end, a fully custom-built content system, or a meticulously structured WordPress setup — we match the tool to the job.",
      "Every CMS we deliver comes with thorough training, clear documentation, and a system designed so that adding a new page or blog post takes minutes, not days.",
    ],
    deliverables: ["Custom content types", "Easy editing interface", "Media management", "Multi-user roles", "Training included"],
    price: "CMS projects from $1,800",
  },
  {
    number: "04",
    slug: "digital-marketing",
    name: "Digital Marketing",
    tagline: "Meta Ads, Google Ads, Social media.",
    paragraphs: [
      "Data-driven campaigns that fill your pipeline. We manage strategy, creative, and execution — then report results in plain language, not vanity metrics.",
      "From audience research and ad creative to A/B testing and budget allocation, every decision is tied to revenue. We obsess over cost-per-acquisition, not just impressions.",
      "You get a dedicated point of contact, weekly performance updates, and a monthly strategy call to align the channel with your wider business goals.",
    ],
    deliverables: ["Audience research", "Ad creative", "A/B testing", "Weekly reports", "Monthly strategy calls"],
    price: "Campaigns from $900/mo",
  },
  {
    number: "05",
    slug: "ui-ux-design",
    name: "UI/UX Design",
    tagline: "Website design, app interfaces, design systems.",
    paragraphs: [
      "Great software starts with great design. We research your users, map their journeys, and wireframe solutions before a single line of code is written — saving time and money downstream.",
      "Our design process is collaborative and iterative. You're involved at every stage: from early sketches through to high-fidelity prototypes you can click through and test with real users.",
      "Every design is handed off with a living design system — tokens, components, and documentation — so your development team has everything they need to build with confidence.",
    ],
    deliverables: ["User research", "Wireframes", "Interactive prototypes", "Design system", "Handoff to dev"],
    price: "Design from $2,000",
  },
  {
    number: "06",
    slug: "seo-growth",
    name: "SEO & Growth",
    tagline: "Search optimisation, performance, organic growth.",
    paragraphs: [
      "Rank higher, load faster, convert better. We handle on-page SEO, technical audits, and content strategy — giving you a sustainable organic channel that compounds over time.",
      "We start with a deep technical audit to identify quick wins and structural issues, then build a roadmap for keyword dominance in your niche.",
      "Monthly reporting keeps you informed of progress, with clear attribution from keyword to click to customer. No jargon, no guesswork — just measurable results.",
    ],
    deliverables: ["Technical audit", "Keyword research", "On-page optimisation", "Link building", "Monthly reporting"],
    price: "SEO from $700/mo",
  },
];

function ServiceCard({ service, index }: { service: Service; index: number }) {
  const isEven = index % 2 === 0;
  return (
    <article
      id={service.slug}
      data-fade
      className="group relative grid scroll-mt-28 gap-8 py-10 md:grid-cols-12 md:gap-8 md:py-14"
    >
      {/* Number label — always top-left */}
      <div className="flex items-start gap-6 md:col-span-1">
        <span className="mono-label pt-1 text-muted-foreground/50">{service.number}</span>
      </div>

      {/* Service name + tagline block */}
      <div className={`md:col-span-4 ${isEven ? "md:order-2" : "md:order-2"}`}>
        <h2 className="display-md mb-3">{service.name}</h2>
        <p className="text-sm font-medium text-foreground">{service.tagline}</p>
      </div>

      {/* Description + deliverables + price + CTA */}
      <div className={`space-y-6 md:col-span-7 ${isEven ? "md:order-3" : "md:order-3"}`}>
        <div className="space-y-4">
          {service.paragraphs.map((p, i) => (
            <p key={i} className="text-base leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
        </div>

        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {service.deliverables.map((d) => (
            <li key={d} className="flex items-center gap-2 text-sm text-foreground/80">
              <CheckCircle2 className="size-4 shrink-0 text-foreground" />
              {d}
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-5 pt-2">
          <span className="mono-label text-muted-foreground">{service.price}</span>
          <Link
            href="/get-quote"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-colors duration-300 hover:bg-white"
          >
            Get a Quote
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}


export default function ServicesPage() {
  return (
    <main className="relative">
        <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }])} />
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative flex min-h-[50svh] flex-col justify-end overflow-hidden px-5 pb-10 pt-32 md:px-10 md:pb-24 md:pt-48">
          <div className="" />
          <div className="relative z-10 mx-auto w-full max-w-[1440px]">
            <Heading as="h1" lines="hero" k="services.hero.title" className="display-xl max-w-4xl" />
            <p data-hero-fade className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              <Txt k="services.hero.sub" />
            </p>
          </div>
        </section>

        {/* ── Service cards ─────────────────────────────────────── */}
        <section className="px-5 md:px-10">
          <div className="mx-auto max-w-[1440px]">
            {SERVICES.map((service, i) => (
              <ServiceCard key={service.number} service={service} index={i} />
            ))}
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────── */}
        <section className="relative overflow-hidden px-5 py-16 md:px-10 md:py-24">
          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-start gap-10 md:flex-row md:items-end md:justify-between">
            <Heading k="services.cta.title" className="display-lg max-w-xl" />
            <div data-fade>
              <CtaButton href="/get-quote" className="!h-16 !pl-8 !text-base">
                <Txt k="services.cta.button" />
              </CtaButton>
            </div>
          </div>
        </section>
      </main>
  );
}
