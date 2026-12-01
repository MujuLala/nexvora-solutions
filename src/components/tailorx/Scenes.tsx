import type { CSSProperties, ReactNode } from "react";

/*
 * Free-standing vector scenes in the app's illustration style (flat emerald / mint / sand / paper, like the
 * login workshop in tailor-management: src/components/ui/LoginHero.tsx). No background box: they sit on the
 * section colour. Loops are plain CSS from app/tailorx/tailorx.css.
 * Animated parts are wrapped in an outer <g> (root coordinates, for transform-origin) around an inner <g> that
 * carries any scale/position transform.
 */

const HERO = "#11332B";
const P = "#0E6B5A";
const EM = "#2A9D86";
const MINT = "#6FD8C0";
const PAPER = "#F4F1EA";
const SAND = "#E2DCCD";
const DEEP = "#0A4A3E";
const INK = "#16130E";
const GOLD = "#C9962B";
const TAPE = "#F7D774";

const v = (o: Record<string, string>) => o as CSSProperties;

function Star({ x, y, s = 1, c = MINT, d = "2.2s", dl = "0s" }: { x: number; y: number; s?: number; c?: string; d?: string; dl?: string }) {
  return (
    <path
      className="tx-twinkle"
      style={v({ "--d": d, "--dl": dl })}
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4 Z"
      fill={c}
    />
  );
}

function Btn({ x, y, r = 7, c = PAPER, hole = DEEP }: { x: number; y: number; r?: number; c?: string; hole?: string }) {
  const o = r * 0.32;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={c} />
      <circle cx={x} cy={y} r={r * 0.72} fill="none" stroke={hole} strokeOpacity="0.25" strokeWidth="1" />
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([a, b]) => (
        <circle key={`${a}${b}`} cx={x + a! * o} cy={y + b! * o} r={r * 0.13} fill={hole} />
      ))}
    </g>
  );
}

function Anim({ cls, origin, vars = {}, children }: { cls: string; origin?: string; vars?: Record<string, string>; children: ReactNode }) {
  return (
    <g className={cls} style={v({ ...(origin ? { transformOrigin: origin } : {}), ...vars })}>
      {children}
    </g>
  );
}

