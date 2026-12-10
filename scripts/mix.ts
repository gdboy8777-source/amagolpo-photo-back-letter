// Builds the final soundtrack: real narration (foreground) + very quiet music (Adana – Teental) + subtle synthesized SFX.
// Everything is mixed offline in JS; ffmpeg is only used to decode/encode.
import { execFileSync } from "child_process";
import fs from "fs";
import { PLACED, AUDIO_SECONDS, TOTAL_FRAMES, CHUNKS } from "../src/story/shots";
import { compile } from "../src/engine/timeline";

const SR = 48000;
const N = Math.ceil((TOTAL_FRAMES / 30) * SR);
const decode = (file: string): Float32Array => {
  const buf = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  return new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4).slice();
};
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const out = new Float32Array(N);
const sfx = new Float32Array(N);
const add = (buf: Float32Array, t: number, data: Float32Array, g = 1) => {
  const o = Math.round(t * SR);
  for (let i = 0; i < data.length; i++) if (o + i >= 0 && o + i < buf.length) buf[o + i] += data[i] * g;
};
// ── tiny synth kit
const noise = (len: number) => Float32Array.from({ length: len }, () => rnd() * 2 - 1);
const lp = (x: Float32Array, a: number) => { let y = 0; return x.map((v) => (y += a * (v - y))); };
const hp = (x: Float32Array, a: number) => { let y = 0; return x.map((v) => { y += a * (v - y); return v - y; }); };
const env = (x: Float32Array, atk: number, dec: number) => x.map((v, i) => v * Math.min(1, i / (atk * SR)) * Math.exp(-i / (dec * SR)));
const step = (soft: number) => { const n = Math.round(0.14 * SR); const b = env(lp(noise(n), soft), 0.004, 0.035); const th = Float32Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * 85 * i) / SR) * Math.exp(-i / (0.03 * SR)) * 0.6); return b.map((v, i) => v * 1.4 + th[i]); };
const click = () => { const n = Math.round(0.09 * SR); return Float32Array.from({ length: n }, (_, i) => (i < 0.004 * SR ? rnd() * 2 - 1 : 0) * 1 + (i > 0.05 * SR && i < 0.054 * SR ? rnd() * 1.4 - 0.7 : 0) + Math.sin(i / 9) * Math.exp(-i / (0.01 * SR)) * 0.3); };
const chirp = () => { const n = Math.round(0.16 * SR); const f0 = 2800 + rnd() * 2000, up = rnd() > 0.5 ? 1 : -1; return Float32Array.from({ length: n }, (_, i) => { const t = i / SR; return Math.sin(2 * Math.PI * (f0 + up * 1400 * t * 6 + Math.sin(t * 60) * 160) * t) * Math.sin((Math.PI * i) / n) ** 2; }); };
const cluck = () => { const n = Math.round(0.2 * SR); return Float32Array.from({ length: n }, (_, i) => { const t = i / SR; return Math.sin(2 * Math.PI * (520 - 600 * t) * t) * Math.exp(-t * 14) * (1 + Math.sin(t * 90) * 0.5); }); };
const cricket = () => { const n = Math.round(0.9 * SR); return Float32Array.from({ length: n }, (_, i) => { const t = i / SR; return Math.sin(2 * Math.PI * 4300 * t) * (Math.sin(2 * Math.PI * 28 * t) > 0.2 ? 1 : 0) * Math.sin((Math.PI * i) / n); }); };
const scratch = (dur: number) => { const n = Math.round(dur * SR); const x = hp(lp(noise(n), 0.5), 0.2); return x.map((v, i) => v * (Math.sin(i / 2300) > -0.2 ? 1 : 0.12) * (0.5 + 0.5 * Math.sin(i / 700))); };
const rustle = (dur = 0.5) => { const n = Math.round(dur * SR); return env(hp(noise(n), 0.15), 0.03, dur / 3).map((v, i) => v * (0.5 + 0.5 * Math.sin(i / 380))); };
const thump = () => { const n = Math.round(0.35 * SR); return Float32Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * 70 * i) / SR) * Math.exp(-i / (0.06 * SR)) + (rnd() - 0.5) * Math.exp(-i / (0.02 * SR)) * 0.4); };
const creak = () => { const n = Math.round(0.5 * SR); return Float32Array.from({ length: n }, (_, i) => { const t = i / SR; return Math.sin(2 * Math.PI * (210 + 120 * t + Math.sin(t * 40) * 20) * t) * Math.sin((Math.PI * i) / n) * 0.3; }); };
const bell = () => { const n = Math.round(1.2 * SR); return Float32Array.from({ length: n }, (_, i) => { const t = i / SR; return (Math.sin(2 * Math.PI * 1320 * t) + 0.5 * Math.sin(2 * Math.PI * 2640 * t)) * Math.exp(-t * 4); }); };
const bed = (kind: string, t0: number, t1: number) => {
  const dur = t1 - t0, n = Math.round(dur * SR);
  const fade = (i: number) => Math.min(1, i / (0.6 * SR), (n - i) / (0.6 * SR));
  const b = new Float32Array(n);
  const room = (c: number, g: number) => { const x = lp(noise(n), c); for (let i = 0; i < n; i++) b[i] += x[i] * g; };
  if (kind === "yard" || kind === "wedding") { room(0.012, 0.9); }
  if (kind === "room" || kind === "night") { room(0.006, 1.0); }
  if (kind === "ward") { room(0.02, 0.9); }
  if (kind === "shop" || kind === "print") { room(0.03, 0.8); }
  if (kind === "wedding") { room(0.05, 0.6); }
  // fan hum for ward / room
  if (kind === "ward" || kind === "room" || kind === "print") for (let i = 0; i < n; i++) b[i] += Math.sin((2 * Math.PI * 96 * i) / SR) * 0.05 * (0.8 + 0.2 * Math.sin(i / 9000));
  for (let i = 0; i < n; i++) b[i] *= fade(i);
  add(sfx, t0, b, 0.55);
  const scatter = (mk: () => Float32Array, every: number, g: number) => { for (let t = t0 + 0.8 + rnd() * every; t < t1 - 0.5; t += every * (0.5 + rnd())) add(sfx, t, mk(), g); };
  if (kind === "yard" || kind === "wedding") { scatter(chirp, 1.3, 0.05); scatter(cluck, 6, 0.035); }
  if (kind === "night") scatter(cricket, 1.6, 0.035);
  if (kind === "shop") { scatter(bell, 11, 0.025); }
  if (kind === "print") { scatter(() => rustle(0.7), 7, 0.03); }
  if (kind === "ward") scatter(() => thump().map((v) => v * 0.25), 9, 0.04);
};

