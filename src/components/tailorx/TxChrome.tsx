import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { TX, txDownloadUrl } from "@/lib/tailorx";

export function TxLogo({ light = false }: { light?: boolean }) {
  return (
    <Link href={TX.path} className="flex items-center gap-2.5" aria-label="TailorX home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/tailorx/logo.webp" alt="" width={40} height={40} className="size-10 rounded-[11px]" />
      <span className="text-xl font-bold tracking-tight" style={{ color: light ? "#fff" : TX.colors.ink }}>
        TailorX
      </span>
    </Link>
  );
}

/** Logo + one button. No menu, on purpose. */
export function TxHeader() {
  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur-md"
      style={{ background: "rgb(244 241 234 / 0.85)", borderColor: TX.colors.border }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-[4.5rem] sm:px-6">
        <TxLogo />
        <a
          href={txDownloadUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="tx-btn inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white sm:h-11 sm:px-5"
          style={{ background: TX.colors.primary }}
        >
          Get the app <ArrowUpRight className="size-4" />
        </a>
      </div>
    </header>
  );
}

export function TxFooter() {
  const year = 2026;
  return (
    <footer style={{ background: TX.colors.hero }} className="text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <TxLogo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
            Clients, measurements, orders, invoices and staff hisaab for tailor shops, on your phone.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: TX.colors.mint }}>
            Legal
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/75">
            <li>
              <Link href={`${TX.path}/privacy-policy`} className="transition-colors hover:text-white">
                Privacy policy
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: TX.colors.mint }}>
            Contact
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/75">
            <li>
              <a href={`mailto:${TX.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                <Mail className="size-4" /> {TX.email}
              </a>
            </li>
            <li>
              <a href={TX.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-white">
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-white/50 sm:flex-row sm:justify-between sm:px-6">
          <span>© {year} TailorX. All rights reserved.</span>
          <span>
            Made by{" "}
            <Link href="/" className="text-white/75 transition-colors hover:text-white">
              Nexvora Solutions
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
