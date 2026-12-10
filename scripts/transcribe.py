# Independent transcription of the narration (faster-whisper) + audit of the DP alignment against it.
import json, sys
from faster_whisper import WhisperModel
model = WhisperModel("medium", device="cpu", compute_type="int8")
segs, info = model.transcribe("public/narration.wav", language="bn", word_timestamps=False, vad_filter=False, beam_size=5)
rows = [{"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()} for s in segs]
json.dump({"language": info.language, "segments": rows}, open("out/transcript.json", "w"), ensure_ascii=False, indent=1)
t = json.load(open("src/data/timing.json"))
# audit: for each whisper segment find the aligned chunk whose [s,e] overlaps the most and report the offset of the segment start
lines = []
for r in rows:
    best, ov = None, 0
    for c in t["chunks"]:
        o = min(r["end"], c["e"]) - max(r["start"], c["s"])
        if o > ov: best, ov = c, o
    lines.append(f'{r["start"]:7.2f}-{r["end"]:7.2f}  chunk {best["id"] if best else "-":>3}  [{best["s"] if best else 0:.1f}-{best["e"] if best else 0:.1f}]  {r["text"][:70]}')
open("out/transcript-audit.txt", "w").write("\n".join(lines))
print("segments", len(rows))
