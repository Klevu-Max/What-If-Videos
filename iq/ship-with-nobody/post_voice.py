"""1) tag words cleaned 2) long silences shortened, narrator slightly faster 3) join (engine/voices.py) 4) speakers levelled. Originals: chunks/raw"""
import json,os,shutil,subprocess,numpy as np,soundfile as sf,tempfile
ch=json.load(open('chunks.json')); os.makedirs('chunks/raw',exist_ok=True); tot=0; T=tempfile.mkdtemp()
def untag(ws):
    out=[];buf=None
    for w in ws:
        t=w['text']
        if buf is None and t.startswith('[') and ']' not in t: buf=dict(w); continue
        if buf is not None:
            buf['text']+=' '+t; buf['end']=w['end']
            if ']' in t: out.append(buf); buf=None
            continue
        out.append(w)
    return out
for i,c in enumerate(ch):
    mp,js=f'chunks/{i:02d}.mp3',f'chunks/{i:02d}.json'; rm,rj=f'chunks/raw/{i:02d}.mp3',f'chunks/raw/{i:02d}.json'
    if not os.path.exists(rm): shutil.copy(mp,rm); shutil.copy(js,rj)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',rm,'-ac','1','-ar','44100',T+'/a.wav'],check=True)
    a,sr=sf.read(T+'/a.wav'); ws=untag(json.load(open(rj))); hop=441; early=i<=5
    e=np.array([np.sqrt(np.mean(a[k:k+hop]**2)) for k in range(0,len(a)-hop,hop)]); th=max(.005,.035*np.percentile(e,95)); q=e<th
    cuts=[];k=0
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            L=(j-k)*.01; edge=(k<2 or j>=len(q)-2)
            keep=min(L,.05) if edge else (.28+(L-.28)*(.15 if early else .45) if L>.28 else L)
            if L-keep>.03: m=(k+j)/2*.01 if not edge else ((k*.01+(L-keep)/2) if k<2 else j*.01-(L-keep)/2); cuts.append((m-(L-keep)/2,m+(L-keep)/2))
            k=j
        else: k+=1
    seg=[];p=0
    for x,y in cuts: seg.append(a[int(p*sr):int(x*sr)]); p=y
    seg.append(a[int(p*sr):]); f=220
    for s in seg:
        if len(s)>2*f: s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f)
    b=np.concatenate(seg); sp=(1.12 if early else 1.06) if c['who']=='N' else 1.0
    def m_(t):
        d=0
        for x,y in cuts:
            if t>=y: d+=y-x
            elif t>x: d+=t-x
        return (t-d)/sp
    for w in ws: w['start']=round(m_(w['start']),3); w['end']=round(m_(w['end']),3)
    sf.write(T+'/b.wav',b,sr); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',T+'/b.wav','-af',f'atempo={sp}','-b:a','160k',mp],check=True)
    json.dump(ws,open(js,'w')); tot+=len(b)/sr/sp
print('speech',round(tot,1))
subprocess.run(['python3','../../engine/voices.py','.'],check=True)
a,sr=sf.read('narration.mp3',always_2d=True); a=a.mean(1)
ws=[w for w in json.load(open('words.json')) if w['text'][0]!='[' and w['text'][-1]!=']']; TG={'N':-19,'GUS':-19,'MATE':-20.5,'NIA':-19.5}
seg=[]
for w in ws:
    if seg and seg[-1][0]==w['who']: seg[-1][2]=w['end']; seg[-1][3].append(w)
    else: seg.append([w['who'],w['start'],w['end'],[w]])
g=np.ones(len(a)); b=[0]+[(x[2]+y[1])/2 for x,y in zip(seg,seg[1:])]+[len(a)/sr]
for i,(who,s,e,W) in enumerate(seg):
    l=np.median([20*np.log10(np.sqrt(np.mean(a[int(w['start']*sr):int(w['end']*sr)+1]**2))+1e-9) for w in W]); d=np.clip(TG[who]-l,-8,12); g[int(b[i]*sr):int(b[i+1]*sr)]=10**(d/20); print(who,round(l,1),round(d,1),end='; ')
k=int(.02*sr); g=np.convolve(np.pad(g,(k//2,k-k//2-1),mode='edge'),np.ones(k)/k,'valid'); a=a*g; a=np.where(abs(a)>.6,np.sign(a)*(.6+.35*np.tanh((abs(a)-.6)/.35)),a)
sf.write(T+'/bal.wav',a,sr); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',T+'/bal.wav','-b:a','192k','narration.mp3'],check=True)
