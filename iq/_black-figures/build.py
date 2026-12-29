"""Puts the black-figure library and one story together into a scene.js for engine/render2.py.
usage (inside iq/<slug>/): python3 ../_black-figures/build.py story.js scene.js"""
import glob, os, sys
here = os.path.dirname(os.path.abspath(__file__))
lib = [os.path.join(here, "lib", f + ".js") for f in ("base", "rig", "scene", "shared", "cast", "places", "more", "move1", "flow", "iq")]
files = lib + sorted(glob.glob(os.path.join(here, "lib", "added", "*.js"))) + [os.path.join(here, "lib", "zz-link.js"), sys.argv[1]]
out = ["/* made by iq/_black-figures/build.py: edit story.js or the library, not this file */",
       "var SCENE; (() => { const ENGINE_FRAME = frame, ENGINE_CUTS = cutTimes, ENGINE_INIT = init; TL.env = TL.env || {};"]
for f in files:
    out += [f"/* ---- {os.path.basename(f)} ---- */", open(f, encoding="utf-8").read()]
out.append("})();")
open(sys.argv[2], "w", encoding="utf-8", newline="\n").write("\n".join(out) + "\n")
print("built", sys.argv[2], "from", len(files), "files")
