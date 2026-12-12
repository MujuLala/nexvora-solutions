import type { Metadata } from "next";
import { Heading, Pic, Txt } from "@/components/site/ContentProvider";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/server/seo";
import { Lightbulb, Eye, TrendingUp } from "lucide-react";
import { CtaButton } from "@/components/site/CtaButton";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("about");

const VALUE_ICONS = [Lightbulb, Eye, TrendingUp];

/** The two founders. Names, roles, short bios and photos are editable (Dashboard > Content > About, or the Visual editor). */
function TeamCard({ n }: { n: 1 | 2 }) {
  return (
    <article data-fade className="group overflow-hidden rounded-[2rem] bg-charcoal">
      <div className="relative aspect-[4/5] overflow-hidden bg-graphite">
        <Pic
          k={`about.team.${n}.image`}
          alt={n === 1 ? "Mujahid H., co-founder of Nexvora Solutions" : "Ahmed Meer, co-founder of Nexvora Solutions"}
          className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          initialsOf={`about.team.${n}.name`}
        />
      </div>
      <div className="p-6 md:p-8">
        <h3 className="display-md">
          <Txt k={`about.team.${n}.name`} />
        </h3>
        <p className="mono-label mt-2 text-muted-foreground">
          <Txt k={`about.team.${n}.role`} />
        </p>
        <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
          <Txt k={`about.team.${n}.bio`} />
        </p>
      </div>
    </article>
  );
}

export default function AboutPage() {
  return (
    <main className="relative">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])} />
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative flex min-h-[65svh] flex-col justify-end overflow-hidden px-5 pb-16 pt-40 md:px-10 md:pb-28 md:pt-52">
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
              <span className="mono-label text-muted-foreground">
                <Txt k="about.mission.label" />
              </span>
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

      {/* ── Team ──────────────────────────────────────────────── */}
      <section className="px-5 py-12 md:px-10 md:py-20">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-12 grid gap-6 md:grid-cols-12 md:items-end md:gap-8">
            <Heading k="about.team.title" className="display-md md:col-span-7" />
            <p data-fade className="max-w-md leading-relaxed text-muted-foreground md:col-span-5 md:justify-self-end">
              <Txt k="about.team.sub" />
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:mx-auto lg:max-w-5xl">
            <TeamCard n={1} />
            <TeamCard n={2} />
          </div>
        </div>
      </section>

      {/* ── Values ────────────────────────────────────────────── */}
      <section className="px-5 py-12 md:px-10 md:py-20">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-16 pt-10">
            <span className="mono-label text-muted-foreground">
              <Txt k="about.values.label" />
            </span>
            <Heading k="about.values.title" className="display-md mt-6 max-w-lg" />
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {VALUE_ICONS.map((Icon, i) => (
              <div key={i} data-fade className="panel rounded-2xl p-8 transition-colors duration-500">
                <div className="mb-6 flex size-12 items-center justify-center rounded-full bg-graphite">
                  <Icon className="size-6 text-foreground" />
                </div>
                <h3 className="mb-3 text-xl font-semibold">
                  <Txt k={`about.value.${i + 1}.title`} />
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <Txt k={`about.value.${i + 1}.text`} />
                </p>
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
              <span className="mono-label mb-6 block text-muted-foreground">
                <Txt k="about.studio.label" />
              </span>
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
                {[1, 2, 3].map((n) => (
                  <div key={n}>
                    <p className="display-md text-foreground">
                      <Txt k={`about.stat.${n}.value`} />
                    </p>
                    <p className="mono-label mt-1 text-muted-foreground">
                      <Txt k={`about.stat.${n}.label`} />
                    </p>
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
