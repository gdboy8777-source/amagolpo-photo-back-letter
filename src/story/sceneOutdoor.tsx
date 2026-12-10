import type { SceneDef } from "../engine/types";
import { BananaPlant, Birds, Cloud, Hen, INK, Palm, Stool, Tree, TinRoof } from "../engine/furniture";
import { frand } from "../engine/math";
import { Door, Grass, Kolshi, Marigold, Shadow, Wall, Window, Plank } from "./art";

type Tone = "afternoon" | "morning" | "evening";
const TONES: Record<Tone, { sky0: string; sky1: string; ground0: string; ground1: string; wall: string; warm: string; dark: number; belt: string }> = {
  afternoon: { sky0: "#8fcbea", sky1: "#f4ecd0", ground0: "#cfae80", ground1: "#b9935f", wall: "#ecdfc2", warm: "rgba(255,232,160,0.12)", dark: 0.2, belt: "#98c06b" },
  morning: { sky0: "#a9d7e8", sky1: "#fbf0d3", ground0: "#d3b588", ground1: "#bd9a68", wall: "#efe3c9", warm: "rgba(255,226,170,0.10)", dark: 0.16, belt: "#a3c876" },
  evening: { sky0: "#e8a96a", sky1: "#f8dba0", ground0: "#c69a6a", ground1: "#a87c50", wall: "#e6cfa4", warm: "rgba(255,170,90,0.16)", dark: 0.28, belt: "#86a85a" },
};

