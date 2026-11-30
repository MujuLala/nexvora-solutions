import type React from "react";
/**
 * Six flat product illustrations, one per service. Neutral palette with a single
 * accent each, gentle looping motion (CSS keyframes in globals.css).
 */
const C = { s1: "#1f1f21", s2: "#2a2a2d", s3: "#38383c", mute: "#5a5a60", soft: "#8d8d93", light: "#b9b9bf", acc: "#F5ED00" };

const Frame = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 400 400" className="size-full" role="img" aria-hidden>
    {children}
  </svg>
);

export function SceneWeb() {
  return (
    <Frame>
      <g className="anim-float">
        <rect x="50" y="84" width="300" height="232" rx="18" fill={C.s1} />
        <rect x="50" y="84" width="300" height="34" rx="18" fill={C.s2} />
        <rect x="50" y="102" width="300" height="16" fill={C.s2} />
        {[68, 82, 96].map((x, i) => (
          <circle key={x} cx={x} cy="101" r="4" fill={i === 0 ? C.acc : C.s3} />
        ))}
        <rect x="124" y="94" width="150" height="14" rx="7" fill={C.s1} />
        {/* hero */}
        <rect x="70" y="136" width="120" height="12" rx="6" fill={C.light} />
        <rect x="70" y="156" width="90" height="12" rx="6" fill={C.mute} />
        <rect x="70" y="182" width="104" height="9" rx="4.5" fill={C.s3} />
        <rect x="70" y="198" width="84" height="9" rx="4.5" fill={C.s3} />
        <rect x="70" y="220" width="64" height="24" rx="12" fill={C.light} />
        <rect x="212" y="134" width="118" height="110" rx="14" fill={C.s3} />
        <path d="M212 220 L252 184 L282 210 L306 190 L330 214 V230 a14 14 0 0 1 -14 14 H226 a14 14 0 0 1 -14 -14Z" fill={C.mute} />
        <circle cx="300" cy="162" r="10" fill={C.soft} />
        {/* cards */}
        {[70, 160, 250].map((x) => (
          <g key={x}>
            <rect x={x} y="262" width="80" height="38" rx="10" fill={C.s2} />
            <rect x={x + 10} y="272" width="34" height="7" rx="3.5" fill={C.soft} />
            <rect x={x + 10} y="285" width="52" height="6" rx="3" fill={C.s3} />
          </g>
        ))}
      </g>
      {/* speed badge */}
      <g className="anim-float" style={{ animationDelay: "-2s" }}>
        <circle cx="338" cy="104" r="30" fill={C.light} />
        <text x="338" y="110" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0a0a0a">
          100
        </text>
        <circle cx="338" cy="104" r="30" fill="none" stroke={C.acc} strokeWidth="3" strokeDasharray="14 10" className="anim-spin-slow" style={{ transformOrigin: "338px 104px" }} />
      </g>
    </Frame>
  );
}

export function SceneApp() {
  const bars = [46, 70, 54, 88, 64, 96, 78];
  return (
    <Frame>
      <g className="anim-float">
        <rect x="44" y="80" width="312" height="240" rx="18" fill={C.s1} />
        <rect x="44" y="80" width="62" height="240" rx="18" fill={C.s2} />
        <rect x="88" y="80" width="18" height="240" fill={C.s2} />
        {[108, 138, 168, 198].map((y, i) => (
          <rect key={y} x="58" y={y} width="34" height="16" rx="8" fill={i === 0 ? C.light : C.s3} />
        ))}
        {/* stat cards */}
        {[122, 196, 270].map((x, i) => (
          <g key={x}>
            <rect x={x} y="98" width="66" height="50" rx="12" fill={C.s2} />
            <rect x={x + 10} y="108" width="26" height="6" rx="3" fill={C.mute} />
            <rect x={x + 10} y="122" width="40" height="12" rx="4" fill={i === 1 ? C.light : C.soft} />
          </g>
        ))}
        {/* chart */}
        <rect x="122" y="162" width="214" height="138" rx="14" fill={C.s2} />
        {bars.map((h, i) => (
          <rect key={i} x={138 + i * 28} y={286 - h} width="16" height={h} rx="5" fill={i === 5 ? C.acc : C.s3} className="anim-bar" style={{ animationDelay: `${i * 0.25}s` }} />
        ))}
        <path d="M138 252 C 170 232, 190 262, 222 224 S 290 214, 322 190" fill="none" stroke={C.light} strokeWidth="3" strokeLinecap="round" strokeDasharray="6 8" className="anim-flow" />
      </g>
      <g className="anim-float" style={{ animationDelay: "-1.5s" }}>
        <rect x="262" y="56" width="104" height="40" rx="20" fill={C.light} />
        <circle cx="284" cy="76" r="8" fill={C.acc} />
        <rect x="300" y="68" width="52" height="7" rx="3.5" fill="#0a0a0a" />
        <rect x="300" y="80" width="34" height="6" rx="3" fill={C.mute} />
      </g>
    </Frame>
  );
}

