import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MessageCircle, ShieldCheck, Trash2 } from "lucide-react";
import { tailorxMetadata } from "@/lib/server/seo";
import { TX, TX_ORG_ID, txBreadcrumb, txOrganization } from "@/lib/tailorx";
import { JsonLd } from "@/components/site/JsonLd";
import { TxSupportForm } from "@/components/tailorx/TxSupportForm";

const PAGE_URL = `${TX.url}/support`;
const TITLE = "Support – TailorX";
const DESCRIPTION = "Get help with the TailorX tailor shop app: send us a message, chat on WhatsApp or email us.";

/** Meta title, description, social image and noindex come from Dashboard > SEO > "TailorX: support". */
export async function generateMetadata(): Promise<Metadata> {
  return tailorxMetadata("tailorxSupport");
}

const C = TX.colors;

/** TailorX support: a message form (goes to the dashboard's Leads), WhatsApp, email, and quick links. */
export default function TailorXSupportPage() {
  const card = "flex items-start gap-3 rounded-2xl bg-white p-5 shadow-[0_18px_50px_-34px_rgb(17_51_43/0.45)] transition-transform hover:-translate-y-0.5";
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ContactPage", "@id": `${PAGE_URL}#webpage`, url: PAGE_URL, name: TITLE, description: DESCRIPTION, isPartOf: { "@id": `${TX.url}/#website` }, about: { "@id": `${TX.url}/#app` }, mainEntity: { "@id": TX_ORG_ID } },
      txOrganization(),
      txBreadcrumb([["Support", PAGE_URL]]),
    ],
  };
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
      <JsonLd data={schema} />
      <p className="text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: C.primary }}>Support</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">How can we help?</h1>
      <p className="mt-3 max-w-2xl text-lg" style={{ color: C.inkSoft }}>
        Write to us about anything in the TailorX app. A real person from our Lahore team reads every message.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <TxSupportForm />

        <aside className="flex flex-col gap-4">
          <a href={TX.whatsapp} target="_blank" rel="noopener noreferrer" className={card}>
            <MessageCircle className="mt-0.5 size-6 shrink-0" style={{ color: C.primary }} />
            <span>
              <b className="block">WhatsApp</b>
              <span className="text-sm" style={{ color: C.inkSoft }}>The quickest way to reach us</span>
            </span>
          </a>
          <a href={`mailto:${TX.email}?subject=${encodeURIComponent("TailorX support")}`} className={card}>
            <Mail className="mt-0.5 size-6 shrink-0" style={{ color: C.primary }} />
            <span>
              <b className="block">Email</b>
              <span className="break-all text-sm" style={{ color: C.inkSoft }}>{TX.email}</span>
            </span>
          </a>
          <div className={card}>
            <Clock className="mt-0.5 size-6 shrink-0" style={{ color: C.primary }} />
            <span>
              <b className="block">When we reply</b>
              <span className="text-sm" style={{ color: C.inkSoft }}>Usually within one working day</span>
            </span>
          </div>
          <Link href={`${TX.url}/privacy-policy`} className={card}>
            <ShieldCheck className="mt-0.5 size-6 shrink-0" style={{ color: C.primary }} />
            <span>
              <b className="block">Privacy policy</b>
              <span className="text-sm" style={{ color: C.inkSoft }}>How your shop&apos;s data is kept safe</span>
            </span>
          </Link>
          <a href={`${TX.url}/delete-account`} className={card}>
            <Trash2 className="mt-0.5 size-6 shrink-0" style={{ color: "#D6453D" }} />
            <span>
              <b className="block">Delete your account</b>
              <span className="text-sm" style={{ color: C.inkSoft }}>In the app: Settings → Delete my account, or here on the web</span>
            </span>
          </a>
        </aside>
      </div>
    </section>
  );
}
