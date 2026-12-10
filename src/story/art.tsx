import React from "react";
import { INK } from "../engine/furniture";
import { frand } from "../engine/math";

/** Painted / limewashed wall with restrained hatching, damp patches and an uneven plinth. */
export const Wall: React.FC<{ x: number; y: number; w: number; h: number; base: string; line?: string; seed?: string; patch?: string; plinth?: string; plinthH?: number; stroke?: boolean }> = ({
  x, y, w, h, base, line = "#000", seed = "w", patch = "#000", plinth, plinthH = 40, stroke = true,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={base} stroke={stroke ? INK : "none"} strokeWidth={5} />
    {Array.from({ length: Math.round(h / 46) }).map((_, i) => (
      <path key={i} d={`M ${x + 8},${y + 30 + i * 46} q ${w * 0.25},-9 ${w * 0.5},0 t ${w * 0.48},3`} fill="none" stroke={line} strokeOpacity={0.12} strokeWidth={3} />
    ))}
    {Array.from({ length: 6 }).map((_, i) => {
      const px = x + frand(seed, i) * (w - 180), py = y + frand(seed + "y", i) * (h - 160), pw = 70 + frand(seed + "w", i) * 150;
      return <ellipse key={i} cx={px + pw / 2} cy={py + 40} rx={pw / 2} ry={28 + frand(seed + "h", i) * 26} fill={patch} opacity={0.11} />;
    })}
    {plinth && <rect x={x} y={y + h - plinthH} width={w} height={plinthH} fill={plinth} stroke={INK} strokeWidth={4} />}
  </g>
);

export const Window: React.FC<{ x: number; y: number; w: number; h: number; sky?: string; bars?: boolean; shutter?: string; frame?: string; glow?: number }> = ({
  x, y, w, h, sky = "#bfe3ee", bars = true, shutter, frame = "#6a4a34", glow = 0,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={sky} stroke={INK} strokeWidth={6} />
    {glow > 0 && <rect x={x} y={y} width={w} height={h} fill="#fff3c8" opacity={glow} />}
    <path d={`M ${x + 8},${y + h - 8} L ${x + w * 0.55},${y + 8} L ${x + w * 0.8},${y + 8} L ${x + 24},${y + h - 8} Z`} fill="#fff" opacity={0.22} />
    {bars && Array.from({ length: Math.max(2, Math.floor(w / 34)) }).map((_, i) => <line key={i} x1={x + 24 + i * 34} x2={x + 24 + i * 34} y1={y + 6} y2={y + h - 6} stroke="#5a5560" strokeWidth={6} />)}
    <rect x={x - 12} y={y - 12} width={w + 24} height={14} fill={frame} stroke={INK} strokeWidth={4.5} />
    <rect x={x - 12} y={y + h - 2} width={w + 24} height={16} fill={frame} stroke={INK} strokeWidth={4.5} />
    {shutter && (
      <g>
        <path d={`M ${x},${y} L ${x - w * 0.34},${y + 14} L ${x - w * 0.34},${y + h + 12} L ${x},${y + h} Z`} fill={shutter} stroke={INK} strokeWidth={4.5} />
        <path d={`M ${x + w},${y} L ${x + w + w * 0.34},${y + 14} L ${x + w + w * 0.34},${y + h + 12} L ${x + w},${y + h} Z`} fill={shutter} stroke={INK} strokeWidth={4.5} />
      </g>
    )}
  </g>
);

export const Door: React.FC<{ x: number; y: number; w: number; h: number; wood?: string; frame?: string; open?: number }> = ({ x, y, w, h, wood = "#7a4a30", frame = "#2f7f7a", open = 0 }) => (
  <g>
    <rect x={x - 16} y={y - 14} width={w + 32} height={h + 14} fill={frame} stroke={INK} strokeWidth={5} />
    <rect x={x} y={y} width={w} height={h} fill={open > 0 ? "#2a2028" : wood} stroke={INK} strokeWidth={5} />
    {open === 0 && (
      <g>
        {[0.25, 0.5, 0.75].map((t) => <line key={t} x1={x + w * t} x2={x + w * t} y1={y + 6} y2={y + h - 4} stroke={INK} strokeOpacity={0.35} strokeWidth={3} />)}
        <rect x={x + 14} y={y + 20} width={w - 28} height={h * 0.34} fill="none" stroke={INK} strokeOpacity={0.3} strokeWidth={3} />
        <circle cx={x + w - 20} cy={y + h * 0.55} r={7} fill="#e3a83b" stroke={INK} strokeWidth={2.5} />
      </g>
    )}
  </g>
);

/** terracotta pitcher (kolshi) */
export const Kolshi: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={44} ry={9} fill="#000" opacity={0.18} />
    <path d="M -16,-96 Q -20,-84 -36,-66 Q -50,-34 -34,-8 Q 0,6 34,-8 Q 50,-34 36,-66 Q 20,-84 16,-96 Z" fill="#c2693f" stroke={INK} strokeWidth={4.5} />
    <path d="M -20,-100 H 20" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M -34,-52 Q 0,-42 34,-52" stroke="#8a3f26" strokeWidth={4} fill="none" />
    <path d="M -24,-72 Q -34,-48 -26,-26" stroke="#e8946a" strokeWidth={5} fill="none" opacity={0.6} />
  </g>
);

export const Frame: React.FC<{ x: number; y: number; w: number; h: number; tint?: string; kind?: "pair" | "single" | "three" | "plain" }> = ({ x, y, w, h, tint = "#d9a56c", kind = "single" }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#4a2e22" stroke={INK} strokeWidth={4} />
    <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} fill="#fbf1de" stroke={INK} strokeWidth={2.5} />
    <rect x={x + 13} y={y + 13} width={w - 26} height={h - 26} fill={tint} />
    {kind !== "plain" && (
      <g stroke={INK} strokeWidth={2}>
        {kind === "pair" && <><circle cx={x + w * 0.36} cy={y + h * 0.42} r={h * 0.14} fill="#9a5a38" /><circle cx={x + w * 0.64} cy={y + h * 0.42} r={h * 0.14} fill="#c98a5a" /><path d={`M ${x + w * 0.2},${y + h - 13} Q ${x + w * 0.36},${y + h * 0.58} ${x + w * 0.5},${y + h - 13} Z`} fill="#fff3df" /><path d={`M ${x + w * 0.5},${y + h - 13} Q ${x + w * 0.64},${y + h * 0.58} ${x + w * 0.8},${y + h - 13} Z`} fill="#2f7f7a" /></>}
        {kind === "single" && <><circle cx={x + w / 2} cy={y + h * 0.42} r={h * 0.15} fill="#c98a5a" /><path d={`M ${x + w * 0.3},${y + h - 13} Q ${x + w / 2},${y + h * 0.55} ${x + w * 0.7},${y + h - 13} Z`} fill="#d9503f" /></>}
        {kind === "three" && <><circle cx={x + w * 0.3} cy={y + h * 0.42} r={h * 0.12} fill="#c98a5a" /><circle cx={x + w * 0.5} cy={y + h * 0.4} r={h * 0.12} fill="#9a5a38" /><circle cx={x + w * 0.7} cy={y + h * 0.46} r={h * 0.1} fill="#c98a5a" /><path d={`M ${x + w * 0.15},${y + h - 13} Q ${x + w * 0.3},${y + h * 0.56} ${x + w * 0.45},${y + h - 13} Z`} fill="#2f7f7a" /><path d={`M ${x + w * 0.45},${y + h - 13} Q ${x + w * 0.5},${y + h * 0.55} ${x + w * 0.6},${y + h - 13} Z`} fill="#f2e2b4" /><path d={`M ${x + w * 0.6},${y + h - 13} Q ${x + w * 0.7},${y + h * 0.6} ${x + w * 0.85},${y + h - 13} Z`} fill="#e3a83b" /></>}
      </g>
    )}
  </g>
);

