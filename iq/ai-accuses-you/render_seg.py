"""Render a What If v2 short: narration first, then frames timed to the narration, then sound.

usage: python3 render2.py spec.json scene.js out.mp4
spec.json: {"beats": [{"text": "What if ...?", "hook": true, "hookLines": ["What if Earth", "stopped spinning?"]},
                      {"stamp": "0 seconds", "sub": "1,670 km/h", "text": "..."}, ...]}
"""
import base64, json, os, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from playwright.sync_api import sync_playwright

HERE = "/home/claude/what-if-videos/engine"
MODEL_DIR = os.environ.get("WHATIF_MODELS", os.path.expanduser("~/whatif-models"))
SPEC, SCENE, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
VOICE, SPEED = os.environ.get("WHATIF_VOICE", "bm_george"), float(os.environ.get("WHATIF_SPEED", "1.1"))
FPS, SR = 30, 48000
rng = np.random.default_rng(7)


_ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
_UNITS = [  # written unit -> (one, many); longest first
    ("km/h", "kilometer per hour", "kilometers per hour"), ("m/s", "meter per second", "meters per second"), ("mph", "mile per hour", "miles per hour"),
    ("mmHg", "millimeter of mercury", "millimeters of mercury"), ("bpm", "beat per minute", "beats per minute"),
    ("km", "kilometer", "kilometers"), ("cm", "centimeter", "centimeters"), ("mm", "millimeter", "millimeters"), ("kg", "kilogram", "kilograms"),
    ("mL", "milliliter", "milliliters"), ("ml", "milliliter", "milliliters"), ("ft", "foot", "feet"), ("lb", "pound", "pounds"),
    ("m", "meter", "meters"), ("g", "gee", "gee")]  # "2 g" means gravity in these videos; write "grams" in full
_YEAR_BEFORE = (r"(?:in|year|since|until|till|by|before|after|around|early|late|of|from|to|and|the|summer|winter|spring|fall|autumn|"
                r"january|february|march|april|may|june|july|august|september|october|november|december|\d{1,2},)")


def _two(n):
    return _ONES[n] if n < 20 else _TENS[n // 10] + ("" if n % 10 == 0 else " " + _ONES[n % 10])


def year_words(y):
    """1800 -> eighteen hundred, 1846 -> eighteen forty six, 1905 -> nineteen oh five, 2004 -> two thousand four."""
    hi, lo = divmod(y, 100)
    if 2000 <= y <= 2009: return "two thousand" + ("" if lo == 0 else " " + _ONES[lo])
    return _two(hi) + " " + ("hundred" if lo == 0 else "oh " + _ONES[lo] if lo < 10 else _two(lo))


def spoken(s):
    """The text the narrator reads: years, units and symbols written out so they are pronounced properly."""
    dec = lambda m: year_words(int(m[1])) + "s"
    s = re.sub(r"\b(1[1-9]\d0|20\d0)s\b", lambda m: re.sub(r"ys$", "ies", dec(m)), s)  # the 1800s, the 1960s
    unit = r"(?!\s*(?:%|°|(?:km/h|m/s|mph|km|cm|mm|kg|mL|ml|ft|lb|m|g)\b|(?:kilo|centi|milli|meter|metre|mile|feet|foot|degree|percent|people|year|day|hour|minute|second|time|pound|calorie|liter|ton)))"
    s = re.sub(r"(?i)\b(" + _YEAR_BEFORE + r"\s+)(1[1-9]\d\d|20\d\d)\b(?![,.]\d)" + unit, lambda m: m[1] + year_words(int(m[2])), s)
    s = re.sub(r"(?<=\d),(?=\d{3})", "", s)
    s = re.sub(r"(^|\s)[-−](?=\d)", r"\1minus ", s)
    s = re.sub(r"(\d)\s?°\s?([CF])\b", lambda m: m[1] + " degrees " + {"C": "Celsius", "F": "Fahrenheit"}[m[2]], s)
    s = re.sub(r"\b1 degrees\b", "1 degree", s)
    for u, one, many in _UNITS:
        s = re.sub(r"(?<![\d.])(\d+(?:\.\d+)?)\s?" + re.escape(u) + r"(?![\w/])", lambda m: m[1] + " " + (one if m[1] == "1" else many), s)
    return s.replace("°C", " degrees Celsius").replace("°F", " degrees Fahrenheit").replace("%", " percent").replace("’", "'")


def _trim(a):
    nz = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, nz[0] - 300): nz[-1] + 900] if len(nz) else a


