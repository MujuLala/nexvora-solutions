/**
 * Editable site content: pure data + helpers, safe to import from server and client code.
 * Defaults here equal the copy that was hard-coded before; the dashboard (Content / SEO / Branding)
 * stores overrides in .data/site.json and the site reads them through getSiteConfig().
 *
 * Heading mini-markup (used by <Heading>): one line per row, *word* = accent, ~word~ = muted.
 */
import { SITE } from "./site";

/** image: the value is an image URL (uploaded from the dashboard or the Visual editor) */
export type FieldKind = "heading" | "text" | "line" | "image";
export type Field = { key: string; page: string; label: string; kind: FieldKind; def: string };

const F = (page: string, key: string, label: string, kind: FieldKind, def: string): Field => ({ key: `${page}.${key}`, page, label, kind, def });

export const PAGE_LABELS: Record<string, string> = {
  home: "Homepage",
  services: "Services page",
  portfolio: "Portfolio page",
  about: "About page",
  contact: "Contact page",
  quote: "Get a quote page",
  footer: "Footer & menu",
};

export const FIELDS: Field[] = [
  /* homepage */
  F("home", "hero.title", "Hero headline", "heading", "We build digital\nexperiences that *move*\n~businesses forward.~"),
  F("home", "hero.sub", "Hero paragraph", "text", "Nexvora Solutions is a web development, web app and digital marketing agency serving clients worldwide. We design, build and grow websites, CMS platforms and Meta Ads campaigns for brands that refuse to stand still."),
  F("home", "hero.cta", "Hero main button", "line", "Start a project"),
  F("home", "services.title", "Services headline", "heading", "Six disciplines.\n~One obsession:~\nyour *growth.*"),
  F("home", "services.sub", "Services paragraph", "text", "Web development, web apps, CMS, digital marketing, UI/UX and SEO under one roof, for clients worldwide. One team, one plan, one accountable partner."),
  F("home", "cms.title", "CMS headline", "heading", "Every CMS.\nOne *expert* team."),
  F("home", "cms.sub", "CMS paragraph", "text", "WordPress, Shopify, Webflow, Strapi and more. Our developers build, migrate and manage the platform your team can run without us."),
  F("home", "work.title", "Case studies headline", "heading", "Case studies\nthat *refuse* to blend in"),
  F("home", "work.cta", "Case studies button", "line", "View all work"),
  F("home", "cms.cta", "CMS section main button", "line", "Plan your CMS build"),
  F("home", "cms.call", "CMS section call button (the phone number follows)", "line", "Call"),
  F("home", "process.cta", "Process section button", "line", "Start with a call"),
  F("home", "why.title", "Why us headline", "heading", "More than\ndigital services.\n~A~ *partner* ~in your progress.~"),
  F("home", "why.sub", "Why us paragraph", "text", "We are a small senior team, working with clients worldwide, that treats your business like our own. We plan before we build, show our work as we go, and stay close after launch, so what we make keeps earning its place long after the first release."),
  F("home", "process.title", "Process headline", "heading", "From first call\nto *compound*\n~growth.~"),
  F("home", "process.sub", "Process paragraph", "text", "Five clear steps. No black boxes. You see real progress every week and always know what happens next."),
  F("home", "stack.title", "Tools headline", "heading", "Modern tools.\n*Zero* ~compromise.~"),
  F("home", "stack.sub", "Tools paragraph", "text", "We pick the stack for your goals, then master it. These are the tools we reach for every day."),
  F("home", "faq.title", "FAQ headline", "heading", "Questions,\n*answered.*"),

  /* services */
  F("services", "hero.title", "Page headline", "heading", "Our Services"),
  F("services", "hero.sub", "Page intro", "text", "We craft digital experiences that move businesses forward — from hand-coded websites to full-scale web applications, campaigns, and everything in between."),
  F("services", "cta.title", "Bottom call-to-action", "heading", "Ready to get\n*started?*"),
  F("services", "cta.button", "Bottom button", "line", "Get a Free Quote"),

  /* portfolio */
  F("portfolio", "hero.label", "Small label", "line", "Portfolio"),
  F("portfolio", "hero.title", "Page headline", "heading", "Selected work\n*& case studies.*"),
  F("portfolio", "hero.sub", "Page intro", "text", "A look at the kind of products, stores and campaigns we design, build and grow. Open any project for the full story."),
  F("portfolio", "cta.title", "Bottom call-to-action", "heading", "Your project\ncould be *next.*"),
  F("portfolio", "cta.button", "Bottom button", "line", "Start a project"),
  F("portfolio", "case.back", "Project page: back link", "line", "← All case studies"),
  F("portfolio", "case.next", "Project page: next label", "line", "Next case study"),
  F("portfolio", "case.visit", "Project page: website button", "line", "Visit website"),
  F("portfolio", "case.cta.title", "Project page: call-to-action", "line", "Want a result like this?"),
  F("portfolio", "case.cta.button", "Project page: button", "line", "Get a free quote"),

  /* about */
  F("about", "hero.label", "Small label", "line", "About Nexvora"),
  F("about", "hero.title", "Page headline", "heading", "We are\n*Nexvora.*"),
  F("about", "hero.sub", "Page intro", "text", "A creative technology studio building digital experiences that move businesses forward. We combine design rigour, engineering precision, and growth thinking to deliver work that lasts."),
  F("about", "mission.title", "Mission headline", "heading", "Our mission is to level\nthe playing field —\n~giving brands of all sizes access~\n~to world-class digital experiences.~"),
  F("about", "mission.sub", "Mission paragraph", "text", "For too long, premium digital work has been the exclusive domain of enterprise budgets. We built Nexvora to change that — bringing the same craft, rigour, and strategic thinking to ambitious founders, growing businesses, and bold brands that deserve better."),
  F("about", "values.title", "Values headline", "heading", "Values that\nguide every decision."),
  F("about", "studio.title", "Studio headline", "heading", "Lean team.\n*Big output.*"),
  F("about", "studio.p1", "Studio paragraph 1", "text", "A lean team of designers, developers and marketers who refuse to settle for average. No layers of management, no account handlers, no handoffs to juniors — just senior people doing the work."),
  F("about", "studio.p2", "Studio paragraph 2", "text", "We're small by design. It means every client gets our full attention, faster decisions, and a team that's genuinely invested in the outcome. When you work with Nexvora, you're working directly with the people building your product."),
  F("about", "mission.label", "Mission label", "line", "Our mission"),
  F("about", "values.label", "Values label", "line", "What we stand for"),
  F("about", "value.1.title", "Value 1: title", "line", "Innovation"),
  F("about", "value.1.text", "Value 1: text", "text", "We stay ahead of the curve — experimenting with emerging technologies and design patterns so our clients always benefit from what's next, not what's comfortable."),
  F("about", "value.2.title", "Value 2: title", "line", "Transparency"),
  F("about", "value.2.text", "Value 2: text", "text", "No black boxes. You see the work, the reasoning, and the results at every step. We write in plain language, report in real numbers, and have honest conversations when things need to change."),
  F("about", "value.3.title", "Value 3: title", "line", "Results"),
  F("about", "value.3.text", "Value 3: text", "text", "Beautiful work that doesn't perform is decoration. Every project is defined by clear goals and measured against them — traffic, conversions, revenue. We win when you win."),
  F("about", "studio.label", "Studio label", "line", "The studio"),
  F("about", "stat.1.value", "Stat 1: number", "line", "50+"),
  F("about", "stat.1.label", "Stat 1: label", "line", "Projects delivered"),
  F("about", "stat.2.value", "Stat 2: number", "line", "98%"),
  F("about", "stat.2.label", "Stat 2: label", "line", "Client satisfaction"),
  F("about", "stat.3.value", "Stat 3: number", "line", "5★"),
  F("about", "stat.3.label", "Stat 3: label", "line", "Average rating"),
  F("about", "team.title", "Team headline", "heading", "The people\n*behind Nexvora.*"),
  F("about", "team.sub", "Team paragraph", "text", "Two people, one standard: you talk directly to the ones who build your project."),
  F("about", "team.1.image", "Team card 1: photo (Mujahid H.)", "image", "/images/team-mujahid.webp"),
  F("about", "team.1.name", "Team card 1: name", "line", "Mujahid H."),
  F("about", "team.1.role", "Team card 1: role", "line", "Co-founder"),
  F("about", "team.1.bio", "Team card 1: short bio", "text", "Leads development: websites, web apps and the products we build and run ourselves, like TailorX."),
  F("about", "team.2.image", "Team card 2: photo (Ahmed Meer)", "image", ""),
  F("about", "team.2.name", "Team card 2: name", "line", "Ahmed Meer"),
  F("about", "team.2.role", "Team card 2: role", "line", "Co-founder"),
  F("about", "team.2.bio", "Team card 2: short bio", "text", "Works with clients on planning, design and growth, from the first call to launch day."),
  F("about", "cta.title", "Bottom call-to-action", "heading", "Let's build\n*something great.*"),
  F("about", "cta.button", "Bottom button", "line", "Work with us"),

  /* contact */
  F("contact", "hero.label", "Small label", "line", "Contact"),
  F("contact", "hero.title", "Page headline", "heading", "Let's talk\n*about it.*"),
  F("contact", "hero.sub", "Page intro", "text", "Questions, ideas or a full brief: send it over. Prefer to talk? Call or WhatsApp us any working day."),
  F("contact", "form.note", "Form note next to the button", "line", "We reply within one working day. No spam, ever."),
  F("contact", "form.submit", "Form button", "line", "Send message"),

  /* quote */
  F("quote", "hero.label", "Small label", "line", "Start a project"),
  F("quote", "hero.title", "Page headline", "heading", "Let's build *something great*"),
  F("quote", "hero.sub", "Page intro", "text", "Tell us about your company and goals. We'll craft a tailored proposal within 48 hours."),
  F("quote", "form.back", "Form: Back button", "line", "Back"),
  F("quote", "form.next", "Form: Continue button", "line", "Continue"),
  F("quote", "form.submit", "Form: Send button", "line", "Send request"),

  /* footer */
  F("footer", "header.cta", "Header button", "line", "Get a Quote"),
  F("footer", "cta.title", "Top call-to-action", "heading", "Have a project in mind? *Let's talk.*"),
  F("footer", "tagline", "Footer tagline", "heading", "Websites, software and growth, *built for clients worldwide.*"),
  F("footer", "copyright", "Copyright line (year is added automatically)", "line", "Nexvora Solutions. All rights reserved."),
];

