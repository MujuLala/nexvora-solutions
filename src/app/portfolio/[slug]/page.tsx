import type React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { Line } from "@/components/site/Line";
import { CtaButton } from "@/components/site/CtaButton";
import { Txt } from "@/components/site/ContentProvider";
import { getProjectBySlug, getPublishedProjects } from "@/lib/server/store";

export const dynamic = "force-dynamic";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, buildMetadata } from "@/lib/server/seo";
import { getSiteConfig } from "@/lib/server/store";
import { SITE } from "@/lib/site";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) return {};
  const cfg = await getSiteConfig();
  return buildMetadata(cfg, {
    title: p.seoTitle || `${p.title}: ${p.type} Case Study`,
    description: p.seoDescription || `${p.overview} A Nexvora Solutions case study.`,
    path: `/portfolio/${p.slug}`,
    ogImage: p.ogImage || p.detailImage || p.image,
    type: "article",
  });
}

const Block = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div data-fade className="grid gap-4 md:grid-cols-12 md:gap-10">
    <h2 className="mono-label md:col-span-3">{label}</h2>
    <div className="md:col-span-9">{children}</div>
  </div>
);

export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) notFound();
  const all = await getPublishedProjects();
  const i = all.findIndex((x) => x.id === p.id);
  const next = all[(i + 1) % all.length]!;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }, { name: p.title, path: `/portfolio/${p.slug}` }]),
          { "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.overview, image: p.image.startsWith("http") ? p.image : `${SITE.url}${p.image}`, url: `${SITE.url}/portfolio/${p.slug}`, creator: { "@id": `${SITE.url}/#organization` }, keywords: [...p.services, ...p.stack].join(", ") },
        ]}
      />
      <section className="px-5 pb-10 pt-36 md:px-10 md:pt-44">
        <div className="mx-auto max-w-[1440px]">
          <Link href="/portfolio" data-hero-fade className="mono-label transition-colors hover:text-foreground">
            <Txt k="portfolio.case.back" />
          </Link>
          <h1 data-lines="hero" className="display-xl mt-6 max-w-5xl">
            <Line>{p.title}</Line>
            <Line>
              <span className="accent text-muted-foreground">{p.tagline}</span>
            </Line>
          </h1>
          <dl data-hero-fade className="mt-10 grid max-w-4xl grid-cols-2 gap-6 md:grid-cols-4">
            {[
              ["Type", p.type],
              ["Category", p.category],
              ["Services", p.services.join(", ")],
              ["Studio", "Nexvora Solutions"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="mono-label">{k}</dt>
                <dd className="mt-1 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {p.liveUrl && (
            <div data-hero-fade className="mt-10">
              <CtaButton href={p.liveUrl} external>
                <Txt k="portfolio.case.visit" />
              </CtaButton>
            </div>
          )}
        </div>
      </section>

      <section className="px-5 md:px-10">
        <div data-fade className="relative mx-auto aspect-[16/9] max-w-[1440px] overflow-hidden rounded-[2rem] bg-charcoal">
          <Image src={p.detailImage || p.image || "/images/work-saas.webp"} alt={`${p.title} ${p.type} case study`} fill priority sizes="100vw" className="object-cover" />
        </div>
      </section>

      <section className="px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1440px] space-y-14 md:space-y-20">
          <Block label="Overview">
            <p className="display-md max-w-3xl">{p.overview}</p>
          </Block>
          <Block label="The challenge">
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{p.challenge}</p>
          </Block>
          <Block label="Our solution">
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{p.solution}</p>
          </Block>
          <Block label="Highlights">
            <ul data-stagger className="grid gap-3 sm:grid-cols-2">
              {p.highlights.map((h) => (
                <li key={h} className="flex items-center gap-3 rounded-2xl bg-charcoal px-5 py-4">
                  <Check className="size-4 shrink-0 text-foreground" />
                  {h}
                </li>
              ))}
            </ul>
          </Block>
          <Block label="Built with">
            <ul className="flex flex-wrap gap-2">
              {p.stack.map((s) => (
                <li key={s} className="rounded-full bg-charcoal px-4 py-2 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          </Block>
          <Block label="What it delivers">
            <ul className="space-y-3">
              {p.outcomes.map((o) => (
                <li key={o} className="text-lg">
                  {o}
                </li>
              ))}
            </ul>
            <p className="mono-label mt-6">Concept case study. Real client stories are published with permission.</p>
          </Block>
        </div>
      </section>

      <section className="px-5 pb-16 md:px-10 md:pb-24">
        <div className="mx-auto grid max-w-[1440px] gap-4 md:grid-cols-2">
          <Link href={`/portfolio/${next.slug}`} data-cursor="Next" className="group flex items-center justify-between gap-6 rounded-[2rem] bg-charcoal p-8 transition-colors hover:bg-graphite md:p-12">
            <span>
              <span className="mono-label"><Txt k="portfolio.case.next" /></span>
              <span className="display-md mt-2 block">{next.title}</span>
            </span>
            <ArrowUpRight className="size-8 shrink-0" />
          </Link>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-foreground p-8 text-background md:p-12">
            <p className="display-md"><Txt k="portfolio.case.cta.title" /></p>
            <CtaButton href="/get-quote" className="!bg-background !text-foreground">
              <Txt k="portfolio.case.cta.button" />
            </CtaButton>
          </div>
        </div>
      </section>
    </>
  );
}