def _align(k, phrase, a):
    """Word start/end times inside one synthesized phrase: split by phoneme count, then snap each
    boundary to the quietest 10 ms frame within 90 ms (the gaps between words)."""
    words = phrase.split()
    wts = []
    for w in words:
        bare = re.sub(r"[^\w/%°²]", "", w).lower()
        units = {"km/h": "kilometers per hour", "km": "kilometers", "m/s": "meters per second", "°c": "degrees celsius", "%": "percent", "mph": "miles per hour"}
        core = units.get(bare) or re.sub(r"[^\w,]", "", spoken(w)) or w
        try: n = len(re.sub(r"[\sˈˌ.,]", "", k.tokenizer.phonemize(core, "en-gb")))
        except Exception: n = len(core)
        wts.append(max(1, n) + 1.0)
    dur = len(a) / SR
    edges = np.concatenate([[0], np.cumsum(wts)]) / sum(wts) * dur
    hop = int(0.01 * SR)
    env = np.sqrt(np.convolve(a ** 2, np.ones(hop * 2) / (hop * 2), "same"))[::hop]
    for j in range(1, len(edges) - 1):
        c = int(edges[j] / 0.01); lo, hi = max(0, c - 9), min(len(env) - 1, c + 9)
        if hi > lo:
            m = lo + int(np.argmin(env[lo:hi + 1]))
            edges[j] = min(max(m * 0.01, edges[j - 1] + 0.06), dur)
    return [[w, float(edges[j]), float(edges[j + 1])] for j, w in enumerate(words)]


