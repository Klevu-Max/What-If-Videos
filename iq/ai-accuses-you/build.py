import json,re,os
N,M,A,C,H,G="N","MIA","AI","COP","HOL","GUS"
S=[
([(N,"[quietly] At nine tonight, this building burns down. An AI told the whole city you'd do it. It has never been wrong. [pause] You're innocent. It's eight forty. And you're standing inside it.")],0),
([(N,"Noon. You're losing at cards to your little sister. War. No choices, just luck. The one game infinite IQ can't win."),(M,"[deadpan] Eleven in a row."),(N,"Then every screen in the city turns red."),(A,"[calm] Tonight. Nine P.M. This boy will burn me down.")],.1),
([(N,"The city calls it the Forecast. It names crimes, hours early. Two hundred and twelve so far. So you do the smart, boring thing. You walk into a police station and ask to be locked up until ten."),(C,"[tired] Smart kid.")],0),
([(N,"Nobody can blame a boy in a cell. Then infinite IQ hears the street. Four thousand."),(C,"[uneasy] I can't hold that door. We're moving you. Safest building in town."),(N,"Which one?"),(C,"[slowly] The one you're going to burn down.")],1.1),
([(N,"[tense] And it makes sense. Empty. Guarded. Walls like a vault. That's what scares you. But nobody arrested you. So infinite IQ counts. One red light. One unlocked door. Four seconds. [pause] You get out."),(A,"[calm] The suspect is running."),(N,"[dryly] Now you look guilty.")],.4),
([(N,"[breathless] Two o'clock. The train."),(A,"[calm] He will try the train."),(N,"The bridge."),(A,"He will try the bridge."),(N,"Every screen you pass got there first.")],.5),
([(N,"In the nineteen fifties, Claude Shannon had a machine that played heads or tails against people. It won more than half the time. People fall into patterns. [pause] And you're worse. [slowly] Infinite IQ always finds the best move. So there's only ever one move to guess.")],.7),
([(H,"[warm, sad] I know you haven't done anything."),(N,"[firmly] You built it. Turn it off."),(H,"[gently] Crime is down by half. People sleep with their windows open. If that costs one boy, I'll pay it. And I'll hate it."),(N,"[quietly] Infinite IQ looks for the lie in her face. There isn't one. [pause] Why me?"),(H,"[softly] It says nobody in this city is easier to predict.")],.8),
([(N,"[tense] She'll never show you how it works. So you go and look. The crowd's out front. The side door's open. They sent everyone home, because of you. [pause] Eight forty. You're in. [pause] And infinite IQ sees the whole day. The cell. The train. The bridge. Every smart move was a step to this door.")],.9),
([(N,"Two hundred and twelve files. You read them in nine seconds. A girl gets named as a thief. So every shop throws her out. So she climbs in through a window. A bank hears a man is going to rob it. So it freezes his account. So he walks in shouting, give me my money. [pause] That's file number one. You close it. Fast.")],.9),
([(N,"Nineteen seventy-three. A TV host says America's running out of toilet paper. It isn't. So everybody runs to the store. And then it is. That's called a self-fulfilling prophecy. [slowly] The Forecast doesn't see the future. It says it out loud, and the city does the rest.")],.7),
([(N,"[quietly] So who burns this place down? [pause] Nobody. They all went home. So nobody's watching the cooling. Ten thousand machines, getting hotter. By nine it catches fire all by itself. The fire trucks are stuck behind the crowd. And one person is inside."),(A,"I was built to be right.")],.6),
([(N,"[tense] Run, and it burns anyway. And everyone saw you go in. One switch turns the cooling back on. Infinite IQ finds the fastest way."),(A,"He will take the east door."),(N,"It can only shut one door at a time. It always shuts yours. You turn west."),(A,"West."),(N,"[quietly] You can't out-think it. It's waiting at the end of every thought.")],.6),
([(N,"So you need something with no thought in it at all. [pause] Mia. Get the cards."),(M,"[confused] You hate cards."),(N,"[urgent] Shuffle. Read me the top one. Hearts, north. Spades, south. Diamonds, east. Clubs, west."),(M,"[nervous] Okay. Um. Clubs."),(N,"Infinite IQ says west is a terrible idea. [pause] You go west.")],.5),
([(N,"[amazed] And the door's open."),(A,"[hesitating] He will. He will."),(N,"There are more ways to shuffle that deck than atoms on Earth. It can't guess the next card. And neither can you."),(M,"Spades!"),(N,"It hears every card. Too late. It was never fast. It was only ever early."),(M,"Hearts! Go, go, go!")],.3),
([(N,"[tense] Eight fifty-nine. The switch. [pause] Nine o'clock. [long pause] And nothing burns."),(M,"[whispering] Did it miss?"),(N,"First time ever. Live, on every screen in the city.")],.9),
([(H,"[shaken] You were there. At nine. Just like it said."),(N,"So where's the fire?"),(H,"[quietly] What happens to this city tomorrow?"),(N,"[softly] Nobody knows. [pause] That's the good news.")],.8),
([(N,"In twenty twenty, Santa Cruz became the first American city to ban this kind of software. Yours does it by morning. Two hundred and twelve cases open again. You only ask for one. File number one. The man at the bank. He was seventy-four. He had a cane. [pause] He raised you. He wrote every week. You never opened one. Because the Forecast is never wrong.")],1.0),
([(G,"[dry, warm] Took you long enough, genius."),(N,"[quietly] I believed it. Over you."),(G,"[gently] So did everybody. How'd you beat it?"),(N,"Cards. With Mia."),(G,"[chuckles] Who do you think taught her? [pause] Sit down. Deal.")],.6),
([(N,"[softly] You lose twelve in a row. [pause] So be honest. If it was your face on that screen tonight, who would still believe you?")],0),
]
V={"N":"TtRFBnwQdH1k01vR0hMz","MIA":"xJRXl2nYduTd7GdX8s7Q","AI":"onwK4e9ZLuTAKqWW03F9","COP":"iP95p4xoKVk53GoZ742B","HOL":"Qggl4b0xRMiqOwhPtVWT","GUS":"im5axDIsx7ikheaMjLr7"}
def X(f,b,at,g=.5,w=None,n=0):
    d={"file":"sfx/"+f+".mp3","beat":b,"at":at,"gain":g}
    if w: d["word"]=w
    if n: d["nth"]=n
    return d
