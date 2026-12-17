"""Arm glitch check for a build-format scene: poses every frame (no drawing) and reports arm problems per shot.

usage: python3 /home/claude/what-if-videos/engine/armcheck.py spec.json scene.js [report.json]
Runs render2.py with WHATIF_ARMCHECK (same narration timing as the real render), then checks every visible person, both arms,
frame to frame within each shot (cuts are allowed to change everything):
  POP      shoulder turns more than 20 deg in one frame, the elbow bend jumps more than 0.4 rad, the hand jumps more than 0.22 m
           (in the body's own frame), or the hand suddenly moves 2.5x faster than the frames before (a snap start)
  JITTER   the shoulder swings back and forth (direction flips 3+ times in 6 frames, each step over 4 deg): guard / IK fighting
  CLIP     an arm sinks into the torso, hips, thighs or head (more than 1.2 cm), or the hand does (more than 2 cm) without a contact
  BACKBEND the elbow bends the wrong way (hyperextended past 3 deg)
  TWIST    the wrist is twisted more than 120 deg on any axis
  UNREACH  a contact reach (p.reach / grip / push / lift / pull with a lock) asked the hand to go behind or through the body; the rig
           moved the hand to the nearest reachable place, so it is NOT on the contact point: move Jacob or the prop
Exit code 1 if anything is found. Fix every reported shot before rendering (STYLE_BUILD.md, "Jacob: rig, actions and contact").
"""
import json, math, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
spec, scene = sys.argv[1], sys.argv[2]
rep_path = sys.argv[3] if len(sys.argv) > 3 else None
out = tempfile.mktemp(suffix=".json")
r = subprocess.run([sys.executable, os.path.join(HERE, "render2.py"), spec, scene, os.path.join(tempfile.gettempdir(), "armcheck.mp4")],
                   env=dict(os.environ, WHATIF_ARMCHECK=out), capture_output=True, text=True)
if r.returncode or not os.path.exists(out):
    print(r.stdout[-2000:], r.stderr[-3000:]); sys.exit(2)
D = json.load(open(out)); fps = D["fps"]; F = D["frames"]


def qang(a, b):
    d = abs(sum(x * y for x, y in zip(a, b)))
    return math.degrees(2 * math.acos(min(1.0, d)))


def dist(a, b):
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


issues = []
def add(kind, f, pi, side, msg):
    t = f / fps; bi, k = F[f]["bi"], F[f]["k"]
    issues.append({"kind": kind, "t": round(t, 2), "frame": f, "beat": bi, "shot": k, "person": pi, "side": side, "msg": msg})

hand_hist = {}
hist = {}   # (person, side) -> list of signed angular steps in the current shot
for f in range(len(F)):
    cur = F[f]; prev = F[f - 1] if f else None
    same = prev is not None and prev["bi"] == cur["bi"] and prev["k"] == cur["k"]
    pp = {p["i"]: p for p in prev["people"]} if same else {}
    for p in cur["people"]:
        for side in ("L", "R"):
            a = p[side]; key = (p["i"], side)
            for wv in p.get("warn", []):
                if wv["side"] == side: add("UNREACH", f, p["i"], side, f"contact target {wv['d'] * 100:.0f} cm out of reach (behind or through the body)")
            if a["pen"] > .012: add("CLIP", f, p["i"], side, f"arm {a['pen'] * 100:.1f} cm inside the body")
            if a["penH"] > .02 and not a["contact"]: add("CLIP", f, p["i"], side, f"hand {a['penH'] * 100:.1f} cm inside the body")
            if a["el"] > .05: add("BACKBEND", f, p["i"], side, f"elbow bent backwards {math.degrees(a['el']):.0f} deg")
            if a["wr"] > 2.1: add("TWIST", f, p["i"], side, f"wrist twisted {math.degrees(a['wr']):.0f} deg")
            if p["i"] in pp:
                b = pp[p["i"]][side]; dq = qang(a["q"], b["q"]); de = abs(a["el"] - b["el"]); dh = dist(a["hand"], b["hand"])
                h0 = hand_hist.get(key, []); jerk = len(h0) >= 2 and dh > .07 and dh > 2.5 * max(h0[-2:]) + .02
                if dq > 20 or de > .4 or dh > .22: add("POP", f, p["i"], side, f"shoulder {dq:.0f} deg, elbow {de:.2f} rad, hand {dh * 100:.0f} cm in one frame")
                elif jerk: add("POP", f, p["i"], side, f"hand jerks {dh * 100:.0f} cm after {max(h0[-2:]) * 100:.0f} cm (snap start)")
                hand_hist[key] = (h0 + [dh])[-4:]
                # signed step: projection of the elbow's motion on a fixed axis is enough to see back-and-forth
                step = (a["elbow"][0] - b["elbow"][0]) + (a["elbow"][1] - b["elbow"][1]) * .7 + (a["elbow"][2] - b["elbow"][2]) * .5
                h = hist.setdefault(key, []); h.append((step, dq)); h[:] = h[-6:]
                if len(h) == 6:
                    flips = sum(1 for i in range(1, 6) if h[i][0] * h[i - 1][0] < 0 and abs(h[i][0]) > .006 and abs(h[i - 1][0]) > .006)
                    if flips >= 3 and min(x[1] for x in h) > 4: add("JITTER", f, p["i"], side, "elbow shakes back and forth")
            else:
                hist.pop(key, None); hand_hist.pop(key, None)

# group consecutive frames of the same kind / shot / person / side
groups = []
for it in issues:
    g = groups[-1] if groups else None
    if g and g["kind"] == it["kind"] and g["beat"] == it["beat"] and g["shot"] == it["shot"] and g["person"] == it["person"] and g["side"] == it["side"] and it["frame"] - g["f1"] <= 3:
        g["f1"] = it["frame"]; g["t1"] = it["t"]; g["n"] += 1; g["worst"] = it["msg"] if len(it["msg"]) and it["msg"] > g["worst"] else g["worst"]
    else:
        groups.append(dict(it, f0=it["frame"], f1=it["frame"], t0=it["t"], t1=it["t"], n=1, worst=it["msg"]))
for g in groups:
    print(f"{g['kind']:8s} beat {g['beat']:2d} shot {g['shot']} person {g['person']} {g['side']}  {g['t0']:6.2f}-{g['t1']:6.2f}s  ({g['n']} frames)  {g['worst']}")
print(f"armcheck: {len(groups)} problem(s) in {len(F)} frames" + ("" if groups else " - arms OK"))
if rep_path: json.dump(groups, open(rep_path, "w"), indent=1)
os.remove(out)
sys.exit(1 if groups else 0)