def narrate(beats):
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(MODEL_DIR, "kokoro-v1.0.onnx"), os.path.join(MODEL_DIR, "voices-v1.0.bin"))
    clips, t = [], 0.25
    print("PRONUNCIATION CHECK (what the narrator will say):")
    for b in beats:
        say = spoken(b["text"]); print("  -", say, "\n     /" + k.tokenizer.phonemize(say, "en-gb") + "/")
    for i, b in enumerate(beats):
        b["t0"], words, start = t, [], t
        for ph in [p for p in re.split(r"(?<=[,.;:?!])\s+", b["text"].strip()) if p]:
            a, sr = k.create(spoken(ph), voice=VOICE, speed=SPEED, lang="en-gb")
            a = _trim(resample_poly(a, SR // sr, 1).astype(np.float64))
            words += [[w, t + s, t + e] for w, s, e in _align(k, ph, a)]
            clips.append((t, a))
            t += len(a) / SR + (0.14 if ph.endswith(",") else 0.22 if ph[-1] in ".;:?!" else 0.05)
        b["words"], b["speech"] = words, t - start
        gap = (0.4 + float(b.get("hold", 0) or 0)) if i < len(beats) - 1 else 0.9
        t += gap
        b["t1"] = t
    beats[0]["t0"] = 0.0
    return clips, t


def _tok(w):
    return re.sub(r"[^A-Za-z0-9%\u00b0']", "", w)


def external(spec, beats):
    """Narration from a premium TTS file (spec.narration = {audio, words}) with its word timings."""
    nar = spec["narration"]
    a, sr = sf.read(nar["audio"], always_2d=True); a = a.mean(1)
    if sr != SR: a = resample_poly(a, SR, sr)
    ws = [w for w in json.load(open(nar["words"])) if not (w["text"].startswith("[") or w["text"].endswith("]")) and _tok(w["text"])]
    if os.environ.get("WHATIF_ALIGN", "1") != "0":  # ElevenLabs timings lag the audio; re-time words on the real waveform
        sys.path.insert(0, HERE); from align import retime
        ws, rep = retime(nar["audio"], ws); print("[align]", rep, flush=True)
    # beat holds: "hold": seconds of silence inserted after a beat's last word (the picture keeps going), so a build step or a
    # failure can play out before the narration moves on. Word times after the hold shift by the inserted time.
    counts = [len([x for x in re.sub(r"\[[^\]]*\]", "", b["text"]).split() if _tok(x)]) for b in beats]
    assert sum(counts) == len(ws), f"word count mismatch: script {sum(counts)} vs audio {len(ws)}"
    holds = [float(b.get("hold", spec.get("beat_hold", 0)) or 0) if j < len(beats) - 1 else 0.0 for j, b in enumerate(beats)]
    if any(h > 0 for h in holds):
        segs, shift, i, prev = [], 0.0, 0, 0
        for j, n in enumerate(counts):
            i += n
            if holds[j] <= 0 or i >= len(ws): continue
            # splice the silence into the real pause between the two words: TTS word timings often end early (sentence-final words
            # run on), so search the actual audio from late in the last word to just after the next word's start for the quietest 30 ms
            ta, tb = ws[i - 1]["end"] - shift, ws[i]["start"] - shift   # ws times already include earlier holds; a[] does not
            lo, hi = int(max(0, ta - .05) * SR), int(min(len(a) / SR, max(tb, ta) + .45) * SR); hop, win = int(.01 * SR), int(.03 * SR)
            best, ci = None, int((ta + tb) / 2 * SR)
            for k in range(lo, max(lo + 1, hi - win), hop):
                e = float(np.sqrt(np.mean(a[k:k + win] ** 2)))
                if best is None or e < best - 1e-6: best, ci = e, k + win // 2
            segs.append(a[prev:ci]); segs.append(np.zeros(int(holds[j] * SR))); prev = ci; shift += holds[j]
            for w in ws[i:]: w["start"] += holds[j]; w["end"] += holds[j]
        segs.append(a[prev:]); a = np.concatenate(segs)
    i = 0
    for b, n in zip(beats, counts):
        b["words"] = [[re.sub(r"^[^\w$]+|[.,!?;:\u2014\u2026]+$", "", w["text"]), w["start"], w["end"]] for w in ws[i:i + n]]
        b["t0"] = max(0.0, ws[i]["start"] - 0.15); i += n
    beats[0]["t0"] = 0.0
    T = ws[-1]["end"] + 1.2
    for j, b in enumerate(beats): b["t1"] = beats[j + 1]["t0"] if j + 1 < len(beats) else T
    voice = np.zeros(int(T * SR) + SR); voice[:len(a)] += a[:len(voice)]
    return voice / (np.abs(voice).max() or 1) * 0.92, T


def synth_bright(beats, T, cut_times):
    """Upbeat bed for build videos: plucky major chords, soft kick, claps, pops on every cut."""
    n = int(T * SR) + SR; tt = np.arange(n) / SR; out = np.zeros(n)
    bpm = 112; q = 60 / bpm; e8 = q / 2
    prog = [(261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7)]  # C Am F G
    for k, t0 in enumerate(np.arange(0, T, e8)):
        ch = prog[int(t0 / (q * 4)) % 4]; f = ch[k % 3] * (2 if k % 4 == 3 else 1)
        i0 = int(t0 * SR); L = int(0.28 * SR); x = np.arange(L) / SR
        pl = (np.sin(2 * np.pi * f * x) + .3 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 14) * 0.06
        out[i0:i0 + L] += pl[: n - i0]
    for k, t0 in enumerate(np.arange(0, T, q)):
        ch = prog[int(t0 / (q * 4)) % 4]; i0 = int(t0 * SR)
        L = int(0.3 * SR); x = np.arange(L) / SR
        kick = np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-x * 35)) / SR) * np.exp(-x * 11) * 0.3
        out[i0:i0 + L] += kick[: n - i0]
        Lb = int(q * SR); xb = np.arange(Lb) / SR
        bass = np.sin(2 * np.pi * ch[0] / 2 * xb) * np.exp(-xb * 4) * 0.09
        out[i0:i0 + Lb] += bass[: n - i0]
        if k % 2 == 1:
            Lc = int(0.12 * SR); cl = sosfilt(butter(2, [900, 3000], "band", fs=SR, output="sos"), rng.standard_normal(Lc)) * np.exp(-np.arange(Lc) / SR * 40) * 0.12
            out[i0:i0 + Lc] += cl[: n - i0]
    for c in cut_times:  # bubbly pop on each cut
        i0 = int(c * SR); L = int(0.12 * SR); x = np.arange(L) / SR
        pop = np.sin(2 * np.pi * np.cumsum(400 + 900 * x / 0.12) / SR) * np.exp(-x * 30) * 0.12
        out[i0:i0 + L] += pop[: n - i0]
    out *= np.clip((T - tt) / 0.8, 0, 1)
    return out


