import type { CSSProperties, ReactNode } from "react";

/*
 * Small spot illustrations in the hero's theme: dark emerald panel, soft glow circle, flat paper / mint / sand /
 * gold shapes and twinkles (same palette as the atelier scene and the app's login workshop). No outlines.
 * Loops come from tailorx.css.
 */

const HERO = "#11332B";
const P = "#0E6B5A";
const EM = "#2A9D86";
const MINT = "#6FD8C0";
const MINT_SOFT = "#CFE9E1";
const SAND = "#E2DCCD";
const PAPER = "#F4F1EA";
const DEEP = "#0A4A3E";
const INK = "#16130E";
const GOLD = "#C9962B";
const TAPE = "#F7D774";

const v = (o: Record<string, string>) => o as CSSProperties;

function Twinkle({ x, y, s = 0.5, c = MINT, dl = "0s" }: { x: number; y: number; s?: number; c?: string; dl?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="tx-twinkle" style={v({ "--dl": dl })} d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4 Z" fill={c} />
    </g>
  );
}

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 200 120" className="h-auto w-full" role="img" aria-label={label}>
      <circle cx="100" cy="62" r="58" fill={EM} opacity="0.16" />
      <circle cx="100" cy="62" r="40" fill={EM} opacity="0.1" />
      {children}
      <Twinkle x={18} y={18} c={MINT} />
      <Twinkle x={186} y={100} c={TAPE} dl="-1.2s" />
    </svg>
  );
}

