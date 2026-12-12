export type Project = {
  id: string;
  slug: string;
  title: string;
  category: string;
  type: string;
  tagline: string;
  /** public URL: /images/... (bundled) or /api/media/... (uploaded from the dashboard) */
  image: string;
  /** the big image on the project's own page; empty = use `image` */
  detailImage?: string;
  /** link to the live website of this project (shown as a "Visit website" button on its page); empty = none */
  liveUrl?: string;
  services: string[];
  stack: string[];
  overview: string;
  challenge: string;
  solution: string;
  highlights: string[];
  outcomes: string[];
  published: boolean;
  order: number;
  /** optional SEO overrides (Dashboard > Portfolio > SEO) */
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: string;
};

/**
 * Seed case studies shown until the team edits them in the dashboard (Portfolio tab).
 * They are concept case studies: the kind of work we design, build and grow.
 */
export const SEED_PROJECTS: Project[] = [
  {
    id: "p1",
    slug: "stackline-saas-dashboard",
    title: "Stackline",
    category: "Web Apps",
    type: "SaaS platform",
    tagline: "Twelve tools, one calm workspace.",
    image: "/images/work-saas.webp",
    services: ["Web application", "UI/UX design", "API integrations"],
    stack: ["Next.js", "TypeScript", "Node.js", "PostgreSQL"],
    overview: "A data operations dashboard that pulls reporting from the tools a team already uses and presents it in a single, fast workspace.",
    challenge: "Operations teams jumped between a dozen tabs to answer simple questions. Reports were stitched together by hand each week and nobody trusted the numbers.",
    solution: "We designed a unified workspace with a shared data layer, role-based views and saved reports. Integrations sync in the background, so every chart opens instantly and always matches the source.",
    highlights: ["Role-based dashboards", "Scheduled and shareable reports", "Integration hub with live sync status", "Keyboard-first navigation"],
    outcomes: ["One place for weekly reporting", "No manual spreadsheet stitching", "Faster onboarding for new team members"],
    published: true,
    order: 1,
  },
  {
    id: "p2",
    slug: "lumiere-skin-ecommerce",
    title: "Lumière Skin",
    category: "E-commerce",
    type: "Brand storefront",
    tagline: "A sensory storefront built to convert on mobile.",
    image: "/images/work-skincare.webp",
    services: ["E-commerce", "Brand site", "SEO", "UI/UX design"],
    stack: ["Shopify", "Liquid", "GSAP", "Klaviyo"],
    overview: "A clean-beauty label needed a storefront that felt as considered as the product, without slowing the checkout down.",
    challenge: "Most visitors arrived on phones from social ads and left before reaching a product page. The brand story and the buying journey felt disconnected.",
    solution: "We built a mobile-first Shopify theme with editorial product pages, a short checkout path and subtle motion that never blocks the buy button. Every template is structured for search from day one.",
    highlights: ["Editorial product pages", "One-tap bundle builder", "Structured data for rich search results", "Optimised for Core Web Vitals"],
    outcomes: ["Shorter path from ad to checkout", "Pages the team can edit without a developer", "A storefront that matches the brand"],
    published: true,
    order: 2,
  },
  {
    id: "p3",
    slug: "monolith-estates-cms",
    title: "Monolith Estates",
    category: "CMS",
    type: "Real estate website",
    tagline: "An editorial property site the sales team runs alone.",
    image: "/images/work-estate.webp",
    services: ["CMS development", "Web development", "SEO"],
    stack: ["WordPress", "Custom blocks", "Next.js", "Algolia"],
    overview: "A property portfolio site with fast filtering and rich listing pages that the sales team updates themselves.",
    challenge: "Listings lived in spreadsheets and were pushed to the site by a developer, so the site was always a few days behind reality.",
    solution: "We built a custom content model with reusable listing blocks, instant search and filtering, and a clean editing screen so agents publish a listing in minutes.",
    highlights: ["Custom listing content types", "Instant search and filters", "Reusable page blocks", "Agent training and documentation"],
    outcomes: ["Listings go live the same day", "No developer needed for updates", "Consistent design on every page"],
    published: true,
    order: 3,
  },
  {
    id: "p4",
    slug: "pulse-athletics-campaign",
    title: "Pulse Athletics",
    category: "Marketing",
    type: "Meta Ads and landing page",
    tagline: "A launch campaign for a performance sportswear drop.",
    image: "/images/work-fitness.webp",
    services: ["Digital marketing", "Meta Ads", "Landing page", "Creative"],
    stack: ["Meta Ads", "Next.js", "GA4", "Conversion API"],
    overview: "A launch campaign and landing experience for a limited sportswear drop, planned around testing creative fast and scaling what works.",
    challenge: "A short launch window meant there was no time for guesswork. The brand needed qualified waitlist sign-ups, not cheap clicks.",
    solution: "We produced a creative matrix, tested audiences in the first days and moved budget to the winners. The landing page was built for speed and tracked end to end with server-side events.",
    highlights: ["Creative testing matrix", "Audience and budget optimisation", "Fast, tracked landing page", "Plain-language weekly reports"],
    outcomes: ["Clear view of cost per lead", "Reusable creative learnings for the next drop", "Clean tracking from ad to sign-up"],
    published: true,
    order: 4,
  },
];
