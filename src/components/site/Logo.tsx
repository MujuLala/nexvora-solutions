"use client";

import { LOGO_DOT, LOGO_VIEWBOX, LOGO_WORD } from "@/lib/logo-paths";
import { cn } from "@/lib/utils";
import { useSite } from "./ContentProvider";

/**
 * Nexvora wordmark. By default the inline SVG (crisp at any size, colour from currentColor);
 * a logo uploaded in Dashboard > Branding replaces it everywhere.
 */
export function Logo({ className }: { className?: string }) {
  const { logoUrl } = useSite();
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoUrl} alt="Nexvora Solutions logo" decoding="async" className={cn("h-auto", className)} />;
  }
  return (
    <svg viewBox={LOGO_VIEWBOX} role="img" aria-label="Nexvora Solutions logo" className={cn("h-auto text-foreground", className)}>
      <path d={LOGO_WORD} fill="currentColor" fillRule="evenodd" />
      <path d={LOGO_DOT} fill="#F5ED00" fillRule="evenodd" />
    </svg>
  );
}
