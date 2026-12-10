// Compiles every shot against the real audio cues and reports planner issues / sync drift (no rendering).
import { PLACED, CHUNKS, TOTAL_FRAMES } from "../src/story/shots";
import { compile } from "../src/engine/timeline";
let bad = 0;
console.log("total frames", TOTAL_FRAMES, "=", (TOTAL_FRAMES / 30).toFixed(1), "s");
for (const p of PLACED) {
  const t0 = Date.now();
  const tl = compile(p.key, 7, { audio: p.audio });
  const errs = tl.issues.filter((i) => i.level === "error");
  const warns = tl.issues.filter((i) => i.level !== "error");
  const drift = tl.sync.filter((s) => s.drift > 4);
  console.log(`${p.key.padEnd(5)} f ${String(p.f0).padStart(5)}-${String(p.f1).padStart(5)} (${((p.f1 - p.f0) / 30).toFixed(1)}s) chunks ${p.a}-${p.b} dur ${tl.duration} ${Date.now() - t0}ms  errors:${errs.length} warns:${warns.length} drift:${drift.length}`);
  errs.forEach((e) => { bad++; console.log("   ERROR", e.msg); });
  warns.forEach((e) => console.log("   warn ", e.msg));
  drift.forEach((d) => console.log("   drift", d.what, d.drift));
  if (tl.duration > p.f1 - p.f0 + 10) console.log(`   !! timeline (${tl.duration}) longer than its slot (${p.f1 - p.f0})`);
}
console.log(bad ? `${bad} planner errors` : "no planner errors", "| chunks", CHUNKS.length);
