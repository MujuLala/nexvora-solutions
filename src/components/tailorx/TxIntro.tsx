import type { CSSProperties } from "react";
import { TX } from "@/lib/tailorx";
import { TX_MARK_BUTTON, TX_MARK_STITCHES, TX_MARK_T, TX_MARK_VIEWBOX, TX_MARK_X } from "@/lib/tx-mark";

/**
 * TailorX opening: the TX mark is sewn on. Its outline is drawn like a thread (T, then X), the letters fill with the
 * icon's green, the stitches on the thread appear one by one, the mark gives a small beat and the curtain lifts.
 * Only the mark: no name, nothing behind it. Pure CSS (tailorx.css, "tx-intro"), so it also leaves on its own without
 * JavaScript and never blocks clicks once it has gone. Plays on every full page load of the TailorX pages.
 */
export function TxIntro() {
  const C = TX.colors;
  return (
    <div className="tx-intro" aria-hidden style={{ background: C.paper }}>
      <svg className="tx-intro-mark" viewBox={TX_MARK_VIEWBOX}>
        <g className="tx-intro-fill" fill={C.primary}>
          <path d={TX_MARK_T} />
          <path d={`${TX_MARK_X} ${TX_MARK_BUTTON}`} fillRule="evenodd" />
        </g>
        {/* the stitches are holes in the thread: drawn in the page colour, one after another */}
        {TX_MARK_STITCHES.map((d, i) => (
          <path key={i} className="tx-intro-stitch" d={d} fill={C.paper} style={{ "--i": i } as CSSProperties} />
        ))}
        <path className="tx-intro-line" d={TX_MARK_T} pathLength={1} stroke={C.primary} />
        <path className="tx-intro-line tx-intro-line-x" d={TX_MARK_X} pathLength={1} stroke={C.primary} />
      </svg>
    </div>
  );
}
