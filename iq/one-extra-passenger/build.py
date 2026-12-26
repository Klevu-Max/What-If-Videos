import json,re
N,M,V,C,L,H="N","MOM","VOSS","CAP","LEAD","HALE"
S=[
([(N,"[quietly] Thirty-seven thousand feet. A hundred and fifty-one people on the list. Infinite IQ just counted a hundred and fifty-two. [pause] And nobody opened the door.")],.4),
([(N,"Three hours earlier. Mom begs you not to fly."),(M,"[pleading] Please. Not that one."),(N,"She used to fix them. Then they fired her. So infinite IQ gives her the odds. One in thirteen million.")],.2),
([(N,"You board last. You count the shadows going in. One fifty-two, with you. Someone in uniform pulls your belt tight. Taps it twice. You don't look up. You're texting Mom. Stop worrying. I checked the numbers.")],.8),
([(C,"[warmly] Evening, folks. A hundred and fifty-one of us tonight, crew included."),(N,"[calmly] No. [pause] Somebody on this plane isn't on the list. And the wheels just left the ground.")],.8),
([(N,"So you walk. Every row. Every face. A hundred and forty-five passengers. Plus six crew, it's printed on the form. One fifty-one. Perfect. And wrong. The baby in row nine? Under two, they can fly on a lap. But she's on the list too.")],.4),
([(N,"[calmly] Does every passenger have a ticket?"),(L,"[friendly] Every passenger, hon. Go sit down."),(N,"She's telling the truth. That's what bothers you.")],.5),
([(V,"[calm] You're the boy who's counting. I run safety for this airline. What did you get?"),(N,"[calmly] One too many."),(V,"[amused] Then the list is wrong, or you are. Which one would you bet on?"),(N,"Infinite IQ looks at his hands. He flies every week. And he's holding that seat like it's about to drop. The head of safety is scared of this plane.")],.6),
([(N,"Then you see it. Row fourteen. One man. Two seats. A coat over the second one. And something under it, wearing a seat belt. So you say it, in front of everyone. [pause] Who's under the coat?")],1.0),
([(H,"[quietly] My wife. [pause] She always wanted the window."),(N,"[quietly] He paid for both seats. [pause] A hundred and fifty people stare at you."),(V,"[gently] Sit down, son. Nobody's going to listen to you now."),(N,"And he's right.")],.7),
([(N,"[quietly] Here's what infinite IQ can't do. It can't make people believe you. And it can't make you listen. Mom never asked for the odds. She said, not that one.")],.6),
([(N,"Then your ears pop. That's pressure. But you're not climbing. The chips in row twelve swell up like a balloon. And everyone's laughing. At nothing. So you try an easy one. Seventeen times twenty-three. [pause] Four seconds. It has never taken you four seconds. [pause] There's nothing wrong with your brain. There's something wrong with the air.")],.6),
([(N,"Up here, the air's too thin to think in. So planes pump it up. This one's leaking. Slowly. And it doesn't hurt. You feel great. You get stupid. Then you fall asleep. Somebody should have warned you. [pause] Somebody did.")],.8),
([(N,"So infinite IQ goes back to the one number it never checked. You counted every passenger. The crew was just printed on the form. The rule is one flight attendant for every fifty seats. This plane needs four. [slowly] One. Two. Three. Four. [pause] Five.")],1.6),
([(M,"[quietly] I told you not to get on this plane."),(N,"[stunned] Mom.")],.8),
([(N,"Her old badge still worked. Crews change every day. Each of them thought she was with somebody else."),(M,"[urgent] It's leaking at the back door. And the pressure sensor lies. Fine on the ground. Wrong in the cold. I reported it twice."),(V,"[calm] It passed every test. That's why I closed it. And that's why she doesn't work here."),(M,"[softly] One word at the gate, and they'd have walked me off. And you'd have flown without me.")],.4),
([(V,"[chuckles] Look around. Nobody's in trouble. I've never felt better."),(N,"[flatly] That's the symptom.")],.7),
([(N,"The lead attendant is pouring coffee. The cup's been full for a while. You take the phone out of her hand."),(C,"[cheerful, dreamy] Pressure reads normal, kid. Relax."),(N,"He's breathing it too. The cabin masks drop on their own. The pilots have to put theirs on. And first, they have to believe it. Infinite IQ gives you nine minutes.")],.4),
([(N,"Nobody believes you. You were wrong once tonight. So don't ask him to believe you. [pause] Captain. One question, then I'll sit down. Say your flight number. Backwards.")],.7),
([(C,"[chuckles] Four one seven two? Easy. Two. [long pause] Two. [pause] Four. [long pause] Two.")],1.8),
([(C,"[serious] Masks on. Both of us. Now.")],.7),
([(N,"The nose drops. On purpose. Ten thousand feet, where everyone can breathe. The masks come down. Yours first. Then row fourteen. His hands are shaking. He lets you help.")],1.2),
([(N,"A hundred and fifty-two people walk off. Two officers want one of them."),(V,"[tired] She was right about the plane. I signed it off. [pause] If you're taking somebody, start with me."),(N,"He got on tonight to prove her wrong.")],.6),
([(N,"[quietly] Where were you the whole time?"),(M,"[softly] Row eighteen. You didn't look up.")],.8),
([(N,"[quietly] Infinite IQ plays it back. The hand on your belt. Two taps. You hit send. And right above you, a phone buzzed.")],1.1),
([(M,"[warmly] I got your text."),(N,"[softly] You counted everyone on that plane. Except the one who got on for you. [pause] So. What should you have infinite IQ in next?")],0),
]
def X(f,b,w=None,at=0,g=.4,n=0):
    d={"file":f"sfx/{f}.mp3","beat":b,"at":at,"gain":g}
    if w: d["word"]=w
    if n: d["nth"]=n
    return d
