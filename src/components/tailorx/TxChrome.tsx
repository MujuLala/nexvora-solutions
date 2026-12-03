import Link from "next/link";
import { ArrowUpRight, LifeBuoy, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { TX, txDownloadUrl } from "@/lib/tailorx";

export function TxLogo({ light = false, small = false }: { light?: boolean; small?: boolean }) {
  return (
    <Link href={TX.url} className="flex shrink-0 items-center gap-2.5" aria-label="TailorX home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/tailorx/logo.webp" alt="" width={40} height={40} className={small ? "size-8 rounded-[9px]" : "size-10 rounded-[11px]"} />
      <span className={`${small ? "text-lg" : "text-xl"} font-bold tracking-tight`} style={{ color: light ? "#fff" : TX.colors.ink }}>
        TailorX
      </span>
    </Link>
  );
}

/** White bar: logo, Support and one button. No menu, on purpose. */
/** downloadUrl: the Google Play link set in the dashboard (falls back to the Android APK) */
export function TxHeader({ downloadUrl }: { downloadUrl?: string }) {
  return (
    <header className="sticky top-0 z-50 bg-white/90 shadow-[0_10px_30px_-24px_rgb(17_51_43/0.5)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-[4.5rem] sm:px-6">
        <TxLogo />
        <div className="flex items-center gap-2 sm:gap-4">
        {/* on phones only the icon, so the logo and the button keep one line */}
        <Link href={`${TX.url}/support`} aria-label="Support" className="inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold transition-colors hover:bg-black/5 sm:px-3" style={{ color: TX.colors.ink }}>
          <LifeBuoy className="size-5 sm:size-4" style={{ color: TX.colors.primary }} /> <span className="hidden sm:inline">Support</span>
        </Link>
        <a
          href={txDownloadUrl(downloadUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 sm:h-11 sm:px-5"
          style={{ background: TX.colors.primary }}
        >
          Get the app <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
        </a>
        </div>
      </div>
    </header>
  );
}

/** Compact footer: logo, three links, copyright. */
export function TxFooter() {
  const link = "inline-flex items-center gap-1.5 transition-colors hover:text-white";
  return (
    <footer className="text-white" style={{ background: "#0B241E" }}>
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 py-8 text-center sm:px-6 md:flex-row md:justify-between md:text-left">
        <TxLogo light small />
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/65">
          <Link href={`${TX.url}/support`} className={link}>
            <LifeBuoy className="size-4" /> Support
          </Link>
          <Link href={`${TX.url}/privacy-policy`} className={link}>
            <ShieldCheck className="size-4" /> Privacy policy
          </Link>
          <a href={`mailto:${TX.email}`} className={link}>
            <Mail className="size-4" /> {TX.email}
          </a>
          <a href={TX.whatsapp} target="_blank" rel="noopener noreferrer" className={link}>
            <MessageCircle className="size-4" /> WhatsApp
          </a>
        </nav>
        <p className="text-xs text-white/45">
          © 2026 TailorX · by{" "}
          {/* absolute: on tailorx.nexvorasolutions.tech "/" is the TailorX page itself */}
          <a href="https://nexvorasolutions.tech" className="text-white/70 transition-colors hover:text-white">
            Nexvora Solutions
          </a>
        </p>
      </div>
    </footer>
  );
}
