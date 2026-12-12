/** Single source of truth for business details, used by header, footer, contact and SEO. */
export const SITE = {
  name: "Nexvora Solutions",
  url: "https://nexvorasolutions.tech",
  domain: "nexvorasolutions.tech",
  tagline: "Web development, web apps & digital marketing agency serving clients worldwide",
  phone: "+923111141995",
  phoneDisplay: "+92 311 1141995",
  whatsapp: "https://wa.me/923111141995",
  email: "nexvora2027@gmail.com",
  city: "Lahore",
  region: "Punjab",
  country: "Pakistan",
  countryCode: "PK",
  hq: "Serving clients worldwide",
  geo: { lat: 31.5204, lng: 74.3587 },
  timezone: "Asia/Karachi",
} as const;

export const SERVICE_LINKS = [
  { slug: "web-development", title: "Web Development", desc: "Fast, SEO-ready websites built to convert.", icon: "globe" },
  { slug: "web-applications", title: "Web Applications", desc: "SaaS platforms, portals and internal tools.", icon: "layout" },
  { slug: "cms-development", title: "CMS Development", desc: "WordPress, Shopify and headless CMS you own.", icon: "file" },
  { slug: "digital-marketing", title: "Digital Marketing", desc: "Meta Ads and campaigns that bring leads.", icon: "trend" },
  { slug: "ui-ux-design", title: "UI/UX Design", desc: "Interfaces designed for clarity and conversion.", icon: "pen" },
  { slug: "seo-growth", title: "SEO & Growth", desc: "Rank higher in every market you serve.", icon: "chart" },
] as const;

export const FAQS: ReadonlyArray<readonly [string, string]> = [
  [
    "Do you work with clients outside Pakistan?",
    "Yes. We work with clients all over the world, including the Middle East, the UK, Europe and North America, with calls and weekly updates handled online in your time zone.",
  ],
  [
    "What services does Nexvora Solutions offer?",
    "Web development, web applications and SaaS, CMS development, digital marketing and Meta Ads, UI/UX design, and SEO & growth, from strategy through launch and beyond.",
  ],
  [
    "Can you build custom websites and web applications?",
    "Yes. From marketing sites and e-commerce stores to dashboards, portals and full SaaS platforms, everything is designed and engineered around your business.",
  ],
  [
    "Which CMS platforms do you work with?",
    "WordPress, WooCommerce, Shopify, Webflow, Strapi, Contentful, Sanity, Ghost and more. We recommend the platform that fits your team and budget, or build a fully custom CMS.",
  ],
  [
    "Do you manage Meta Ads campaigns?",
    "We plan, create and manage Meta Ads end to end: audience strategy, creative, testing, lead generation and clear monthly reporting.",
  ],
  [
    "How does your development process work?",
    "Discover, strategize, design & build, launch, grow. You get a clear plan up front, weekly progress updates and review points at every stage.",
  ],
  [
    "Do you provide ongoing support?",
    "Always. Maintenance, performance tuning, new features and growth campaigns. We stay on as your long-term digital partner.",
  ],
  [
    "How can I get a quote?",
    `Use the quote form or call us on ${"+92 311 1141995"}. We reply with a tailored proposal within 48 hours.`,
  ],
];

/**
 * Added to favicon URLs (?v=…) so browsers fetch the new icon after a deploy instead of showing the old cached one.
 * On Vercel it is the short commit id, so it changes with every deploy.
 */
export const ICON_VERSION = (process.env["VERCEL_GIT_COMMIT_SHA"] ?? "dev").slice(0, 7);