export const FIELD_MAP: Record<string, Field> = Object.fromEntries(FIELDS.map((f) => [f.key, f]));

/* ───────── navigation ───────── */
export type NavLink = { label: string; href: string; mega?: boolean };
export const DEFAULT_NAV: NavLink[] = [
  { label: "Services", href: "/services", mega: true },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Process", href: "/#process" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
export const DEFAULT_FOOTER_LINKS: NavLink[] = [{ label: "Get a Quote", href: "/get-quote" }];

/* ───────── SEO ───────── */
export type PageSeo = { title: string; description: string; ogImage: string; noindex: boolean };
/** brand "tailorx": a TailorX page on tailorx.nexvorasolutions.tech (full URL as path, title used exactly as typed) */
export const SEO_PAGES: { key: string; label: string; path: string; brand?: "tailorx" }[] = [
  { key: "home", label: "Homepage", path: "/" },
  { key: "services", label: "Services", path: "/services" },
  { key: "portfolio", label: "Portfolio", path: "/portfolio" },
  { key: "about", label: "About", path: "/about" },
  { key: "contact", label: "Contact", path: "/contact" },
  { key: "quote", label: "Get a quote", path: "/get-quote" },
  { key: "tailorx", label: "TailorX: landing", path: "https://tailorx.nexvorasolutions.tech/", brand: "tailorx" },
  { key: "tailorxSupport", label: "TailorX: support", path: "https://tailorx.nexvorasolutions.tech/support", brand: "tailorx" },
  { key: "tailorxPrivacy", label: "TailorX: privacy", path: "https://tailorx.nexvorasolutions.tech/privacy-policy", brand: "tailorx" },
];
export const SEO_DEFAULTS: Record<string, PageSeo> = {
  home: {
    title: "Nexvora Solutions | Web Development & Digital Marketing Agency, Worldwide",
    description: "Nexvora Solutions is a creative technology studio serving clients worldwide. Custom websites, web apps, CMS development, Meta Ads, UI/UX design and SEO for brands that want to grow. Call +92 311 1141995.",
    ogImage: "",
    noindex: false,
  },
  services: {
    title: "Web Development, CMS, Marketing & SEO Services Worldwide",
    description: "Web development, web applications, CMS development, digital marketing, UI/UX design and SEO from Nexvora Solutions, for clients worldwide.",
    ogImage: "",
    noindex: false,
  },
  portfolio: {
    title: "Portfolio & Case Studies",
    description: "Case studies from Nexvora Solutions: SaaS platforms, e-commerce storefronts, CMS websites and Meta Ads campaigns designed, built and grown for ambitious brands.",
    ogImage: "",
    noindex: false,
  },
  about: {
    title: "About Nexvora Solutions, Web & Marketing Studio",
    description: "Nexvora is a lean creative technology studio building websites, web apps and growth campaigns that move businesses forward.",
    ogImage: "",
    noindex: false,
  },
  contact: {
    title: "Contact Us",
    description: `Contact Nexvora Solutions from anywhere in the world. Call or WhatsApp ${SITE.phoneDisplay} or send us your project details. We reply within one working day.`,
    ogImage: "",
    noindex: false,
  },
  // TailorX: written for people searching for a tailor / darzi shop app in Pakistan (title ≤ 60, description ≤ 160)
  tailorx: {
    title: "TailorX: Tailor Shop App for Measurements & Orders",
    description: "Free tailor shop app for Pakistan. Save client measurements with drawings, book stitching orders, share PDF invoices on WhatsApp. In Urdu & English.",
    ogImage: "",
    noindex: false,
  },
  tailorxSupport: {
    title: "TailorX Support: Help With the Tailor Shop App",
    description: "Need help with TailorX? Send us a message, chat on WhatsApp or email our team. We usually reply within one working day.",
    ogImage: "",
    noindex: false,
  },
  tailorxPrivacy: {
    title: "TailorX Privacy Policy: How Your Shop Data Stays Safe",
    description: "What the TailorX tailor shop app stores, who can see it, how it is encrypted, and how to delete your account and data at any time.",
    ogImage: "",
    noindex: false,
  },
  quote: {
    title: "Get a Free Quote",
    description: `Tell us about your project and get a tailored proposal from our team within 48 hours. Call ${SITE.phoneDisplay}.`,
    ogImage: "",
    noindex: false,
  },
};

export type SiteConfig = {
  /** "" = the built-in SVG wordmark */
  logoUrl: string;
  faviconUrl: string;
  business: { phone: string; phoneDisplay: string; whatsapp: string; email: string; address: string };
  nav: NavLink[];
  footerLinks: NavLink[];
  text: Record<string, string>;
  seo: {
    siteName: string;
    titleTemplate: string;
    defaultOgImage: string;
    twitterHandle: string;
    keywords: string;
    sameAs: string[];
    priceRange: string;
    /** extra JSON-LD pasted from the dashboard, added to every page */
    customSchema: string;
    pages: Record<string, PageSeo>;
  };
  /** FAQ items (also emitted as FAQPage schema on the homepage) */
  faqs: { q: string; a: string }[];
  /** TailorX store links, set in Dashboard > SEO (TailorX pages). Empty = "Get the app" opens WhatsApp. */
  apps: { tailorxPlayStore: string; tailorxAppStore: string };
  /** ad tracking, set in Dashboard > SEO & social. Empty = no pixel on the site. */
  tracking: { metaPixelId: string };
};

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  logoUrl: "",
  faviconUrl: "",
  business: { phone: SITE.phone, phoneDisplay: SITE.phoneDisplay, whatsapp: SITE.whatsapp, email: SITE.email, address: "Nexvora Solutions\nLahore, Punjab, Pakistan" },
  nav: DEFAULT_NAV,
  footerLinks: DEFAULT_FOOTER_LINKS,
  text: {},
  seo: {
    siteName: SITE.name,
    titleTemplate: "%s | Nexvora Solutions",
    defaultOgImage: "",
    twitterHandle: "",
    keywords:
      "web development company, custom software development, web design agency, digital marketing agency, SEO services, CMS development, WordPress developers, Meta Ads agency, UI UX design, Nexvora Solutions",
    sameAs: [],
    priceRange: "$$",
    customSchema: "",
    pages: SEO_DEFAULTS,
  },
  faqs: [],
  apps: { tailorxPlayStore: "", tailorxAppStore: "" },
  tracking: { metaPixelId: "" },
};

