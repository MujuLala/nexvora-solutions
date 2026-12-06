import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/site/JsonLd";
import { CtaButton } from "@/components/site/CtaButton";
import { breadcrumbSchema, pageMetadata } from "@/lib/server/seo";
import { TX } from "@/lib/tailorx";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("products");

/** The software Nexvora builds and runs itself. Add a product by adding an entry here. */
const PRODUCTS = [
  {
    name: "TailorX",
    kind: "Mobile & web app",
    tagline: "The app for tailor shops and boutiques.",
    text: "Client records with family members, measurements with a drawing, orders with 180+ styles from pictures, PDF job sheets and receipts, and staff pay, in six languages including Urdu.",
    points: ["Android app and web app", "Free to start", "Urdu, English and 4 more languages"],
    image: "/tailorx/web-app.webp",
    site: TX.url,
    app: TX.webAppUrl,
  },
];

export default function ProductsPage() {
  return (
    <>
      <JsonLd data={[breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Products", path: "/products" }])]} />
      <section className="px-5 pb-8 pt-36 md:px-10 md:pt-44">
        <div className="mx-auto max-w-[1440px]">
          <p data-hero-fade className="mono-label mb-5">Our products</p>
          <h1 className="display-xl max-w-5xl">Software we build, and run ourselves.</h1>
          <p data-hero-fade className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Alongside client work, we design and run our own products, used by businesses every day.
          </p>
        </div>
      </section>

      <section className="px-5 pb-24 pt-6 md:px-10 md:pb-32">
        <div className="mx-auto grid max-w-[1440px] gap-6">
          {PRODUCTS.map((p) => (
            <article key={p.name} data-fade className="grid overflow-hidden rounded-[2rem] bg-charcoal lg:grid-cols-2">
              <div className="flex flex-col justify-center gap-6 p-8 md:p-12">
                <p className="mono-label">{p.kind}</p>
                <div>
                  <h2 className="display-md">{p.name}</h2>
                  <p className="mt-3 text-xl leading-snug">{p.tagline}</p>
                </div>
                <p className="max-w-xl leading-relaxed text-muted-foreground">{p.text}</p>
                <ul className="flex flex-wrap gap-2">
                  {p.points.map((x) => (
                    <li key={x} className="rounded-full bg-graphite px-4 py-2 text-sm text-muted-foreground">{x}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <CtaButton href={p.site}>Visit {p.name}</CtaButton>
                  <a href={p.app} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-5 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                    Open the web app <ArrowUpRight className="size-4" />
                  </a>
                </div>
              </div>
              {/* the screenshot is 16:10: keep that ratio so none of it is cropped, whatever the text column's height */}
              <div className="flex items-center bg-graphite p-4 sm:p-8 lg:p-10">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)] sm:rounded-2xl">
                  <Image src={p.image} alt={`${p.name} web app: the shop dashboard in a browser`} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-contain" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