def synth_mystery(beats, T, cut_times):
    """Quiet suspense bed for the iq style: low minor drone, a ticking clock, sparse music-box notes, a soft whoosh on cuts."""
    n = int(T * SR) + SR; tt = np.arange(n) / SR; out = np.zeros(n)
    lp = butter(2, 500, "low", fs=SR, output="sos")
    drone = sum(np.sin(2 * np.pi * f * tt + np.sin(tt * .13 * (i + 1)) * 2) for i, f in enumerate((55.0, 82.4, 110.3, 130.8)))
    out += sosfilt(lp, drone) * 0.05 * (0.8 + 0.2 * np.sin(tt * .21))
    for t0 in np.arange(0.5, T, 1.0):  # tick-tock
        i0 = int(t0 * SR); L = int(0.03 * SR); x = np.arange(L) / SR; f = 2400 if int(t0) % 2 else 1900
        out[i0:i0 + L] += (np.sin(2 * np.pi * f * x) * np.exp(-x * 220) * 0.05)[: n - i0]
    notes = [440.0, 523.3, 659.3, 587.3, 493.9, 392.0, 440.0, 329.6]   # A minor music box
    for k, t0 in enumerate(np.arange(1.0, T, 2.25)):
        i0 = int(t0 * SR); L = int(1.6 * SR); x = np.arange(L) / SR; f = notes[k % len(notes)] * 2
        tone = (np.sin(2 * np.pi * f * x) + .35 * np.sin(2 * np.pi * f * 2.01 * x) + .15 * np.sin(2 * np.pi * f * 3.98 * x)) * np.exp(-x * 3.2) * 0.035
        out[i0:i0 + L] += tone[: n - i0]
    bp = butter(2, [300, 2500], "band", fs=SR, output="sos")
    for c in cut_times:
        i0 = int(max(0, c - 0.18) * SR); L = int(0.36 * SR); x = np.arange(L) / L
        out[i0:i0 + L] += (sosfilt(bp, rng.standard_normal(L)) * np.exp(-((x - .5) / .2) ** 2) * 0.05)[: n - i0]
    out *= np.clip((T - tt) / 1.0, 0, 1) * np.clip(tt / .8, 0, 1)
    return out


def synth_audio(beats, T, cut_times):
    n = int(T * SR) + SR
    tt = np.arange(n) / SR
    out = np.zeros(n)
    inten = np.zeros(n)
    for i, b in enumerate(beats):  # escalation level 0..1 over time
        inten[int(b["t0"] * SR):] = i / max(1, len(beats) - 1)
    lp = butter(2, 900, "low", fs=SR, output="sos")
    # dark drone: detuned saws on A, through a lowpass; gets louder as things escalate
    root = 55.0
    saw = sum(((tt * f * m) % 1.0 - .5) for f in (root, root * 1.007, root * 2.003, root * 1.498) for m in (1,))
    out += sosfilt(lp, saw) * (0.10 + 0.12 * inten)
    # pulse: 8th notes at 100 bpm on the root, filter opens with intensity
    bpm, step = 100, 60 / 100 / 2
    env = np.exp(-((tt % step) / (0.09 + 0.05 * inten)))
    pulse = np.sin(2 * np.pi * root * 2 * tt) * env
    out += pulse * (0.05 + 0.13 * inten)
    # kick on quarters once things get going, hats later
    q = 60 / bpm
    for k0 in np.arange(0, T, q):
        i0 = int(k0 * SR); lvl = inten[min(i0, n - 1)]
        if lvl < 0.15: continue
        L = int(0.35 * SR); x = np.arange(L) / SR
        f = 45 + 80 * np.exp(-x * 30)
        kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 9) * (0.35 + 0.25 * lvl)
        out[i0:i0 + L] += kick[: n - i0]
        if lvl > 0.5:
            Lh = int(0.05 * SR); hh = rng.standard_normal(Lh) * np.exp(-np.arange(Lh) / SR * 70) * 0.05
            j0 = int((k0 + q / 2) * SR); out[j0:j0 + Lh] += hh[: max(0, n - j0)]
    # impact on every stamp, whoosh on every cut
    for b in beats[1:]:
        i0 = int(b["t0"] * SR); L = int(1.6 * SR); x = np.arange(L) / SR
        boom = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-x * 12)) / SR) * np.exp(-x * 2.6) * 0.55
        nz = sosfilt(butter(2, 2500, "low", fs=SR, output="sos"), rng.standard_normal(L)) * np.exp(-x * 9) * 0.35
        out[i0:i0 + L] += (boom + nz)[: n - i0]
    bp = [butter(2, [f * .7, f * 1.4], "band", fs=SR, output="sos") for f in (400, 900, 1800, 3200)]
    for c in cut_times:
        i0 = int(max(0, c - 0.22) * SR); L = int(0.45 * SR); x = np.arange(L) / L
        w = sum(sosfilt(s, rng.standard_normal(L)) * np.exp(-((x - p) / .12) ** 2) for s, p in zip(bp, (.2, .35, .5, .65)))
        out[i0:i0 + L] += (w * 0.22)[: n - i0]
    # fade the bed out at the end
    fo = np.clip((T - tt) / 0.5, 0, 1); out *= fo
    return out


