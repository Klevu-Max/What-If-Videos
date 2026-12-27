"""python3 shot.py OUT.jpg [-c cols] [-w width] spec...   spec: 'b3' (2 frames of every shot of beat 3), 'b3.2' (one shot, 3 frames), 't12.5' (a time), 'r12:14:10' (range at fps), 'x:JS' (draw JS on the panel)"""
import sys,json,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
H='/home/claude/what-if-videos/engine/'; a=sys.argv[1:]; out=a.pop(0); cols=4; W=480; n1=2
while a and a[0].startswith('-'):
    f=a.pop(0); v=int(a.pop(0)); 
    if f=='-c': cols=v
    if f=='-w': W=v
    if f=='-n': n1=v
os.system('cat src/*.js > scene.js')
TL=json.load(open('tl.json'))
html="""<!doctype html><html><head><meta charset=utf-8><style>@font-face{font-family:Anton;src:url(anton.woff2)}@font-face{font-family:Mont;font-weight:800;src:url(mont800.woff2)}@font-face{font-family:Mont;font-weight:900;src:url(mont900.woff2)}@font-face{font-family:Caveat;font-weight:700;src:url(caveat700.woff2)}html,body{margin:0}</style></head><body><div style="font:900 20px Mont">.</div><div style="font:20px Anton">.</div>"""+''.join(f'<script src="{s}"></script>' for s in['three-bundle.js','engine.js','kit.js','buildkit.js','flat.js','people.js','scene.js'])+'</body></html>'
def route(r):
    n=r.request.url.split('https://v.local/',1)[-1]
    if n in('','index.html'): return r.fulfill(body=html,content_type='text/html')
    p='scene.js' if n=='scene.js' else H+n
    return r.fulfill(path=os.path.abspath(p),content_type='font/woff2' if n.endswith('woff2') else 'application/javascript') if os.path.exists(p) else r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':960,'height':540}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:print('LOG',m.text) if m.type in('error','log') else None)
    pg.route('https://v.local/**',route); pg.add_init_script('window.TL='+json.dumps(TL)); pg.goto('https://v.local/index.html',wait_until='domcontentloaded')
    try: pg.wait_for_function("typeof SCENE!=='undefined' && typeof frame==='function'",timeout=20000)
    except Exception: print('LOAD FAIL',errs); sys.exit(1)
    pg.evaluate("document.fonts.load('800 32px Mont').then(()=>document.fonts.load('900 80px Mont')).then(()=>document.fonts.load('80px Anton')).then(()=>document.fonts.load('700 80px Caveat'))"); pg.evaluate('init()')
    if errs: print('ERR',errs); sys.exit(1)
    L=[]
    if any(not s.startswith('x:') for s in a):
        ST=[]
        for i in range(len(TL['beats'])):
            try: ST.append(pg.evaluate(f'shotStarts({i})'))
            except Exception as e: print('CUE',i,str(e)[:200]); ST.append([TL['beats'][i]['t0']])
    for s in a:
        if s[0]=='b':
            q=s[1:].split('.'); i=int(q[0]); st=ST[i]+[TL['beats'][i]['t1']]
            for k in (range(len(st)-1) if len(q)<2 else [int(q[1])]):
                m=n1 if len(q)<2 else 3
                for j in range(m): L.append((st[k]+(st[k+1]-st[k])*((j+.75)/(m+.0) if m>1 else .7),f'{i}.{k} {st[k+1]-st[k]:.1f}s'))
        elif s[0]=='t': L.append((float(s[1:]),s))
        elif s[0]=='r':
            x,y,f=[float(v) for v in s[1:].split(':')]; k=0
            while x+k/f<y: L.append((x+k/f,f'{x+k/f:.2f}')); k+=1
        elif s[:2]=='x:': L.append((s[2:],'x'))
    if os.environ.get('CUTS'): json.dump(ST,open(os.environ['CUTS'],'w'))
    ims=[]
    for t,lab in L:
        try:
            if isinstance(t,str): d=pg.evaluate("(q)=>{F.c.globalAlpha=1;F.cam(960,540,1);E.t=3;const X=SETS;eval(q);F.screen();return F.cv.toDataURL('image/jpeg',.9).split(',')[1]}",t)
            else: d=pg.evaluate(f'frameJPEG({min(t,TL["T"]-.05)})')
        except Exception as e: print('FRAME',lab,t,str(e)[:300]); continue
        im=Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB'); im=im.resize((W,W*im.height//im.width),Image.LANCZOS); ImageDraw.Draw(im).text((6,W*9//16-14),lab if isinstance(t,str) else f'{lab} @{t:.1f}',fill=(255,255,0)); ims.append(im)
    if errs: print('ERR',errs[:3])
    if ims:
        r=-(-len(ims)//cols); S=Image.new('RGB',(cols*W,r*ims[0].height)); [S.paste(im,((i%cols)*W,(i//cols)*ims[0].height)) for i,im in enumerate(ims)]; S.save(out,quality=88)
    b.close()
