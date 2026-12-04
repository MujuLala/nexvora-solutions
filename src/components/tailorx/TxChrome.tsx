import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TX, txDownloadUrl } from "@/lib/tailorx";
import { TX_MARK_BUTTON, TX_MARK_STITCHES, TX_MARK_T, TX_MARK_VIEWBOX, TX_MARK_X } from "@/lib/tx-mark";
import { TxNav } from "./TxNav";

/** The TX mark as a vector, nothing behind it: the stitches on the thread are cut out (transparent). */
export function TxMark({ className = "", color = TX.colors.primary }: { className?: string; color?: string }) {
  return (
    <svg viewBox={TX_MARK_VIEWBOX} className={className} fill={color} aria-hidden>
      <path d={TX_MARK_T} />
      <path d={[TX_MARK_X, TX_MARK_BUTTON, ...TX_MARK_STITCHES].join(" ")} fillRule="evenodd" />
    </svg>
  );
}

export function TxLogo({ light = false, small = false }: { light?: boolean; small?: boolean }) {
  return (
    <Link href={TX.url} className="flex shrink-0 items-center gap-2" aria-label="TailorX home">
      <TxMark className={small ? "h-6 w-auto" : "h-6 w-auto min-[360px]:h-7 sm:h-8"} color={light ? TX.colors.mint : TX.colors.primary} />
      <span className={`${small ? "text-lg" : "text-lg min-[360px]:text-[1.2rem] sm:text-[1.35rem]"} font-bold tracking-tight`} style={{ color: light ? "#fff" : TX.colors.ink }}>
        TailorX
      </span>
    </Link>
  );
}

/**
 * A floating white pill, like a sewn-on clothing label: a dashed stitch runs just inside its edge. Logo, the page's
 * sections (from tablet up, the one in view is marked), Support and one button.
 */
/** downloadUrl: the Google Play link set in the dashboard (falls back to the Android APK) */
export function TxHeader({ downloadUrl }: { downloadUrl?: string }) {
  return (
    <header className="pointer-events-none sticky top-0 z-50 px-2 pb-2 pt-2 min-[360px]:px-3 sm:px-5 sm:pt-3">
      <div
        className="pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-full bg-white pl-3.5 pr-1.5 shadow-[0_14px_40px_-18px_rgb(17_51_43/0.45)] min-[360px]:pl-4 sm:h-16 sm:pl-6 sm:pr-2"
        style={{ outline: "1.5px dashed rgb(14 107 90 / 0.3)", outlineOffset: "-5px" }}
      >
        <TxLogo />
        <TxNav />
        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href={`${TX.url}/support`}
            className="inline-flex h-10 items-center rounded-full px-2 text-[13px] font-semibold transition-colors hover:bg-black/[0.05] min-[360px]:px-3 sm:px-4 sm:text-sm"
            style={{ color: TX.colors.ink }}
          >
            Support
          </Link>
          <a
            href={txDownloadUrl(downloadUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold text-white transition-transform hover:-translate-y-0.5 min-[360px]:px-4 sm:px-5 sm:text-sm"
            style={{ background: TX.colors.primary }}
          >
            {/* "Get app" on the smallest phones, so the bar keeps one line at 320px */}
            <span>
              Get<span className="hidden min-[360px]:inline"> the</span> app
            </span>
            <ArrowUpRight className="hidden size-4 transition-transform duration-300 group-hover:rotate-45 sm:block" />
          </a>
        </div>
      </div>
    </header>
  );
}

/** Compact footer: logo and links on one row, copyright under a hairline. */
export function TxFooter() {
  const link = "transition-colors hover:text-white";
  return (
    <footer className="text-white" style={{ background: "#0B241E" }}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 py-9 md:flex-row md:items-center md:justify-between">
          <div>
            <TxLogo light small />
            <p className="mt-2 text-sm text-white/55">The app for tailor shops and boutiques.</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-sm text-white/70 sm:flex sm:flex-wrap sm:gap-x-7">
            <Link href={`${TX.url}/support`} className={link}>
              Support
            </Link>
            <Link href={`${TX.url}/privacy-policy`} className={link}>
              Privacy policy
            </Link>
            <a href={TX.whatsapp} target="_blank" rel="noopener noreferrer" className={link}>
              WhatsApp
            </a>
            <a href={`mailto:${TX.email}`} className={link}>
              Email us
            </a>
          </nav>
        </div>
        <div className="flex flex-col gap-1 border-t border-white/10 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 TailorX. All rights reserved.</p>
          <p>
            Made by{" "}
            {/* absolute: on tailorx.nexvorasolutions.tech "/" is the TailorX page itself */}
            <a href="https://nexvorasolutions.tech" className="text-white/70 transition-colors hover:text-white">
              Nexvora Solutions
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
