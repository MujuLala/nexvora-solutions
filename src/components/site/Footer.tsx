"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUp, ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { useNav } from "./Header";
import { Roll } from "./Roll";
import { Heading, Txt, useSite } from "./ContentProvider";
import { scrollToId } from "@/lib/smooth-scroll";
import { SERVICE_LINKS, SITE } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

/** Footer link: rolling label (GSAP) that turns yellow on hover. */
function FootLink({ href, children, onClick }: { href: string; children: string; onClick?: (e: MouseEvent) => void }) {
  return (
    <Link href={href} onClick={onClick} className="inline-block text-[0.95rem] text-foreground/65">
      <Roll>{children}</Roll>
    </Link>
  );
}

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const isHome = usePathname() === "/";
  const NAV = useNav();
  const { business, footerLinks } = useSite();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 0px)", () => {
        gsap.fromTo(
          "[data-footer-logo]",
          { yPercent: 40, clipPath: "inset(0% 0% 100% 0%)" },
          {
            yPercent: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom bottom", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  const hashClick = (id: string) => (e: MouseEvent) => {
    if (isHome) {
      e.preventDefault();
      scrollToId(id);
    }
  };

  return (
    <footer ref={root} className="relative z-10 overflow-hidden rounded-t-[2rem] bg-charcoal px-5 pt-14 md:px-10 md:pt-20">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-14 flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-ink px-7 py-8 md:mb-20 md:flex-row md:items-center md:gap-10 md:px-12 md:py-10">
          <Heading as="p" k="footer.cta.title" className="display-md [&_.accent]:text-muted-foreground" />
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link href="/contact" className="inline-flex h-14 items-center gap-3 rounded-full bg-primary px-7 text-[0.95rem] font-semibold text-primary-foreground transition-colors hover:bg-white">
              Contact us <ArrowUpRight className="size-4" />
            </Link>
            <Link href="/get-quote" className="inline-flex h-14 items-center gap-3 rounded-full bg-graphite px-7 text-[0.95rem] font-semibold transition-colors hover:bg-[#2a2a2a]">
              Get a quote
            </Link>
          </div>
        </div>
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Heading as="p" k="footer.tagline" className="display-md max-w-sm [&_.accent]:text-muted-foreground" />
            <a href={`tel:${business.phone}`} className="group mt-8 inline-flex items-center gap-4">
              <span className="text-lg text-foreground/90">{business.phoneDisplay}</span>
              <span className="flex size-10 items-center justify-center rounded-full bg-foreground text-background transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                <Phone className="size-4" />
              </span>
            </a>
            <a href={`mailto:${business.email}`} className="mt-4 block text-foreground/70 transition-colors hover:text-primary">
              {business.email}
            </a>
          </div>

          <nav className="md:col-span-2" aria-label="Footer">
            <p className="mono-label mb-5">Navigate</p>
            <ul className="space-y-3">
              {NAV.map((n) => (
                <li key={n.label}>
                  <FootLink href={n.href} onClick={n.id ? hashClick(n.id) : undefined}>
                    {n.label}
                  </FootLink>
                </li>
              ))}
              {footerLinks.map((l) => (
                <li key={l.label + l.href}>
                  <FootLink href={l.href}>{l.label}</FootLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="mono-label mb-5">Services</p>
            <ul className="space-y-3">
              {SERVICE_LINKS.map((s) => (
                <li key={s.slug}>
                  <FootLink href={`/services#${s.slug}`}>{s.title}</FootLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="mono-label mb-5">Head office</p>
            <address className="space-y-3 text-[0.95rem] not-italic text-foreground/65">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-foreground" />
                <span className="whitespace-pre-line">{business.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="size-4 shrink-0 text-foreground" />
                <a href={`tel:${business.phone}`} className="transition-colors hover:text-primary">
                  {business.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <MessageCircle className="size-4 shrink-0 text-foreground" />
                <a href={business.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition-colors hover:text-primary">
                  WhatsApp us <ArrowUpRight className="size-3.5" />
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-6 py-6 md:flex-row md:items-center">
          <p className="mono-label">
            © {new Date().getFullYear()} <Txt k="footer.copyright" /> · {SITE.domain}
          </p>
          <button onClick={() => window.dispatchEvent(new Event("nx:cookie-settings"))} className="text-sm text-muted-foreground transition-colors hover:text-primary">
            Cookie settings
          </button>
          <button
            onClick={() => (isHome ? scrollToId("top") : window.scrollTo({ top: 0, behavior: "smooth" }))}
            className="group flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            Back to top
            <span className="flex size-9 items-center justify-center rounded-full bg-graphite transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
              <ArrowUp className="size-4" />
            </span>
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] pb-6">
        <div data-footer-logo className="opacity-[0.05]">
          <Logo className="w-full" />
        </div>
      </div>
    </footer>
  );
}
