import type { Metadata } from "next";
import { SEO_PAGES, type SiteConfig } from "@/lib/content";
import { SITE, FAQS } from "@/lib/site";
import { getSiteConfig } from "./store";

const FALLBACK_OG = "/images/nexvora-logo-transparent.png";
const abs = (u: string) => (/^https?:\/\//.test(u) ? u : `${SITE.url}${u.startsWith("/") ? "" : "/"}${u}`);

/** Title: used as typed when it already carries the brand, otherwise the title template is applied. */
function titleFor(cfg: SiteConfig, title: string): Metadata["title"] {
  return title.toLowerCase().includes("nexvora") || !cfg.seo.titleTemplate.includes("%s") ? { absolute: title } : title;
}

export type MetaInput = { title: string; description: string; path: string; ogImage?: string; noindex?: boolean; type?: "website" | "article" };

export function buildMetadata(cfg: SiteConfig, m: MetaInput): Metadata {
  const image = abs(m.ogImage || cfg.seo.defaultOgImage || FALLBACK_OG);
  const plainTitle = m.title.toLowerCase().includes("nexvora") ? m.title : cfg.seo.titleTemplate.replace("%s", m.title);
  const tw = cfg.seo.twitterHandle.trim();
  return {
    title: titleFor(cfg, m.title),
    description: m.description,
    alternates: { canonical: m.path },
    robots: m.noindex ? { index: false, follow: false } : undefined,
    openGraph: { type: m.type ?? "website", siteName: cfg.seo.siteName, locale: "en_PK", url: abs(m.path), title: plainTitle, description: m.description, images: [{ url: image }] },
    twitter: { card: "summary_large_image", title: plainTitle, description: m.description, images: [image], ...(tw ? { site: tw.startsWith("@") ? tw : `@${tw}`, creator: tw.startsWith("@") ? tw : `@${tw}` } : {}) },
  };
}

/** Metadata for one of the static pages, driven by Dashboard > SEO. */
export async function pageMetadata(key: string): Promise<Metadata> {
  const cfg = await getSiteConfig();
  const p = cfg.seo.pages[key]!;
  const path = SEO_PAGES.find((x) => x.key === key)?.path ?? "/";
  return buildMetadata(cfg, { title: p.title, description: p.description, path, ogImage: p.ogImage, noindex: p.noindex });
}

/**
 * Metadata for a TailorX page (tailorx.nexvorasolutions.tech), also driven by Dashboard > SEO: the title is used
 * exactly as typed (no Nexvora template), the canonical URL is the TailorX address, and shares show TailorX.
 */
export async function tailorxMetadata(key: "tailorx" | "tailorxSupport" | "tailorxPrivacy", extra: Partial<Metadata> = {}): Promise<Metadata> {
  const cfg = await getSiteConfig();
  const p = cfg.seo.pages[key]!;
  const url = SEO_PAGES.find((x) => x.key === key)!.path;
  const origin = new URL(url).origin;
  const image = p.ogImage ? abs(p.ogImage) : `${origin}/tailorx/og.jpg`;
  return {
    title: { absolute: p.title },
    description: p.description,
    applicationName: "TailorX",
    alternates: { canonical: url },
    robots: p.noindex ? { index: false, follow: false } : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    openGraph: { type: "website", siteName: "TailorX", locale: "en_PK", url, title: p.title, description: p.description, images: [{ url: image, width: 1200, height: 630, alt: "TailorX tailor shop app" }] },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images: [image] },
    ...extra,
  };
}

/* ───────── JSON-LD ───────── */
export function siteSchema(cfg: SiteConfig) {
  const b = cfg.business;
  const logo = cfg.logoUrl && !cfg.logoUrl.endsWith(".svg") ? abs(cfg.logoUrl) : abs(FALLBACK_OG);
  const sameAs = cfg.seo.sameAs.filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE.url}/#organization`, name: cfg.seo.siteName, url: SITE.url, logo, email: b.email, telephone: b.phone, ...(sameAs.length ? { sameAs } : {}) },
      {
        "@type": ["ProfessionalService", "LocalBusiness"],
        "@id": `${SITE.url}/#localbusiness`,
        name: cfg.seo.siteName,
        url: SITE.url,
        image: logo,
        description: "Creative technology studio in Lahore offering web development, web applications, CMS development, digital marketing, UI/UX design and SEO.",
        telephone: b.phone,
        email: b.email,
        priceRange: cfg.seo.priceRange || "$$",
        address: { "@type": "PostalAddress", addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: SITE.countryCode },
        geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
        areaServed: [{ "@type": "City", name: "Lahore" }, { "@type": "Country", name: "Pakistan" }],
        contactPoint: { "@type": "ContactPoint", telephone: b.phone, contactType: "sales", areaServed: "PK", availableLanguage: ["English", "Urdu"] },
        parentOrganization: { "@id": `${SITE.url}/#organization` },
        ...(sameAs.length ? { sameAs } : {}),
      },
      { "@type": "WebSite", "@id": `${SITE.url}/#website`, url: SITE.url, name: cfg.seo.siteName, inLanguage: "en", publisher: { "@id": `${SITE.url}/#organization` } },
    ],
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function faqSchema(cfg: SiteConfig) {
  const list = cfg.faqs.length ? cfg.faqs.map((f) => ({ q: f.q, a: f.a })) : FAQS.map(([q, a]) => ({ q, a }));
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
}

/** Parse the dashboard's "custom schema" box; invalid JSON is ignored rather than breaking pages. */
export function customSchema(cfg: SiteConfig): unknown[] {
  const raw = cfg.seo.customSchema.trim();
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    return Array.isArray(v) ? v : [v];
  } catch {
    return [];
  }
}
