import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Poppins } from "next/font/google";
import { TxHeader, TxFooter } from "@/components/tailorx/TxChrome";
import { TX } from "@/lib/tailorx";
import { ICON_VERSION } from "@/lib/site";
import { getSiteConfig } from "@/lib/server/store";
import "./tailorx.css";

/** The app's own font, self-hosted by Next at build time. */
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap", variable: "--font-tx" });

export const metadata: Metadata = {
  icons: { icon: [{ url: `/tailorx/icon.png?v=${ICON_VERSION}` }], shortcut: [{ url: `/tailorx/icon.png?v=${ICON_VERSION}` }], apple: [{ url: `/tailorx/icon.png?v=${ICON_VERSION}` }] },
  applicationName: TX.fullName,
};

export const viewport: Viewport = { themeColor: "#FFFFFF", colorScheme: "light" };

/**
 * TailorX has its own look (the app's emerald + paper palette, Poppins) and its own header and footer, without the
 * Nexvora menu. SiteShell leaves /tailorx bare, so only this layout's chrome shows.
 */
export default async function TailorXLayout({ children }: { children: ReactNode }) {
  const cfg = await getSiteConfig();
  return (
    <div
      className={`${poppins.variable} tx relative min-h-svh overflow-x-clip`}
      style={{ background: TX.colors.paper, color: TX.colors.ink, fontFamily: "var(--font-tx), ui-sans-serif, system-ui, sans-serif" }}
    >
      <TxHeader downloadUrl={cfg.apps.tailorxPlayStore} />
      <main>{children}</main>
      <TxFooter />
    </div>
  );
}
