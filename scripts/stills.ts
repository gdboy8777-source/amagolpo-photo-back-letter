// Renders review stills (one bundle, many frames) for the visual audit. usage: tsx scripts/stills.ts [outDir] [frame,frame,...]
import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { PLACED, TOTAL_FRAMES, CHUNKS } from "../src/story/shots";

const out = process.argv[2] ?? "out/stills";
fs.mkdirSync(out, { recursive: true });
let frames: { name: string; f: number }[] = [];
if (process.argv[3]) frames = process.argv[3].split(",").map((s) => ({ name: `f${s.padStart(5, "0")}`, f: +s }));
else {
  for (const p of PLACED) {
    const s = Math.round(CHUNKS[p.a].s * 30), e = Math.round(CHUNKS[p.b].e * 30);
    const pts = [Math.max(p.f0 + 12, s + 20), Math.round((s + e) / 2), Math.max(p.f0 + 12, e - 24)];
    pts.forEach((f, i) => frames.push({ name: `${p.key}_${i}`, f: Math.min(Math.max(f, p.f0 + 8), p.f1 - 10) }));
  }
  frames.push({ name: "letter_0", f: Math.round(CHUNKS[113].s * 30) }, { name: "letter_1", f: Math.round(CHUNKS[118].s * 30) + 40 }, { name: "end", f: TOTAL_FRAMES - 20 });
}
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const comp = await selectComposition({ serveUrl, id: "Video" });
for (const { name, f } of frames) {
  await renderStill({ composition: comp, serveUrl, frame: f, output: path.join(out, `${name}.jpg`), imageFormat: "jpeg", jpegQuality: 80 });
  console.log("still", name, f);
}
