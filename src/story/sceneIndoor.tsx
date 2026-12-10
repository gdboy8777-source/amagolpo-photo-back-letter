import React from "react";
import type { SceneDef } from "../engine/types";
import { Cot, INK, Steam } from "../engine/furniture";
import { frand } from "../engine/math";
import { Door, Frame, Mat, Plank, Shadow, Shaft, Wall, Window } from "./art";

const Floor: React.FC<{ y: number; c0: string; c1: string; tile?: boolean; id: string }> = ({ y, c0, c1, tile, id }) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c0} /><stop offset="1" stopColor={c1} /></linearGradient></defs>
    <rect x={-500} y={y} width={2920} height={600} fill={`url(#${id})`} />
    <path d={`M -500,${y} H 2420`} stroke={INK} strokeWidth={5} strokeOpacity={0.7} />
    {tile && Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M ${-400 + i * 130},${y} L ${-700 + i * 190},${y + 400}`} stroke={INK} strokeOpacity={0.16} strokeWidth={3} />)}
    {tile && [60, 140, 250].map((d) => <path key={d} d={`M -500,${y + d} H 2420`} stroke={INK} strokeOpacity={0.14} strokeWidth={3} />)}
  </g>
);

const roomSpots: SceneDef["spots"] = [
  { id: "jam-L", kind: "stand", x: 700, y: 915, face: 1, why: "বাঁ দিকে", roles: ["*"] },
  { id: "har-R", kind: "stand", x: 1210, y: 915, face: -1, why: "ডান দিকে", roles: ["*"] },
  { id: "nipa-R", kind: "stand", x: 1560, y: 915, face: -1, why: "দরজায়", roles: ["*"] },
  { id: "kitchen", kind: "stand", x: 420, y: 905, face: 1, why: "রান্নাঘরের চৌকাঠে", roles: ["*"] },
  { id: "far-R", kind: "stand", x: 1450, y: 915, face: -1, why: "দরজার কাছে", roles: ["*"] },
  { id: "mat-c", kind: "stand", x: 980, y: 935, face: 1, why: "মাদুরের পাশে", roles: ["*"] },
  { id: "bed", kind: "sit", x: 760, y: 905, seatH: 64, face: 1, why: "চৌকির কিনারায়", roles: ["*"] },
  { id: "mat-sit", kind: "sit", x: 1180, y: 940, seatH: 22, face: -1, why: "মাদুরে বসে", roles: ["*"] },
  { id: "wall-stool", kind: "stand", x: 930, y: 905, face: -1, why: "দেয়ালের সামনে", roles: ["*"] },
];

/** Home interior: limewash wall, steel trunk, low bed, woven mat, wall calendar; a kitchen doorway on the left. */
export function makeRoom(id: string, opts: { night?: boolean; frameAt?: number; frameOnWall?: boolean } = {}): SceneDef {
  const night = !!opts.night;
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    const showFrame = opts.frameOnWall || (opts.frameAt !== undefined && f >= opts.frameAt);
    const settle = opts.frameAt !== undefined ? Math.max(0, 1 - (f - opts.frameAt) / 14) : 0;
    return (
      <g>
        <Wall x={-300} y={-300} w={2600} h={1140} base={night ? "#c9b48f" : "#eadcbc"} line="#8a6a48" seed="rm" patch="#a8845a" plinth={night ? "#7f6a52" : "#9a7e5a"} plinthH={64} />
        {/* kitchen doorway (left): smoke-darkened interior with a clay stove */}
        <g>
          <rect x={90} y={330} width={250} height={470} fill="#2c2420" stroke={INK} strokeWidth={6} />
          <rect x={110} y={350} width={210} height={450} fill="#473a30" />
          <path d="M 150,660 L 290,660 L 280,800 L 160,800 Z" fill="#a8764e" stroke={INK} strokeWidth={4} />
          <ellipse cx={220} cy={660} rx={72} ry={14} fill="#2a2630" stroke={INK} strokeWidth={4} />
          <ellipse cx={220} cy={738} rx={26 + Math.sin(f / 3) * 3} ry={12} fill="#ff8a3b" opacity={0.65} />
          <path d="M 160,640 q 0,-38 60,-40 q 60,2 60,40 Z" fill="#9aa2a8" stroke={INK} strokeWidth={4} />
          <g stroke={INK} strokeWidth={3} fill="#cfd4d6"><circle cx={140} cy={420} r={18} /><circle cx={190} cy={440} r={14} /></g>
          <line x1={250} y1={350} x2={250} y2={440} stroke={INK} strokeWidth={4} /><ellipse cx={250} cy={456} rx={14} ry={20} fill="#b9bfc2" stroke={INK} strokeWidth={3.5} />
          <Steam x={225} y={590} f={f} n={3} color="#d8d4d0" />
          <rect x={70} y={310} width={290} height={28} fill="#7a5a3a" stroke={INK} strokeWidth={5} />
        </g>
        <Window x={620} y={300} w={190} h={230} sky={night ? "#1d2a44" : "#bfe3ee"} bars frame="#6a4a34" />
        {night && <circle cx={715} cy={370} r={26} fill="#fff3c8" opacity={0.8} />}
        {/* calendar & family photos */}
        <g transform="translate(1000,300)"><rect width={90} height={120} fill="#fbf1de" stroke={INK} strokeWidth={4} /><rect width={90} height={34} fill="#b5432f" stroke={INK} strokeWidth={4} /><path d="M 12,56 H 78 M 12,72 H 78 M 12,88 H 78 M 12,104 H 60" stroke="#8a97b8" strokeWidth={3} /></g>
        <g transform={`rotate(${-1.5})`}>
          <Frame x={1150} y={280} w={130} h={100} kind="pair" tint="#c9d9a8" />
          <Frame x={1310} y={300} w={100} h={130} kind="pair" tint="#e8c08c" />
          <Frame x={1170} y={410} w={90} h={70} kind="single" tint="#e8c08c" />
        </g>
        {showFrame && (
          <g transform={`rotate(${settle * -9},1560,436)`}>
            <line x1={1560} y1={396} x2={1520} y2={450} stroke={INK} strokeWidth={2.5} /><line x1={1560} y1={396} x2={1600} y2={450} stroke={INK} strokeWidth={2.5} />
            <Frame x={1490} y={436} w={140} h={110} kind="pair" tint="#d9a56c" />
          </g>
        )}
        {/* wooden shelf with a few steel plates */}
        <Plank x={1330} y={520} w={300} h={18} c="#8a5a38" />
        <g stroke={INK} strokeWidth={3.5} fill="#cfd4d6"><ellipse cx={1380} cy={506} rx={30} ry={11} /><ellipse cx={1450} cy={506} rx={30} ry={11} /><rect x={1520} y={470} width={34} height={46} rx={5} fill="#d9503f" /></g>
        {/* right door to the yard */}
        <Door x={1700} y={420} w={150} h={380} wood="#6f4430" frame="#2f7f7a" />
        {/* floor */}
        <Floor y={800} c0={night ? "#9a8668" : "#b79e78"} c1={night ? "#7e6c52" : "#9a8260"} id={`${id}-fl`} />
        <Mat x={880} y={900} w={460} d={96} />
        {/* light shaft from the window (day) */}
        {!night && <Shaft pts="640,540 810,540 1010,880 700,880" o={0.15} />}
      </g>
    );
  };
  const layers: SceneDef["layers"] = (ctx) => {
    const f = ctx.f;
    return [
      {
        key: "bed",
        y: 880,
        node: (
          <g>
            <Shadow x={640} y={884} rx={260} ry={14} />
            <Cot x={470} y={880} w={380} mattress="#f1e7da" />
            <path d="M 500,790 q 60,-16 130,0 v 22 h -130 Z" fill="#a14f63" stroke={INK} strokeWidth={4} />
            <path d="M 650,794 q 55,-12 110,0 v 18 h -110 Z" fill="#e8d29a" stroke={INK} strokeWidth={4} />
          </g>
        ),
      },
      {
        key: "trunk",
        y: 860,
        node: (
          <g>
            <Shadow x={1480} y={866} rx={110} ry={10} />
            <rect x={1390} y={760} width={180} height={104} rx={8} fill="#5f8a82" stroke={INK} strokeWidth={5} />
            <rect x={1390} y={760} width={180} height={26} fill="#4d7a72" stroke={INK} strokeWidth={4} />
            <rect x={1470} y={800} width={20} height={20} fill="#e3a83b" stroke={INK} strokeWidth={3} />
            <path d="M 1404,860 V 780 M 1556,860 V 780" stroke={INK} strokeOpacity={0.3} strokeWidth={3} />
            <g transform="translate(1440,752)"><path d="M -34,0 L 34,0 L 30,-22 L -30,-22 Z" fill="#f1e7da" stroke={INK} strokeWidth={3.5} /></g>
          </g>
        ),
      },
      {
        key: "lamp",
        y: 790,
        node: night ? (
          <g>
            <line x1={960} y1={150} x2={960} y2={240} stroke={INK} strokeWidth={4} />
            <ellipse cx={960} cy={256} rx={22} ry={26} fill="#fff1b0" stroke={INK} strokeWidth={4} />
            <circle cx={960} cy={262} r={190} fill="#ffd86a" opacity={0.17 + Math.sin(f / 9) * 0.012} />
            <circle cx={960} cy={262} r={90} fill="#ffe58a" opacity={0.2} />
          </g>
        ) : <g />,
      },
      {
        key: "fan",
        y: 790,
        node: (
          <g transform="translate(1340,190)">
            <rect x={-6} y={-40} width={12} height={40} fill="#6a6a70" stroke={INK} strokeWidth={3} />
            <ellipse cx={0} cy={6} rx={18} ry={9} fill="#8a8a90" stroke={INK} strokeWidth={3.5} />
            <g transform={`rotate(${(f * 17) % 360},0,6) scale(1,0.22)`} opacity={0.85}>
              <ellipse cx={0} cy={-62} rx={16} ry={66} fill="#8f8a84" stroke={INK} strokeWidth={4} transform="rotate(0)" />
              <ellipse cx={54} cy={32} rx={16} ry={66} fill="#8f8a84" stroke={INK} strokeWidth={4} transform="rotate(120,54,32)" />
              <ellipse cx={-54} cy={32} rx={16} ry={66} fill="#8f8a84" stroke={INK} strokeWidth={4} transform="rotate(-120,-54,32)" />
            </g>
          </g>
        ),
      },
    ];
  };
  return {
    id,
    name: night ? "ঘর (রাত)" : "ঘর",
    en: "Home interior",
    blurb: "",
    time: night ? "রাত" : "দিন",
    floor: { y0: 830, y1: 1030, s0: 0.94, s1: 1.08 },
    bounds: { x0: 0, x1: 1920 },
    spots: roomSpots,
    blocked: [{ x: 470, y: 790, w: 380, h: 80 }, { x: 1390, y: 760, w: 180, h: 104 }],
    points: { door: { x: 1775, y: 600 }, window: { x: 715, y: 400 }, wall: { x: 1560, y: 548 }, kitchen: { x: 220, y: 600 }, sky: { x: 900, y: 200 }, lamp: { x: 960, y: 250 } },
    entrances: { left: { x: -140, y: 960 }, right: { x: 2060, y: 960 }, door: { x: 1775, y: 830 }, kitchen: { x: 215, y: 840 } },
    Back,
    layers,
    grade: night ? { warm: "rgba(255,200,110,0.18)", dark: 0.4 } : { warm: "rgba(255,236,170,0.10)", dark: 0.2 },
  };
}

/** Upazila hospital maternity ward. */
export function makeWard(id: string): SceneDef {
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <Wall x={-300} y={-300} w={2600} h={1140} base="#cfe3cf" line="#5d8a68" seed="wd" patch="#a8c4a8" />
        <rect x={-300} y={470} width={2600} height={370} fill="#8fb79a" stroke={INK} strokeWidth={5} />
        <path d="M -300,470 H 2300" stroke="#f1ecd6" strokeWidth={8} />
        <Window x={1140} y={220} w={240} h={260} sky="#cfeaf2" bars frame="#e4e2d4" />
        <Shaft pts="1160,480 1370,480 1540,880 1010,880" o={0.18} />
        {/* ward board: hand-written */}
        <g transform="translate(520,210)">
          <rect width={300} height={130} fill="#fbf4e0" stroke={INK} strokeWidth={5} />
          <rect x={10} y={10} width={280} height={34} fill="#2f7f7a" />
          <text x={150} y={36} textAnchor="middle" fontSize={26} fontWeight={700} fill="#fff3df" fontFamily="'Hind Siliguri', sans-serif">প্রসূতি ওয়ার্ড</text>
          <text x={22} y={78} fontSize={22} fill="#2b1d33" fontFamily="'Hind Siliguri', sans-serif">শয্যা নং — ৭</text>
          <path d="M 22,104 H 270" stroke="#8a97b8" strokeWidth={2.5} />
        </g>
        {/* curtain rail & curtain */}
        <rect x={-300} y={160} width={1000} height={10} fill="#8a8a90" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${-60 + i * 52},170 Q ${-40 + i * 52},${330} ${-60 + i * 52},${480} L ${-12 + i * 52},${480} Q ${8 + i * 52},330 ${-12 + i * 52},170 Z`} fill={i % 2 ? "#a9c9dc" : "#bcd6e6"} stroke={INK} strokeWidth={3} />)}
        <path d="M -300,840 H 2420" stroke={INK} strokeWidth={5} />
        <Floor y={840} c0="#d5d2bf" c1="#bcb8a2" tile id={`${id}-fl`} />
        {/* wall fan, turning slowly */}
        <g transform="translate(1700,300)">
          <rect x={-6} y={0} width={12} height={46} fill="#6a6a70" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={0} r={34} fill="#cfcfd2" stroke={INK} strokeWidth={4} opacity={0.5} />
          <g transform={`rotate(${(f * 14) % 360})`}>
            {[0, 120, 240].map((a) => <ellipse key={a} cx={0} cy={-40} rx={13} ry={36} fill="#9a9aa0" stroke={INK} strokeWidth={3.5} transform={`rotate(${a})`} />)}
          </g>
          <circle cx={0} cy={0} r={9} fill="#e3a83b" stroke={INK} strokeWidth={3} />
        </g>
      </g>
    );
  };
  const layers: SceneDef["layers"] = () => [
    {
      key: "cot",
      y: 910,
      node: (
        <g>
          <Shadow x={640} y={912} rx={300} ry={14} />
          <rect x={430} y={760} width={430} height={26} rx={6} fill="#f6f1e4" stroke={INK} strokeWidth={5} />
          <Cot x={430} y={910} w={430} mattress="#eef0e4" />
          <path d="M 440,742 q 120,-22 240,0 v 30 h -240 Z" fill="#fbf7ea" stroke={INK} strokeWidth={4} />
          <rect x={430} y={700} width={14} height={210} fill="#6a6a70" stroke={INK} strokeWidth={4} />
        </g>
      ),
    },
    {
      key: "table",
      y: 880,
      node: (
        <g>
          <Shadow x={1000} y={884} rx={70} ry={9} />
          <rect x={950} y={760} width={100} height={110} fill="#b9bfc2" stroke={INK} strokeWidth={5} />
          <rect x={960} y={780} width={80} height={36} fill="#a8afb3" stroke={INK} strokeWidth={3} />
          <path d="M 984,760 v -36 h 32 v 36" fill="#dfe8ec" stroke={INK} strokeWidth={3.5} />
          <rect x={1020} y={724} width={22} height={36} rx={3} fill="#e3a83b" stroke={INK} strokeWidth={3.5} />
        </g>
      ),
    },
  ];
  return {
    id,
    name: "প্রসূতি ওয়ার্ড",
    en: "Maternity ward",
    blurb: "",
    time: "দিন",
    floor: { y0: 850, y1: 1030, s0: 0.95, s1: 1.08 },
    bounds: { x0: 0, x1: 1920 },
    spots: [
      { id: "bedside", kind: "sit", x: 650, y: 880, seatH: 70, face: 1, why: "খাটে বসে", roles: ["*"] },
      { id: "stand-R", kind: "stand", x: 1170, y: 925, face: -1, why: "খাটের পাশে দাঁড়িয়ে", roles: ["*"] },
      { id: "door-R", kind: "stand", x: 1560, y: 930, face: -1, why: "দরজার কাছে", roles: ["*"] },
    ],
    blocked: [{ x: 430, y: 760, w: 430, h: 150 }, { x: 950, y: 760, w: 100, h: 120 }],
    points: { door: { x: 1900, y: 700 }, window: { x: 1260, y: 350 }, sky: { x: 900, y: 200 } },
    entrances: { left: { x: -140, y: 960 }, right: { x: 2060, y: 960 } },
    Back,
    layers,
    grade: { warm: "rgba(230,255,226,0.10)", dark: 0.22 },
  };
}

