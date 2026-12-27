#!/bin/bash
cd /home/claude/what-if-videos/iq/fake-street; mkdir -p seg; cp scene.js scene_r.js; N=$(python3 -c "import json;print(json.load(open('cuts.json'))['nfr'])")
STEP=1950; for ((a=0;a<N;a+=STEP)); do b=$((a+STEP)); [ $b -gt $N ] && b=$N; o=seg/${a}_$b.mp4; [ -f $o.ok ] && continue
for try in 1 2 3; do while pgrep -af "python3 .*render2.py" | grep -v fake-street | grep -v pgrep | grep -q .; do sleep 15; done
echo "start $a $b $(date +%T)"; SEG=$a:$b python3 seg_render2.py spec.json scene_r.js $o --fake-street 2>&1 | tail -2 && [ -s $o ] && [ "$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $o)" = "$((b-a))" ] && touch $o.ok && break; done; done; echo ALLDONE