/** Jamila & Harun's present-day home yard: tin-roofed veranda + limewashed wall on the right, neem & banana on the left. */
export function makeYard(id: string, tone: Tone = "afternoon"): SceneDef {
  const T = TONES[tone];
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    const sway = (p: number, a = 3) => Math.sin(f / 34 + p) * a;
    return (
      <g>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={T.sky0} /><stop offset="1" stopColor={T.sky1} /></linearGradient>
          <linearGradient id={`${id}-gr`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={T.ground0} /><stop offset="1" stopColor={T.ground1} /></linearGradient>
        </defs>
        <rect x={-500} y={-300} width={2920} height={1200} fill={`url(#${id}-sky)`} />
        <Cloud x={160} y={110} f={f} s={1.2} speed={0.08} />
        <Cloud x={820} y={70} f={f} s={0.9} speed={0.1} />
        <Birds f={f} y={170} n={3} speed={1.1} />
        {/* distant green belt */}
        <path d="M -500,560 Q 200,500 700,548 T 1500,530 T 2420,560 L 2420,820 L -500,820 Z" fill={T.belt} stroke={INK} strokeOpacity={0.35} strokeWidth={3} />
        <Palm x={560} y={700} h={470} f={f} ph={0.4} lean={26} />
        <Palm x={650} y={700} h={400} f={f} ph={1.8} lean={-22} />
        {/* neem tree (left-rear) */}
        <Tree x={230} y={770} s={1.55} f={f} ph={0.3} color="#4d8a46" />
        <BananaPlant x={420} y={790} s={1.25} f={f} ph={1} />
        <BananaPlant x={90} y={800} s={1.05} f={f} ph={2.2} />
        {/* bamboo fence behind the trees */}
        <g>
          {Array.from({ length: 22 }).map((_, i) => (
            <rect key={i} x={470 + i * 25} y={742 + (i % 3) * 2} width={13} height={68} rx={4} fill="#b99a5a" stroke={INK} strokeWidth={3.2} />
          ))}
          <rect x={462} y={760} width={560} height={8} fill="#9a7a42" stroke={INK} strokeWidth={2.6} />
          <rect x={462} y={788} width={560} height={8} fill="#9a7a42" stroke={INK} strokeWidth={2.6} />
        </g>
        {/* ───── house: limewashed brick wall with tin roof & veranda (right) ───── */}
        <g>
          <Wall x={1060} y={380} w={1000} h={430} base={T.wall} line="#8a6a48" seed="yh" patch="#a88a62" plinth="#9d7c58" plinthH={44} />
          {/* exposed brick where the lime has flaked off */}
          <g>
            <rect x={1090} y={640} width={110} height={90} fill="#b4573c" stroke={INK} strokeWidth={3} opacity={0.9} />
            {[0, 1, 2, 3, 4].map((r) => <line key={r} x1={1090} x2={1200} y1={658 + r * 18} y2={658 + r * 18} stroke="#e8c8a8" strokeWidth={2} />)}
          </g>
          <Window x={1140} y={470} w={140} h={150} sky="#2b2a33" shutter="#3f7f7a" glow={0.05} />
          <Door x={1440} y={452} w={150} h={348} wood="#6f4430" frame="#2f7f7a" />
          <Window x={1760} y={470} w={140} h={150} sky="#2b2a33" shutter="#3f7f7a" />
          <TinRoof x={1000} y={296} w={1100} h={120} slope={34} color="#b9aea4" />
          {/* veranda posts */}
          <rect x={1060} y={410} width={22} height={380} rx={6} fill="#b99a5a" stroke={INK} strokeWidth={5} />
          <rect x={1880} y={410} width={22} height={380} rx={6} fill="#b99a5a" stroke={INK} strokeWidth={5} />
          {/* dried gourd & chilli strings by the door */}
          <g transform={`translate(1640,452) rotate(${sway(0.6, 2)})`}>
            <line x1={0} y1={0} x2={0} y2={96} stroke={INK} strokeWidth={3} />
            {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${i % 2 ? 6 : -6},${12 + i * 14} q ${i % 2 ? 12 : -12},6 0,18`} fill="#d9503f" stroke={INK} strokeWidth={2.4} />)}
          </g>
          {/* wooden bench against the wall */}
          <Plank x={1640} y={716} w={190} h={20} c="#a4713f" />
          <rect x={1656} y={736} width={14} height={66} fill="#8a5a38" stroke={INK} strokeWidth={3.5} />
          <rect x={1800} y={736} width={14} height={66} fill="#8a5a38" stroke={INK} strokeWidth={3.5} />
        </g>
        {/* ground */}
        <rect x={-500} y={800} width={2920} height={500} fill={`url(#${id}-gr)`} />
        <path d="M -500,806 H 2420" stroke={INK} strokeOpacity={0.5} strokeWidth={4} />
        <g stroke="#9a7a52" strokeOpacity={0.3} strokeWidth={3} fill="none">
          {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${-300 + i * 170},${850 + (i % 4) * 46} q 60,-8 120,2`} />)}
        </g>
        <Grass x0={-200} x1={1000} y0={812} y1={860} n={18} seed="yg" c="#86ad5e" />
        <Grass x0={1000} x1={2200} y0={1000} y1={1060} n={10} seed="yg2" c="#86ad5e" />
        {/* hand-swept broom patterns + fallen neem leaves */}
        <g fill="#8c9a4c" opacity={0.55}>
          {Array.from({ length: 12 }).map((_, i) => {
            const cx = frand("nl", i) * 1900, cy = 850 + frand("nly", i) * 190;
            return <ellipse key={i} cx={cx} cy={cy} rx={9} ry={3.4} transform={`rotate(${frand("nlr", i) * 180},${cx},${cy})`} />;
          })}
        </g>
      </g>
    );
  };

  const layers: SceneDef["layers"] = (ctx) => {
    const f = ctx.f;
    return [
      {
        key: "line",
        y: 801,
        node: (
          <g>
            {/* bamboo washing line between two posts, with a sari and a gamchha drying */}
            <rect x={78} y={470} width={14} height={340} rx={5} fill="#b99a5a" stroke={INK} strokeWidth={4} />
            <rect x={992} y={470} width={14} height={340} rx={5} fill="#b99a5a" stroke={INK} strokeWidth={4} />
            <path d="M 85,484 Q 540,530 999,484" fill="none" stroke={INK} strokeWidth={3.5} />
            <g transform={`translate(320,508) rotate(${Math.sin(f / 30) * 1.6})`}>
              <path d="M -60,0 L 60,0 L 66,200 Q 0,214 -66,200 Z" fill="#a14f63" stroke={INK} strokeWidth={4} />
              <path d="M -64,170 H 66" stroke="#f1e0b6" strokeWidth={10} />
              <path d="M -30,0 V 200 M 20,0 V 204" stroke="#fff3df" strokeWidth={3} opacity={0.35} />
            </g>
            <g transform={`translate(700,512) rotate(${Math.sin(f / 26 + 1) * 2.2})`}>
              <path d="M -32,0 L 32,0 L 34,110 L -34,110 Z" fill="#3b5b8c" stroke={INK} strokeWidth={4} />
              <path d="M -32,22 H 34 M -33,48 H 34 M -34,74 H 34 M -10,0 V 110 M 10,0 V 110" stroke="#fff3df" strokeWidth={2.6} opacity={0.65} />
            </g>
          </g>
        ),
      },
      { key: "kolshi", y: 870, node: <g><Kolshi x={1730} y={874} s={1.05} /><Kolshi x={1800} y={880} s={0.9} /><Shadow x={1766} y={882} rx={78} ry={10} /></g> },
      { key: "stool", y: 935, node: <g><Shadow x={900} y={940} rx={34} ry={8} /><Stool x={900} y={940} h={46} /></g> },
      {
        key: "hens",
        y: 985,
        node: (
          <g>
            <Hen x={420} y={968} f={f} ph={0.5} wander={70} />
            <Hen x={350} y={1000} f={f} ph={2.1} wander={50} chick />
            <Hen x={500} y={1004} f={f} ph={3.1} wander={60} chick />
          </g>
        ),
      },
    ];
  };

  const Front: SceneDef["Front"] = ({ ctx }) => (
    <g opacity={0.96}>
      <g transform="translate(-30,1110)"><BananaPlant x={0} y={40} s={1.5} f={ctx.f} ph={1.4} /></g>
    </g>
  );

  return {
    id,
    name: "বাড়ির উঠান",
    en: "Home courtyard",
    blurb: "",
    time: tone,
    floor: { y0: 820, y1: 1030, s0: 0.92, s1: 1.08 },
    bounds: { x0: 0, x1: 1920 },
    spots: [
      { id: "jam-L", kind: "stand", x: 650, y: 915, face: 1, why: "উঠানের বাঁ পাশে", roles: ["*"] },
      { id: "har-R", kind: "stand", x: 1240, y: 915, face: -1, why: "বারান্দার কাছে", roles: ["*"] },
      { id: "nipa-R", kind: "stand", x: 1580, y: 915, face: -1, why: "ফোন হাতে", roles: ["*"] },
      { id: "door-step", kind: "stand", x: 1515, y: 830, face: -1, why: "দরজার সামনে", roles: ["*"] },
      { id: "yard-c", kind: "stand", x: 960, y: 930, face: 1, why: "উঠানের মাঝখানে", roles: ["*"] },
      { id: "far-L", kind: "stand", x: 380, y: 925, face: 1, why: "গাছের কাছে", roles: ["*"] },
      { id: "mid-pair-1", kind: "stand", x: 760, y: 915, face: 1, why: "ছবির জন্য", roles: ["*"] },
      { id: "mid-pair-2", kind: "stand", x: 1110, y: 915, face: -1, why: "ছবির জন্য", roles: ["*"] },
      { id: "pidi", kind: "sit", x: 900, y: 940, seatH: 46, face: 1, why: "পিঁড়িতে বসে", roles: ["*"] },
    ],
    blocked: [{ x: 1700, y: 790, w: 150, h: 100 }, { x: 1060, y: 380, w: 1000, h: 420 }],
    points: { door: { x: 1515, y: 600 }, sky: { x: 900, y: 200 }, house: { x: 1500, y: 600 }, fence: { x: 300, y: 700 }, line: { x: 500, y: 560 } },
    entrances: { left: { x: -140, y: 960 }, right: { x: 2060, y: 960 }, door: { x: 1515, y: 822 } },
    Back,
    layers,
    Front,
    grade: { warm: T.warm, dark: T.dark },
  };
}

/** A neighbouring family's yard on a wedding day: cloth canopy, marigolds, bamboo poles, photo corner. */
export function makeWedding(id: string): SceneDef {
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9bd0e6" /><stop offset="1" stopColor="#f6e7bf" /></linearGradient>
          <linearGradient id={`${id}-gr`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d2b183" /><stop offset="1" stopColor="#b8935f" /></linearGradient>
        </defs>
        <rect x={-500} y={-300} width={2920} height={1200} fill={`url(#${id}-sky)`} />
        <Cloud x={300} y={120} f={f} s={1.1} speed={0.07} />
        <Cloud x={1350} y={90} f={f} s={0.9} speed={0.09} />
        {/* mango trees + village houses behind */}
        <Tree x={120} y={690} s={1.7} f={f} ph={0.5} color="#468a3e" />
        <Tree x={1780} y={700} s={1.6} f={f} ph={1.2} color="#4f9444" />
        <Palm x={1500} y={700} h={430} f={f} ph={0.9} lean={24} />
        {/* the bride's family house: mud wall + thatched/tin roof, left */}
        <g>
          <Wall x={-200} y={420} w={1000} h={390} base="#d3a97a" line="#8a6040" seed="wh" patch="#a8794c" plinth="#a9794c" plinthH={42} />
          <path d="M -260,430 L 120,300 L 860,300 L 900,430 Z" fill="#8a6a3e" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 16 }).map((_, i) => <line key={i} x1={-200 + i * 66} y1={428} x2={-110 + i * 56} y2={308} stroke={INK} strokeOpacity={0.28} strokeWidth={3} />)}
          <Door x={560} y={500} w={150} h={310} wood="#5a3a2a" frame="#b5432f" />
          <Window x={170} y={520} w={140} h={140} sky="#2b2a33" shutter="#b5432f" />
        </g>
        {/* ground */}
        <rect x={-500} y={800} width={2920} height={500} fill={`url(#${id}-gr)`} />
        <path d="M -500,806 H 2420" stroke={INK} strokeOpacity={0.5} strokeWidth={4} />
        <Grass x0={-200} x1={2200} y0={1000} y1={1060} n={14} seed="wg" c="#86ad5e" />
        {/* ───── the cloth canopy (shamiana): red/cream stripes, bamboo poles ───── */}
        <g>
          {[240, 880, 1540].map((px, i) => (
            <rect key={i} x={px} y={250} width={18} height={560} rx={5} fill="#b99a5a" stroke={INK} strokeWidth={4.5} />
          ))}
          <path d="M 150,250 Q 560,210 970,250 Q 1330,210 1700,250 L 1700,340 Q 1330,300 970,340 Q 560,300 150,340 Z" fill="#c64a38" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 28 }).map((_, i) => <path key={i} d={`M ${170 + i * 55},${262 + (i % 2) * 2} L ${180 + i * 55},${330}`} stroke="#fbf0d5" strokeWidth={14} opacity={0.9} />)}
          <path d="M 150,340 Q 560,300 970,340 Q 1330,300 1700,340 L 1700,372 Q 1330,336 970,376 Q 560,336 150,372 Z" fill="#e3a83b" stroke={INK} strokeWidth={4} />
          <Marigold x1={240} y1={372} x2={880} y2={372} sag={44} f={f} />
          <Marigold x1={880} y1={372} x2={1540} y2={372} sag={44} f={f + 40} />
          <Marigold x1={1540} y1={372} x2={1700} y2={372} sag={30} f={f + 80} />
          {/* paper flags */}
          {Array.from({ length: 20 }).map((_, i) => (
            <path key={i} d={`M ${200 + i * 76},${410 + Math.sin(i * 0.8) * 8} l 24,0 l -12,30 Z`} fill={["#e3a83b", "#2f7f7a", "#d9503f", "#fbf0d5"][i % 4]} stroke={INK} strokeWidth={2.4} transform={`rotate(${Math.sin(f / 22 + i) * 4},${212 + i * 76},410)`} />
          ))}
        </g>
        {/* backdrop for the photo corner (flower cloth) */}
        <g>
          <rect x={1180} y={470} width={300} height={310} fill="#f0d9a0" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 5 }).map((__, c) => <circle key={`${r}${c}`} cx={1210 + c * 60 + (r % 2) * 20} cy={505 + r * 58} r={14} fill={(r + c) % 2 ? "#d9503f" : "#e8892c"} stroke={INK} strokeWidth={2} />))}
          <rect x={1160} y={456} width={340} height={20} fill="#b99a5a" stroke={INK} strokeWidth={4} />
        </g>
      </g>
    );
  };
  const layers: SceneDef["layers"] = (ctx) => {
    const f = ctx.f;
    // seated relatives as soft, simplified silhouettes (never competing with the couple)
    const guest = (x: number, y: number, c: string, s = 1, hair = "#2b1d33") => (
      <g transform={`translate(${x},${y}) scale(${s}) translate(0,${Math.sin(f / 28 + x) * 1.5})`} opacity={0.95}>
        <rect x={-34} y={-86} width={68} height={72} rx={22} fill={c} stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-112} r={24} fill="#b9825a" stroke={INK} strokeWidth={4} />
        <path d="M -24,-118 Q 0,-144 24,-118 Q 14,-132 0,-132 Q -14,-132 -24,-118 Z" fill={hair} />
        <rect x={-40} y={-18} width={80} height={14} rx={4} fill="#7a5a3a" stroke={INK} strokeWidth={3.5} />
        <rect x={-34} y={-4} width={8} height={30} fill="#7a5a3a" stroke={INK} strokeWidth={3} />
        <rect x={26} y={-4} width={8} height={30} fill="#7a5a3a" stroke={INK} strokeWidth={3} />
      </g>
    );
    return [
      { key: "guests", y: 805, node: <g>{guest(1650, 806, "#4f8a4a", 0.9)}{guest(1760, 808, "#a14f63", 0.9)}{guest(1550, 806, "#3b5b8c", 0.88)}{guest(930, 806, "#e3a83b", 0.85)}{guest(1020, 806, "#7a4f8a", 0.85)}</g> },
      { key: "bench", y: 880, node: <g><Shadow x={1330} y={884} rx={150} ry={10} /><Plank x={1230} y={820} w={200} h={22} c="#c0894a" /><rect x={1244} y={842} width={14} height={40} fill="#8a5a38" stroke={INK} strokeWidth={3.5} /><rect x={1402} y={842} width={14} height={40} fill="#8a5a38" stroke={INK} strokeWidth={3.5} /></g> },
      { key: "pot", y: 1000, node: <g><Kolshi x={150} y={1004} s={0.95} /><Kolshi x={1850} y={1010} s={0.9} /></g> },
    ];
  };
  return {
    id,
    name: "বিয়ের বাড়ির উঠান",
    en: "Wedding yard",
    blurb: "",
    time: "দুপুর",
    floor: { y0: 820, y1: 1030, s0: 0.92, s1: 1.08 },
    bounds: { x0: 0, x1: 1920 },
    spots: [
      { id: "bride", kind: "stand", x: 850, y: 915, face: 1, why: "কনে", roles: ["*"] },
      { id: "groom", kind: "stand", x: 1110, y: 915, face: -1, why: "বর", roles: ["*"] },
      { id: "photog", kind: "stand", x: 360, y: 915, face: 1, why: "ফটোগ্রাফার", roles: ["*"] },
      { id: "photog-near", kind: "stand", x: 560, y: 925, face: 1, why: "ফটোগ্রাফার কাছে এসেছে", roles: ["*"] },
    ],
    blocked: [{ x: -200, y: 420, w: 1000, h: 390 }],
    points: { sky: { x: 900, y: 200 }, door: { x: 635, y: 650 }, canopy: { x: 900, y: 300 } },
    entrances: { left: { x: -140, y: 960 }, right: { x: 2060, y: 960 } },
    Back,
    layers,
    grade: { warm: "rgba(255,226,150,0.14)", dark: 0.18 },
  };
}
