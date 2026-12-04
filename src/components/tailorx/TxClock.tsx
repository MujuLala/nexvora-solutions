"use client";

import { useEffect, useState } from "react";

/**
 * Hands for the wall clock in the hero illustration (Scenes.tsx, AtelierScene): the visitor's own local time, moved
 * every second. Drawn only after mount (the server cannot know the visitor's time), so there is no hydration mismatch.
 */
export function TxClockHands({ cx, cy, ink, accent }: { cx: number; cy: number; ink: string; accent: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return null;
  const s = now.getSeconds();
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;
  return (
    <g>
      <rect x={cx - 1.2} y={cy - 9} width="2.4" height="10" rx="1.2" fill={ink} transform={`rotate(${h * 30} ${cx} ${cy})`} />
      <rect x={cx - 0.9} y={cy - 14} width="1.8" height="15" rx="0.9" fill={ink} transform={`rotate(${m * 6} ${cx} ${cy})`} />
      <rect x={cx - 0.4} y={cy - 15} width="0.8" height="18" fill={accent} transform={`rotate(${s * 6} ${cx} ${cy})`} />
    </g>
  );
}
