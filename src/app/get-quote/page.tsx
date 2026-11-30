import type { Metadata } from "next";
import { MultiStepForm } from "@/components/site/MultiStepForm";
import { Heading, Txt } from "@/components/site/ContentProvider";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/server/seo";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("quote");

export default function GetQuotePage() {
  return (
    <main className="relative px-5 pb-16 pt-28 md:px-10">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Get a quote", path: "/get-quote" }])} />
      <div className="mx-auto max-w-[860px]">
        <div className="mb-10 text-center">
          <p className="mono-label mb-4">
            <Txt k="quote.hero.label" />
          </p>
          <Heading as="h1" k="quote.hero.title" className="display-lg" />
          <p className="mx-auto mt-5 max-w-lg text-lg text-muted-foreground">
            <Txt k="quote.hero.sub" />
          </p>
        </div>
        <MultiStepForm />
      </div>
    </main>
  );
}
