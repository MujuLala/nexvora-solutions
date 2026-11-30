import type { Metadata } from "next";
import { Heading, Txt } from "@/components/site/ContentProvider";
import { JsonLd } from "@/components/site/JsonLd";
import { PortfolioGrid } from "@/components/site/PortfolioGrid";
import { CtaButton } from "@/components/site/CtaButton";
import { getPublishedProjects } from "@/lib/server/store";
import { breadcrumbSchema, pageMetadata } from "@/lib/server/seo";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const generateMetadata = (): Promise<Metadata> => pageMetadata("portfolio");

export default async function PortfolioPage() {
  const projects = await getPublishedProjects();
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE.url}/portfolio/${p.slug}`, name: p.title })),
          },
        ]}
      />
      <section className="px-5 pb-8 pt-36 md:px-10 md:pt-44">
        <div className="mx-auto max-w-[1440px]">
          <p data-hero-fade className="mono-label mb-5">
            <Txt k="portfolio.hero.label" />
          </p>
          <Heading as="h1" lines="hero" k="portfolio.hero.title" className="display-xl max-w-5xl" />
          <p data-hero-fade className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            <Txt k="portfolio.hero.sub" />
          </p>
        </div>
      </section>

      <section className="px-5 py-10 md:px-10 md:py-14">
        <div className="mx-auto max-w-[1440px]">
          <PortfolioGrid projects={projects} />
        </div>
      </section>

      <section className="px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 rounded-[2rem] bg-charcoal p-8 md:flex-row md:items-center md:p-14">
          <Heading k="portfolio.cta.title" className="display-lg max-w-xl" />
          <CtaButton href="/get-quote">
            <Txt k="portfolio.cta.button" />
          </CtaButton>
        </div>
      </section>
    </>
  );
}
