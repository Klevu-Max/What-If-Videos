# even out the loudness of the speakers in narration.mp3 (after voices.py); timings do not change
import json,subprocess,numpy as np,soundfile as sf,os
a,sr=sf.read('narration.mp3',always_2d=True); a=a.mean(1); n0=len(a)
ws=[w for w in json.load(open('words.json')) if w['text'][0]!='[' and w['text'][-1]!=']']; T={'N':-19,'MARA':-19.5,'GRANDPA':-19.5}
seg=[]; 
for w in ws:
    if seg and seg[-1][0]==w['who'] : seg[-1][2]=w['end']; seg[-1][3].append(w)
    else: seg.append([w['who'],w['start'],w['end'],[w]])
g=np.ones(len(a)); b=[0]+[(x[2]+y[1])/2 for x,y in zip(seg,seg[1:])]+[len(a)/sr]
for i,(who,s,e,W) in enumerate(seg):
    l=np.median([20*np.log10(np.sqrt(np.mean(a[int(w['start']*sr):int(w['end']*sr)+1]**2))+1e-9) for w in W]); d=np.clip(T[who]-l,-8,10); g[int(b[i]*sr):int(b[i+1]*sr)]=10**(d/20)
k=int(.02*sr); g=np.convolve(np.pad(g,(k//2,k-k//2-1),mode='edge'),np.ones(k)/k,'valid'); a=a*g; a=np.where(abs(a)>.6,np.sign(a)*(.6+.35*np.tanh((abs(a)-.6)/.35)),a)
sf.write('/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/fs/bal.wav',a,sr); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/fs/bal.wav','-b:a','192k','narration.mp3'],check=True); c,_=sf.read('narration.mp3',always_2d=True); print(n0,len(c),abs(c).max())
