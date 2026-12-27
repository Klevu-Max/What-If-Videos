"""python3 shots.py out.jpg W cols item...   item = b:k:sec (shot k of beat b, sec into it) | @t | set:js   -> labelled contact sheet"""
import sys,subprocess,base64,os,tempfile,glob
from playwright.sync_api import sync_playwright
from still import open_page
out,W,cols,items=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4:]
S=tempfile.mkdtemp(dir='/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/aiw')
with sync_playwright() as p:
    b,pg=open_page(p); fs=[]
    for n,it in enumerate(items):
        f=f'{S}/{n:03d}.jpg'
        if it.startswith('set:'):
            d=pg.evaluate("(q)=>{E.t=1.3;F.cam(960,540,1);F.c.globalAlpha=1;F.c.filter='none';F.c.globalCompositeOperation='source-over';SCENE.dbg('bake();E.t=1.3;'+q);return F.cv.toDataURL('image/jpeg',.85).split(',')[1]}",it[4:])
        else:
            if it[0]=='@': t=float(it[1:])
            else:
                q=it.split(':'); t=pg.evaluate("(q)=>window.shotStarts(q[0])[q[1]]+q[2]",[int(q[0]),int(q[1]),float(q[2])])
            d=pg.evaluate("(t)=>frameJPEG(t)",t)
        open(f,'wb').write(base64.b64decode(d)); fs.append(f)
        if pg.errs: print(it,pg.errs[:2]); pg.errs.clear()
    b.close()
subprocess.run(['montage']+[x for f,it in zip(fs,items) for x in ('-label',it[:26],f)]+['-resize',f'{W}x','-tile',f'{cols}x','-geometry','+3+3','-pointsize','15',out],check=True)
subprocess.run(['rm','-rf',S])