// ── narration (normalised, foreground)
const nar = decode("public/narration.wav");
let pk = 0;
for (const v of nar) pk = Math.max(pk, Math.abs(v));
const sorted = Float32Array.from(nar.filter((_, i) => i % 7 === 0)).map(Math.abs).sort();
const p995 = sorted[Math.floor(sorted.length * 0.995)] || pk;
const ng = Math.min(0.8 / p995, 6);
for (let i = 0; i < nar.length && i < N; i++) out[i] += Math.max(-0.97, Math.min(0.97, nar[i] * ng));
let narRms = 0, cnt = 0;
for (let i = 0; i < nar.length; i++) { const v = nar[i] * ng; if (Math.abs(v) > 0.03) { narRms += v * v; cnt++; } }
narRms = Math.sqrt(narRms / Math.max(1, cnt));

// ── music: Adana – Teental, looped with cross-fade, VERY low, gently ducked under speech
const mus = decode("public/music.mp3");
const music = new Float32Array(N);
const xf = 4 * SR;
let pos = 0;
for (let i = 0; i < N; i++) {
  const k = i - pos;
  music[i] = mus[k % mus.length];
}
{ // crossfade the loop seam(s)
  const L = mus.length;
  for (let s = L; s < N; s += L) for (let j = 0; j < xf && s - xf + j >= 0 && s + j < N; j++) { const w = j / xf; music[s - xf + j] = mus[L - xf + j] * (1 - w) + mus[j] * w; }
}
let mr = 0;
for (let i = 0; i < Math.min(N, mus.length); i++) mr += music[i] * music[i];
mr = Math.sqrt(mr / Math.min(N, mus.length)) || 1;
const mg = (narRms * 0.12) / mr; // music ≈ −18 dB under the voice
const speaking = new Float32Array(Math.ceil(N / 480));
for (const c of CHUNKS) for (let k = Math.floor((c.s * SR) / 480); k < Math.min(speaking.length, Math.ceil((c.e * SR) / 480)); k++) speaking[k] = 1;
let duck = 1;
const swell = (t: number) => (Math.abs(t - CHUNKS[110].s) < 3 ? 1.25 : t > CHUNKS[146].s ? 1.35 : 1);
for (let i = 0; i < N; i++) {
  const target = speaking[Math.floor(i / 480)] ? 0.62 : 1;
  duck += (target - duck) * 0.0002;
  const t = i / SR;
  const fin = Math.min(1, t / 4), fout = Math.min(1, (TOTAL_FRAMES / 30 - t) / 4);
  out[i] += music[i] * mg * duck * swell(t) * fin * fout;
}

