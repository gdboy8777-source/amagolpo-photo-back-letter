// Aligns the script text to the REAL narration audio (energy-based speech segmentation + dynamic programming).
// usage: node scripts/align.mjs [wav] [script] [out]
import fs from "fs";
const wavPath = process.argv[2] ?? "public/narration.wav";
const scriptPath = process.argv[3] ?? "assets/script.txt";
const outPath = process.argv[4] ?? "src/data/timing.json";

// ── wav → 10ms RMS envelope
const b = fs.readFileSync(wavPath);
let p = 12, dataOff = 0, dataLen = 0, sr = 24000, ch = 1;
while (p < b.length) {
  const id = b.toString("ascii", p, p + 4), sz = b.readUInt32LE(p + 4);
  if (id === "fmt ") { ch = b.readUInt16LE(p + 10); sr = b.readUInt32LE(p + 12); }
  if (id === "data") { dataOff = p + 8; dataLen = Math.min(sz, b.length - dataOff); break; }
  p += 8 + sz + (sz & 1);
}
const n = Math.floor(dataLen / 2 / ch), hop = Math.round(sr * 0.01), env = [];
for (let i = 0; i + hop * 2 <= n; i += hop) {
  let s = 0;
  for (let k = 0; k < hop * 2; k++) { const v = b.readInt16LE(dataOff + (i + k) * 2 * ch) / 32768; s += v * v; }
  env.push(Math.sqrt(s / (hop * 2)));
}
const duration = n / sr;
const sorted = [...env].sort((x, y) => x - y);
const peak = sorted[Math.floor(sorted.length * 0.97)];
const thr = peak * 0.045;
const segsFor = (minPause) => {
  const out = []; let s = -1, q = 0;
  env.forEach((v, i) => { if (v >= thr) { if (s < 0) s = i; q = 0; } else if (s >= 0) { q++; if (q >= minPause * 100) { out.push([s / 100, (i - q + 1) / 100]); s = -1; q = 0; } } });
  if (s >= 0) out.push([s / 100, env.length / 100]);
  return out.filter(([a, e]) => e - a >= 0.12);
};
const fine = segsFor(0.3);
const gapsFine = segsFor(0.07);

// ── script → paragraphs → chunks
const paras = fs.readFileSync(scriptPath, "utf8").split(/\r?\n\s*\r?\n/).map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
const chunks = [];
let inQuote = false;
paras.forEach((para, pi) => {
  const startedInQuote = inQuote;
  let cur = "", curQuote = inQuote;
  const parts = [];
  const flush = () => { if (cur.replace(/[\s“”—।,.]/g, "")) parts.push({ text: cur.trim(), quote: curQuote }); cur = ""; };
  for (const chr of para) {
    if (chr === "“") { flush(); inQuote = true; curQuote = true; continue; }
    if (chr === "”") { cur += ""; flush(); inQuote = false; curQuote = false; continue; }
    cur += chr;
  }
  flush();
  let ci = 0;
  for (const part of parts) {
    const sents = part.text.match(/[^।?!…]+[।?!…]*/g) ?? [part.text];
    let acc = "";
    const push = () => { if (acc.trim()) chunks.push({ id: chunks.length, p: pi, c: ci++, text: acc.trim().replace(/—$/, "").trim(), quote: part.quote, letter: part.quote && (startedInQuote || pi >= 51 && pi <= 57) && pi >= 51 && pi <= 57 }); acc = ""; };
    for (const s of sents) { acc += s; if (!(part.quote && [...acc].length < 28)) push(); }
    push();
  }
});

// ── DP: paragraphs → consecutive fine segments
const spoken = fine.reduce((a, [s, e]) => a + (e - s), 0);
const totalChars = paras.reduce((a, t) => a + [...t].length, 0);
const rate = spoken / totalChars;
const N = paras.length, M = fine.length;
const gapAfter = (j) => (j + 1 < M ? fine[j + 1][0] - fine[j][1] : 3);
const cost = (pi, a, e) => {
  const span = fine[e][1] - fine[a][0];
  const expect = [...paras[pi]].length * rate * 1.0 + 0.1;
  let c = Math.log(span / expect) ** 2 * 6;
  for (let j = a; j < e; j++) { const g = gapAfter(j); if (g > 0.8) c += (g - 0.8) * 6; }
  c -= Math.min(gapAfter(e), 1.6) * 1.2;
  return c;
};
const INF = 1e18;
const dp = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(INF));
const bk = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(-1));
dp[0][0] = 0;
for (let i = 1; i <= N; i++)
  for (let j = i; j <= M; j++)
    for (let k = Math.max(i - 1, j - 9); k < j; k++) {
      if (dp[i - 1][k] >= INF) continue;
      const c = dp[i - 1][k] + cost(i - 1, k, j - 1);
      if (c < dp[i][j]) { dp[i][j] = c; bk[i][j] = k; }
    }
const para = new Array(N);
{ let j = M; for (let i = N; i >= 1; i--) { const k = bk[i][j]; para[i - 1] = [fine[k][0], fine[j - 1][1], k, j - 1]; j = k; } }

// ── chunks inside a paragraph: snap proportional targets to real pauses
chunks.forEach((c) => (c.w = Math.max(6, [...c.text].length)));
for (let pi = 0; pi < N; pi++) {
  const [s, e, a, z] = para[pi];
  const mine = chunks.filter((c) => c.p === pi);
  const tot = mine.reduce((x, c) => x + c.w, 0);
  const pauses = gapsFine.map(([, ge], i) => [ge, gapsFine[i + 1]?.[0]]).filter(([x, y]) => y !== undefined && x > s + 0.3 && y < e - 0.3).map(([x, y]) => (x + y) / 2);
  let acc = 0, prev = s;
  mine.forEach((c, i) => {
    acc += c.w;
    let t = i === mine.length - 1 ? e : s + ((e - s) * acc) / tot;
    if (i < mine.length - 1 && pauses.length) {
      let best = null, bd = 1e9;
      for (const q of pauses) { const d = Math.abs(q - t); if (d < bd) { bd = d; best = q; } }
      if (best !== null && bd < Math.max(1.0, (e - s) * 0.2) && best > prev + 0.35) t = best;
    }
    c.s = +prev.toFixed(3); c.e = +t.toFixed(3);
    prev = t;
  });
  // tighten start of first chunk, keep chunk ends contiguous
}
fs.mkdirSync(outPath.replace(/\/[^/]+$/, ""), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({ duration, paras: para.map(([s, e], i) => ({ i, s, e, text: paras[i] })), chunks }, null, 1));
if (process.env.PRINT) {
  console.log("duration", duration, "segments", fine.length, "rate", rate.toFixed(4));
  chunks.forEach((c) => console.log(`${c.id}\tp${c.p}.${c.c}\t${c.s.toFixed(1)}-${c.e.toFixed(1)}\t${c.quote ? "Q" : "N"}${c.letter ? "L" : ""}\t${c.text.slice(0, 60)}`));
}
