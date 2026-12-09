"""Re-time narration words against the real audio (offline forced alignment with pocketsphinx).

ElevenLabs' word timings come from the text-to-speech alignment, not from the audio: measured on the
Dec 9 airplane they run ~0.1 s late on average and up to 0.5 s late on sentence-final words, so the
one-word captions trailed the voice. This aligns the script words to the actual waveform (checked against
the audio's pauses: within ~0.05 s) and returns corrected [start, end] per word.

usage (check only): python3 align.py narration.mp3 words.json   -> prints how far words.json is off
"""
import json, re, subprocess, sys, tempfile, os

# crude letter -> phone map, only for words missing from the CMU dictionary (timing comes from neighbours)
_L2P = {"a": "AE", "b": "B", "c": "K", "d": "D", "e": "EH", "f": "F", "g": "G", "h": "HH", "i": "IH", "j": "JH",
        "k": "K", "l": "L", "m": "M", "n": "N", "o": "AA", "p": "P", "q": "K", "r": "R", "s": "S", "t": "T", "u": "AH",
        "v": "V", "w": "W", "x": "K S", "y": "Y", "z": "Z", "'": ""}
_DIG = {"0": "Z IH R OW", "1": "W AH N", "2": "T UW", "3": "TH R IY", "4": "F AO R", "5": "F AY V", "6": "S IH K S",
        "7": "S EH V AH N", "8": "EY T", "9": "N AY N"}


def _key(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def align(audio_path, words):
    """words: list of spoken word strings (no [tags]). Returns list of (start, end) or None on failure."""
    from pocketsphinx import Decoder
    keys = [_key(w) or "uh" for w in words]
    tmp = tempfile.mkdtemp(); wav = os.path.join(tmp, "a16.wav")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", audio_path, "-ac", "1", "-ar", "16000", "-sample_fmt", "s16", wav], check=True)
    import wave
    with wave.open(wav) as f: data = f.readframes(f.getnframes())
    d = Decoder(bestpath=False, loglevel="FATAL")
    for k in set(keys):
        if d.lookup_word(k) is None:
            ph = " ".join(_DIG.get(c) or _L2P.get(c, "") for c in k).split()
            d.add_word(k, " ".join(ph or ["AH"]), True)
    d.set_align_text(" ".join(keys))
    d.start_utt(); d.process_raw(data, full_utt=True); d.end_utt()
    d.set_alignment()
    d.start_utt(); d.process_raw(data, full_utt=True); d.end_utt()
    seg = [(s.start / 100, (s.start + s.duration) / 100) for s in d.get_alignment() if s.name not in ("<sil>", "<s>", "</s>")]
    return seg if len(seg) == len(words) else None


def retime(audio_path, ws):
    """ws: ElevenLabs words (dicts with text/start/end, tags already removed). Returns (new_ws, report)."""
    try:
        seg = align(audio_path, [w["text"] for w in ws])
    except Exception as e:  # missing package, decode error...
        return ws, f"alignment failed ({e}); using ElevenLabs timings"
    if not seg:
        return ws, "alignment word count mismatch; using ElevenLabs timings"
    diffs = sorted(abs(w["start"] - s) for w, (s, e) in zip(ws, seg))
    med = diffs[len(diffs) // 2]
    if med > 0.6:  # aligner lost its place: do not trust it
        return ws, f"alignment disagrees too much (median {med:.2f}s); using ElevenLabs timings"
    out = [dict(w, start=s, end=max(e, s + 0.05)) for w, (s, e) in zip(ws, seg)]
    late = sum(1 for w, (s, e) in zip(ws, seg) if w["start"] - s > 0.2)
    return out, f"captions re-timed to the audio: ElevenLabs timings were off by median {med:.2f}s, max {diffs[-1]:.2f}s ({late} words >0.2s late)"


if __name__ == "__main__":
    ws = [w for w in json.load(open(sys.argv[2])) if not (w["text"].startswith("[") or w["text"].endswith("]"))]
    print(retime(sys.argv[1], ws)[1])
