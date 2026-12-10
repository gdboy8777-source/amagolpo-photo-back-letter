import React, { useLayoutEffect, useRef, useState } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Atma";
import { CHUNKS, LETTER } from "./story/shots";
import { INK } from "./engine/furniture";

const { fontFamily: HAND } = loadFont("normal", { weights: ["500", "600"], subsets: ["bengali", "latin"] });
const FPS = 30;
const sec = (f: number) => f / FPS;

/** words of one chunk, revealed in step with the narration (pen "writes" them as they are spoken) */
const Words: React.FC<{ text: string; s: number; e: number; t: number }> = ({ text, s, e, t }) => {
  const words = text.split(" ");
  const prog = interpolate(t, [s, s + (e - s) * 0.92], [0, words.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      {words.map((w, i) => {
        const o = Math.min(1, Math.max(0, prog - i));
        return (
          <span key={i} style={{ opacity: o, filter: o < 1 ? `blur(${(1 - o) * 2}px)` : undefined }}>
            {w}{" "}
          </span>
        );
      })}
    </>
  );
};

/** Hands holding the photo – drawn with the same ink/flat language as the characters. */
const Hand: React.FC<{ x: number; y: number; flip?: boolean; shake: number }> = ({ x, y, flip, shake }) => (
  <g transform={`translate(${x + shake},${y + shake * 0.6}) scale(${flip ? -1 : 1},1)`}>
    <path d="M -10,160 L -34,90 Q -54,40 -10,34 L 70,40 Q 120,40 104,84 L 90,160 Z" fill="#c98f60" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-6 + i * 28},40 q 4,-50 ${14 + i * 2},-62 q 22,6 22,36`} fill="#c98f60" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    <path d="M -24,100 q -22,-22 -44,-52 q 6,-30 36,-6" fill="#c98f60" stroke={INK} strokeWidth={6} />
    <path d="M 20,150 q 30,6 60,0" stroke="#a14f63" strokeWidth={6} fill="none" opacity={0.6} />
  </g>
);

/** Full-screen close-up of the back of the photo while the letter is being read (chunks 112–121; 110–111 appear as already written). */
export const LetterScene: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const frame = useCurrentFrame();
  const t = sec(frame);
  const lines = CHUNKS.filter((c) => c.id >= 110 && c.id <= LETTER.b);
  // which paragraph is being written → scroll so it sits near the centre
  const idx = Math.max(0, lines.findIndex((c) => t < c.e));
  const cur = idx === -1 ? lines.length - 1 : idx;
  const refs = useRef<(HTMLParagraphElement | null)[]>([]);
  const [offs, setOffs] = useState<number[]>([]);
  useLayoutEffect(() => { setOffs(refs.current.map((r) => r?.offsetTop ?? 0)); }, []);
  const target = (i: number) => (i <= 1 || !offs.length ? 0 : Math.max(0, (offs[i] ?? 0) - 330));
  const scroll = interpolate(t, [lines[cur].s - 0.3, lines[cur].s + 0.7], [target(cur - 1), target(cur)], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shiftBase = cur === 0 ? 0 : 0;
  const open = interpolate(frame, [start, start + 14], [0, 1], { extrapolateRight: "clamp" });
  const close = interpolate(frame, [end - 14, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sh = Math.sin(frame / 4.4) * 1.6 + Math.sin(frame / 2.1) * 0.8;
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, #3a2a3d 0%, #1b1222 75%)", opacity: open * close, overflow: "hidden" }}>
      {/* soft lamp light */}
      <div style={{ position: "absolute", left: 360, top: -80, width: 1200, height: 900, background: "radial-gradient(ellipse, rgba(255,214,120,0.32), rgba(0,0,0,0) 65%)" }} />
      <div style={{ position: "absolute", left: 330, top: 70, width: 1260, height: 940, transform: `rotate(${-1.2 + Math.sin(frame / 70) * 0.25}deg) scale(${1 + (frame - start) * 0.00004})`, background: "#f6ead0", borderRadius: 10, border: `7px solid ${INK}`, boxShadow: "14px 18px 0 rgba(20,10,28,0.55)", overflow: "hidden" }}>
        {/* paper grain + faint photographic-paper stamp lines */}
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(120,90,60,0.05) 0 2px, rgba(0,0,0,0) 2px 7px)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", fontSize: 22, color: "rgba(60,40,70,0.32)", letterSpacing: 6 }}>PHOTO PAPER • 4×6</div>
        <div style={{ position: "absolute", left: 90, right: 80, top: 140 - scroll + shiftBase, fontFamily: HAND, fontWeight: 500, fontSize: 52, lineHeight: "74px", color: "#1d2f6b" }}>
          {lines.map((c) => (
            <p key={c.id} ref={(el) => { refs.current[c.id - 110] = el; }} style={{ margin: "0 0 34px 0", textShadow: "0 0 1px rgba(29,47,107,0.5)" }}>
              <Words text={c.text} s={c.id <= 111 ? -10 : c.s} e={c.id <= 111 ? -9 : c.e} t={t} />
            </p>
          ))}
        </div>
        {/* fade the paper top & bottom so the scrolling stays soft */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: "linear-gradient(#f6ead0, rgba(246,234,208,0))" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 110, background: "linear-gradient(rgba(246,234,208,0), #f6ead0 90%)" }} />
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Hand x={250} y={900} shake={sh} />
        <Hand x={1670} y={900} flip shake={-sh} />
      </svg>
    </div>
  );
};

/** For the wedding cut-away: the line being read appears as a handwritten strip across the lower third. */
export const LineStrip: React.FC<{ ids: number[]; f: number }> = ({ ids, f }) => {
  const t = sec(f);
  const c = ids.map((i) => CHUNKS[i]).find((k) => t >= k.s - 0.2 && t < k.e + 0.4);
  if (!c) return null;
  const o = interpolate(t, [c.s - 0.2, c.s + 0.2, c.e, c.e + 0.4], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 170, right: 170, top: 70, opacity: o, transform: `translateY(${(1 - o) * 12}px) rotate(-0.6deg)`, background: "#f6ead0", border: `5px solid ${INK}`, borderRadius: 8, padding: "18px 36px", boxShadow: "8px 10px 0 rgba(20,10,28,0.5)", fontFamily: HAND, fontSize: 46, lineHeight: 1.5, color: "#1d2f6b", textAlign: "center" }}>
      <Words text={c.text} s={c.s} e={c.e} t={t} />
    </div>
  );
};