/** woven mat seen in floor perspective */
export const Mat: React.FC<{ x: number; y: number; w: number; d?: number; a?: string; b?: string }> = ({ x, y, w, d = 70, a = "#d8b86a", b = "#b88f45" }) => (
  <g>
    <path d={`M ${x + 24},${y} L ${x + w - 24},${y} L ${x + w},${y + d} L ${x},${y + d} Z`} fill={a} stroke={INK} strokeWidth={4} />
    {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={x + 24 + ((w - 48) * i) / 8} y1={y + 2} x2={x + (w * i) / 8} y2={y + d - 2} stroke={b} strokeWidth={3} />)}
    {[0.33, 0.66].map((t) => <line key={t} x1={x + 24 * (1 - t)} y1={y + d * t} x2={x + w - 24 * (1 - t)} y2={y + d * t} stroke={b} strokeWidth={2.5} />)}
  </g>
);

/** a soft ground shadow */
export const Shadow: React.FC<{ x: number; y: number; rx: number; ry?: number; o?: number }> = ({ x, y, rx, ry = 12, o = 0.18 }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#2b1d33" opacity={o} />;

export const Marigold: React.FC<{ x1: number; y1: number; x2: number; y2: number; sag?: number; f?: number }> = ({ x1, y1, x2, y2, sag = 50, f = 0 }) => {
  const n = Math.max(6, Math.round(Math.hypot(x2 - x1, y2 - y1) / 26));
  return (
    <g>
      {Array.from({ length: n + 1 }).map((_, i) => {
        const t = i / n;
        const sw = Math.sin(f / 40 + t * 3) * 2;
        const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag + sw;
        return <circle key={i} cx={x} cy={y} r={11} fill={i % 3 === 0 ? "#e8892c" : "#f0b429"} stroke={INK} strokeWidth={2.5} />;
      })}
    </g>
  );
};

/** soft light cone / shaft */
export const Shaft: React.FC<{ pts: string; o?: number; c?: string }> = ({ pts, o = 0.16, c = "#fff0b8" }) => <polygon points={pts} fill={c} opacity={o} />;

export const Grass: React.FC<{ x0: number; x1: number; y0: number; y1: number; n: number; seed: string; c?: string }> = ({ x0, x1, y0, y1, n, seed, c = "#7fa85a" }) => (
  <g fill={c} stroke={INK} strokeOpacity={0.4} strokeWidth={2.2}>
    {Array.from({ length: n }).map((_, i) => {
      const gx = x0 + frand(seed, i) * (x1 - x0), gy = y0 + frand(seed + "y", i) * (y1 - y0);
      return <path key={i} d={`M ${gx},${gy} l -6,-17 l 6,8 l 4,-19 l 4,19 l 6,-8 l -6,17 Z`} />;
    })}
  </g>
);

export const Plank: React.FC<{ x: number; y: number; w: number; h: number; c?: string }> = ({ x, y, w, h, c = "#9a6a43" }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={c} stroke={INK} strokeWidth={4} />
    <path d={`M ${x + 8},${y + h * 0.35} H ${x + w - 8} M ${x + 14},${y + h * 0.7} H ${x + w - 20}`} stroke={INK} strokeOpacity={0.22} strokeWidth={2.5} />
  </g>
);
