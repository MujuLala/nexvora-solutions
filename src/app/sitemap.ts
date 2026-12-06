import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { getPublishedProjects } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPublishedProjects();
  const now = new Date();
  return [
    { url: SITE.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/services`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE.url}/portfolio`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE.url}/products`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE.url}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.7 },
    ...projects.map((p) => ({ url: `${SITE.url}/portfolio/${p.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${SITE.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/get-quote`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: "https://tailorx.nexvorasolutions.tech/", lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: "https://tailorx.nexvorasolutions.tech/privacy-policy", lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: "https://tailorx.nexvorasolutions.tech/support", lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];
}
