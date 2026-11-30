import { Line } from "./Line";
import { CtaButton } from "./CtaButton";
import { WorkCarousel } from "./WorkCarousel";
import { getPublishedProjects } from "@/lib/server/store";
import { Heading, Txt } from "./ContentProvider";

/** Homepage case-study carousel. The full list lives at /portfolio. */
export async function Work() {
  const projects = await getPublishedProjects();
  return (
    <section
      id="work"
      data-shape="galaxy"
      data-x="0"
      data-y="0"
      data-scale="1.25"
      data-opacity="0.35"
      className="relative px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Heading k="home.work.title" className="display-lg" />
          <div data-fade>
            <CtaButton href="/portfolio" variant="outline">
              <Txt k="home.work.cta" />
            </CtaButton>
          </div>
        </div>

        <div data-fade className="mt-10">
          <WorkCarousel projects={projects} />
        </div>
      </div>
    </section>
  );
}
