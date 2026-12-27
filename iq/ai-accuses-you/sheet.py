"""python3 sheet.py out.jpg b0 b1 ... -> one still per shot (at 62% of the shot) for the given beats"""
import sys,subprocess
from playwright.sync_api import sync_playwright
from still import open_page
with sync_playwright() as p:
    b,pg=open_page(p); it=[]
    fr=.62
    for a in sys.argv[2:]:
        if a.startswith('f'): fr=float(a[1:]); continue
        bi=int(a); st=pg.evaluate("(q)=>window.shotStarts(q)",bi); t1=pg.evaluate("(q)=>TL.beats[q].t1",bi)
        ends=st[1:]+[t1]
        for k,(x,y) in enumerate(zip(st,ends)): it.append(f"{bi}:{k}:{(y-x)*fr:.2f}"); 
        print(bi,[round(y-x,2) for x,y in zip(st,ends)])
    b.close()
subprocess.run(['python3','shots.py',sys.argv[1],'480','4']+it)