// ── SFX: ambience per shot + footsteps from the planner + door / pen / paper / shutter cues
const FLASH_S = [303.9, 305.9, 307.6, 457.4];
const stepSoft = step(0.12), stepHard = step(0.3);
for (const p of PLACED) {
  const t0 = p.f0 / 30, t1 = p.f1 / 30;
  bed(p.ambience, t0, t1);
  const tl = compile(p.key, 7, { audio: p.audio });
  const indoor = p.ambience !== "yard" && p.ambience !== "wedding";
  for (const id of Object.keys(tl.by)) {
    for (const m of tl.by[id].moves) {
      if (m.kind !== "walk") continue;
      for (const s of m.steps) add(sfx, (p.f0 + s.land) / 30, indoor ? stepHard : stepSoft, 0.16 * (id === "nipa" ? 0.8 : 1));
    }
    for (const u of tl.by[id].uses) if (u.kind === "write") add(sfx, (p.f0 + u.f0) / 30, scratch((u.f1 - u.f0) / 30), 0.05);
    for (const m of tl.by[id].moves) if (m.kind === "sit" || m.kind === "rise") add(sfx, (p.f0 + m.f1 - 4) / 30, rustle(0.35), 0.05);
  }
  for (const e of tl.events) if (e.name === "door-open" || e.name === "door-close") { add(sfx, (p.f0 + e.f) / 30, e.name === "door-open" ? creak() : thump(), 0.08); }
  if (p.key === "s19b") add(sfx, (p.f0 + 130) / 30, rustle(0.6), 0.06);
}
for (const s of FLASH_S) { add(sfx, s, click(), 0.09); add(sfx, s + 0.35, rustle(0.25), 0.03); }
add(sfx, CHUNKS[112].s - 0.4, rustle(0.9), 0.08); // photo turned over: paper rustle
add(sfx, CHUNKS[135].s + 1.0, thump(), 0.07); // frame hung on the wall
add(sfx, CHUNKS[135].s + 1.1, click(), 0.04);
for (let i = 0; i < N; i++) out[i] += sfx[i];

// ── limit + write wav (mono 16-bit, 48 kHz)
let mx = 0;
for (let i = 0; i < N; i++) mx = Math.max(mx, Math.abs(out[i]));
const norm = mx > 0.98 ? 0.98 / mx : 1;
const wav = Buffer.alloc(44 + N * 2);
wav.write("RIFF", 0); wav.writeUInt32LE(36 + N * 2, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) wav.writeInt16LE(Math.round(out[i] * norm * 32767), 44 + i * 2);
fs.mkdirSync("out", { recursive: true });
fs.writeFileSync("out/mix.wav", wav);
console.log(`mix written: ${(N / SR).toFixed(1)}s narration ×${ng.toFixed(2)} music ×${mg.toFixed(4)} peak ${mx.toFixed(2)} (audio ${AUDIO_SECONDS}s)`);
