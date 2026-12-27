import sys,json
H='/home/claude/what-if-videos/engine/'; src=open(H+'render2.py').read(); body=src[:src.rindex('\nmain()')]
sys.argv=['r','spec.json','scene.js','x']; R={'__file__':H+'render2.py','__name__':'r2'}; exec(compile(body,'r2','exec'),R)
import re
spec=json.load(open('spec.json')); beats=spec['beats']; _tok=R['_tok']
for b in beats:
    b['text']=' '.join(l['text'] for l in b['lines']); b['spk']=[l['who'] for l in b['lines'] for x in re.sub(r"\[[^\]]*\]","",l['text']).split() if _tok(x)]
    b['ends']=[bool(re.search(r"[.?!,:;\u2014\u2026]$",x)) for x in re.sub(r"\[[^\]]*\]","",b['text']).split() if _tok(x)]
v,T=R['external'](spec,beats)
json.dump({"T":T,"style":"iq","title":spec['title'],"cast":spec['cast'],"landscape":True,"beats":[{k:b.get(k) for k in("t0","t1","text","words","spk","lines","ends")} for b in beats]},open('tl.json','w')); print(T)
