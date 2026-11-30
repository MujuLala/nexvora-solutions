"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { FAQS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Heading, useSite } from "./ContentProvider";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const site = useSite();
  const faqs: [string, string][] = site.faqs.length ? site.faqs.map((f) => [f.q, f.a]) : FAQS.map(([q, a]) => [q, a]);
  return (
    <section
      id="faq"
      data-shape="dust"
      data-x="0"
      data-y="0"
      data-scale="1"
      data-opacity="0.35"
      className="relative px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Heading k="home.faq.title" className="display-lg lg:sticky lg:top-32" />
        </div>
        <div className="lg:col-span-7">
          {faqs.map(([q, a], i) => {
            const isOpen = open === i;
            return (
              <div key={q} data-fade className="mb-2.5 rounded-[1.5rem] bg-charcoal px-6">
                <h3>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="group flex w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    <span
                      className={cn(
                        "text-lg font-medium tracking-tight transition-colors md:text-xl",
                        isOpen ? "text-foreground" : "text-foreground/75 group-hover:text-foreground",
                      )}
                    >
                      {q}
                    </span>
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full transition-all duration-500 ease-[var(--ease-expo)]",
                        isOpen ? "rotate-45 bg-primary text-primary-foreground" : "bg-graphite",
                      )}
                    >
                      <Plus className="size-4" />
                    </span>
                  </button>
                </h3>
                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-700 ease-[var(--ease-expo)]",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-xl pb-6 leading-relaxed text-muted-foreground">{a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
