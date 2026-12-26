# remix.py folder video_in video_out : rebuild only the sound with render2's own mixer
import sys,os,re,json,subprocess,numpy as np,soundfile as sf
H='/home/claude/what-if-videos/engine/'; d,vin,vout,cuts=sys.argv[1:5]; os.chdir(d)
src=open(H+'render2.py').read(); body=src[:src.rindex('\nmain()')]
sys.argv=['r','spec.json','scene.js','x']; R={'__file__':H+'render2.py','__name__':'r2'}; exec(compile(body,'r2','exec'),R)
spec=json.load(open('spec.json')); beats=spec['beats']; _tok=R['_tok']; SR=R['SR']
for b in beats: b['text']=' '.join(l['text'] for l in b['lines'])
voice,T=R['external'](spec,beats); cut=[x for x in json.loads(cuts) if .1<x<T]
part=src[src.index("        bed = {\"bright\""):src.index("    mix = mix[: int(T * SR)]")]; part=re.sub(r'^    ','',part,flags=re.M).replace("    bed = {","bed = {",1).replace("    gain, depth","gain, depth",1)
G=dict(R,spec=spec,beats=beats,T=T,cut_times=cut,voice=voice,SPEC='spec.json'); exec(part,G); mix=G['mix'][:int(T*SR)]
mix=mix/ max(1,np.percentile(abs(mix),99.97)/.8); k=.7; m=abs(mix); mix=np.where(m>k,np.sign(mix)*(k+.2*np.tanh((m-k)/.2)),mix); print('peak',abs(mix).max(),T)
sf.write('/tmp/mx.wav',np.stack([mix,mix],1),SR); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',vin,'-i','/tmp/mx.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',vout],check=True)