/** Hero: a tailor's atelier. Clothes rail, dress form with kameez and tape, work table with a running sewing machine. */
export function AtelierScene({ className = "" }: { className?: string }) {
  const garments = [
    { x: 70, col: EM, len: 140, dl: "-0.4s" },
    { x: 118, col: SAND, len: 84, dl: "-1.6s", vest: true },
    { x: 166, col: MINT, len: 118, dl: "-0.9s" },
  ];
  return (
    <svg viewBox="0 0 520 460" className={className} role="img" aria-label="Illustration of a tailor's atelier: clothes rail, dress form with a kameez and a sewing machine on a table">
      {/* backdrop */}
      <circle cx="270" cy="236" r="212" fill={EM} opacity="0.12" />
      <circle cx="270" cy="236" r="160" fill={EM} opacity="0.1" />
      <Anim cls="tx-spin" origin="270px 236px" vars={{ "--d": "80s" }}>
        <circle cx="270" cy="236" r="188" fill="none" stroke={MINT} strokeWidth="1.6" strokeDasharray="2 11" strokeLinecap="round" opacity="0.45" />
      </Anim>
      <ellipse cx="270" cy="424" rx="232" ry="13" fill="#000" opacity="0.2" />

      {/* pendant lamp + light */}
      <g data-pop>
      <line x1="292" y1="0" x2="292" y2="44" stroke={SAND} strokeWidth="2" />
      <path className="tx-glow" d="M276 62 L308 62 L392 330 L192 330 Z" fill={PAPER} />
      <path d="M272 62 L280 42 L304 42 L312 62 Z" fill={SAND} />
      <rect x="270" y="60" width="44" height="4" rx="2" fill={PAPER} />
      <circle cx="292" cy="66" r="4.5" fill="#FFF6D8" />
      </g>

      {/* clothes rail */}
      <g data-pop>
      <rect x="36" y="104" width="172" height="7" rx="3.5" fill={SAND} />
      <rect x="40" y="108" width="6" height="300" rx="3" fill={SAND} />
      <rect x="198" y="108" width="6" height="300" rx="3" fill={SAND} />
      <rect x="28" y="404" width="30" height="6" rx="3" fill={SAND} />
      <rect x="186" y="404" width="30" height="6" rx="3" fill={SAND} />
      <rect x="46" y="318" width="152" height="6" rx="3" fill={EM} />
      {garments.map((g) => (
        <Anim key={g.x} cls="tx-rock" origin={`${g.x}px 108px`} vars={{ "--a": "3.5deg", "--d": "3s", "--dl": g.dl }}>
          <path d={`M${g.x} 108 Q${g.x + 6} 114 ${g.x} 120`} stroke={PAPER} strokeWidth="2" fill="none" />
          <path d={`M${g.x - 22} 132 L${g.x} 120 L${g.x + 22} 132`} stroke={PAPER} strokeWidth="2.4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {g.vest ? (
            <>
              <path d={`M${g.x - 19} 132 L${g.x - 7} 132 L${g.x} 152 L${g.x + 7} 132 L${g.x + 19} 132 L${g.x + 21} ${132 + g.len} L${g.x - 21} ${132 + g.len} Z`} fill={g.col} />
              <path d={`M${g.x} 152 L${g.x} ${132 + g.len}`} stroke={INK} strokeWidth="1.2" opacity="0.3" />
              {[164, 178, 192].map((y) => (
                <circle key={y} cx={g.x + 4} cy={y} r="1.8" fill={EM} />
              ))}
              <rect x={g.x - 16} y="168" width="10" height="2.5" rx="1" fill={EM} />
            </>
          ) : (
            <>
              <path
                d={`M${g.x - 20} 132 L${g.x - 7} 132 Q${g.x} 142 ${g.x + 7} 132 L${g.x + 20} 132 L${g.x + 26} 170 L${g.x + 18} 172 L${g.x + 17} 156 L${g.x + 18} ${132 + g.len} L${g.x - 18} ${132 + g.len} L${g.x - 17} 156 L${g.x - 18} 172 L${g.x - 26} 170 Z`}
                fill={g.col}
              />
              <path d={`M${g.x} 140 L${g.x} 178`} stroke={INK} strokeWidth="1.2" opacity="0.3" />
              {[150, 160, 170].map((y) => (
                <circle key={y} cx={g.x} cy={y} r="1.5" fill={PAPER} opacity="0.9" />
              ))}
              <path d={`M${g.x - 16} ${126 + g.len} L${g.x + 16} ${126 + g.len}`} stroke={PAPER} strokeWidth="1" strokeDasharray="3 2.5" opacity="0.6" />
            </>
          )}
        </Anim>
      ))}
      {/* fabric rolls on the rail shelf */}
      {(
        [
          [54, 294, P],
          [114, 294, MINT],
          [84, 270, GOLD],
          [62, 382, SAND],
          [122, 382, EM],
        ] as const
      ).map(([x, y, col]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="66" height="24" rx="12" fill={col} />
          <circle cx={x + 12} cy={y + 12} r="8.5" fill="none" stroke={INK} strokeWidth="1.1" opacity="0.22" />
          <circle cx={x + 12} cy={y + 12} r="3.5" fill="none" stroke={INK} strokeWidth="1.1" opacity="0.22" />
        </g>
      ))}

      </g>

      {/* dress form with kameez and measuring tape, rocking on its stand */}
      <g data-pop>
      <rect x="288" y="280" width="6" height="122" rx="3" fill={PAPER} />
      <path d="M262 410 L291 392 L320 410" stroke={PAPER} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Anim cls="tx-rock" origin="291px 400px" vars={{ "--a": "1.6deg", "--d": "3.4s" }}>
        <g transform="matrix(1.7 0 0 1.7 -15 76)">
          <circle cx="180" cy="40" r="7" fill={PAPER} />
          <rect x="176" y="44" width="8" height="8" fill={PAPER} />
          <path d="M152 54 Q180 46 208 54 L214 82 L206 84 L204 70 L206 124 L154 124 L156 70 L154 84 L146 82 Z" fill={EM} />
          <path d="M170 52 Q180 64 190 52" fill={HERO} />
          <path d="M180 62 L180 104" stroke={INK} strokeWidth="1.2" opacity="0.35" />
          {[70, 80, 90, 100].map((y) => (
            <circle key={y} cx="180" cy={y} r="1.3" fill={PAPER} opacity="0.9" />
          ))}
          <path d="M158 120 L202 120" stroke={PAPER} strokeWidth="0.8" strokeDasharray="3 2" opacity="0.6" />
          <path d="M157 72 L157 118" stroke={PAPER} strokeWidth="0.7" strokeDasharray="3 2" opacity="0.4" />
          <path d="M203 72 L203 118" stroke={PAPER} strokeWidth="0.7" strokeDasharray="3 2" opacity="0.4" />
          <path d="M166 50 Q180 60 194 50 L196 104 L190 104 L189 58 Q180 64 171 58 L170 96 L164 96 Z" fill={TAPE} />
          {[62, 68, 74, 80, 86, 92].map((y) => (
            <line key={y} x1="164.5" y1={y} x2="168" y2={y} stroke="#8A5A00" strokeWidth="0.7" />
          ))}
          {[62, 68, 74, 80, 86, 92, 98].map((y) => (
            <line key={y} x1="192.5" y1={y} x2="196" y2={y} stroke="#8A5A00" strokeWidth="0.7" />
          ))}
        </g>
      </Anim>

      </g>

      {/* wall shelf with thread spools */}
      <g data-pop>
      <rect x="384" y="150" width="120" height="6" rx="3" fill={EM} />
      <rect x="394" y="156" width="5" height="10" fill={EM} />
      <rect x="490" y="156" width="5" height="10" fill={EM} />
      {([[404, EM], [430, PAPER], [456, GOLD], [482, MINT]] as const).map(([x, col]) => (
        <g key={x}>
          <rect x={x - 8} y="122" width="16" height="28" rx="2" fill={col} />
          <rect x={x - 10} y="118" width="20" height="5" rx="2.5" fill={DEEP} />
          <rect x={x - 10} y="146" width="20" height="4" rx="2" fill={DEEP} />
          <line x1={x - 6} y1="131" x2={x + 6} y2="131" stroke={INK} strokeWidth="0.7" opacity="0.25" />
          <line x1={x - 6} y1="139" x2={x + 6} y2="139" stroke={INK} strokeWidth="0.7" opacity="0.25" />
        </g>
      ))}

      </g>

      {/* work table */}
      <g data-pop>
      <rect x="340" y="340" width="8" height="70" rx="2" fill={DEEP} />
      <rect x="494" y="340" width="8" height="70" rx="2" fill={DEEP} />
      <rect x="340" y="352" width="162" height="26" rx="3" fill={DEEP} />
      <rect x="404" y="361" width="34" height="5" rx="2.5" fill={EM} opacity="0.7" />
      <rect x="330" y="330" width="182" height="12" rx="4" fill={EM} />

      {/* measuring tape hanging over the table edge */}
      <Anim cls="tx-rock" origin="348px 334px" vars={{ "--a": "4deg", "--d": "2.6s" }}>
        <path d="M340 332 Q334 360 346 392 L356 390 Q346 360 352 332 Z" fill={TAPE} />
        {[344, 352, 360, 368, 376, 384].map((y) => (
          <line key={y} x1={y < 368 ? 340 : 342} y1={y} x2={y < 368 ? 345 : 347} y2={y} stroke="#8A5A00" strokeWidth="1" />
        ))}
      </Anim>

      {/* sewing machine (from the app's workshop, 1.2x) */}
      <g transform="matrix(1.2 0 0 1.2 66 138)">
        <path d="M226 144 L292 144 L298 152 L220 152 Z" fill={MINT} />
        <path d="M232 148 L290 148" stroke={DEEP} strokeWidth="1" strokeDasharray="3 2" />
        <rect x="248" y="144" width="100" height="16" rx="4" fill={PAPER} />
        <path d="M318 144 L318 86 Q318 76 308 76 L262 76 Q254 76 254 84 L254 104 L276 104 L276 96 L300 96 L300 144 Z" fill={PAPER} />
        <rect x="254" y="100" width="22" height="18" rx="3" fill={PAPER} />
        <rect x="262" y="84" width="40" height="4" rx="2" fill={EM} />
        <rect x="304" y="118" width="10" height="16" rx="2" fill={EM} />
        <path d="M292 62 C 280 50, 266 66, 266 100" stroke={MINT} strokeWidth="1" fill="none" />
      </g>
      <Anim cls="tx-spin" origin="416.4px 219.6px" vars={{ "--d": "2.6s" }}>
        <g transform="matrix(1.2 0 0 1.2 66 138)">
          <rect x="284" y="62" width="16" height="12" rx="2" fill={EM} />
          <rect x="282" y="60" width="20" height="3" rx="1.5" fill={DEEP} />
          <rect x="282" y="73" width="20" height="3" rx="1.5" fill={DEEP} />
        </g>
      </Anim>
      <Anim cls="tx-spin" origin="457.2px 262.8px" vars={{ "--d": "1.8s" }}>
        <g transform="matrix(1.2 0 0 1.2 66 138)">
          <circle cx="326" cy="104" r="13" fill={EM} />
          <circle cx="326" cy="104" r="4" fill={PAPER} />
          <line x1="326" y1="92" x2="326" y2="116" stroke={DEEP} strokeWidth="1.4" />
          <line x1="314" y1="104" x2="338" y2="104" stroke={DEEP} strokeWidth="1.4" />
        </g>
      </Anim>
      <Anim cls="tx-needle">
        <g transform="matrix(1.2 0 0 1.2 66 138)">
          <rect x="263.5" y="116" width="3" height="22" rx="1" fill={SAND} />
          <rect x="262" y="116" width="6" height="4" rx="1" fill={INK} opacity="0.5" />
        </g>
      </Anim>

      {/* pin cushion + scissors on the table */}
      <path d="M484 330 Q484 314 497 314 Q510 314 510 330 Z" fill={GOLD} />
      <line x1="491" y1="317" x2="488" y2="306" stroke={PAPER} strokeWidth="1.4" />
      <circle cx="488" cy="306" r="2.4" fill={MINT} />
      <line x1="502" y1="317" x2="506" y2="307" stroke={PAPER} strokeWidth="1.4" />
      <circle cx="506" cy="307" r="2.4" fill={PAPER} />

      </g>

      {/* floating buttons + sparkles */}
      <g data-pop>
      <Anim cls="tx-float" vars={{ "--d": "3.6s" }}>
        <Btn x={234} y={150} r={9} c={GOLD} hole={DEEP} />
      </Anim>
      <Anim cls="tx-float" vars={{ "--d": "4.2s", "--dl": "-2s" }}>
        <Btn x={352} y={96} r={7} c={MINT} hole={DEEP} />
      </Anim>
      <Anim cls="tx-float" vars={{ "--d": "3.9s", "--dl": "-1s" }}>
        <Btn x={238} y={300} r={6} c={PAPER} hole={DEEP} />
      </Anim>
      <Star x={214} y={70} s={1.1} c={MINT} />
      <Star x={470} y={70} s={0.9} c={TAPE} d="2.6s" dl="-1s" />
      <Star x={30} y={70} s={0.7} c={PAPER} d="1.9s" dl="-0.5s" />
      <Star x={512} y={260} s={0.7} c={MINT} d="2.4s" dl="-1.6s" />
      </g>
    </svg>
  );
}

