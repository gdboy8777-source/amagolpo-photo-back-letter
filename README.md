# আমাগল্প — ১৮ বছর পর ছবির পেছনের কথা (Remotion)

Code-based 2D animation (React/SVG, Remotion) in the supplied FIXED STYLE language, timed to the real narration audio.
Everything heavy runs on GitHub Actions: `preview-and-audit` (planner check + review stills + Whisper transcript audit) and `render-video` (parallel render → mix → release).

* `scripts/align.mjs` – speech segmentation + DP alignment of the script to `public/narration.wav` → `src/data/timing.json`
* `src/story/` – new cast, hand-built sets (yard, wedding yard, ward, shop, print shop, home), shot list (31 shots + letter close-up)
* `src/engine/` – style engine (rig, expressions, camera, planner) adapted from the style ZIP
* `scripts/mix.ts` – narration + Adana–Teental (very low) + synthesized SFX