/** Merge saved (possibly partial / old) config over the defaults. */
export function mergeSiteConfig(saved: Partial<SiteConfig> | null | undefined): SiteConfig {
  const s = saved ?? {};
  const d = DEFAULT_SITE_CONFIG;
  const pages: Record<string, PageSeo> = {};
  for (const k of Object.keys(SEO_DEFAULTS)) pages[k] = { ...SEO_DEFAULTS[k]!, ...(s.seo?.pages?.[k] ?? {}) };
  return {
    logoUrl: s.logoUrl ?? d.logoUrl,
    faviconUrl: s.faviconUrl ?? d.faviconUrl,
    business: { ...d.business, ...(s.business ?? {}) },
    // the Products page was removed: drop its link from a menu saved before that
    nav: s.nav?.length ? s.nav.filter((l) => l.href !== "/products") : d.nav,
    footerLinks: (s.footerLinks ?? d.footerLinks).filter((l) => l.href !== "/products"),
    text: s.text ?? {},
    seo: { ...d.seo, ...(s.seo ?? {}), pages },
    faqs: s.faqs ?? [],
    apps: { ...d.apps, ...(s.apps ?? {}) },
    tracking: { metaPixelId: String(s.tracking?.metaPixelId ?? "").replace(/D/g, "").slice(0, 20) },
  };
}

/** Text for a key: dashboard override if set, otherwise the built-in default. */
export function textOf(cfg: Pick<SiteConfig, "text">, key: string): string {
  const v = cfg.text[key];
  if (typeof v === "string" && v.trim()) return v;
  return FIELD_MAP[key]?.def ?? "";
}

export type HeadingPart = { text: string; tone: "plain" | "accent" | "muted" };
/** "*a* ~b~ c" → parts. */
export function parseLine(line: string): HeadingPart[] {
  const parts: HeadingPart[] = [];
  const re = /(\*[^*]+\*|~[^~]+~)/g;
  let last = 0;
  for (const m of line.matchAll(re)) {
    if (m.index! > last) parts.push({ text: line.slice(last, m.index), tone: "plain" });
    const tok = m[0];
    parts.push({ text: tok.slice(1, -1), tone: tok[0] === "*" ? "accent" : "muted" });
    last = m.index! + tok.length;
  }
  if (last < line.length) parts.push({ text: line.slice(last), tone: "plain" });
  return parts;
}
/** Heading markup stripped to plain text (for meta tags, aria labels). */
export const plain = (s: string) => s.replace(/[*~]/g, "").replace(/\n/g, " ");
