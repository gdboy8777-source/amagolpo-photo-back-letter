import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EpisodeFrame } from "./engine/Episode";
import { compile } from "./engine/timeline";
import type { Timeline } from "./engine/timeline";
import { LETTER_END_F, LETTER_START_F, PLACED, TOTAL_FRAMES } from "./story/shots";
import { LetterScene, LineStrip } from "./Letter";

const SEED = 7;
const FLASH_S = [303.9, 305.9, 307.6, 457.4];
const cache = new Map<string, Timeline>();
const tlOf = (key: string, audio: (typeof PLACED)[number]["audio"]) => {
  let t = cache.get(key);
  if (!t) {
    t = compile(key, SEED, { audio });
    cache.set(key, t);
  }
  return t;
};

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const shot = PLACED.find((p) => f >= p.f0 && f < p.f1);
  const tl = useMemo(() => (shot ? tlOf(shot.key, shot.audio) : null), [shot?.key]);
  const inLetter = f >= LETTER_START_F && f < LETTER_END_F;
  const end = interpolate(f, [TOTAL_FRAMES - 70, TOTAL_FRAMES - 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flash = FLASH_S.reduce((m, s) => {
    const d = f - Math.round(s * 30);
    return d >= 0 && d < 9 ? Math.max(m, (1 - d / 9) * 0.85) : m;
  }, 0);
  return (
    <AbsoluteFill style={{ background: "#120d1c" }}>
      {shot && tl && !inLetter && (
        <AbsoluteFill style={{ opacity: interpolate(f, [shot.f1 - 7, shot.f1], [1, 0], { extrapolateLeft: "clamp" }), ...(shot.memory ? { filter: "sepia(0.32) saturate(1.08) contrast(1.02)" } : {}) }}>
          <EpisodeFrame tl={tl} f={f - shot.f0} handheld={0.55} bubbles={false} boil grain={false} debug={false} />
          {shot.memory && <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 70px rgba(80,40,20,0.35)", pointerEvents: "none" }} />}
        </AbsoluteFill>
      )}
      {shot?.key === "s21a" && <LineStrip ids={[110, 111]} f={f} />}
      {inLetter && <LetterScene start={LETTER_START_F} end={LETTER_END_F} />}
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "#120d1c", opacity: end, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