/** Panel the spots sit on. */
export function SpotPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-4 ${className}`} style={{ background: HERO }}>
      <div aria-hidden className="tx-dots absolute inset-0 opacity-[0.05]" />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Two client cards, the second with family member chips. */
export function SpotClients() {
  return (
    <Frame label="Client cards">
      <g className="tx-float" style={v({ "--d": "4.4s" })}>
        <rect x="58" y="16" width="118" height="42" rx="9" fill={PAPER} />
        <circle cx="78" cy="37" r="11" fill={MINT_SOFT} />
        <circle cx="78" cy="34" r="4" fill={P} />
        <path d="M70 45 Q78 37 86 45 Z" fill={P} />
        <rect x="96" y="28" width="50" height="6" rx="3" fill={INK} opacity="0.85" />
        <rect x="96" y="39" width="34" height="5" rx="2.5" fill={SAND} />
        <rect x="150" y="31" width="18" height="12" rx="6" fill={EM} />
      </g>
      <g className="tx-float" style={v({ "--d": "4.4s", "--dl": "-2s" })}>
        <rect x="24" y="66" width="128" height="42" rx="9" fill={PAPER} />
        <circle cx="44" cy="87" r="11" fill="#F3E6C8" />
        <circle cx="44" cy="84" r="4" fill={GOLD} />
        <path d="M36 95 Q44 87 52 95 Z" fill={GOLD} />
        <rect x="62" y="78" width="44" height="6" rx="3" fill={INK} opacity="0.85" />
        <rect x="62" y="89" width="22" height="9" rx="4.5" fill={MINT_SOFT} />
        <rect x="88" y="89" width="22" height="9" rx="4.5" fill={MINT_SOFT} />
        <rect x="114" y="89" width="16" height="9" rx="4.5" fill={SAND} />
      </g>
    </Frame>
  );
}

/** A kameez on a dress form with a measuring tape and size tags. */
export function SpotMeasure() {
  return (
    <Frame label="Kameez with a measuring tape">
      <rect x="98" y="104" width="4" height="12" fill={PAPER} />
      <path d="M86 118 L100 110 L114 118" stroke={PAPER} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="10" r="5" fill={PAPER} />
      <path d="M72 20 Q100 12 128 20 L138 46 L128 50 L125 38 L126 104 L74 104 L75 38 L72 50 L62 46 Z" fill={EM} />
      <path d="M90 18 Q100 28 110 18" fill={HERO} />
      <path d="M100 26 L100 66" stroke={DEEP} strokeWidth="1.2" opacity="0.5" />
      {[34, 44, 54].map((y) => (
        <circle key={y} cx="100" cy={y} r="1.6" fill={PAPER} />
      ))}
      <path d="M78 98 L122 98" stroke={PAPER} strokeWidth="1" strokeDasharray="3 2.5" opacity="0.6" />
      <g className="tx-rock" style={v({ transformOrigin: "100px 62px", "--a": "3deg", "--d": "3s" })}>
        <path d="M56 62 Q100 78 144 62 L144 72 Q100 88 56 72 Z" fill={TAPE} />
        {Array.from({ length: 12 }, (_, i) => 62 + i * 7).map((x) => {
          const y = 66 + Math.sin(((x - 56) / 88) * Math.PI) * 8;
          return <line key={x} x1={x} y1={y} x2={x} y2={y + 4} stroke="#8A5A00" strokeWidth="1" />;
        })}
      </g>
      <g className="tx-float" style={v({ "--d": "3.6s" })}>
        <rect x="148" y="22" width="40" height="20" rx="7" fill={PAPER} />
        <text x="168" y="36" textAnchor="middle" fontSize="10" fontWeight="700" fill={P}>
          38&quot;
        </text>
      </g>
      <g className="tx-float" style={v({ "--d": "3.6s", "--dl": "-1.8s" })}>
        <rect x="12" y="78" width="40" height="20" rx="7" fill={GOLD} />
        <text x="32" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
          16&quot;
        </text>
      </g>
    </Frame>
  );
}

/** Three suits on hangers. */
export function SpotOrders() {
  const suits = [
    [46, EM, "-0.2s"],
    [100, GOLD, "-1.4s"],
    [154, MINT, "-0.8s"],
  ] as const;
  return (
    <Frame label="Three suits on hangers">
      <rect x="16" y="12" width="168" height="5" rx="2.5" fill={SAND} />
      {suits.map(([x, col, dl]) => (
        <g key={x} className="tx-rock" style={v({ transformOrigin: `${x}px 15px`, "--a": "4deg", "--d": "2.6s", "--dl": dl })}>
          <path d={`M${x} 15 Q${x + 4} 19 ${x} 23`} stroke={PAPER} strokeWidth="1.6" fill="none" />
          <path d={`M${x - 20} 32 L${x} 23 L${x + 20} 32`} stroke={PAPER} strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d={`M${x - 18} 32 L${x - 6} 32 Q${x} 40 ${x + 6} 32 L${x + 18} 32 L${x + 22} 54 L${x + 15} 56 L${x + 14} 48 L${x + 15} 100 L${x - 15} 100 L${x - 14} 48 L${x - 15} 56 L${x - 22} 54 Z`} fill={col} />
          <rect x={x - 9} y="84" width="18" height="15" rx="3" fill={PAPER} />
          <rect x={x - 5} y="88" width="10" height="2" rx="1" fill={P} />
          <rect x={x - 5} y="93" width="7" height="2" rx="1" fill={SAND} />
        </g>
      ))}
    </Frame>
  );
}

/** A PDF job sheet with a structure drawing, being shared. */
export function SpotPdf() {
  return (
    <Frame label="PDF job sheet being shared">
      <g transform="rotate(-4 86 60)">
        <rect x="42" y="8" width="88" height="106" rx="7" fill={PAPER} />
        <path d="M49 8 L123 8 Q130 8 130 15 L130 28 L42 28 L42 15 Q42 8 49 8 Z" fill={P} />
        <rect x="50" y="14" width="10" height="8" rx="2" fill={GOLD} />
        <rect x="64" y="15" width="30" height="5" rx="2.5" fill="#fff" opacity="0.9" />
        <path d="M58 40 L66 36 L74 40 L76 58 L72 58 L72 84 L60 84 L60 58 L56 58 Z" fill="none" stroke={INK} strokeWidth="1.2" opacity="0.65" />
        <path d="M58 46 L74 46" stroke={GOLD} strokeWidth="1" strokeDasharray="2 2" />
        <path d="M60 66 L72 66" stroke={GOLD} strokeWidth="1" strokeDasharray="2 2" />
        {[38, 46, 54, 62, 70, 78].map((y) => (
          <g key={y}>
            <rect x="86" y={y} width="26" height="4" rx="2" fill={SAND} />
            <rect x="116" y={y} width="8" height="4" rx="2" fill={INK} opacity="0.7" />
          </g>
        ))}
        <rect x="50" y="94" width="72" height="12" rx="6" fill={MINT_SOFT} />
      </g>
      <g className="tx-float" style={v({ "--d": "3.2s" })}>
        <circle cx="156" cy="74" r="20" fill="#25D366" />
        <path d="M146 84 L148 78 Q144 70 150 64 Q158 58 166 64 Q172 72 166 80 Q160 86 152 82 Z" fill="#fff" />
        <path d="M152 70 Q154 76 160 78" stroke="#25D366" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
    </Frame>
  );
}

/** Weekly staff hisaab: bars and a stack of coins. */
export function SpotHisaab() {
  const bars = [30, 48, 26, 58, 40, 70, 44];
  return (
    <Frame label="Weekly staff hisaab chart">
      <rect x="18" y="10" width="128" height="100" rx="9" fill={PAPER} />
      <rect x="30" y="20" width="44" height="6" rx="3" fill={INK} opacity="0.85" />
      <rect x="30" y="30" width="28" height="5" rx="2.5" fill={SAND} />
      {bars.map((h, i) => (
        <rect key={i} x={30 + i * 15} y={100 - h * 0.8} width="9" height={h * 0.8} rx="3" fill={i === 5 ? EM : P} />
      ))}
      <g className="tx-float" style={v({ "--d": "3.4s" })}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <ellipse cx="170" cy={96 - i * 9} rx="18" ry="6" fill="#B07F1C" />
            <ellipse cx="170" cy={93 - i * 9} rx="18" ry="6" fill={TAPE} />
          </g>
        ))}
        <text x="170" y="78" textAnchor="middle" fontSize="8" fontWeight="800" fill="#8A5A00">
          Rs
        </text>
      </g>
    </Frame>
  );
}
