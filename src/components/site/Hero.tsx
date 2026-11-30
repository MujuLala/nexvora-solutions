import { CtaButton } from "./CtaButton";
import { Meteors } from "./Meteors";
import { Heading, Txt } from "./ContentProvider";
import { SITE } from "@/lib/site";

export function Hero() {
  return (
    <section
      id="top"
      data-shape="sphere"
      data-x="0.5"
      data-y="0"
      data-scale="1.32"
      data-fit-r="1.65"
      data-opacity="1"
      className="relative flex min-h-[100svh] items-center overflow-hidden px-5 pb-16 pt-24 md:px-10"
    >
      <Meteors />
      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <Heading as="h1" lines="hero" k="home.hero.title" className="display-xl" />

        <p data-hero-fade className="mt-8 max-w-lg text-lg leading-relaxed text-muted-foreground">
          <Txt k="home.hero.sub" />
        </p>

        <div data-hero-fade className="mt-8 flex flex-wrap items-center gap-4">
          <CtaButton href="/get-quote">
            <Txt k="home.hero.cta" />
          </CtaButton>
          <CtaButton variant="outline" href={`tel:${SITE.phone}`}>
            {SITE.phoneDisplay}
          </CtaButton>
        </div>
      </div>

      {/* sits just above the assistant bubble (bottom-right) */}
      <span data-hero-fade className="mono-label absolute bottom-28 right-6 z-10 hidden flex-col items-center gap-3 sm:flex md:right-11">
        Scroll
        <span className="relative h-10 w-0.5 overflow-hidden rounded bg-graphite">
          <span className="absolute inset-x-0 top-0 h-1/2 bg-foreground [animation:scroll-cue_1.8s_var(--ease-expo)_infinite]" />
        </span>
      </span>
    </section>
  );
}
