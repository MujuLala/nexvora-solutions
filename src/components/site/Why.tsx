"use client";

import { Line } from "./Line";
import { Heading, Txt } from "./ContentProvider";

export function Why() {
  return (
    <section
      id="why"
      data-shape="rings"
      data-x="0.5"
      data-y="0"
      data-scale="1.9"
      data-opacity="0.95"
      className="relative flex min-h-[80svh] items-center px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <Heading k="home.why.title" className="display-lg max-w-3xl" />
        <p data-fade className="mt-8 max-w-lg text-lg leading-relaxed text-muted-foreground">
          <Txt k="home.why.sub" />
        </p>
      </div>
    </section>
  );
}
