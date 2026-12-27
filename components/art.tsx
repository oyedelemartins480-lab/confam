/** Confam's illustrations. One style: flat colour, thick rounded ink outlines. */
export const C = {
  ink: "#16213a", sun: "#ffc31f", amber: "#f2ab00", white: "#ffffff", sky: "#d9eafc", blue: "#2f5fc4",
  green: "#12834e", red: "#d13a2b", pink: "#e8568f", orange: "#ff7f3f", wood: "#d08a4c", brown: "#8a5433", deep: "#6d3f27",
};
const line = { stroke: C.ink, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Limb({ d, color, w = 24 }: { d: string; color: string; w?: number }) {
  const p = { d, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return <><path {...p} stroke={C.ink} strokeWidth={w + 10} /><path {...p} stroke={color} strokeWidth={w} /></>;
}

const petals = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  return [50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a)].map((n) => n.toFixed(2));
});
const GLYPH = {
  verified: "M32 51l12 12 24-26", rejected: "M36 36l28 28M64 36L36 64", caution: "M50 29v26M50 69v.5",
  wait: "M50 32v20l12 8", unknown: "M39 40c0-15 24-14 22 1-1 8-11 8-11 17M50 71v.5",
} as const;
export type Tone = keyof typeof GLYPH;

/** The scalloped seal: Confam's logo and its verdict mark. */
export function Seal({ tone = "verified", fill, mark = "#fff", className }: { tone?: Tone; fill?: string; mark?: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <g fill={fill ?? "currentColor"}>{petals.map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="12" />)}<circle cx="50" cy="50" r="38" /></g>
      <path d={GLYPH[tone]} fill="none" stroke={mark} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Trader() {
  return (
    <g>
      <path d="M140 430c0-52 24-78 75-78s75 26 75 78z" fill={C.blue} {...line} />
      {[[172, 392], [200, 408], [232, 392], [258, 410], [186, 370], [246, 370], [216, 382]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill={C.sun} />)}
      <path d="M200 322v32c4 12 26 12 30 0v-32z" fill={C.deep} {...line} />
      <circle cx="177" cy="297" r="8" fill={C.brown} {...line} /><circle cx="253" cy="297" r="8" fill={C.brown} {...line} />
      <path d="M179 280c0-26 14-38 36-38s36 12 36 38v18c0 24-16 40-36 40s-36-16-36-40z" fill={C.brown} {...line} />
      <circle cx="176" cy="312" r="5" fill={C.sun} {...line} strokeWidth={3} /><circle cx="254" cy="312" r="5" fill={C.sun} {...line} strokeWidth={3} />
      {/* gele */}
      <path d="M172 276c-24-14-34-42-16-58 12-10 26-4 34 4 4-20 36-26 48-8 12-12 38-8 42 12 4 22-10 42-24 50-26-14-58-14-84 0z" fill={C.pink} {...line} />
      <path d="M190 222c4 16 2 30-6 42M238 214c-10 12-12 28-8 44M212 232c-2 8-2 16 0 24" fill="none" {...line} strokeWidth={4} />
      {/* face: one raised brow */}
      <circle cx="202" cy="296" r="4" fill={C.ink} /><circle cx="232" cy="296" r="4" fill={C.ink} />
      <path d="M194 284c4-3 10-3 14-1M225 278c5-5 11-5 15-1M208 320c6 3 13 2 18-3" fill="none" {...line} strokeWidth={4} />
    </g>
  );
}

const TraderArm = () => (
    <>
      <Limb d="M270 388c22 20 44 12 50-14" color={C.blue} w={26} />
      <g transform="rotate(12 326 336)"><rect x="304" y="298" width="42" height="74" rx="9" fill={C.ink} /><rect x="310" y="306" width="30" height="56" rx="4" fill={C.sun} /></g>
      <Limb d="M320 372c2-6 4-10 6-14" color={C.brown} w={16} />
    </>
);

/** Just the trader, for the checker page. */
export function TraderBust({ className }: { className?: string }) {
  return <svg viewBox="130 198 232 222" className={className} aria-hidden><Trader /><TraderArm /></svg>;
}

function Skyline({ color }: { color: string }) {
  return (
    <g fill={color}>
      <path d="M-20 520V372h54v-46h44v46h30v148zM420 520V400h40v-40h36v40h30v120z" />
      <path d="M592 90h12l10 430h-32z" />
      <path d="M430 418h270v14H430z" />
      <g stroke={color} strokeWidth="4">
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M598 ${110 + i * 34}L${440 + i * 30} 420M598 ${110 + i * 34}L${756 - i * 30} 420`} />)}
      </g>
    </g>
  );
}

export function MarketScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 680 525" className={className} role="img" aria-label="A market trader checks her phone while a customer holds up a payment screenshot.">
      <Skyline color={C.amber} />
      <path d="M-3000 522h6700" fill="none" {...line} strokeWidth={6} />
      {/* stall */}
      <path d="M62 180h316v230H62z" fill="#fff3d0" />
      <path d="M62 180v330M378 180v330" fill="none" {...line} strokeWidth={14} />
      <Trader />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const t = 70 + i * 50, b = 30 + i * 63.33;
        return <path key={i} d={`M${t} 104H${t + 50}L${b + 63.33} 176a31.7 24 0 0 1-63.33 0z`} fill={i % 2 ? C.white : C.green} {...line} />;
      })}
      {/* counter */}
      <path d="M44 424h352v98H44z" fill={C.wood} {...line} />
      <path d="M32 406h376v22H32z" fill="#e9a666" {...line} />
      <path d="M44 474h352" fill="none" stroke={C.ink} strokeOpacity=".25" strokeWidth="4" />
      <g transform="rotate(-3 220 474)">
        <path d="M122 444h196v56H122z" fill={C.white} {...line} />
        <text x="220" y="481" textAnchor="middle" fontSize="24" fontWeight="900" fill={C.ink}>We take USDT</text>
      </g>
      {/* tomatoes and peppers */}
      <g {...line}>
        <circle cx="86" cy="368" r="15" fill={C.red} /><circle cx="116" cy="366" r="15" fill={C.red} /><circle cx="101" cy="348" r="15" fill={C.red} />
        <path d="M60 374h82l-10 32H70z" fill={C.sky} />
      </g>
      <path d="M82 356l4-6M113 353l4-6M98 335l4-6" fill="none" {...line} stroke={C.green} strokeWidth={5} />
      {/* her phone and arm */}
      <TraderArm />
      {/* customer */}
      <Limb d="M508 430l-6 78" color={C.blue} w={30} /><Limb d="M542 430l8 78" color={C.blue} w={30} />
      <path d="M482 520c0-14 34-14 34 0zM534 520c0-14 36-14 36 0z" fill={C.white} {...line} />
      <path d="M480 446V356c0-24 16-34 46-34s46 10 46 34v90z" fill={C.orange} {...line} />
      <path d="M512 300v26c4 10 22 10 26 0v-26z" fill={C.deep} {...line} />
      <circle cx="561" cy="270" r="8" fill={C.deep} {...line} />
      <path d="M490 254c0-24 12-36 34-36s36 12 36 36v18c0 24-14 38-34 38s-36-14-36-38z" fill={C.deep} {...line} />
      <path d="M487 252c-4-34 16-48 42-46 28 2 38 22 34 52-8-4-10-12-12-20-20 6-42 4-54-2-2 8-4 12-10 16z" fill={C.ink} {...line} />
      <circle cx="507" cy="266" r="4" fill={C.ink} /><circle cx="535" cy="266" r="4" fill={C.ink} />
      <path d="M506 286c8 10 22 10 28 0z" fill={C.white} {...line} strokeWidth={4} />
      <Limb d="M560 360c22 26 18 48-4 62" color={C.orange} w={24} />
      <Limb d="M494 354c-14 24-32 30-48 22" color={C.orange} w={24} />
      <g transform="rotate(-7 436 330)">
        <rect x="402" y="268" width="68" height="118" rx="13" fill={C.ink} /><rect x="409" y="278" width="54" height="96" rx="6" fill={C.white} />
        <circle cx="436" cy="306" r="15" fill={C.green} /><path d="M429 306l5 6 9-11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <text x="436" y="341" textAnchor="middle" fontSize="17" fontWeight="900" fill={C.ink}>Sent</text>
        <path d="M419 353h34M424 363h24" stroke={C.sky} strokeWidth="5" strokeLinecap="round" />
      </g>
      <Limb d="M452 380c-4-2-6-6-6-10" color={C.deep} w={16} />
      {/* speech */}
      <path d="M452 92h178a18 18 0 0 1 18 18v36a18 18 0 0 1-18 18h-66l-22 26 0-26h-90a18 18 0 0 1-18-18v-36a18 18 0 0 1 18-18z" fill={C.white} {...line} />
      <text x="541" y="137" textAnchor="middle" fontSize="25" fontWeight="800" fill={C.ink}>I don send am!</text>
      <path d="M132 14h208a18 18 0 0 1 18 18v36a18 18 0 0 1-18 18h-86l-20 24-6-24h-96a18 18 0 0 1-18-18V32a18 18 0 0 1 18-18z" fill={C.ink} />
      <text x="236" y="59" textAnchor="middle" fontSize="25" fontWeight="800" fill={C.white}>Make I check first.</text>
    </svg>
  );
}

/** A made-up receipt. It looks the same in every case, which is the point. */
export function ReceiptPhone({ className }: { className?: string }) {
  const row = (y: number, k: string, v: string) => (
    <g key={k} fontSize="15"><text x="38" y={y} fill="#5a6478" fontWeight="600">{k}</text><text x="242" y={y} textAnchor="end" fill={C.ink} fontWeight="800">{v}</text></g>
  );
  return (
    <svg viewBox="0 0 280 500" className={className} role="img" aria-label="Example payment screenshot showing 100 USDT sent.">
      <rect x="4" y="4" width="272" height="492" rx="40" fill={C.ink} className="phone-edge" />
      <rect x="16" y="18" width="248" height="464" rx="28" fill="#fff" />
      <rect x="106" y="28" width="68" height="14" rx="7" fill={C.ink} />
      <circle cx="140" cy="112" r="36" fill={C.green} /><path d="M124 113l11 12 22-25" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <text x="140" y="180" textAnchor="middle" fontSize="19" fontWeight="700" fill="#5a6478">Transfer successful</text>
      <text x="140" y="220" textAnchor="middle" fontSize="33" fontWeight="900" fill={C.ink}>100 USDT</text>
      <path d="M38 248h204" stroke="#c4cddb" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      {row(284, "To", "Your wallet")}{row(318, "Network", "Tron (TRC20)")}{row(352, "Status", "Completed")}{row(386, "ID", "81eb49…7a576a")}
      <rect x="38" y="416" width="204" height="42" rx="21" fill={C.sky} /><text x="140" y="443" textAnchor="middle" fontSize="16" fontWeight="800" fill={C.ink}>Share receipt</text>
    </svg>
  );
}

const frame = { viewBox: "0 0 320 240", "aria-hidden": true } as const;
export function StepWallet({ className }: { className?: string }) {
  return (
    <svg {...frame} className={className}>
      <path d="M58 88h190a18 18 0 0 1 18 18v88a18 18 0 0 1-18 18H70a24 24 0 0 1-24-24v-94c0 0 0-6 12-6z" fill={C.green} {...line} />
      <path d="M78 88V44l118-18 12 62z" fill={C.white} {...line} /><path d="M98 62l78-12" fill="none" {...line} stroke="#b9c6da" />
      <path d="M46 94c0-14 8-20 20-20h150v14" fill="none" {...line} />
      <path d="M216 130h62v42h-62a21 21 0 0 1 0-42z" fill={C.sun} {...line} /><circle cx="222" cy="151" r="6" fill={C.ink} />
      <text x="74" y="162" fontSize="30" fontWeight="900" fill="#fff">T…6t</text>
    </svg>
  );
}
export function StepScan({ className }: { className?: string }) {
  return (
    <svg {...frame} className={className}>
      <path d="M76 20h132v190l-16.500-12-16.500 12-16.500-12-16.500 12-16.500-12-16.500 12-16.500-12L76 210z" fill={C.white} {...line} />
      <circle cx="142" cy="56" r="17" fill={C.green} {...line} />
      <path d="M100 96h84M100 116h56" fill="none" {...line} stroke="#b9c6da" strokeWidth={8} />
      <path d="M94 142h96" fill="none" stroke={C.sun} strokeWidth="30" strokeLinecap="round" /><path d="M96 142h92" fill="none" {...line} strokeWidth={7} strokeDasharray="12 13" />
      <path d="M242 176l36 38" fill="none" {...line} strokeWidth={20} />
      <circle cx="212" cy="144" r="44" fill={C.sky} fillOpacity=".95" {...line} strokeWidth={8} />
      <text x="212" y="155" textAnchor="middle" fontSize="30" fontWeight="900" fill={C.ink}>81eb</text>
    </svg>
  );
}
export function StepChain({ className }: { className?: string }) {
  const cube = (x: number, y: number, top: string, l: string, r: string) => (
    <g transform={`translate(${x} ${y})`} {...line}><path d="M0 0l38-20 38 20-38 20z" fill={top} /><path d="M0 0l38 20v44L0 44z" fill={l} /><path d="M76 0L38 20v44l38-20z" fill={r} /></g>
  );
  return (
    <svg {...frame} className={className}>
      <path d="M86 156l38-20M200 112l38-20" fill="none" {...line} strokeWidth={14} />
      {cube(18, 146, C.sky, C.white, "#b9d6f5")}{cube(122, 104, "#ffe08a", C.sun, C.amber)}{cube(226, 62, C.sky, C.white, "#b9d6f5")}
      <g transform="translate(118 8) scale(.84)">{petals.map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="12" fill={C.green} />)}<circle cx="50" cy="50" r="38" fill={C.green} /><path d={GLYPH.verified} fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" /></g>
    </svg>
  );
}

export function DanfoScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 620 330" className={className} role="img" aria-label="A yellow Lagos danfo bus with the slogan Check am first.">
      <g stroke="#0b1326" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M40 262V104c0-26 16-42 42-42h322c30 0 50 10 70 36l44 62 44 12c16 4 24 16 24 32v58z" fill={C.sun} />
        <path d="M40 176h482l40 0c14 4 24 14 24 28v6H40z" fill="#0b1326" />
        <g fill={C.sky}><rect x="66" y="88" width="84" height="66" rx="10" /><rect x="166" y="88" width="84" height="66" rx="10" /><rect x="266" y="88" width="84" height="66" rx="10" /><path d="M368 88h40c18 0 32 8 44 24l28 42H368z" /></g>
        <path d="M358 66v194M258 214v46" fill="none" />
        {/* passengers */}
        <g><path d="M84 152c0-14 10-20 24-20s24 6 24 20z" fill={C.pink} /><circle cx="108" cy="118" r="15" fill={C.brown} /><path d="M184 152c0-14 10-20 24-20s24 6 24 20z" fill={C.green} /><circle cx="208" cy="118" r="15" fill={C.deep} /><path d="M388 152c0-14 10-20 24-20s26 6 26 20z" fill={C.orange} /><circle cx="414" cy="120" r="15" fill={C.brown} /></g>
        <rect x="100" y="40" width="190" height="22" rx="6" fill={C.wood} />
        <path d="M118 40c0-24 40-24 40 0zM168 40v-24h52v24z" fill={C.red} /><path d="M230 40c0-22 44-22 44 0z" fill={C.green} />
        <circle cx="574" cy="222" r="11" fill="#fff" /><path d="M30 262h566" strokeWidth="14" />
        {[138, 478].map((x) => <g key={x}><circle cx={x} cy="264" r="42" fill="#0b1326" stroke="#e8edf6" /><circle cx={x} cy="264" r="17" fill="#e8edf6" /></g>)}
      </g>
      <text x="214" y="203" textAnchor="middle" fontSize="25" fontWeight="900" fill={C.sun}>Check am first</text>
      <path d="M-60 309h740" stroke="#e8edf6" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

const small = { viewBox: "0 0 64 64", "aria-hidden": true } as const;
const t = { stroke: C.ink, strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const CaseArt = {
  real: <svg {...small}><circle cx="32" cy="32" r="24" fill={C.green} {...t} /><path d="M21 33l8 8 15-18" fill="none" {...t} stroke="#fff" strokeWidth={6} /></svg>,
  edited: <svg {...small}><path d="M10 8h32v46l-5-4-6 4-5-4-6 4-5-4-5 4z" fill="#fff" {...t} /><path d="M18 20h16M18 29h9" {...t} /><path d="M29 42l3-11 20-20 8 8-20 20z" fill={C.sun} {...t} /></svg>,
  borrowed: <svg {...small}><circle cx="17" cy="20" r="9" fill={C.brown} {...t} /><path d="M4 52c0-14 6-19 13-19s13 5 13 19z" fill={C.blue} {...t} /><circle cx="48" cy="20" r="9" fill={C.deep} {...t} /><path d="M35 52c0-14 6-19 13-19s12 5 12 19z" fill={C.orange} {...t} /><path d="M29 10c4-5 8-5 12-1M41 3v7h-7" fill="none" {...t} strokeWidth={3} /></svg>,
  token: <svg {...small}><circle cx="36" cy="34" r="23" fill={C.amber} {...t} /><circle cx="29" cy="30" r="23" fill={C.sun} {...t} /><path d="M22 25c1-9 15-9 14 0-1 6-7 5-7 11M29 43v.5" fill="none" {...t} strokeWidth={5} /></svg>,
  old: <svg {...small}><path d="M8 14h48v42H8z" fill="#fff" {...t} /><path d="M8 14h48v13H8z" fill={C.red} {...t} /><path d="M20 7v12M44 7v12" {...t} /><path d="M24 35l16 14M40 35L24 49" fill="none" {...t} strokeWidth={5} /></svg>,
};