/** Security: a shield with a lock, the shop's records orbiting inside a dashed ring. Sits on the dark emerald. */
export function SecureScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 380" className={className} role="img" aria-label="Illustration of a safe with a shield, protecting the shop's clients, measurements, orders and payments">
      <circle cx="200" cy="186" r="176" fill={EM} opacity="0.1" />
      <circle cx="200" cy="186" r="124" fill={EM} opacity="0.12" />
      <ellipse cx="200" cy="356" rx="130" ry="10" fill="#000" opacity="0.25" />

      {/* orbit with the shop's records */}
      <Anim cls="tx-spin" origin="200px 186px" vars={{ "--d": "36s" }}>
        <circle cx="200" cy="186" r="150" fill="none" stroke={MINT} strokeWidth="1.8" strokeDasharray="2 10" strokeLinecap="round" opacity="0.5" />
        {/* client */}
        <g>
          <circle cx="200" cy="36" r="22" fill={PAPER} />
          <circle cx="200" cy="31" r="6" fill={P} />
          <path d="M189 46 Q200 34 211 46 Z" fill={P} />
        </g>
        {/* tape / measurements */}
        <g>
          <circle cx="350" cy="186" r="22" fill={TAPE} />
          <circle cx="350" cy="186" r="9" fill="#FFF6D8" />
          <path d="M362 196 L374 206" stroke="#C98A0E" strokeWidth="5" strokeLinecap="round" />
        </g>
        {/* order slip */}
        <g>
          <circle cx="200" cy="336" r="22" fill={MINT} />
          <rect x="191" y="324" width="18" height="24" rx="3" fill={PAPER} />
          <rect x="195" y="330" width="10" height="2.5" rx="1" fill={P} />
          <rect x="195" y="336" width="7" height="2.5" rx="1" fill={SAND} />
          <rect x="195" y="342" width="10" height="2.5" rx="1" fill={SAND} />
        </g>
        {/* coins */}
        <g>
          <circle cx="50" cy="186" r="22" fill={GOLD} />
          <ellipse cx="50" cy="192" rx="10" ry="4" fill="#8A5A00" />
          <ellipse cx="50" cy="189" rx="10" ry="4" fill={TAPE} />
          <ellipse cx="50" cy="183" rx="10" ry="4" fill="#8A5A00" />
          <ellipse cx="50" cy="180" rx="10" ry="4" fill={TAPE} />
        </g>
      </Anim>

      {/* safe */}
      <Anim cls="tx-float" vars={{ "--d": "5s" }}>
        <rect x="118" y="112" width="164" height="168" rx="22" fill={P} />
        <rect x="118" y="112" width="164" height="168" rx="22" fill={DEEP} opacity="0.35" />
        <rect x="130" y="124" width="140" height="144" rx="14" fill={P} />
        <rect x="134" y="276" width="20" height="10" rx="3" fill={DEEP} />
        <rect x="246" y="276" width="20" height="10" rx="3" fill={DEEP} />
        <rect x="262" y="156" width="10" height="26" rx="5" fill={SAND} />
        <rect x="262" y="210" width="10" height="26" rx="5" fill={SAND} />
        {/* shield on the door */}
        <path d="M200 140 L242 156 Q244 216 200 248 Q156 216 158 156 Z" fill={PAPER} />
        <path d="M200 140 L242 156 Q244 216 200 248 Z" fill={SAND} />
        {/* dial */}
        <Anim cls="tx-spin" origin="200px 192px" vars={{ "--d": "8s" }}>
          <circle cx="200" cy="192" r="22" fill={TAPE} />
          <circle cx="200" cy="192" r="8" fill="#8A5A00" />
          {[0, 60, 120, 180, 240, 300].map((a) => {
            const r = (a * Math.PI) / 180;
            return <circle key={a} cx={200 + 15 * Math.cos(r)} cy={192 + 15 * Math.sin(r)} r="2" fill="#8A5A00" />;
          })}
        </Anim>
      </Anim>
      <g className="tx-pulse">
        <circle cx="280" cy="122" r="20" fill={MINT} />
        <path d="M270 122 L277 129 L290 115" stroke={HERO} strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Star x={92} y={66} s={0.8} c={TAPE} />
      <Star x={326} y={316} s={0.7} c={MINT} d="2.6s" dl="-1s" />
      <Star x={338} y={58} s={0.6} c={PAPER} d="2s" dl="-0.4s" />
    </svg>
  );
}

