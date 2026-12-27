# shorten long silences inside takes and speed the narrator up a touch; originals stay in chunks/raw
import json,os,shutil,subprocess,numpy as np,soundfile as sf
ch=json.load(open('chunks.json')); tot=0
for i,c in enumerate(ch):
    mp,js=f'chunks/{i:02d}.mp3',f'chunks/{i:02d}.json'; rm,rj=f'chunks/raw/t{i:02d}.mp3',f'chunks/raw/t{i:02d}.json'
    if not os.path.exists(rm): shutil.copy(mp,rm); shutil.copy(js,rj)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',rm,'-ac','1','-ar','44100','/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/fs/tg.wav'],check=True)
    a,sr=sf.read('/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/fs/tg.wav'); ws=json.load(open(rj)); hop=441
    e=np.array([np.sqrt(np.mean(a[k:k+hop]**2)) for k in range(0,len(a)-hop,hop)]); th=max(.006,.035*np.percentile(e,95)); q=e<th
    cuts=[];k=0
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            L=(j-k)*.01; edge=(k<2 or j>=len(q)-2)
            keep=.05 if edge else (.30+(L-.30)*(.12 if i<4 else .3) if L>.30 else L)
            if L-keep>.03: m=(k+j)/2*.01 if not edge else ((k*.01+(L-keep)/2) if k<2 else j*.01-(L-keep)/2); cuts.append((m-(L-keep)/2,m+(L-keep)/2))
            k=j
        else: k+=1
    seg=[];p=0
    for x,y in cuts: seg.append(a[int(p*sr):int(x*sr)]); p=y
    seg.append(a[int(p*sr):]); f=220
    for s in seg:
        if len(s)>2*f: s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f)
    b=np.concatenate(seg); sp=(1.12 if i<3 else 1.07) if c['who']=='N' else 1.0
    def mp_(t): 
        d=0
        for x,y in cuts:
            if t>=y: d+=y-x
            elif t>x: d+=t-x
        return (t-d)/sp
    for w in ws: w['start']=round(mp_(w['start']),3); w['end']=round(mp_(w['end']),3)
    sf.write('/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/fs/tg2.wav',b,sr); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/fs/tg2.wav','-af',f'atempo={sp}','-b:a','160k',mp],check=True)
    json.dump(ws,open(js,'w')); tot+=len(b)/sr/sp; print(i,round(len(a)/sr,1),round(len(b)/sr/sp,1),end=' | ')
print(tot)
