import type { Metadata } from "next";
import { Hero } from "@/components/site/Hero";
import { Services } from "@/components/site/Services";
import { CmsOrbit } from "@/components/site/CmsOrbit";
import { Work } from "@/components/site/Work";
import { Why } from "@/components/site/Why";
import { Process } from "@/components/site/Process";
import { Stack } from "@/components/site/Stack";
import { Faq } from "@/components/site/Faq";
import { ParticleField } from "@/components/site/ParticleField";
import { JsonLd } from "@/components/site/JsonLd";
import { faqSchema, pageMetadata } from "@/lib/server/seo";
import { getSiteConfig } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("home");

export default async function HomePage() {
  const cfg = await getSiteConfig();
  return (
    <>
      <JsonLd data={faqSchema(cfg)} />
      <ParticleField />
      <Hero />
      
      <Services />
      <CmsOrbit />
      <Work />
      
      
      <Why />
      <Process />
      <Stack />
      <Faq />
      
    </>
  );
}