/** Languages: a phone whose greeting changes language, with speech bubbles in six scripts around it. */
export function LanguageScene({ className = "" }: { className?: string }) {
  const bubbles = [
    { x: 18, y: 34, t: "Hello", bg: PAPER, fg: P, dl: "0s" },
    { x: 262, y: 22, t: "سلام", bg: GOLD, fg: "#fff", dl: "-1.1s" },
    { x: 6, y: 150, t: "नमस्ते", bg: MINT, fg: HERO, dl: "-2s" },
    { x: 274, y: 140, t: "مرحبا", bg: PAPER, fg: P, dl: "-0.6s" },
    { x: 34, y: 254, t: "হ্যালো", bg: EM, fg: "#fff", dl: "-1.6s" },
    { x: 250, y: 252, t: "Merhaba", bg: SAND, fg: HERO, dl: "-2.4s" },
  ];
  return (
    <svg viewBox="0 0 360 320" className={className} role="img" aria-label="Illustration of the app in English, Urdu, Hindi, Arabic, Bangla and Turkish">
      <circle cx="180" cy="160" r="150" fill={EM} opacity="0.12" />
      <circle cx="180" cy="160" r="104" fill={EM} opacity="0.12" />
      <Anim cls="tx-spin" origin="180px 160px" vars={{ "--d": "60s" }}>
        <circle cx="180" cy="160" r="128" fill="none" stroke={MINT} strokeWidth="1.6" strokeDasharray="2 10" strokeLinecap="round" opacity="0.45" />
      </Anim>
      <ellipse cx="180" cy="304" rx="70" ry="7" fill="#000" opacity="0.25" />

      {/* phone */}
      <Anim cls="tx-float" vars={{ "--d": "5s" }}>
        <rect x="128" y="50" width="104" height="216" rx="20" fill="#0E1110" />
        <rect x="134" y="56" width="92" height="204" rx="15" fill={PAPER} />
        <path d="M134 71 Q134 56 149 56 L211 56 Q226 56 226 71 L226 86 L134 86 Z" fill={HERO} />
        <rect x="144" y="66" width="40" height="5" rx="2.5" fill="#fff" />
        <rect x="144" y="75" width="24" height="4" rx="2" fill="#fff" opacity="0.5" />
        {/* language chips like the app */}
        {[
          [142, 98, P, "#fff", "EN"],
          [176, 98, "#fff", INK, "اردو"],
          [142, 120, "#fff", INK, "हिं"],
          [176, 120, "#fff", INK, "عر"],
        ].map(([x, y, bg, fg, t]) => (
          <g key={t as string}>
            <rect x={x as number} y={y as number} width="30" height="16" rx="8" fill={bg as string} />
            <text x={(x as number) + 15} y={(y as number) + 11.5} textAnchor="middle" fontSize="8" fontWeight="700" fill={fg as string}>
              {t as string}
            </text>
          </g>
        ))}
        <rect x="142" y="146" width="76" height="40" rx="8" fill="#fff" />
        <rect x="150" y="154" width="40" height="5" rx="2.5" fill={INK} opacity="0.85" />
        <rect x="150" y="164" width="56" height="4" rx="2" fill={SAND} />
        <rect x="150" y="173" width="30" height="4" rx="2" fill={SAND} />
        <rect x="142" y="194" width="76" height="18" rx="6" fill={P} />
        <rect x="164" y="201" width="32" height="4" rx="2" fill="#fff" />
        <rect x="142" y="220" width="36" height="30" rx="6" fill="#fff" />
        <rect x="182" y="220" width="36" height="30" rx="6" fill="#fff" />
        <text x="160" y="240" textAnchor="middle" fontSize="9" fontWeight="800" fill={P}>
          Rs
        </text>
        <text x="200" y="240" textAnchor="middle" fontSize="9" fontWeight="800" fill={GOLD}>
          $
        </text>
      </Anim>

      {bubbles.map((b) => (
        <Anim key={b.t} cls="tx-float" vars={{ "--d": "3.8s", "--dl": b.dl }}>
          <rect x={b.x} y={b.y} width="84" height="34" rx="12" fill={b.bg} />
          <path d={`M${b.x + (b.x > 180 ? 12 : 66)} ${b.y + 34} L${b.x + (b.x > 180 ? 8 : 72)} ${b.y + 44} L${b.x + (b.x > 180 ? 24 : 58)} ${b.y + 34} Z`} fill={b.bg} />
          <text x={b.x + 42} y={b.y + 22} textAnchor="middle" fontSize="13" fontWeight="700" fill={b.fg}>
            {b.t}
          </text>
        </Anim>
      ))}
      <Star x={180} y={26} s={0.8} c={TAPE} />
      <Star x={334} y={110} s={0.6} c={MINT} d="2.6s" dl="-1s" />
    </svg>
  );
}

