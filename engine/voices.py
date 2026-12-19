"""Join per-speaker ElevenLabs takes into one narration track for the iq style.

usage: python3 voices.py <video folder>
reads   chunks.json (list of {"who", "text", ...} in speaking order) and chunks/NN.mp3 + chunks/NN.json (the take's word timings:
        creative_get_flow_run_status -> media[].words for that generation)
writes  narration.mp3 and words.json (all words, times shifted onto the joined track) and checks that the words match spec.json.
Gaps: 0.32 s between takes of the same speaker, 0.42 s when the speaker changes (a natural back-and-forth).
"""
import json, os, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf

d = sys.argv[1]
ch = json.load(open(os.path.join(d, "chunks.json")))
SR = 44100
tmp = tempfile.mkdtemp()
audio, words, t, prev = [], [], 0.0, None
for i, c in enumerate(ch):
    wav = os.path.join(tmp, f"{i}.wav")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(d, "chunks", f"{i:02d}.mp3"), "-ac", "1", "-ar", str(SR), wav], check=True)
    a, _ = sf.read(wav)
    if prev is not None:
        gap = 0.32 if c["who"] == prev else 0.42
        audio.append(np.zeros(int(gap * SR))); t += gap
    ws = json.load(open(os.path.join(d, "chunks", f"{i:02d}.json")))
    for w in ws:
        words.append({"text": w["text"], "type": "word", "start": round(t + w["start"], 3), "end": round(t + w["end"], 3), "who": c["who"]})
    audio.append(a); t += len(a) / SR; prev = c["who"]
out = np.concatenate(audio)
sf.write(os.path.join(tmp, "n.wav"), out, SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(tmp, "n.wav"), "-b:a", "160k", os.path.join(d, "narration.mp3")], check=True)
json.dump(words, open(os.path.join(d, "words.json"), "w"))

tok = lambda w: re.sub(r"[^A-Za-z0-9%\u00b0']", "", w)
spoken = [w["text"] for w in words if not (w["text"].startswith("[") or w["text"].endswith("]")) and tok(w["text"])]
spec = json.load(open(os.path.join(d, "spec.json")))
script = [x for b in spec["beats"] for l in b["lines"] for x in re.sub(r"\[[^\]]*\]", "", l["text"]).split() if tok(x)]
bad = [(i, a, b) for i, (a, b) in enumerate(zip(spoken, script)) if tok(a).lower() != tok(b).lower()]
print(f"narration {t:.1f} s, {len(spoken)} words (script {len(script)})", "OK" if len(spoken) == len(script) and not bad else f"MISMATCH {bad[:5]}")
