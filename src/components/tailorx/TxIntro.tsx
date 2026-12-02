import { TX } from "@/lib/tailorx";

/**
 * TailorX opening: the logo turns in, a stitched ring is sewn around it, the name and line rise, then the curtain
 * lifts. Pure CSS (tailorx.css, "tx-intro"), so it also leaves on its own without JavaScript and never blocks clicks
 * once it has gone. Plays on every full page load of the TailorX pages (not on in-page navigation).
 */
export function TxIntro() {
  const C = TX.colors;
  return (
    <div className="tx-intro" aria-hidden style={{ background: C.paper }}>
      <div className="tx-intro-mark">
        <svg className="tx-intro-ring" viewBox="0 0 160 160" width="160" height="160">
          {/* faint stitch marks, then the thread sewn over them */}
          <circle cx="80" cy="80" r="72" fill="none" stroke={C.border} strokeWidth="2" strokeLinecap="round" strokeDasharray="2 3" pathLength={100} />
          <circle className="tx-intro-sew" cx="80" cy="80" r="72" fill="none" stroke={C.primaryLight} strokeWidth="3" strokeLinecap="round" strokeDasharray="100" pathLength={100} />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="tx-intro-logo" src="/tailorx/logo.webp" alt="" width={104} height={104} />
      </div>
      <div className="tx-intro-name" style={{ color: C.ink }}>TailorX</div>
      <div className="tx-intro-line" style={{ color: C.inkSoft }}>Your tailor shop, now on your phone.</div>
    </div>
  );
}
