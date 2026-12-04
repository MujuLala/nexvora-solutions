/**
 * A tailor's measuring tape, 60 inches long: inch, half, quarter and eighth ticks along the top edge with the inch
 * numbers, centimetre ticks along the bottom edge. Two copies side by side so the marquee ([data-marquee], TxMotion)
 * can loop it without a seam: after 60 the tape starts at 1 again (each copy runs 60, 1, 2 … 59).
 */
const INCHES = 60;
const U = 56; // one inch in SVG units
const H = 70;
const W = INCHES * U;
const INK = "#3B2A00";
const TICK = "#8A5A00";

function Ruler() {
  const ticks: { x: number; len: number; w: number }[] = [];
  for (let e = 0; e < INCHES * 8; e++) {
    const x = ((e / 8 + 0.5) % INCHES) * U; // shifted half an inch, so no number sits on the seam
    const len = e % 8 === 0 ? 20 : e % 4 === 0 ? 14 : e % 2 === 0 ? 9 : 5;
    ticks.push({ x, len, w: e % 8 === 0 ? 2 : 1.2 });
  }
  const cm = Math.floor(INCHES * 2.54);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block h-14 w-auto shrink-0 sm:h-16" aria-hidden>
      {ticks.map((t) => (
        <rect key={t.x} x={t.x - t.w / 2} y={0} width={t.w} height={t.len} fill={TICK} opacity={t.len >= 14 ? 0.9 : 0.6} />
      ))}
      {Array.from({ length: cm }, (_, i) => {
        const x = (i * U) / 2.54;
        const len = i % 5 === 0 ? 13 : 8;
        return <rect key={`c${i}`} x={x - 0.7} y={H - len} width={1.4} height={len} fill={TICK} opacity={0.85} />;
      })}
      {Array.from({ length: INCHES }, (_, i) => (
        <text key={`n${i}`} x={(((i + 1) + 0.5) % INCHES) * U} y={42} textAnchor="middle" fontSize={17} fontWeight={700} fill={INK} style={{ fontVariantNumeric: "tabular-nums" }}>
          {i + 1}
        </text>
      ))}
    </svg>
  );
}

export function TxTape() {
  return (
    <section aria-label="TailorX measures in inches" className="relative mt-10 overflow-hidden py-6 md:mt-12">
      <div className="-mx-4 -rotate-[1.5deg]" style={{ background: "#F7D774" }}>
        <div data-marquee className="flex w-max will-change-transform">
          <Ruler />
          <Ruler />
        </div>
      </div>
    </section>
  );
}
