import type { CSSProperties, ReactNode } from "react";

/*
 * Feature spot illustrations: small, detailed scenes on the dark emerald panel, in the app's palette (paper, mint,
 * sand, gold). Cards get a soft drop shadow (a dark copy a few units lower) so they read as layered objects.
 * Only gentle loops (float / rock) from tailorx.css. Text inside uses the page font (Poppins).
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
const MUTED = "#948C7C";
const GOLD = "#C9962B";
const TAPE = "#F7D774";
const TICK = "#8A5A00";

const v = (o: Record<string, string>) => o as CSSProperties;

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 200 120" className="h-auto w-full" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/** A card with a soft shadow under it. */
function Card({ x, y, w, h, r = 8, fill = PAPER }: { x: number; y: number; w: number; h: number; r?: number; fill?: string }) {
  return (
    <>
      <rect x={x + 1.5} y={y + 4} width={w} height={h} rx={r} fill="#000" opacity="0.28" />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
    </>
  );
}

/** Panel the spots sit on. */
export function SpotPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-4 ${className}`} style={{ background: HERO }}>
      <div className="relative">{children}</div>
    </div>
  );
}

/** A quadratic curve point, for ticks along the tape. */
const q = (t: number, a: number, b: number, c: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;

/** A kameez on a dress form, a measuring tape round the chest with its end hanging down, and two size labels. */
export function SpotMeasure() {
  const ticks = Array.from({ length: 15 }, (_, i) => (i + 1) / 16);
  return (
    <Frame label="Kameez on a dress form with a measuring tape and size labels">
      {/* stand */}
      <rect x="98.5" y="90" width="3" height="20" rx="1.5" fill={SAND} />
      <path d="M84 116 L100 108 L116 116" stroke={SAND} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="100" cy="117" rx="24" ry="2" fill="#000" opacity="0.25" />
      {/* neck */}
      <rect x="95" y="7" width="10" height="8" rx="2" fill={SAND} />
      <ellipse cx="100" cy="7" rx="6" ry="2.4" fill={PAPER} />
      {/* kameez */}
      <path d="M78 16 Q100 11 122 16 L137 25 L143 47 L133 50 L127 34 Q125 52 124 62 Q128 78 126 92 L74 92 Q72 78 76 62 Q75 52 73 34 L67 50 L57 47 L63 25 Z" fill={EM} />
      <path d="M119 30 Q121 52 120 62 Q124 78 122 92 L126 92 Q128 78 124 62 Q125 52 127 34 Z" fill={DEEP} opacity="0.35" />
      <path d="M88 15 Q100 28 112 15 L108 13.5 Q100 22 92 13.5 Z" fill={DEEP} />
      <rect x="99" y="21" width="2" height="28" rx="1" fill={DEEP} opacity="0.4" />
      {[27, 34, 41].map((y) => (
        <circle key={y} cx="100" cy={y} r="1.5" fill={PAPER} />
      ))}
      <path d="M58.5 44 L67.5 47 M132.5 47 L141.5 44" stroke={DEEP} strokeWidth="1.2" opacity="0.5" />
      <path d="M78 88 L122 88" stroke={PAPER} strokeWidth="0.9" strokeDasharray="2.5 2" opacity="0.7" />
      {/* tape round the chest */}
      <path d="M71 38 Q100 47 129 38 L129 45 Q100 54 71 45 Z" fill={TAPE} />
      {ticks.map((t, i) => {
        const x = q(t, 71, 100, 129);
        const y = q(t, 38, 47, 38);
        return <line key={t} x1={x} y1={y} x2={x} y2={y + (i % 4 === 3 ? 3.6 : 2.2)} stroke={TICK} strokeWidth="0.7" />;
      })}
      {/* … and its end hanging down the right side */}
      <g className="tx-rock" style={v({ transformOrigin: "128px 41px", "--a": "3deg", "--d": "3s" })}>
        <path d="M126 39 C139 43 134 62 139 94 L132.5 95 C128 64 132 49 123.5 45.5 Z" fill="#EBC75A" />
        {[52, 60, 68, 76, 84].map((y, i) => (
          <line key={y} x1={133 + i * 0.3} y1={y} x2={135.8 + i * 0.3} y2={y} stroke={TICK} strokeWidth="0.7" />
        ))}
        <rect x="132" y="94" width="7.5" height="4" rx="1" fill={SAND} />
      </g>
      {/* size labels, joined to the garment by a stitched line */}
      <path d="M131 41 L148 29" stroke={PAPER} strokeWidth="0.8" strokeDasharray="2 1.6" />
      <circle cx="130" cy="41.5" r="1.8" fill={PAPER} />
      <path d="M53 72 L76 72" stroke={PAPER} strokeWidth="0.8" strokeDasharray="2 1.6" />
      <circle cx="76" cy="72" r="1.8" fill={PAPER} />
      <g className="tx-float" style={v({ "--d": "3.6s" })}>
        <Card x={146} y={14} w={44} h={25} r={6} />
        <text x="152" y="23.5" fontSize="5.2" fontWeight="600" fill={MUTED} letterSpacing="0.4">
          CHEST
        </text>
        <text x="152" y="34" fontSize="10" fontWeight="800" fill={P}>
          38&quot;
        </text>
      </g>
      <g className="tx-float" style={v({ "--d": "3.6s", "--dl": "-1.8s" })}>
        <Card x={9} y={60} w={44} h={25} r={6} />
        <text x="15" y="69.5" fontSize="5.2" fontWeight="600" fill={MUTED} letterSpacing="0.4">
          LENGTH
        </text>
        <text x="15" y="80" fontSize="10" fontWeight="800" fill={P}>
          42&quot;
        </text>
      </g>
    </Frame>
  );
}

/** The client list as in the app, with a family card (member avatars) floating beside it. */
export function SpotClients() {
  const rows = [
    { y: 49, bg: MINT_SOFT, fg: P, ini: "AR", tag: "4 orders" },
    { y: 69, bg: "#F3E6C8", fg: "#9A6B12", ini: "SM", tag: "3 orders" },
    { y: 89, bg: "#E3E8F5", fg: "#3B5BA5", ini: "BH", tag: "2 orders" },
  ];
  return (
    <Frame label="Client list with a family card">
      <Card x={18} y={6} w={112} h={108} r={10} />
      <path d="M28 6 L120 6 Q130 6 130 16 L130 28 L18 28 L18 16 Q18 6 28 6 Z" fill={P} />
      <text x="27" y="17" fontSize="6.4" fontWeight="700" fill="#fff">
        Clients
      </text>
      <text x="27" y="24" fontSize="4" fill="#fff" opacity="0.7">
        5 registered
      </text>
      <rect x="26" y="34" width="96" height="9" rx="4.5" fill={SAND} opacity="0.75" />
      <circle cx="32" cy="38.5" r="2" fill="none" stroke={MUTED} strokeWidth="0.8" />
      {rows.map((r) => (
        <g key={r.y}>
          <rect x="26" y={r.y} width="96" height="16" rx="5" fill="#fff" />
          <circle cx="35" cy={r.y + 8} r="5.5" fill={r.bg} />
          <text x="35" y={r.y + 9.7} textAnchor="middle" fontSize="4.4" fontWeight="700" fill={r.fg}>
            {r.ini}
          </text>
          <rect x="44" y={r.y + 4.5} width="30" height="3.4" rx="1.7" fill={INK} opacity="0.85" />
          <rect x="44" y={r.y + 10} width="20" height="2.6" rx="1.3" fill={SAND} />
          <text x="118" y={r.y + 9.5} textAnchor="end" fontSize="3.9" fontWeight="700" fill={P}>
            {r.tag}
          </text>
        </g>
      ))}
      <g className="tx-float" style={v({ "--d": "4.2s" })}>
        <Card x={124} y={50} w={66} h={36} r={8} fill="#fff" />
        <text x="131" y="60" fontSize="4.6" fontWeight="600" fill={MUTED} letterSpacing="0.4">
          FAMILY
        </text>
        {(
          [
            [137, MINT, "A"],
            [147, GOLD, "S"],
            [157, EM, "Z"],
          ] as const
        ).map(([x, c, l]) => (
          <g key={x}>
            <circle cx={x} cy="73" r="6" fill={c} stroke="#fff" strokeWidth="1.6" />
            <text x={x} y="74.8" textAnchor="middle" fontSize="5" fontWeight="700" fill="#fff">
              {l}
            </text>
          </g>
        ))}
        <circle cx="167" cy="73" r="6" fill={SAND} stroke="#fff" strokeWidth="1.6" />
        <text x="167" y="74.7" textAnchor="middle" fontSize="4.4" fontWeight="700" fill={INK}>
          +2
        </text>
      </g>
    </Frame>
  );
}

/** Three suits of one order on a rail, each with its own paper tag. */
export function SpotOrders() {
  const suits = [
    [46, EM, "-0.2s", "#1"],
    [100, GOLD, "-1.4s", "#2"],
    [154, MINT, "-0.8s", "#3"],
  ] as const;
  return (
    <Frame label="Three suits of one order on hangers, each with a tag">
      <rect x="12" y="11" width="176" height="4" rx="2" fill={SAND} />
      <circle cx="13" cy="13" r="3" fill={SAND} />
      <circle cx="187" cy="13" r="3" fill={SAND} />
      {suits.map(([x, col, dl, n]) => (
        <g key={x} className="tx-rock" style={v({ transformOrigin: `${x}px 14px`, "--a": "3.5deg", "--d": "2.8s", "--dl": dl })}>
          <path d={`M${x} 14 Q${x + 4} 18 ${x} 22`} stroke={PAPER} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d={`M${x - 20} 31 L${x} 22 L${x + 20} 31 Z`} stroke={PAPER} strokeWidth="1.6" fill="none" strokeLinejoin="round" />
          {/* kameez: long sleeves, side slits */}
          <path d={`M${x - 17} 30 L${x - 6} 29 Q${x} 36 ${x + 6} 29 L${x + 17} 30 L${x + 24} 60 L${x + 17} 62 L${x + 13} 42 L${x + 14} 104 L${x - 14} 104 L${x - 13} 42 L${x - 17} 62 L${x - 24} 60 Z`} fill={col} />
          <path d={`M${x + 6} 40 L${x + 13} 42 L${x + 14} 104 L${x + 8} 104 Z`} fill="#000" opacity="0.12" />
          <path d={`M${x - 6} 29 L${x} 38 L${x + 6} 29 Q${x} 33 ${x - 6} 29 Z`} fill={DEEP} opacity="0.55" />
          <path d={`M${x} 38 L${x} 58`} stroke={DEEP} strokeWidth="0.9" opacity="0.45" />
          <path d={`M${x - 14} 104 L${x - 14} 92 M${x + 14} 104 L${x + 14} 92`} stroke={HERO} strokeWidth="1.2" />
          <path d={`M${x - 11} 100 L${x + 11} 100`} stroke={PAPER} strokeWidth="0.7" strokeDasharray="2 1.6" opacity="0.6" />
          {/* tag on a string from the hanger */}
          <path d={`M${x + 15} 30 L${x + 15} 66`} stroke={PAPER} strokeWidth="0.6" opacity="0.8" />
          <g transform={`rotate(-6 ${x + 15} 66)`}>
            <path d={`M${x + 9} 68 L${x + 15} 64 L${x + 21} 68 L${x + 21} 84 L${x + 9} 84 Z`} fill={PAPER} />
            <circle cx={x + 15} cy="67.5" r="1" fill={col} />
            <text x={x + 15} y="77" textAnchor="middle" fontSize="5.2" fontWeight="800" fill={P}>
              {n}
            </text>
            <rect x={x + 11.5} y="79.5" width="7" height="1.6" rx="0.8" fill={SAND} />
          </g>
        </g>
      ))}
    </Frame>
  );
}

/** A suit job sheet (structure drawing, sizes) and the PDF going out as a WhatsApp message. */
export function SpotPdf() {
  return (
    <Frame label="Suit job sheet PDF sent on WhatsApp">
      <g transform="rotate(-5 74 60)">
        <Card x={28} y={8} w={90} h={104} r={6} />
        <path d="M34 8 L112 8 Q118 8 118 14 L118 26 L28 26 L28 14 Q28 8 34 8 Z" fill={P} />
        <rect x="35" y="12" width="9" height="9" rx="2" fill={GOLD} />
        <rect x="48" y="13" width="30" height="3.6" rx="1.8" fill="#fff" />
        <rect x="48" y="19" width="18" height="2.4" rx="1.2" fill="#fff" opacity="0.55" />
        {/* structure drawing of the kurta, with measuring lines */}
        <path d="M42 34 L50 31 Q54 35 58 31 L66 34 L70 50 L65 51 L63 42 L64 82 L44 82 L45 42 L43 51 L38 50 Z" fill="none" stroke={INK} strokeWidth="0.9" strokeLinejoin="round" opacity="0.75" />
        <path d="M45 46 L63 46" stroke={GOLD} strokeWidth="0.9" strokeDasharray="1.8 1.4" />
        <path d="M72 34 L72 82 M70.5 34 L73.5 34 M70.5 82 L73.5 82" stroke={GOLD} strokeWidth="0.9" />
        {/* size table */}
        <rect x="78" y="32" width="32" height="5" rx="1.5" fill={P} />
        {[41, 48, 55, 62, 69, 76].map((y) => (
          <g key={y}>
            <rect x="78" y={y} width="18" height="3" rx="1.5" fill={SAND} />
            <rect x="101" y={y} width="9" height="3" rx="1.5" fill={INK} opacity="0.7" />
          </g>
        ))}
        <rect x="36" y="90" width="74" height="15" rx="4" fill={MINT_SOFT} />
        <rect x="41" y="95.5" width="22" height="3.2" rx="1.6" fill={P} opacity="0.7" />
        <rect x="92" y="95" width="13" height="4" rx="2" fill={P} />
      </g>
      {/* the WhatsApp message with the PDF */}
      <g className="tx-float" style={v({ "--d": "3.4s" })}>
        <rect x="116.5" y="58" width="74" height="42" rx="7" fill="#000" opacity="0.28" />
        <path d="M122 54 L184 54 Q190 54 190 60 L190 90 Q190 96 184 96 L122 96 Q116 96 116 90 L116 60 Q116 54 122 54 Z M184 96 L194 101 L188 92 Z" fill="#D9FDD3" />
        <rect x="121" y="59" width="64" height="23" rx="4" fill="#fff" />
        <rect x="125" y="63" width="12" height="15" rx="2" fill="#E5484D" />
        <text x="131" y="72.5" textAnchor="middle" fontSize="3.6" fontWeight="800" fill="#fff">
          PDF
        </text>
        <rect x="141" y="65.5" width="38" height="3.4" rx="1.7" fill={INK} opacity="0.85" />
        <rect x="141" y="72" width="20" height="2.6" rx="1.3" fill={SAND} />
        <rect x="121" y="87" width="34" height="3" rx="1.5" fill={INK} opacity="0.35" />
        <path d="M168 88.5 L170 90.5 L174 86.5 M172 88.5 L174 90.5 L178 86.5" stroke="#34B7F1" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="188" cy="54" r="8" fill="#25D366" stroke={HERO} strokeWidth="2" />
        <path d="M184 58.5 L185 55.5 Q183 51.5 186.5 49.5 Q190.5 48 192.5 51.5 Q193.5 55.5 190 57.5 Q187.5 58.5 185.5 57.5 Z" fill="#fff" />
      </g>
    </Frame>
  );
}

/** One employee's week: days worked, dehari and advance, and the total for Saturday. */
export function SpotHisaab() {
  const days = ["M", "T", "W", "T", "F", "S"];
  return (
    <Frame label="An employee's weekly hisaab card">
      <Card x={14} y={6} w={124} h={108} r={9} />
      <circle cx="28" cy="20" r="7" fill={MINT_SOFT} />
      <circle cx="28" cy="18" r="2.6" fill={P} />
      <path d="M23 25 Q28 20 33 25 Z" fill={P} />
      <text x="40" y="19" fontSize="5.6" fontWeight="700" fill={INK}>
        Imran
      </text>
      <text x="40" y="25.5" fontSize="3.9" fill={MUTED}>
        Weekly hisaab
      </text>
      {days.map((d, i) => {
        const x = 26 + i * 18;
        const off = i === 2;
        return (
          <g key={i}>
            <text x={x + 6} y="38" textAnchor="middle" fontSize="4.2" fontWeight="600" fill={MUTED}>
              {d}
            </text>
            <rect x={x} y="41" width="12" height="12" rx="3" fill={off ? SAND : P} />
            {off ? (
              <path d={`M${x + 4} 47 L${x + 8} 47`} stroke={MUTED} strokeWidth="1.2" strokeLinecap="round" />
            ) : (
              <path d={`M${x + 3.5} 47 L${x + 5.5} 49 L${x + 8.8} 44.8`} stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        );
      })}
      <path d="M24 61 L128 61" stroke={SAND} strokeWidth="0.8" />
      <text x="24" y="70" fontSize="4.4" fill={MUTED}>
        Dehari × 5
      </text>
      <text x="128" y="70" textAnchor="end" fontSize="4.6" fontWeight="700" fill={INK}>
        Rs 9,000
      </text>
      <text x="24" y="79" fontSize="4.4" fill={MUTED}>
        Advance
      </text>
      <text x="128" y="79" textAnchor="end" fontSize="4.6" fontWeight="700" fill="#C0453D">
        − Rs 600
      </text>
      <rect x="22" y="87" width="108" height="17" rx="5" fill={P} />
      <text x="29" y="97.6" fontSize="4.6" fill="#fff" opacity="0.8">
        Saturday
      </text>
      <text x="124" y="98" textAnchor="end" fontSize="6.6" fontWeight="800" fill="#fff">
        Rs 8,400
      </text>
      {/* cash: a note and a stack of coins */}
      <g className="tx-float" style={v({ "--d": "3.6s" })}>
        <g transform="rotate(-10 168 62)">
          <rect x="147" y="53" width="42" height="22" rx="3" fill="#000" opacity="0.25" />
          <rect x="146" y="50" width="42" height="22" rx="3" fill="#7FBF94" />
          <rect x="149" y="53" width="36" height="16" rx="2" fill="none" stroke="#fff" strokeWidth="0.7" opacity="0.6" />
          <circle cx="167" cy="61" r="5" fill="#fff" opacity="0.35" />
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <ellipse cx="172" cy={100 - i * 7} rx="15" ry="5" fill="#B07F1C" />
            <ellipse cx="172" cy={97.5 - i * 7} rx="15" ry="5" fill={TAPE} />
          </g>
        ))}
        <text x="172" y="85.3" textAnchor="middle" fontSize="5.4" fontWeight="800" fill={TICK}>
          Rs
        </text>
      </g>
    </Frame>
  );
}
