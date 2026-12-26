"""Vertical teaser (YouTube Short) from a finished 16:9 iq video: its first K beats, redrawn vertically, same narration (no new credits).
usage, from inside the video's folder:  python3 ../../engine/teaser.py K [label]
Writes teaser/spec.json, teaser/scene.js, teaser/narration.wav, teaser/words.json, teaser/sfx -> ../sfx, then prints the length.
Render:  cd teaser && python3 ../../../engine/render2.py spec.json scene.js teaser.mp4   (WHATIF_FRAMES works too)
Pick K so it ends on a cliffhanger, 25-50 s long. The label under the title defaults to "Full video on the channel"."""
import json, os, re, sys
import numpy as np, soundfile as sf

K = int(sys.argv[1]); label = sys.argv[2] if len(sys.argv) > 2 else "Full video on the channel"
tok = lambda s: re.sub(r"[^\w]", "", s)
spec = json.load(open("spec.json")); beats = spec["beats"][:K]
assert 0 < K < len(spec["beats"]), "K must be smaller than the number of beats"
txt = lambda b: " ".join(l["text"] for l in b["lines"]) if b.get("lines") else b["text"]
n = sum(len([x for x in re.sub(r"\[[^\]]*\]", "", txt(b)).split() if tok(x)]) for b in beats)
words, kept, i = json.load(open(spec["narration"]["words"])), 0, 0
real = lambda w: not (w["text"].startswith("[") or w["text"].endswith("]")) and tok(w["text"])
while kept < n: kept += bool(real(words[i])); i += 1
last, nxt = words[i - 1]["end"], next(w["start"] for w in words[i:] if real(w))
a, sr = sf.read(spec["narration"]["audio"], always_2d=True); a = a.mean(1)
# cut in the quietest 30 ms between the last word and the next one, then fade
lo, hi = int(max(0, last - .05) * sr), int(max(nxt, last + .1) * sr); win = int(.03 * sr)
cut = min(range(lo, max(lo + 1, hi - win), int(.01 * sr)), key=lambda k: float(np.mean(a[k:k + win] ** 2))) + win // 2
a = a[:cut].copy(); f = min(len(a), int(.04 * sr)); a[-f:] *= np.linspace(1, 0, f)
os.makedirs("teaser", exist_ok=True)
sf.write("teaser/narration.wav", a, sr); json.dump(words[:i], open("teaser/words.json", "w"))
spec.update(beats=beats, part=label, landscape=False, narration={"audio": "narration.wav", "words": "words.json"},
            sfx=[dict(x, file="../" + x["file"]) for x in spec.get("sfx", []) if x["beat"] < K])
json.dump(spec, open("teaser/spec.json", "w"), indent=1)
open("teaser/scene.js", "w").write(open("scene.js").read() + f"\n;SCENE.beats.length = {K};\n")
print(json.dumps({"beats": K, "seconds": round(last + sum(float(b.get('hold', 0) or 0) for b in beats[:-1]) + 1.2, 1)}))
