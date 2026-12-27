import json,sys,subprocess,re
d=json.load(open(sys.argv[1])); ch=json.load(open('chunks.json')); T=json.load(open('takes/takes.json'))
L={g['generation_id']:g for g in d['generation_links']}
for m in d['media']:
    p=m['prompt']
    ks=[k for k,t in enumerate(T) if ch[t[0]]['prompt'] in p]
    if not ks: print('?',p[:40]);continue
    k=ks[0]; g=L[m['generation_id']]
    r=subprocess.run(['curl','-sf','--max-time','60','-o',f'takes/{k}.mp3',g['download_url']]).returncode
    if r: r=subprocess.run(['curl','-sf','--max-time','60','-o',f'takes/{k}.mp3',g['fallback_download_url']]).returncode
    json.dump(m['words'],open(f'takes/{k}.json','w')); print(k,r,m['duration_secs'],len(m['words']),m['words'][:2])