export function SceneCms() {
  return (
    <Frame>
      <g className="anim-float">
        <rect x="44" y="76" width="312" height="248" rx="18" fill={C.s1} />
        {/* block list */}
        <rect x="60" y="94" width="120" height="212" rx="14" fill={C.s2} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x="72" y={106 + i * 48} width="96" height="38" rx="10" fill={i === 1 ? C.light : C.s3} />
            {[0, 1].map((d) => (
              <circle key={d} cx="82" cy={119 + i * 48 + d * 12} r="2.4" fill={i === 1 ? C.mute : C.soft} />
            ))}
            <rect x="94" y={116 + i * 48} width="56" height="7" rx="3.5" fill={i === 1 ? "#0a0a0a" : C.soft} />
            <rect x="94" y={129 + i * 48} width="38" height="6" rx="3" fill={i === 1 ? C.mute : C.mute} />
          </g>
        ))}
        {/* editor */}
        <rect x="194" y="94" width="148" height="212" rx="14" fill={C.s2} />
        <rect x="208" y="110" width="84" height="12" rx="6" fill={C.light} />
        {[138, 152, 166].map((y, i) => (
          <rect key={y} x="208" y={y} width={118 - i * 18} height="7" rx="3.5" fill={C.s3} />
        ))}
        <rect x="208" y="190" width="118" height="62" rx="10" fill={C.s3} />
        <path d="M208 244 L236 218 L258 236 L280 220 L326 250 V252 H208Z" fill={C.mute} />
        <rect x="208" y="266" width="70" height="26" rx="13" fill={C.acc} className="anim-float" />
        <text x="243" y="283" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0a0a0a">
          Publish
        </text>
      </g>
      <g className="anim-float" style={{ animationDelay: "-2s" }}>
        <rect x="270" y="52" width="92" height="34" rx="17" fill={C.light} />
        <rect x="284" y="64" width="50" height="7" rx="3.5" fill="#0a0a0a" />
        <circle cx="346" cy="69" r="5" fill={C.acc} />
      </g>
    </Frame>
  );
}

