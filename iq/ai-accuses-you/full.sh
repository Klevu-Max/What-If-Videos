#!/bin/bash
# full render in segments; waits while another worker's full render runs. usage: full.sh
cd "$(dirname "$0")"
busy(){ pgrep -f "bash .*segs.sh" >/dev/null && return 0; for p in $(pgrep -f "render2"); do [ "$p" = "$$" ] && continue; c=$(tr '\0' ' ' </proc/$p/cmdline 2>/dev/null); case "$c" in python3*) ;; *) continue;; esac; e=$(tr '\0' '\n' </proc/$p/environ 2>/dev/null); echo "$e" | grep -q "WHATIF_FRAMES=\|PROF=\|WHATIF_THUMB=\|TLDUMP=" && continue; return 0; done; return 1; }
N=$(python3 -c "import json,math;print(math.ceil(json.load(open('/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/aiw/tl.json'))['T']*30))")
for ((a=0;a<N;a+=1650)); do b=$((a+1650)); f=seg/$(printf %05d $a).mp4; [ -s $f.ok ] && continue; while busy; do sleep 15; done; echo "$(date +%T) start $a"; SEG=$a:$b python3 render_seg.py spec.json scene.js $f && echo ok > $f.ok || { echo FAIL $a; sleep 20; SEG=$a:$b python3 render_seg.py spec.json scene.js $f && echo ok > $f.ok; }; done; echo "$(date +%T) DONE"
