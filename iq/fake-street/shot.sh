#!/bin/bash
# shot.sh out.jpg t1,t2,... [cols] [width]: stills at seconds, tiled
D=/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/fs/st; rm -rf $D; mkdir -p $D
cd /home/claude/what-if-videos/iq/fake-street; python3 mk.py; node --check scene.js || exit 1
FR=$(python3 -c "print(','.join(str(int(round(float(x)*30))) for x in '$2'.split(',')))")
WHATIF_FRAMES=$FR python3 ../../engine/render2.py spec.json scene.js $D/s.mp4 2>&1 | grep -v '^\[align\]' | cut -c1-${CUT:-300}
python3 - $1 ${3:-3} ${4:-640} $FR <<'P'
import sys; from PIL import Image
o,cols,w,fr=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(',')
D='/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/fs/st/'
im=[Image.open(f'{D}s_{f}.jpg') for f in fr]; h=int(im[0].height*w/im[0].width); R=(len(im)+cols-1)//cols
S=Image.new('RGB',(cols*w,R*h))
for i,x in enumerate(im): S.paste(x.resize((w,h),Image.LANCZOS),((i%cols)*w,(i//cols)*h))
S.save(D+'../'+o,quality=88)
P