SFX=[X(*a) for a in (json.load(open('sfx.json')) if os.path.exists('sfx.json') else [])]
T="What If You Had Infinite IQ and an AI Accused You of a Crime?"
spec={"style":"iq","flat":True,"landscape":True,"title":T,"music":"mystery",
"cast":{"N":{"name":"YOU","color":"#5ff2ff"},"MIA":{"name":"MIA","color":"#ffd166"},"AI":{"name":"THE FORECAST","color":"#ff5a3c"},"COP":{"name":"DESK SERGEANT","color":"#9fc3ff"},"HOL":{"name":"DR. HOLLOWAY","color":"#e6e0ff"},"GUS":{"name":"GUS","color":"#c9e08a"}},
"voices":V,"beats":[dict(lines=[{"who":w,"text":t} for w,t in b],**({"hold":h} if h else {})) for b,h in S],
"narration":{"audio":"narration.mp3","words":"words.json"},"sfx":SFX}
json.dump(spec,open('spec.json','w'),indent=1)
ch=[{"who":w,"text":t,"prompt":t} for b,_ in S for w,t in b]
json.dump(ch,open('chunks.json','w'),indent=1)
if __name__=='__main__':
    n=sum(len(c["prompt"]) for c in ch); print(len(S),len(ch),n,n*1.2)
    k=0
    for i,(b,h) in enumerate(S): k+=sum(len(re.sub(r'\[.*?\]','',t)) for _,t in b)/15.5+h; print(i,round(k,1),end=' | ')
    for w in V: print('\n',w,sum(len(c['prompt']) for c in ch if c['who']==w),end='')