/** Harun's small grocery stall in the bazaar (also used, re-dressed, for the photo-print counter). */
export function makeShop(id: string, kind: "grocery" | "print" = "grocery"): SceneDef {
  const grocery = kind === "grocery";
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    const jars = ["#d9503f", "#e3a83b", "#4f8a4a", "#3b6ea5", "#a14f63", "#2f7f7a"];
    return (
      <g>
        <Wall x={-300} y={-300} w={2600} h={1150} base={grocery ? "#d7bf94" : "#d9dfc9"} line="#7a6040" seed={id} patch="#a8884e" plinth={grocery ? "#8a6a48" : "#6f8a82"} plinthH={70} />
        <Floor y={850} c0="#a8987c" c1="#8a7b60" id={`${id}-fl`} />
        {grocery ? (
          <g>
            {/* wooden shelves with jars & tins */}
            {[330, 480, 630].map((sy, r) => (
              <g key={r}>
                <Plank x={60} y={sy} w={760} h={16} c="#8a5a38" />
                {Array.from({ length: 8 }).map((_, i) => (
                  <g key={i}>
                    <rect x={86 + i * 90} y={sy - 66} width={56} height={66} rx={r === 1 ? 4 : 14} fill={jars[(i + r * 2) % 6]} stroke={INK} strokeWidth={4} />
                    <rect x={92 + i * 90} y={sy - 78} width={44} height={14} rx={3} fill="#d8d1c2" stroke={INK} strokeWidth={3.5} />
                    <rect x={98 + i * 90} y={sy - 50} width={32} height={22} fill="#fbf1de" opacity={0.9} />
                  </g>
                ))}
              </g>
            ))}
            {/* hanging sachets */}
            {Array.from({ length: 4 }).map((_, c) => (
              <g key={c} transform={`translate(${900 + c * 52},120)`}>
                <line x1={0} y1={0} x2={0} y2={150} stroke={INK} strokeWidth={3} />
                {Array.from({ length: 5 }).map((__, i) => <rect key={i} x={-17} y={14 + i * 27 + Math.sin(f / 30 + c) * 1} width={34} height={22} rx={3} fill={["#d9503f", "#e3a83b", "#2f7f7a"][(i + c) % 3]} stroke={INK} strokeWidth={2.6} />)}
              </g>
            ))}
            {/* hanging scale (tarazu) */}
            <g transform={`translate(1240,130) rotate(${Math.sin(f / 36) * 1.8})`}>
              <line x1={0} y1={0} x2={0} y2={60} stroke={INK} strokeWidth={4} />
              <line x1={-90} y1={60} x2={90} y2={60} stroke={INK} strokeWidth={5} />
              {[-90, 90].map((dx) => <g key={dx}><path d={`M ${dx},60 L ${dx - 40},150 M ${dx},60 L ${dx + 40},150`} stroke={INK} strokeWidth={2.6} /><path d={`M ${dx - 46},150 H ${dx + 46} Q ${dx},176 ${dx - 46},150 Z`} fill="#c8a24a" stroke={INK} strokeWidth={4} /></g>)}
            </g>
            <rect x={1020} y={400} width={0} height={0} />
          </g>
        ) : (
          <g>
            {/* sample frames, price board */}
            {[0, 1, 2, 3].map((i) => <Frame key={i} x={90 + i * 190} y={250 + (i % 2) * 40} w={150} h={120} kind={i % 2 ? "single" : "pair"} tint={["#e8c08c", "#c9d9a8", "#d9b0a0", "#b9cfe0"][i]} />)}
            <g transform="translate(900,200)"><rect width={380} height={110} fill="#2f7f7a" stroke={INK} strokeWidth={6} /><text x={190} y={72} textAnchor="middle" fontSize={54} fontWeight={700} fill="#fff3df" fontFamily="'Hind Siliguri', sans-serif">ছবি ছাপা • ফ্রেম</text></g>
            <g transform="translate(950,380)"><rect width={170} height={90} rx={6} fill="#cfd4d6" stroke={INK} strokeWidth={5} /><rect x={24} y={70} width={122} height={14} fill="#2b1d33" /><rect x={34} y={50} width={102} height={34} fill="#fbf1de" stroke={INK} strokeWidth={3} /></g>
          </g>
        )}
        <Window x={1380} y={220} w={200} h={200} sky="#cfe6ee" bars={false} frame="#7a5a3a" />
      </g>
    );
  };
  const layers: SceneDef["layers"] = () => [
    {
      key: "counter",
      y: 900,
      node: grocery ? (
        <g>
          <Shadow x={1180} y={906} rx={340} ry={14} />
          <rect x={900} y={700} width={560} height={206} fill="#8a5a38" stroke={INK} strokeWidth={6} />
          <rect x={886} y={676} width={588} height={34} fill="#b88459" stroke={INK} strokeWidth={5} />
          <path d="M 920,740 H 1440 M 920,790 H 1440 M 920,840 H 1440" stroke={INK} strokeOpacity={0.28} strokeWidth={3} />
          <rect x={1260} y={634} width={74} height={44} rx={5} fill="#6a7a84" stroke={INK} strokeWidth={4.5} />
          <rect x={1060} y={646} width={110} height={30} fill="#fbf1de" stroke={INK} strokeWidth={4} />
          <path d="M 1072,658 H 1156" stroke="#8a97b8" strokeWidth={3} />
          {/* sacks of rice & dal in front */}
          {[0, 1, 2].map((i) => <g key={i}><path d={`M ${1500 + i * 96},906 q -8,-70 6,-110 q 40,-16 80,0 q 14,40 6,110 Z`} fill={["#e8dcb0", "#d8c48a", "#efe7c9"][i]} stroke={INK} strokeWidth={4.5} /><rect x={1520 + i * 96} y={838} width={44} height={30} fill="#d9503f" opacity={0.7} /></g>)}
        </g>
      ) : (
        <g>
          <Shadow x={1540} y={906} rx={300} ry={14} />
          <rect x={1280} y={700} width={520} height={206} fill="#6f8a82" stroke={INK} strokeWidth={6} />
          <rect x={1266} y={656} width={548} height={50} fill="#cfe6ee" stroke={INK} strokeWidth={5} opacity={0.95} />
          <path d="M 1290,676 l 60,-6 M 1450,690 l 80,-6" stroke="#fff" strokeWidth={4} opacity={0.7} />
          <rect x={1560} y={620} width={110} height={44} rx={6} fill="#cfd4d6" stroke={INK} strokeWidth={4.5} />
          <rect x={1330} y={612} width={90} height={44} fill="#f6efe0" stroke={INK} strokeWidth={4} />
        </g>
      ),
    },
  ];
  return {
    id,
    name: grocery ? "মুদি দোকান" : "ছবি ছাপার দোকান",
    en: grocery ? "Grocery shop" : "Photo print shop",
    blurb: "",
    time: "দিন",
    floor: { y0: 870, y1: 1030, s0: 0.96, s1: 1.08 },
    bounds: { x0: 0, x1: 1920 },
    spots: grocery
      ? [
          { id: "counter", kind: "stand", x: 1180, y: 880, face: -1, why: "কাউন্টারের পেছনে", roles: ["*"], counter: true },
          { id: "front", kind: "stand", x: 1000, y: 955, face: 1, why: "কাউন্টারের সামনে", roles: ["*"] },
        ]
      : [
          { id: "har", kind: "stand", x: 1050, y: 925, face: 1, why: "কাউন্টারের সামনে", roles: ["*"] },
          { id: "keeper", kind: "stand", x: 1530, y: 885, face: -1, why: "কাউন্টারের পেছনে", roles: ["*"], counter: true },
        ],
    blocked: grocery ? [{ x: 886, y: 676, w: 588, h: 230 }, { x: 1500, y: 790, w: 290, h: 116 }] : [{ x: 1266, y: 656, w: 548, h: 250 }],
    points: { door: { x: 100, y: 700 }, sky: { x: 900, y: 200 }, counter: { x: 1180, y: 660 } },
    entrances: { left: { x: -140, y: 960 }, right: { x: 2060, y: 960 } },
    Back,
    layers,
    grade: { warm: "rgba(255,226,160,0.12)", dark: 0.24 },
  };
}
