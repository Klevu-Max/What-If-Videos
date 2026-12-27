"""takes/k.mp3 + takes/k.json (word timings) -> chunks/NN.mp3 + NN.json, one per script line; long silences shortened, light speed-up."""
import json,re,os,subprocess,sys
import numpy as np,soundfile as sf
ch=json.load(open('takes/orig.json')); T=json.load(open('takes/takes.json'))
tok=lambda w: re.sub(r"[^A-Za-z0-9%']","",w)
SP={'N':1.04,'AI':1.0,'COP':1.05}; total=0
DROP={5:('Zero','misses.'),7:('Four','people.')}   # spoken words cut out of the take
LONG={46:1.1}   # lines whose [long pause] stays
for k,idx in enumerate(T):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'takes/{k}.mp3','-ac','1','-ar','44100',f'takes/{k}.wav'],check=True)
    a,sr=sf.read(f'takes/{k}.wav'); ws=[w for w in json.load(open(f'takes/{k}.json')) if tok(w['text']) and not w['text'].startswith('[') and not w['text'].endswith(']')]
    want=[(i,x) for i in idx for x in re.sub(r'\[[^\]]*\]','',ch[i]['prompt']).split() if tok(x)]
    if len(want)!=len(ws) or any(tok(p[1]).lower()!=tok(q['text']).lower() for p,q in zip(want,ws)): print('MISMATCH take',k,len(want),len(ws),[(p[1],q['text']) for p,q in zip(want,ws) if tok(p[1]).lower()!=tok(q['text']).lower()][:4]); continue
    hop=441; e=np.array([np.sqrt(np.mean(a[j:j+hop]**2)) for j in range(0,len(a)-hop,hop)]); th=max(.005,.03*np.percentile(e,95))
    by={i:[w for (j,_),w in zip(want,ws) if j==i] for i in idx}; bounds=[0.0]
    for p,q in zip(idx,idx[1:]):
        lw=by[p][-1]; lo,hi=(lw['start']+lw['end'])/2-.12,by[q][0]['start']-.02; lo_i,hi_i=int(lo*100),max(int(lo*100)+4,int(hi*100))
        # widest quiet run between the two lines, cut in its middle
        seg=e[lo_i:hi_i]; best=(0,(lo+hi)/2); j=0
        while j<len(seg):
            if seg[j]<th:
                m=j
                while m<len(seg) and seg[m]<th: m+=1
                if m-j>best[0]: best=(m-j,(lo_i+(j+m)/2)/100)
                j=m
            else: j+=1
        bounds.append(best[1])
        if best[0]<8: print('tight cut',k,p,q,best)
    bounds.append(len(a)/sr)
    for n,i in enumerate(idx):
        t0,t1=bounds[n],bounds[n+1]; x=a[int(t0*sr):int(t1*sr)]; q=e[int(t0*100):int(t1*100)]<th; cuts=[]; j=0
        while j<len(q):
            if q[j]:
                m=j
                while m<len(q) and q[m]: m+=1
                L=(m-j)*.01; edge=j<2 or m>=len(q)-2; lim=LONG.get(i,.2 if i<10 else .34); keep=.06 if edge else (lim+(L-lim)*.25 if L>lim else L)
                if L-keep>.03:
                    if edge: c0=(0,L-keep) if j<2 else (j*.01+keep,m*.01)
                    else: mid=(j+m)/2*.01; c0=(mid-(L-keep)/2,mid+(L-keep)/2)
                    cuts.append(c0)
                j=m
            else: j+=1
        if i in DROP:
            W=by[i]; f=next(z for z,w in enumerate(W) if w['text']==DROP[i][0]); l=next(z for z,w in enumerate(W) if z>=f and w['text']==DROP[i][1])
            quiet=lambda A,B:(A*100+min(range(int((B-A)*100)),key=lambda z:e[int(A*100)+z:int(A*100)+z+4].sum())+2)/100-t0
            u0=quiet((W[f-1]['start']+W[f-1]['end'])/2,W[f]['start']); v0=quiet((W[l]['start']+W[l]['end'])/2,W[l+1]['start'])
            cuts=sorted([z for z in cuts if z[1]<=u0 or z[0]>=v0]+[(u0,v0)]); by[i]=W[:f]+W[l+1:]
        seg=[];p=0
        for u,v in cuts: seg.append(x[int(p*sr):int(u*sr)]); p=v
        seg.append(x[int(p*sr):]); seg=[s.copy() for s in seg if len(s)]
        for s in seg:
            f=min(200,len(s)//2); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f)
        b=np.concatenate(seg); sp=1.175 if i<10 and ch[i]['who']=='N' else 1.12 if i in(4,8,10) else SP.get(ch[i]['who'],1.0)
        g=.09/ (np.sqrt(np.mean(b[np.abs(b)>.01]**2)) or 1); b=np.clip(b*g,-.98,.98)   # even loudness between voices
        mp=lambda t:(t-sum(min(t,v)-u for u,v in cuts if t>u))/sp
        out=[{'text':w['text'],'start':round(max(0,mp(w['start']-t0-.08)),3),'end':round(max(0,mp(w['end']-t0-.06)),3)} for w in by[i]]
        sf.write('takes/x.wav',b,sr); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','takes/x.wav','-af',f'atempo={sp}'+(',highpass=f=170,lowpass=f=6000,aecho=0.85:0.5:38|76:0.22|0.12' if ch[i]['who']=='AI' else ',highpass=f=190,lowpass=f=7000' if i in(20,22,24) else ''),'-b:a','192k',f'chunks/{i:02d}.mp3'],check=True)
        json.dump(out,open(f'chunks/{i:02d}.json','w')); total+=len(b)/sr/sp; print(i,ch[i]['who'],round(len(b)/sr/sp,1),end=' | ')
print('\n',round(total,1))
