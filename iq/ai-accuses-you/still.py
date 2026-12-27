"""stills: python3 still.py outdir name=time[,time...] ... | or  -b beat:shot:sec ... ; -d "js" name  runs js drawing (sets test). Uses render2 pieces."""
import sys,os,json,base64,re
sys.argv=[sys.argv[0]]+sys.argv[1:]
from playwright.sync_api import sync_playwright
HERE='/home/claude/what-if-videos/engine'
def open_page(p,spec='spec.json',scene='scene.js'):
    tl=json.load(open('/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/aiw/tl.json'))
    fs="engine.js kit.js buildkit.js flat.js people.js three-bundle.js anton.woff2 mont800.woff2 mont900.woff2 caveat700.woff2".split()
    src=open(HERE+'/render2.py').read(); html=re.search(r'html = """(.*?)"""',src,re.S).group(1)
    def route(r):
        n=r.request.url.split("https://v.local/",1)[-1]
        if n in("","index.html"): return r.fulfill(body=html,content_type="text/html")
        if n=="scene.js": return r.fulfill(path=os.path.abspath(scene),content_type="application/javascript")
        if n in fs: return r.fulfill(path=os.path.join(HERE,n),content_type="font/woff2" if n.endswith("woff2") else "application/javascript")
        return r.abort()
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    pg=b.new_page(viewport={"width":960,"height":540}); pg.errs=[]; pg.on("pageerror",lambda e:pg.errs.append(str(e))); pg.route("https://v.local/**",route)
    pg.add_init_script("window.TL="+json.dumps(tl)); pg.goto("https://v.local/index.html",wait_until="domcontentloaded")
    try: pg.wait_for_function("typeof SCENE!=='undefined' && typeof frame==='function'",timeout=60000)
    except Exception: print(pg.errs); raise
    pg.evaluate("document.fonts.load('800 32px Mont').then(()=>document.fonts.load('900 80px Mont')).then(()=>document.fonts.load('80px Anton')).then(()=>document.fonts.load('700 80px Caveat'))"); pg.evaluate("init()")
    if pg.errs: print(pg.errs)
    return b,pg
def grab(pg,t,out,w=640):
    d=pg.evaluate("(t)=>frameJPEG(t)",t); open(out,'wb').write(base64.b64decode(d))
