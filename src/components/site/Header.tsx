"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, BarChart2, FileText, Globe, Layout, Mail, MapPin, Pen, Phone, TrendingUp } from "lucide-react";
import { Logo } from "./Logo";
import { Roll } from "./Roll";
import { Txt, useSite } from "./ContentProvider";
import { CtaButton } from "./CtaButton";
import { scrollToId } from "@/lib/smooth-scroll";
import { SERVICE_LINKS, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export type NavItem = { label: string; href: string; id?: string; mega?: boolean };

/** Menu links come from Dashboard > Content > Menu; "/#section" links scroll smoothly on the homepage. */
export function useNav(): NavItem[] {
  const { nav } = useSite();
  return nav.map((n) => ({ ...n, ...(n.href.startsWith("/#") ? { id: n.href.slice(2) } : {}) }));
}

const ICONS = { globe: Globe, layout: Layout, file: FileText, trend: TrendingUp, pen: Pen, chart: BarChart2 };

/* ─────────────────────── MEGA MENU ─────────────────────────── */
function MegaMenu({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const tab = open ? 0 : -1;
  const { business } = useSite();
  return (
    <div
      aria-hidden={!open}
      className={cn("absolute inset-x-0 top-full hidden px-5 pt-2 md:px-10 lg:block", open ? "pointer-events-auto" : "pointer-events-none")}
    >
      <div
        className={cn(
          "mx-auto grid max-w-[1100px] overflow-hidden rounded-[1.75rem] bg-charcoal shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9)] lg:grid-cols-[1fr_310px]",
          "origin-top transition-[opacity,transform] duration-500 ease-[var(--ease-expo)]",
          open ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0",
        )}
      >
        <div className="p-4">
          <div className="flex items-center justify-between px-4 pb-3 pt-2">
            <span className="mono-label">What we do</span>
            <Link href="/services" onClick={onNavigate} tabIndex={tab} className="mono-label flex items-center gap-1.5 transition-colors hover:text-foreground">
              All services <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="grid gap-1 sm:grid-cols-2">
            {SERVICE_LINKS.map((s, i) => {
              const Icon = ICONS[s.icon];
              return (
                <Link
                  key={s.slug}
                  href={`/services#${s.slug}`}
                  onClick={onNavigate}
                  tabIndex={tab}
                  className="group flex items-start gap-4 rounded-2xl p-4 hover:bg-graphite"
                  style={{ opacity: open ? 1 : 0, transition: `opacity 500ms var(--ease-expo) ${open ? 60 + i * 40 : 0}ms, background-color 250ms` }}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-graphite transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-[18px]" strokeWidth={1.6} />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-[0.95rem] font-medium leading-tight">
                      <Roll>{s.title}</Roll>
                      <ArrowUpRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </span>
                    <span className="mt-1.5 block text-[0.8rem] leading-snug text-muted-foreground">{s.desc}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <aside className="flex flex-col justify-between gap-6 bg-graphite p-7">
          <div>
            <span className="mono-label flex items-center gap-2">
              <span className="size-2 rounded-full bg-primary" /> Open for new projects
            </span>
            <p className="display-md mt-4">Talk to our team, wherever you are.</p>
          </div>
          <div className="space-y-3 text-sm">
            <a href={`tel:${business.phone}`} tabIndex={tab} className="flex items-center gap-3 transition-colors hover:text-primary">
              <Phone className="size-4" /> {business.phoneDisplay}
            </a>
            <a href={`mailto:${business.email}`} tabIndex={tab} className="flex items-center gap-3 text-muted-foreground transition-colors hover:text-primary">
              <Mail className="size-4" /> {business.email}
            </a>
            <p className="flex items-center gap-3 text-muted-foreground">
              <MapPin className="size-4" /> Serving clients worldwide
            </p>
            <Link
              href="/get-quote"
              onClick={onNavigate}
              tabIndex={tab}
              className="mt-2 flex items-center justify-between rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Get a free quote <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ─────────────────────────── HEADER ─────────────────────────── */
export function Header() {
  const pathname = usePathname();
  const NAV = useNav();
  const { business } = useSite();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [spy, setSpy] = useState<string | null>(null);
  const [megaOpen, setMegaOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const d = y - last;
      if (y < 90) setHidden(false);
      else if (d > 6) setHidden(true); // scrolling down: tuck away
      else if (d < -4) setHidden(false); // any upward scroll brings it back
      if (Math.abs(d) > 4) last = y;
      if (!isHome) return setSpy(null);
      const el = document.getElementById("process");
      setSpy(el && el.getBoundingClientRect().top < window.innerHeight * 0.45 && el.getBoundingClientRect().bottom > 120 ? "process" : null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => {
    setOpen(false);
    setMegaOpen(false);
  }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const openMega = () => {
    if (timer.current) clearTimeout(timer.current);
    setMegaOpen(true);
  };
  const closeMega = (delay = 180) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMegaOpen(false), delay);
  };

  const onNav = (e: MouseEvent, item: NavItem) => {
    setOpen(false);
    if (item.mega) {
      // desktop: the click toggles the menu, "All services" inside leads to the page
      if (window.matchMedia("(min-width: 1024px)").matches) {
        e.preventDefault();
        setMegaOpen((v) => !v);
      }
      return;
    }
    setMegaOpen(false);
    if (item.id && isHome) {
      e.preventDefault();
      scrollToId(item.id);
    }
  };

  const isActive = (n: NavItem) => (n.id ? spy === n.id : pathname === n.href || (n.href !== "/" && pathname.startsWith(n.href + "/")));
  
  return (
    <>
      <div
        aria-hidden
        className={cn("pointer-events-none fixed inset-0 z-40 bg-black/60 transition-opacity duration-500 max-lg:hidden", megaOpen ? "opacity-100" : "opacity-0")}
      />
      <header
        onMouseEnter={() => timer.current && clearTimeout(timer.current)}
        onMouseLeave={() => closeMega()}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow,backdrop-filter] duration-500 ease-[var(--ease-expo)]",
          megaOpen || open ? "bg-ink" : scrolled ? "bg-ink/80 shadow-[0_12px_40px_-24px_rgb(0_0_0/0.9)] backdrop-blur-xl" : "bg-transparent",
          hidden && !open && !megaOpen ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className="relative">
          <div className={cn("mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 transition-[padding] duration-500 ease-[var(--ease-expo)] md:px-10", scrolled ? "py-2.5" : "py-4")}>
            <Link
              href="/"
              onClick={(e) => {
                setOpen(false);
                if (isHome) {
                  e.preventDefault();
                  scrollToId("top");
                }
              }}
              className="relative z-10 shrink-0"
              aria-label="Nexvora Solutions home"
            >
              <Logo className={cn("transition-[width] duration-500 ease-[var(--ease-expo)]", scrolled ? "w-[116px]" : "w-[132px]")} />
            </Link>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
              {NAV.map((n) => {
                const active = isActive(n) || (n.mega && megaOpen);
                return (
                  <Link
                    key={n.label}
                    href={n.href}
                    onClick={(e) => onNav(e, n)}
                    onMouseEnter={() => (n.mega ? openMega() : closeMega(120))}
                    onFocus={() => n.mega && openMega()}
                    aria-haspopup={n.mega ? "true" : undefined}
                    aria-expanded={n.mega ? megaOpen : undefined}
                    className={cn(
                      "group relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
                      active ? "bg-graphite text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <Roll>{n.label}</Roll>
                      {n.mega && (
                        <svg aria-hidden viewBox="0 0 10 6" className={cn("w-2 transition-transform duration-300", megaOpen && "rotate-180")}>
                          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                        </svg>
                      )}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <a href={`tel:${business.phone}`} className="hidden items-center gap-2 px-3 text-sm text-foreground/80 transition-colors hover:text-foreground xl:flex hover:!text-primary" aria-label={`Call ${business.phoneDisplay}`}>
                <Phone className="size-4" /> {business.phoneDisplay}
              </a>
              <CtaButton href="/get-quote" className="hidden !h-11 !pl-5 !text-sm sm:inline-flex">
                <Txt k="footer.header.cta" />
              </CtaButton>
              <button
                onClick={() => setOpen((o) => !o)}
                className="relative z-10 flex size-12 items-center justify-center rounded-full lg:hidden"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
              >
                <span className={cn("absolute h-0.5 w-6 rounded bg-foreground transition-all duration-500", open ? "rotate-45" : "-translate-y-1")} />
                <span className={cn("absolute h-0.5 w-6 rounded bg-foreground transition-all duration-500", open ? "-rotate-45" : "translate-y-1")} />
              </button>
            </div>
          </div>
          <MegaMenu open={megaOpen} onNavigate={() => setMegaOpen(false)} />
        </div>
      </header>

      {/* Mobile menu */}
      <div
        className={cn(
          "fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-ink px-6 pb-8 pt-24 transition-[clip-path] duration-[800ms] ease-[var(--ease-expo)] lg:hidden",
          open ? "[clip-path:circle(150%_at_calc(100%_-_3rem)_3rem)]" : "pointer-events-none [clip-path:circle(0%_at_calc(100%_-_3rem)_3rem)]",
        )}
      >
        <nav className="flex flex-col" aria-label="Mobile">
          {NAV.map((n, i) => (
            <Link key={n.label} href={n.href} onClick={(e) => { setOpen(false); if (n.id && isHome) { e.preventDefault(); scrollToId(n.id); } }} className="group/m flex items-baseline gap-4 overflow-hidden py-1">
              <span className="mono-label w-6">0{i + 1}</span>
              <span
                className="display-lg block transition-all duration-700 ease-[var(--ease-expo)] group-hover/m:text-primary"
                style={{ transform: open ? "translateY(0)" : "translateY(110%)", transitionDelay: open ? `${120 + i * 55}ms` : "0ms" }}
              >
                {n.label}
              </span>
            </Link>
          ))}
        </nav>
        <div className="mt-8 space-y-3">
          <a href={`tel:${business.phone}`} className="flex items-center gap-3 text-lg">
            <Phone className="size-5" /> {business.phoneDisplay}
          </a>
          <a href={`mailto:${business.email}`} className="flex items-center gap-3 text-foreground/80">
            <Mail className="size-5" /> {business.email}
          </a>
          <p className="mono-label flex items-center gap-3">
            <MapPin className="size-4" /> {SITE.hq}
          </p>
          <Link href="/get-quote" onClick={() => setOpen(false)} className="mt-4 flex items-center justify-between rounded-full bg-foreground px-6 py-4 font-semibold text-background">
            Get a free quote <ArrowUpRight className="size-5" />
          </Link>
        </div>
      </div>
    </>
  );
}
