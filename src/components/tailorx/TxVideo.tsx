"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { TX } from "@/lib/tailorx";

/** The English promo video. Nothing downloads until the visitor presses play. */
export function TxVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const play = () => {
    setStarted(true);
    void ref.current?.play();
  };

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-[0_40px_90px_-40px_rgb(17_51_43/0.7)] sm:rounded-3xl" style={{ background: TX.colors.hero }}>
      <video
        ref={ref}
        className="block aspect-video w-full"
        src="/tailorx/tailorx-promo-en.mp4"
        poster="/tailorx/poster.webp"
        preload="none"
        playsInline
        controls={started}
        onPlay={() => setStarted(true)}
        aria-label="TailorX app walkthrough video (English)"
      />
      {!started && (
        <button
          type="button"
          onClick={play}
          className="group absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/15"
          aria-label="Play the TailorX video"
        >
          <span
            className="flex size-16 items-center justify-center rounded-full text-white shadow-xl transition-transform duration-300 group-hover:scale-110 sm:size-24"
            style={{ background: TX.colors.primaryLight }}
          >
            <Play className="ml-1 size-7 fill-current sm:size-10" />
          </span>
          <span className="absolute bottom-3 right-3 rounded-lg bg-black/55 px-2.5 py-1 text-xs font-medium text-white sm:bottom-5 sm:right-5">
            1:51 · English
          </span>
        </button>
      )}
    </div>
  );
}