/** CTA: the app on a phone, with a kurta, a tape roll, a PDF and coins floating around it. Sits on the emerald card. */
export function AppScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 440 360" className={className} role="img" aria-label="Illustration of the TailorX app on a phone with a kurta, a measuring tape, a PDF and coins">
      <circle cx="220" cy="180" r="158" fill="#fff" opacity="0.07" />
      <Anim cls="tx-spin" origin="220px 180px" vars={{ "--d": "70s" }}>
        <circle cx="220" cy="180" r="176" fill="none" stroke={MINT} strokeWidth="1.6" strokeDasharray="2 11" strokeLinecap="round" opacity="0.5" />
      </Anim>
      <ellipse cx="220" cy="336" rx="120" ry="10" fill="#000" opacity="0.18" />

      {/* phone */}
      <Anim cls="tx-float" vars={{ "--d": "5s" }}>
        <rect x="156" y="44" width="128" height="262" rx="22" fill="#0E1110" />
        <rect x="163" y="51" width="114" height="248" rx="16" fill={PAPER} />
        <path d="M163 67 Q163 51 179 51 L261 51 Q277 51 277 67 L277 88 L163 88 Z" fill={HERO} />
        <rect x="174" y="62" width="14" height="14" rx="4" fill="#ffffff" opacity="0.14" />
        <rect x="194" y="63" width="44" height="6" rx="3" fill="#fff" />
        <rect x="194" y="73" width="28" height="4" rx="2" fill="#fff" opacity="0.5" />
        <rect x="173" y="98" width="62" height="9" rx="4.5" fill={INK} />
        <rect x="173" y="111" width="44" height="5" rx="2.5" fill={SAND} />
        {[
          [173, 124, P],
          [227, 124, EM],
        ].map(([x, y, c]) => (
          <g key={x as number}>
            <rect x={x as number} y={y as number} width="46" height="34" rx="6" fill="#fff" />
            <rect x={(x as number) + 6} y={(y as number) + 6} width="10" height="2.5" rx="1.25" fill={c as string} />
            <rect x={(x as number) + 6} y={(y as number) + 13} width="22" height="7" rx="3" fill={INK} />
            <rect x={(x as number) + 6} y={(y as number) + 24} width="28" height="4" rx="2" fill={SAND} />
          </g>
        ))}
        <rect x="173" y="166" width="100" height="22" rx="6" fill={P} />
        <rect x="202" y="174" width="42" height="6" rx="3" fill="#fff" />
        <rect x="173" y="196" width="100" height="78" rx="8" fill="#fff" />
        {[22, 34, 18, 44, 30, 52, 36].map((h, i) => (
          <rect key={i} x={182 + i * 12.5} y={264 - h} width="7" height={h} rx="2.5" fill={i === 5 ? EM : P} />
        ))}
        <rect x="203" y="290" width="34" height="3" rx="1.5" fill={INK} opacity="0.25" />
      </Anim>
      <g className="tx-pulse">
        <circle cx="284" cy="62" r="17" fill={MINT} />
        <path d="M276 62 L282 68 L293 56" stroke={HERO} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* kurta on a hanger */}
      <Anim cls="tx-rock" origin="84px 40px" vars={{ "--a": "5deg", "--d": "3s" }}>
        <path d="M84 40 Q90 46 84 52" stroke={SAND} strokeWidth="2.2" fill="none" />
        <path d="M60 66 L84 52 L108 66" stroke={SAND} strokeWidth="2.6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M62 66 L76 66 Q84 77 92 66 L106 66 L113 104 L104 106 L103 88 L104 168 L64 168 L65 88 L64 106 L55 104 Z" fill={SAND} />
        <path d="M84 75 L84 116" stroke={INK} strokeWidth="1.2" opacity="0.3" />
        {[86, 96, 106].map((y) => (
          <circle key={y} cx="84" cy={y} r="1.8" fill={GOLD} />
        ))}
        <path d="M67 160 L101 160" stroke={GOLD} strokeWidth="1.4" strokeDasharray="3 2.5" />
      </Anim>

      {/* tape roll */}
      <Anim cls="tx-spin" origin="362px 104px" vars={{ "--d": "6s" }}>
        <circle cx="362" cy="104" r="34" fill={TAPE} />
        <circle cx="362" cy="104" r="34" fill="none" stroke="#C98A0E" strokeWidth="3" />
        {[0, 120, 240].map((a) => {
          const r = (a * Math.PI) / 180;
          return <line key={a} x1={362 + 15 * Math.cos(r)} y1={104 + 15 * Math.sin(r)} x2={362 + 30 * Math.cos(r)} y2={104 + 30 * Math.sin(r)} stroke="#C98A0E" strokeWidth="3" strokeLinecap="round" />;
        })}
        <circle cx="362" cy="104" r="13" fill="#FFF6D8" stroke="#C98A0E" strokeWidth="3" />
      </Anim>
      <path d="M378 130 L424 130 L424 146 L356 146" fill="#FFF6D8" stroke="#C98A0E" strokeWidth="2.5" strokeLinejoin="round" />
      {[384, 392, 400, 408, 416].map((x, i) => (
        <line key={x} x1={x} y1="130" x2={x} y2={i % 2 ? 136 : 140} stroke="#8A5A00" strokeWidth="1.4" />
      ))}

      {/* PDF sheet */}
      <Anim cls="tx-float" vars={{ "--d": "4.2s", "--dl": "-1.5s" }}>
        <g transform="rotate(-8 82 252)">
          <rect x="40" y="200" width="84" height="108" rx="7" fill="#fff" />
          <rect x="40" y="200" width="84" height="22" rx="7" fill={HERO} />
          <rect x="40" y="214" width="84" height="8" fill={HERO} />
          <rect x="48" y="207" width="10" height="9" rx="2" fill={GOLD} />
          <rect x="62" y="209" width="30" height="5" rx="2.5" fill="#fff" opacity="0.85" />
          <path d="M52 236 L60 232 L68 236 L70 254 L66 254 L66 280 L54 280 L54 254 L50 254 Z" fill="none" stroke={INK} strokeWidth="1.2" opacity="0.6" />
          {[234, 242, 250, 258, 266, 274].map((y) => (
            <g key={y}>
              <rect x="80" y={y} width="24" height="4" rx="2" fill={SAND} />
              <rect x="108" y={y} width="8" height="4" rx="2" fill={INK} opacity="0.6" />
            </g>
          ))}
          <rect x="50" y="288" width="64" height="10" rx="5" fill="#DDEFE9" />
        </g>
      </Anim>

      {/* coins */}
      <Anim cls="tx-float" vars={{ "--d": "3.6s", "--dl": "-0.8s" }}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <ellipse cx="364" cy={292 - i * 10} rx="24" ry="8" fill="#B07F1C" />
            <ellipse cx="364" cy={288 - i * 10} rx="24" ry="8" fill={TAPE} />
          </g>
        ))}
        <text x="364" y="262" textAnchor="middle" fontSize="9" fontWeight="800" fill="#8A5A00">
          Rs
        </text>
      </Anim>

      <Anim cls="tx-float" vars={{ "--d": "4s", "--dl": "-2.4s" }}>
        <Btn x={128} y={40} r={9} c={GOLD} hole={DEEP} />
      </Anim>
      <Star x={316} y={30} s={1} c="#fff" />
      <Star x={30} y={180} s={0.8} c={MINT} d="2.6s" dl="-1s" />
      <Star x={420} y={220} s={0.8} c={TAPE} d="2s" dl="-0.6s" />
    </svg>
  );
}
