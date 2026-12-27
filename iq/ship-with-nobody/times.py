import json,re
S=json.load(open('spec.json'));W=[w for w in json.load(open('words.json')) if not w['text'].startswith('[') and not w['text'].endswith(']')]
i=0;sh=0
for j,b in enumerate(S['beats']):
    n=sum(len([x for x in re.sub(r"\[[^\]]*\]","",l['text']).split() if re.sub(r"[^A-Za-z0-9%°']","",x)]) for l in b['lines'])
    ws=W[i:i+n];i+=n
    print(f"#{j} {ws[0]['start']+sh:.1f}-{ws[-1]['end']+sh:.1f} hold {b.get('hold',0)} |",' '.join(f"{re.sub('[.,?]','',w['text'])}{w['start']-ws[0]['start']+.15:.1f}" for w in ws)); sh+=b.get('hold',0)
