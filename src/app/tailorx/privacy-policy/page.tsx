import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { JsonLd } from "@/components/site/JsonLd";
import { SITE } from "@/lib/site";
import { TX, TX_PRIVACY } from "@/lib/tailorx";

const PATH = `${TX.path}/privacy-policy`;
const TITLE = "Privacy Policy – TailorX";
const DESCRIPTION = "How the TailorX tailor shop app stores, uses and protects your shop's data, and how to ask for a copy or deletion.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", url: `${SITE.url}${PATH}`, siteName: "TailorX", title: TITLE, description: DESCRIPTION, images: [{ url: "/tailorx/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/tailorx/og.jpg"] },
};

const C = TX.colors;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** "# Heading" lines start a section; the lines after it are its paragraphs. */
function sections(text: string) {
  const out: { title: string; body: string[] }[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) out.push({ title: line.replace(/^#+\s*/, ""), body: [] });
    else if (out.length) out[out.length - 1]!.body.push(line);
  }
  return out;
}

export default function TailorXPrivacyPage() {
  const list = sections(TX_PRIVACY);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: TITLE,
          description: DESCRIPTION,
          url: `${SITE.url}${PATH}`,
          dateModified: "2026-12-01",
          isPartOf: { "@type": "WebSite", name: "TailorX", url: `${SITE.url}${TX.path}` },
        }}
      />
      <section className="relative overflow-hidden" style={{ background: C.hero }}>
        <div aria-hidden className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
        <div className="relative mx-auto max-w-4xl px-4 py-14 text-white sm:px-6 md:py-20 lg:max-w-6xl">
          <Link href={TX.path} data-hero-fade className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="size-4" /> Back to TailorX
          </Link>
          <h1 data-hero-fade className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Privacy policy
          </h1>
          <p data-hero-fade className="mt-4 max-w-2xl leading-relaxed text-white/70">
            This policy explains what information the {TX.fullName} app stores and why.
          </p>
          <p data-hero-fade className="mt-6 text-sm" style={{ color: C.mint }}>
            Last updated: {TX.privacyUpdated}
          </p>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 md:py-16">
        <div className="mx-auto grid max-w-4xl gap-10 lg:max-w-6xl lg:grid-cols-[15rem_1fr]">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-28">
              <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: C.muted }}>
                On this page
              </p>
              <ul className="mt-4 space-y-1.5 border-l text-sm" style={{ borderColor: C.border }}>
                {list.map((s) => (
                  <li key={s.title}>
                    <a href={`#${slug(s.title)}`} className="-ml-px block border-l-2 border-transparent py-1 pl-4 transition-colors hover:border-current" style={{ color: C.inkSoft }}>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <article className="rounded-3xl bg-white p-6 sm:p-10">
            {list.map((s, i) => (
              <section key={s.title} id={slug(s.title)} className={`scroll-mt-24 ${i ? "mt-9 border-t pt-9" : ""}`} style={{ borderColor: C.paperDeep }}>
                <h2 className="flex items-center gap-3 text-xl font-bold tracking-tight">
                  <span className="h-[3px] w-5 rounded-full" style={{ background: C.primaryLight }} />
                  {s.title}
                </h2>
                {s.body.map((p) => (
                  <p key={p} className="mt-3 leading-relaxed" style={{ color: C.inkSoft }}>
                    {p}
                  </p>
                ))}
              </section>
            ))}

            <section id="contact" className="mt-9 scroll-mt-24 rounded-2xl p-6 sm:p-7" style={{ background: C.paper }}>
              <h2 className="text-xl font-bold tracking-tight">Contact us</h2>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: C.inkSoft }}>
                For a copy of your data, to delete your account, or any question about this policy:
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={`mailto:${TX.email}?subject=TailorX%20privacy`} className="inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white" style={{ background: C.primary }}>
                  <Mail className="size-4" /> {TX.email}
                </a>
                <a href={TX.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl border px-5 text-sm font-semibold" style={{ borderColor: C.border, color: C.primary }}>
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
              </div>
            </section>
          </article>
        </div>
      </section>
    </>
  );
}