export function SceneMarketing() {
  return (
    <Frame>
      <g className="anim-float">
        {/* funnel */}
        <path d="M60 96 H250 L218 150 H92Z" fill={C.s3} />
        <path d="M96 158 H214 L194 208 H116Z" fill={C.mute} />
        <path d="M120 216 H190 L178 262 H132Z" fill={C.light} />
        <rect x="140" y="270" width="30" height="34" rx="8" fill={C.acc} />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={100 + i * 26} cy="84" r="5" fill={C.soft} className="anim-float" style={{ animationDelay: `${i * -0.7}s` }} />
        ))}
      </g>
      {/* result card */}
      <g className="anim-float" style={{ animationDelay: "-1.4s" }}>
        <rect x="248" y="150" width="112" height="140" rx="16" fill={C.s2} />
        <rect x="262" y="166" width="50" height="7" rx="3.5" fill={C.mute} />
        <rect x="262" y="180" width="76" height="14" rx="5" fill={C.light} />
        {[26, 40, 34, 56, 70].map((h, i) => (
          <rect key={i} x={264 + i * 18} y={272 - h} width="11" height={h} rx="4" fill={i === 4 ? C.acc : C.s3} className="anim-bar" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
      </g>
      <g className="anim-float" style={{ animationDelay: "-3s" }}>
        <rect x="270" y="82" width="90" height="38" rx="19" fill={C.light} />
        <circle cx="291" cy="101" r="8" fill="#0a0a0a" />
        <rect x="306" y="94" width="42" height="7" rx="3.5" fill="#0a0a0a" />
        <rect x="306" y="105" width="28" height="6" rx="3" fill={C.mute} />
      </g>
    </Frame>
  );
}

export function SceneUx() {
  return (
    <Frame>
      <g className="anim-float">
        {/* artboards */}
        <rect x="52" y="96" width="120" height="208" rx="16" fill={C.s2} />
        <rect x="66" y="112" width="92" height="52" rx="10" fill={C.s3} />
        <rect x="66" y="176" width="64" height="9" rx="4.5" fill={C.light} />
        <rect x="66" y="193" width="92" height="7" rx="3.5" fill={C.mute} />
        <rect x="66" y="207" width="76" height="7" rx="3.5" fill={C.mute} />
        <rect x="66" y="240" width="92" height="26" rx="13" fill={C.light} />
        <rect x="200" y="96" width="148" height="100" rx="16" fill={C.s2} />
        <rect x="214" y="110" width="50" height="50" rx="10" fill={C.s3} />
        <rect x="274" y="112" width="60" height="9" rx="4.5" fill={C.light} />
        <rect x="274" y="128" width="46" height="7" rx="3.5" fill={C.mute} />
        <rect x="214" y="170" width="120" height="10" rx="5" fill={C.s3} />
        {/* bezier */}
        <path d="M204 296 C 232 214, 304 214, 340 296" fill="none" stroke={C.light} strokeWidth="3" strokeLinecap="round" />
        <path d="M204 296 L 232 222 M340 296 L 304 222" stroke={C.mute} strokeWidth="2" />
        {[[204, 296], [340, 296]].map(([x, y]) => (
          <rect key={x} x={x! - 6} y={y! - 6} width="12" height="12" rx="3" fill={C.light} />
        ))}
        {[[232, 222], [304, 222]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="6" fill={C.acc} />
        ))}
      </g>
      {/* swatches */}
      <g className="anim-float" style={{ animationDelay: "-2s" }}>
        <rect x="64" y="52" width="118" height="36" rx="18" fill={C.light} />
        {[C.acc, "#0a0a0a", C.mute, C.s3].map((c, i) => (
          <circle key={i} cx={84 + i * 26} cy="70" r="9" fill={c} />
        ))}
      </g>
      {/* cursor */}
      <g className="anim-cursor">
        <path d="M290 250 L290 290 L301 280 L309 298 L317 294 L309 277 L324 277Z" fill={C.light} stroke="#0a0a0a" strokeWidth="2" strokeLinejoin="round" />
      </g>
    </Frame>
  );
}

export function SceneSeo() {
  return (
    <Frame>
      <g className="anim-float">
        <rect x="48" y="70" width="304" height="260" rx="18" fill={C.s1} />
        {/* search */}
        <rect x="68" y="90" width="264" height="36" rx="18" fill={C.s2} />
        <circle cx="90" cy="108" r="7" fill="none" stroke={C.soft} strokeWidth="2.4" />
        <path d="M95 113 L102 120" stroke={C.soft} strokeWidth="2.4" strokeLinecap="round" />
        <rect x="112" y="104" width="96" height="8" rx="4" fill={C.light} />
        {/* results */}
        <rect x="68" y="140" width="264" height="58" rx="14" fill={C.light} />
        <circle cx="94" cy="169" r="14" fill={C.acc} />
        <text x="94" y="174" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0a0a0a">
          1
        </text>
        <rect x="120" y="156" width="120" height="9" rx="4.5" fill="#0a0a0a" />
        <rect x="120" y="172" width="180" height="7" rx="3.5" fill={C.soft} />
        <rect x="120" y="184" width="140" height="7" rx="3.5" fill={C.soft} />
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x="68" y={208 + i * 38} width="264" height="30" rx="12" fill={C.s2} />
            <rect x="84" y={218 + i * 38} width="100" height="7" rx="3.5" fill={C.mute} />
            <rect x="84" y={229 + i * 38} width="150" height="5" rx="2.5" fill={C.s3} />
          </g>
        ))}
      </g>
      <g className="anim-float" style={{ animationDelay: "-1.6s" }}>
        <rect x="236" y="262" width="124" height="88" rx="16" fill={C.s2} />
        <path d="M250 332 L276 308 L296 320 L318 290 L346 280" fill="none" stroke={C.light} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 8" className="anim-flow" />
        <circle cx="346" cy="280" r="6" fill={C.acc} />
        <rect x="250" y="274" width="48" height="7" rx="3.5" fill={C.mute} />
      </g>
    </Frame>
  );
}

export const SCENES = [SceneWeb, SceneApp, SceneCms, SceneMarketing, SceneUx, SceneSeo];