def main():
    spec = json.load(open(SPEC))
    beats = spec["beats"]
    for b in beats:  # iq style: a beat is spoken lines [{"who": "N" | "MAYA" | ..., "text": ...}]; text = the lines joined, spk = speaker of every word
        if b.get("lines"):
            b["text"] = " ".join(l["text"] for l in b["lines"])
            b["spk"] = [l["who"] for l in b["lines"] for x in re.sub(r"\[[^\]]*\]", "", l["text"]).split() if _tok(x)]
        if spec.get("style") == "iq":  # caption chunks end at sentence / clause ends
            b["ends"] = [bool(re.search(r"[.?!,:;\u2014\u2026]$", x)) for x in re.sub(r"\[[^\]]*\]", "", b["text"]).split() if _tok(x)]
    THUMB = os.environ.get("WHATIF_THUMB")  # thumbnail mode: SCENE.thumbnail(E) -> 1280x720 JPEG, no narration needed
    if THUMB:
        voice, T = None, 1.0
        for b in beats: b["t0"], b["t1"], b["words"] = 0.0, 1.0, []
    elif spec.get("narration"):
        voice, T = external(spec, beats)
    else:
        clips, T = narrate(beats)
        voice = np.zeros(int(T * SR) + SR)
        for t0, a in clips:
            i0 = int(t0 * SR); voice[i0:i0 + len(a)] += a
        voice = voice / (np.abs(voice).max() or 1) * 0.92
    TLd = {"T": T, "clock": spec.get("clock"), "style": spec.get("style"), "follow": spec.get("follow_at"), "title": spec.get("title"), "part": spec.get("part"), "cast": spec.get("cast"), "landscape": bool(spec.get("landscape")),
           "beats": [{k: b.get(k) for k in ("t0", "t1", "stamp", "sub", "text", "words", "hook", "hookLines", "meter", "time", "timeText", "stat", "labels", "spk", "lines", "ends")} for b in beats]}

    if os.environ.get("TLDUMP"): json.dump(TLd, open(os.environ["TLDUMP"], "w")); print("T", T); return
    tmp = tempfile.mkdtemp()
    silent = os.path.join(tmp, "v.mp4")
    files = {"engine.js": "engine.js", "kit.js": "kit.js", "buildkit.js": "buildkit.js", "flat.js": "flat.js", "people.js": "people.js", "three-bundle.js": "three-bundle.js", "anton.woff2": "anton.woff2",
             "mont800.woff2": "mont800.woff2", "mont900.woff2": "mont900.woff2", "caveat700.woff2": "caveat700.woff2"}
    html = """<!doctype html><html><head><meta charset=utf-8><style>
@font-face{font-family:Anton;src:url(anton.woff2)}@font-face{font-family:Mont;font-weight:800;src:url(mont800.woff2)}
@font-face{font-family:Mont;font-weight:900;src:url(mont900.woff2)}@font-face{font-family:Caveat;font-weight:700;src:url(caveat700.woff2)}html,body{margin:0;background:#000}</style></head>
<body><div style="font:900 20px Mont">.</div><div style="font:20px Anton">.</div>
<script src="three-bundle.js"></script><script src="engine.js"></script><script src="kit.js"></script><script src="buildkit.js"></script><script src="flat.js"></script><script src="people.js"></script><script src="scene.js"></script></body></html>"""

    def route(r):
        name = r.request.url.split("https://v.local/", 1)[-1]
        if name in ("", "index.html"): return r.fulfill(body=html, content_type="text/html")
        if name == "scene.js": return r.fulfill(path=os.path.abspath(SCENE), content_type="application/javascript")
        if name in files:
            ct = "font/woff2" if name.endswith("woff2") else "application/javascript"
            return r.fulfill(path=os.path.join(HERE, files[name]), content_type=ct)
        return r.abort()

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome",
                              args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        land = bool(spec.get("landscape"))  # landscape iq videos: 1920x1080 frames (same half-size viewport idea as vertical)
        pg = b.new_page(viewport={"width": 960, "height": 540} if land else {"width": 540, "height": 960})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("https://v.local/**", route)
        pg.add_init_script("window.TL=" + json.dumps(TLd))
        pg.goto("https://v.local/index.html", wait_until="domcontentloaded")
        pg.wait_for_function("typeof SCENE!=='undefined' && typeof frame==='function'", timeout=60000)
        pg.evaluate("document.fonts.load('800 32px Mont').then(()=>document.fonts.load('900 80px Mont')).then(()=>document.fonts.load('80px Anton')).then(()=>document.fonts.load('700 80px Caveat'))")
        pg.evaluate("init()")
        if errs: raise SystemExit("page error: " + errs[0])
        if THUMB:
            if not pg.evaluate("typeof SCENE.thumbnail==='function'"): raise SystemExit("scene.js has no SCENE.thumbnail(E)")
            for q in (90, 88, 84, 80, 75):
                img = base64.b64decode(pg.evaluate(f"thumbJPEG({q / 100})"))
                if len(img) < 2_000_000: break
            if errs: raise SystemExit("page error in thumbnail: " + errs[0])
            open(THUMB, "wb").write(img); b.close()
            print(json.dumps({"thumb": THUMB, "bytes": len(img), "quality": q})); return
        nshots = pg.evaluate("SCENE.beats.map(b=>b.length)")
        assert len(nshots) == len(beats), f"scene has {len(nshots)} beats, spec has {len(beats)}"
        cut_times = pg.evaluate("cutTimes()")
        nfr = int(np.ceil(T * FPS))
        if os.environ.get("WHATIF_ARMCHECK"):  # pose every frame without drawing and dump arm data (engine/armcheck.py reads it)
            data = []
            for i in range(0, nfr, 30):
                data += pg.evaluate("(a)=>{const o=[];for(let i=a[0];i<a[1];i++)o.push(armFrame(i/%d));return o}" % FPS, [i, min(nfr, i + 30)])
            json.dump({"T": T, "fps": FPS, "frames": data, "beats": [[x["t0"], x["t1"]] for x in beats]}, open(os.environ["WHATIF_ARMCHECK"], "w"))
            if errs: print("page errors:", errs[:3])
            return
        only = os.environ.get("WHATIF_FRAMES")  # e.g. "30,200,400" to render stills only
        if only:
            for f in only.split(","):
                img = base64.b64decode(pg.evaluate(f"frameJPEG({int(f)}/{FPS})"))
                open(OUT.replace(".mp4", f"_{f}.jpg"), "wb").write(img)
            if errs: print("page errors:", errs[:3])
            print(json.dumps({"T": T, "beats": [[round(x["t0"], 2), round(x["t1"], 2)] for x in beats]}))
            return
        if os.environ.get("PROF"):
            for t in os.environ["PROF"].split(","):
                q = pg.evaluate("(t)=>{frameJPEG(t);const a=performance.now();for(let i=1;i<4;i++)frame(t+i/30);const b=performance.now();frameJPEG(t+.1);const d=performance.now();return [(b-a)/3,d-b]}", float(t)); print(t, [round(x) for x in q], flush=True)
            return
        SEG = os.environ.get("SEG")
        if SEG:
            a0, b0 = [int(x) for x in SEG.split(":")]; b0 = min(b0, nfr)
            ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
            for i in range(a0, b0, 6):
                for f in pg.evaluate("(a)=>{const o=[];for(let i=a[0];i<a[1];i++)o.push(frameJPEG(i/%d));return o}" % FPS, [i, min(b0, i + 6)]): ff.stdin.write(base64.b64decode(f))
            ff.stdin.close(); ff.wait(); b.close()
            if errs: raise SystemExit("page error: " + errs[0])
            print("seg done", SEG, flush=True); return
        if os.environ.get("CUTS"):
            json.dump({"cuts": cut_times, "T": T, "nfr": nfr}, open(os.environ["CUTS"], "w")); b.close(); return
        VID = os.environ.get("VID")
        if VID: nfr = 0; silent = VID
        ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg",
                               "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p", silent if not VID else os.path.join(tmp, "none.mp4")],
                              stdin=subprocess.PIPE)
        for i in range(0, nfr, 6):
            fr = pg.evaluate("(a)=>{const o=[];for(let i=a[0];i<a[1];i++)o.push(frameJPEG(i/%d));return o}" % FPS, [i, min(nfr, i + 6)])
            for f in fr: ff.stdin.write(base64.b64decode(f))
            if i % 150 == 0: print(f"frame {i}/{nfr}", flush=True)
        ff.stdin.close(); ff.wait(); b.close()
        if errs: raise SystemExit("page error during render: " + errs[0])

    mf = spec.get("music_file")
    if mf:  # a real music track: loop it to length, fade out, add soft pops on cuts, duck under the voice
        mu, msr = sf.read(mf, always_2d=True); mu = mu.mean(1)
        if msr != SR: mu = resample_poly(mu, SR, msr)
        need = int(T * SR) + SR; reps = int(np.ceil(need / len(mu))); bed = np.tile(mu, reps)[:need]
        bed = bed / (np.abs(bed).max() or 1) * 0.5
        tt = np.arange(need) / SR; bed *= np.clip((T - tt) / 1.2, 0, 1) * np.clip(tt / .3, 0, 1)
        for c in cut_times:
            i0 = int(c * SR); L = int(0.1 * SR); x = np.arange(L) / SR
            pop = np.sin(2 * np.pi * np.cumsum(500 + 1000 * x / 0.1) / SR) * np.exp(-x * 35) * 0.07
            bed[i0:i0 + L] += pop[: need - i0]
        gain, depth = float(spec.get("music_gain", 0.32)), 0.5
    else:
        bed = {"bright": synth_bright, "mystery": synth_mystery}.get(spec.get("music"), synth_audio)(beats, T, cut_times)
        gain, depth = 0.75, 0.45
    m = min(len(bed), len(voice))
    duck = 1 - depth * np.convolve((np.abs(voice[:m]) > 0.02).astype(float), np.ones(4800) / 4800, "same")
    mix = bed[:m] * duck * gain + voice[:m]
    # sound effects: spec "sfx": [{"file": "sfx/knock.mp3", "beat": 1, "word": "Every", "at": -2.7, "gain": .8}] -> the file starts at
    # that word's time in that beat (after holds) plus "at" seconds (or at beat start + "at" without "word"); paths relative to the spec
    for fx in spec.get("sfx", []):
        b = beats[fx["beat"]]; t0 = b["t0"]
        if fx.get("word"):
            hits = [w[1] for w in b.get("words", []) if _tok(w[0]).lower() == _tok(fx["word"]).lower()]
            if not hits: raise SystemExit(f"sfx word not found in beat {fx['beat']}: {fx['word']}")
            t0 = hits[fx.get("nth", 0)]
        t0 += float(fx.get("at", 0))
        fa, fsr = sf.read(os.path.join(os.path.dirname(os.path.abspath(SPEC)), fx["file"]), always_2d=True); fa = fa.mean(1)
        if fsr != SR: fa = resample_poly(fa, SR, fsr)
        i0 = int(max(0, t0) * SR); fa = fa / (np.abs(fa).max() or 1) * float(fx.get("gain", .7))
        mix[i0:i0 + len(fa)] += fa[: max(0, len(mix) - i0)]
    mix = mix[: int(T * SR)]
    mix /= max(1.0, np.abs(mix).max() / 0.97)
    wav = os.path.join(tmp, "a.wav"); sf.write(wav, np.stack([mix, mix], 1), SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", silent, "-i", wav, "-map", "0:v", "-map", "1:a", *(["-c:v", "copy"] if os.environ.get("VID") else ["-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p"]),
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT], check=True)
    print(json.dumps({"out": OUT, "seconds": round(T, 1), "frames": nfr}))


main()
