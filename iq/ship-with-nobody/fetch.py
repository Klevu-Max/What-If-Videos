"""python3 fetch.py status.json ... : match finished takes to chunks by prompt, save chunks/NN.mp3 + NN.json"""
import json,sys,subprocess,os
ch=json.load(open('chunks.json'))
for f in sys.argv[1:]:
    d=json.load(open(f)); links={g['generation_id']:g for g in d['generation_links']}
    for m in d['media']:
        i=next((i for i,c in enumerate(ch) if c['prompt'].strip()==m['prompt'].strip()),None)
        if i is None: print('NO MATCH',m['prompt'][:60]); continue
        json.dump(m['words'],open(f'chunks/{i:02d}.json','w'))
        r=subprocess.run(['curl','-sSfL','-o',f'chunks/{i:02d}.mp3',links[m['generation_id']]['download_url']])
        print(i,ch[i]['who'],m['duration_secs'],os.path.getsize(f'chunks/{i:02d}.mp3') if r.returncode==0 else 'FAIL', m['words'][-1]['end'] if m['words'] else None)
print('have',sorted(int(x[:2]) for x in os.listdir('chunks') if x.endswith('.mp3')))
