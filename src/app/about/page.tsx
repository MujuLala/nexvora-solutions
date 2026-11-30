import type { Metadata } from "next";
import { Heading, Txt } from "@/components/site/ContentProvider";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/server/seo";
import { Lightbulb, Eye, TrendingUp } from "lucide-react";
import { CtaButton } from "@/components/site/CtaButton";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("about");

type Value = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

const VALUES: Value[] = [
  {
    icon: <Lightbulb className="size-6 text-foreground" />,
    title: "Innovation",
    description:
      "We stay ahead of the curve — experimenting with emerging technologies and design patterns so our clients always benefit from what's next, not what's comfortable.",
  },
  {
    icon: <Eye className="size-6 text-foreground" />,
    title: "Transparency",
    description:
      "No black boxes. You see the work, the reasoning, and the results at every step. We write in plain language, report in real numbers, and have honest conversations when things need to change.",
  },
  {
    icon: <TrendingUp className="size-6 text-foreground" />,
    title: "Results",
    description:
      "Beautiful work that doesn't perform is decoration. Every project is defined by clear goals and measured against them — traffic, conversions, revenue. We win when you win.",
  },
];


export default function AboutPage() {
  return (
    <main className="relative">
        <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])} />
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative flex min-h-[65svh] flex-col justify-end overflow-hidden px-5 pb-16 pt-40 md:px-10 md:pb-28 md:pt-52">
          <div className="" />
          <div className="relative z-10 mx-auto w-full max-w-[1440px]">
            <span data-hero-fade className="mono-label mb-6 block text-muted-foreground">
              <Txt k="about.hero.label" />
            </span>
            <Heading as="h1" lines="hero" k="about.hero.title" className="display-xl max-w-5xl" />
            <p data-hero-fade className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              <Txt k="about.hero.sub" />
            </p>
          </div>
        </section>

        {/* ── Mission ───────────────────────────────────────────── */}
        <section className="px-5 py-12 md:px-10 md:py-20">
          <div className="mx-auto max-w-[1440px]">
            <div className="grid gap-10 pt-10 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-4">
                <span className="mono-label text-muted-foreground">Our mission</span>
              </div>
              <div className="md:col-span-8">
                <Heading k="about.mission.title" className="display-md max-w-3xl" />
                <p data-fade className="mt-8 max-w-xl text-base leading-relaxed text-muted-foreground">
                  <Txt k="about.mission.sub" />
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Values ────────────────────────────────────────────── */}
        <section className="px-5 py-12 md:px-10 md:py-20">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-16 pt-10">
              <span className="mono-label text-muted-foreground">What we stand for</span>
              <Heading k="about.values.title" className="display-md mt-6 max-w-lg" />
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {VALUES.map((v) => (
                <div
                  key={v.title}
                  data-fade
                  className="panel rounded-2xl p-8 transition-colors duration-500 hover:/60"
                >
                  <div className="mb-6 flex size-12 items-center justify-center rounded-full bg-graphite">
                    {v.icon}
                  </div>
                  <h3 className="mb-3 text-xl font-semibold">{v.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{v.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Studio ────────────────────────────────────────────── */}
        <section className="px-5 py-12 md:px-10 md:py-20">
          <div className="mx-auto max-w-[1440px]">
            <div className="grid gap-16 pt-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <span className="mono-label mb-6 block text-muted-foreground">The studio</span>
                <Heading k="about.studio.title" className="display-md" />
              </div>
              <div className="flex flex-col justify-center md:col-span-7">
                <p data-fade className="text-xl leading-relaxed text-muted-foreground md:text-2xl">
                  <Txt k="about.studio.p1" />
                </p>
                <p data-fade className="mt-6 text-base leading-relaxed text-muted-foreground">
                  <Txt k="about.studio.p2" />
                </p>

                {/* Stats row */}
                <div data-fade className="mt-12 grid grid-cols-3 gap-6 pt-10">
                  {[
                    { stat: "50+", label: "Projects delivered" },
                    { stat: "98%", label: "Client satisfaction" },
                    { stat: "5★", label: "Average rating" },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="display-md text-foreground">{item.stat}</p>
                      <p className="mono-label mt-1 text-muted-foreground">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────── */}
        <section className="relative overflow-hidden px-5 py-16 md:px-10 md:py-24">
          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-start gap-10 md:flex-row md:items-end md:justify-between">
            <Heading k="about.cta.title" className="display-lg max-w-xl" />
            <div data-fade>
              <CtaButton href="/get-quote" className="!h-16 !pl-8 !text-base">
                <Txt k="about.cta.button" />
              </CtaButton>
            </div>
          </div>
        </section>
      </main>
  );
}
