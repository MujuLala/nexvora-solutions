"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { TX } from "@/lib/tailorx";

const LINKS = [
  ["Features", "features"],
  ["Web app", "web-app"],
  ["Pricing", "pricing"],
  ["FAQ", "faq"],
] as const;

/**
 * The landing page's sections, from tablet up. On the landing page itself plain #anchors and the section in view is
 * marked with the same light grey as hover (no lines); the text is always black; on other pages the links lead back to the landing page.
 */
export function TxNav() {
  const path = usePathname();
  const home = path === "/" || path === "/tailorx";
  const [active, setActive] = useState("");

  useEffect(() => {
    if (!home) return;
    const els = LINKS.map(([, id]) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    const onTop = () => window.scrollY < 300 && setActive("");
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [home]);

  return (
    <nav aria-label="Sections" className="hidden items-center gap-0.5 md:flex">
      {LINKS.map(([label, id]) => {
        const on = active === id;
        return (
          <a
            key={id}
            href={home ? `#${id}` : `${TX.url}/#${id}`}
            aria-current={on ? "true" : undefined}
            className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-300 hover:bg-black/[0.05] lg:px-4 ${on ? "bg-black/[0.05]" : ""}`}
            style={{ color: TX.colors.ink }}
          >
            {label}
          </a>
        );
      })}
    </nav>
  );
}