SFX=[X("iq",0,"Thirty-seven",0,.3),X("iq",1,"So",0,.3),X("iq",2,"You",.0,.3,1),X("iq",3,"No",.15,.3),X("iq",4,"hundred",-.1,.28),X("iq",5,"She's",0,.28),X("iq",6,"Infinite",.05,.3),X("iq",7,"see",.05,.3),
X("iq",10,"So",.2,.3),X("iq",11,"Up",.3,.28),X("iq",12,"IQ",.1,.3),X("iq",15,"Nobody's",0,.3),X("iq",16,"He's",.2,.28),X("iq",17,"So",0,.28),X("iq",23,"Infinite",.25,.32),X("iq",24,"So",.6,.25),
X("whistle",0,"nobody",-.2,.35),X("whistle",11,"This",.7,.3),X("whistle",14,"back",-.3,.3),X("buckle",2,"uniform",.55,.5),X("tap",2,"Taps",.28,.5),X("tap",2,"Taps",.62,.5),X("buzzphone",2,"numbers",.75,.6),
X("chime",3,None,-.55,.3),X("gasp",7,"coat",.5,.3,1),X("tap",1,"Then",.4,.5),X("chime",16,"Pressure",-.5,.18),X("buzz",10,"Four",-1.1,.22),X("buzz",10,"seconds",.35,.18),
X("beep",12,"One",.0,.25),X("beep",12,"Two",0,.25),X("beep",12,"Three",0,.25),X("beep",12,"Four",0,.25),X("gasp",12,"Five",.1,.5),X("tap",14,"twice",-.75,.4),X("tap",14,"twice",-.25,.4),
X("masks",20,"The",-.05,.55,1),X("whistle",20,"nose",0,.2),X("footsteps",4,"Every",0,.4),X("footsteps",8,"right",-.3,.35),X("footsteps",21,"hundred",-.2,.35),X("footsteps",20,"Then",-.1,.35),
X("buckle",23,"belt",-.35,.4),X("tap",23,"taps",-.2,.5),X("tap",23,"taps",.12,.5),X("buzzphone",23,"buzzed",-.55,.6)]
HUM=[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]
SFX+=[X("humf",0,None,0,.07)]+[X("humf",3,None,7.6,.07)]+[X("humf",4,None,.0+9.2*i,.07) for i in range(27)]
old=json.load(open('spec.json')) if __import__('os').path.exists('spec.json') else {}
spec={"style":"iq","flat":True,"landscape":True,"title":"What If You Had Infinite IQ on a Plane With One Extra Passenger?","music":"mystery",
"cast":{"N":{"name":"YOU","color":"#5ff2ff"},"MOM":{"name":"MOM","color":"#ffb27a"},"VOSS":{"name":"HEAD OF SAFETY","color":"#c9b8ff"},"CAP":{"name":"THE CAPTAIN","color":"#8fd0ff"},"LEAD":{"name":"FLIGHT ATTENDANT","color":"#ff9db0"},"HALE":{"name":"ROW 14","color":"#d9d2b8"}},
"voices":{"N":"TtRFBnwQdH1k01vR0hMz","MOM":"XrExE9yKIg1WjnnlVkGX","VOSS":"cjVigY5qzO86Huf0OWal","CAP":"CwhRBWXzGAHq8TQ4Fs17","LEAD":"hpp4J3VqNfWAUOO0d1Us","HALE":"pqHfZKP75CvOlQylNhV4"},
"beats":[dict(lines=[{"who":w,"text":t} for w,t in b],**({"hold":h} if h else {})) for b,h in S],
"narration":{"audio":"narration.mp3","words":"words.json"},"sfx":SFX}
json.dump(spec,open('spec.json','w'),indent=1)
ch=[{"who":w,"text":t,"prompt":t if (t[0]=='[' or w!='N') else "[casually] "+t} for b,_ in S for w,t in b]
json.dump(ch,open('chunks.json','w'),indent=1)
n=sum(len(c["prompt"]) for c in ch); print(len(S),len(ch),n,n*1.2)
k=0
for i,(b,h) in enumerate(S): k+=sum(len(re.sub(r'\[.*?\]','',t)) for _,t in b); print(i,k,round(k/15.5,1))
