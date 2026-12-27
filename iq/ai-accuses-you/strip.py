"""python3 strip.py out.jpg W cols fps b:k:from:to ..."""
import sys,subprocess
out,W,cols,fps=sys.argv[1:5]; it=[]
for a in sys.argv[5:]:
    b,k,x,y=a.split(':'); t=float(x)
    while t<=float(y)+1e-6: it.append(f"{b}:{k}:{t:.2f}"); t+=1/float(fps)
subprocess.run(['python3','shots.py',out,W,cols]+it)
