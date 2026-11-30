import type { Metadata } from "next";
import { ContactForm } from "@/components/site/ContactForm";
import { ContactDetails } from "@/components/site/Contact";
import { Heading, Txt } from "@/components/site/ContentProvider";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/server/seo";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("contact");

export default function ContactPage() {
  return (
    <section className="px-5 pb-16 pt-36 md:px-10 md:pb-24 md:pt-44">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
      <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p data-hero-fade className="mono-label mb-5">
            <Txt k="contact.hero.label" />
          </p>
          <Heading as="h1" lines="hero" k="contact.hero.title" className="display-xl" />
          <p data-hero-fade className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            <Txt k="contact.hero.sub" />
          </p>
          <div className="mt-10">
            <ContactDetails />
          </div>
        </div>
        <div data-fade className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
