import json
from playwright.sync_api import sync_playwright
from still import open_page
with sync_playwright() as p:
    b,pg=open_page(p); T=pg.evaluate("TL.T"); t=0; bad=[]
    while t<T:
        try: pg.evaluate("(t)=>{frame(t);return 1}",t)
        except Exception as e: bad.append((round(t,2),str(e)[:160]))
        t+=.31
    print('T',T,'errors',bad[:5],pg.errs[:3])
    n=0;L=[];names=[]
    for bi in range(20):
        st=pg.evaluate("(q)=>window.shotStarts(q)",bi); e=st[1:]+[pg.evaluate("(q)=>TL.beats[q].t1",bi)]
        for k,(x,y) in enumerate(zip(st,e)): L.append([bi,k,round(x,2),round(y,2)])
    json.dump(L,open('/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/aiw/shots.json','w'))
    d=[y-x for _,_,x,y in L]; print(len(d),'avg',round(sum(d)/len(d),2),'max',max(d),'min',min(d))
    b.close()
