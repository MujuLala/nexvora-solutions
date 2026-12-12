import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/site/SiteShell";
import { ContentProvider } from "@/components/site/ContentProvider";
import { JsonLd } from "@/components/site/JsonLd";
import { MetaPixel } from "@/components/site/MetaPixel";
import { Analytics } from "@/components/site/Analytics";
import { ICON_VERSION, SITE } from "@/lib/site";
import { getSiteConfig } from "@/lib/server/store";
import { customSchema, siteSchema } from "@/lib/server/seo";

// Content, menu and SEO come from the dashboard (.data/site.json), so every page is rendered per request.
export const dynamic = "force-dynamic";

/** Self-hosted by Next at build time (no request to Google when the site loads). */
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
  variable: "--font-bricolage",
});

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteConfig();
  const home = cfg.seo.pages["home"]!;
  const tw = cfg.seo.twitterHandle.trim();
  const og = cfg.seo.pages["home"]!.ogImage || cfg.seo.defaultOgImage || "/images/nexvora-logo-transparent.png";
  // uploaded icons already have a unique file name; the bundled one gets ?v=<deploy> so a new icon is not hidden by the browser cache
  const base = cfg.faviconUrl || "/favicon.png";
  const favicon = base.startsWith("/api/media/") || base.includes("?") ? base : `${base}?v=${ICON_VERSION}`;
  return {
    metadataBase: new URL(SITE.url),
    title: { default: home.title, template: cfg.seo.titleTemplate },
    description: home.description,
    applicationName: cfg.seo.siteName,
    authors: [{ name: cfg.seo.siteName, url: SITE.url }],
    creator: cfg.seo.siteName,
    publisher: cfg.seo.siteName,
    keywords: cfg.seo.keywords.split(",").map((k) => k.trim()).filter(Boolean),
    alternates: { canonical: "/" },
    openGraph: { type: "website", siteName: cfg.seo.siteName, locale: "en_PK", url: SITE.url, title: home.title, description: home.description, images: [{ url: og }] },
    twitter: { card: "summary_large_image", title: home.title, description: home.description, images: [og], ...(tw ? { site: tw.startsWith("@") ? tw : `@${tw}` } : {}) },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    category: "technology",
    icons: { icon: [{ url: favicon }], shortcut: [{ url: favicon }], apple: [{ url: favicon }] },
  };
}

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const cfg = await getSiteConfig();
  // tailorx.nexvorasolutions.tech shows the TailorX pages at "/", so the shell is told by host, not only by path
  const productHost = ((await headers()).get("host") ?? "").startsWith("tailorx.");
  return (
    <html lang="en" className={`bg-background ${bricolage.variable}`}>
      <head>
        {/* the agency's own schema; TailorX pages carry the app's schema instead */}
        {productHost ? null : <JsonLd data={[siteSchema(cfg), ...customSchema(cfg)]} />}
      </head>
      <body>
        <ContentProvider config={cfg}>
          <SiteShell productHost={productHost}>{children}</SiteShell>
          {/* page views for Dashboard > Visitors (first-party; the dashboard and editor preview are skipped) */}
          <Analytics />
          {/* Meta Pixel (Dashboard > SEO & social): the agency site only, not the TailorX pages */}
          {productHost ? null : <MetaPixel id={cfg.tracking.metaPixelId} />}
        </ContentProvider>
      </body>
    </html>
  );
}
