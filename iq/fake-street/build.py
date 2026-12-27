import json,re,os
N,M,G="N","MARA","GRANDPA"
S=[
([(N,"[quietly] Everyone on this street is acting. The baker. The mailman. The neighbor with the stroller. It took infinite IQ one morning to prove it. [pause] And every one of them is watching your grandpa.")],.5),
([(N,"One day earlier. Mom drops you at Grandpa's new place for the weekend. Twice, she tries to tell you something about him. Twice, you finish her sentence. So she hands you an envelope. You don't open it. You already know.")],.4),
([(N,"Nine o'clock. Grandpa waits for his bus. The sign says four minutes. [pause] It's said four minutes for an hour. So infinite IQ looks down. No tire marks. No oil. And a dandelion, right where the wheels should go. [pause] No bus has ever stopped here.")],1.0),
([(M,"[polite, strict] The grandson. Your mother told you about us?"),(N,"[calmly] Everything."),(M,"Good. Then two rules. Never correct him. And have him home before dark."),(N,"Mara. She runs the street.")],.5),
([(N,"Grandpa drew buildings for forty years. He beats you at cards. Four times. So infinite IQ plays it back. [pause] He's cheating."),(G,"[amused] Took you long enough."),(N,"Sharpest man you know. He tells you one joke twice. You laugh twice.")],.5),
([(N,"Then, the bakery. No prices. Nobody pays. The register isn't even plugged in. The baker, the mailman, the neighbor. Three strangers. Same shoes. Same black clip on the belt.")],.3),
([(N,"So you run a test. You drop a plate. [long pause] Nine people jump. [pause] And nobody looks at the plate. They all look at him.")],1.2),
([(N,"[calmly] Who built the wall?"),(M,"[after a pause, quietly] Ask your grandfather."),(N,"She isn't lying. So you ask."),(G,"[scoffs] Some clown. Left side's two bricks short."),(N,"Infinite IQ measures it. [pause] Two bricks. Exactly.")],.5),
([(N,"Then there's number nine. Lace curtains. A warm lamp. A cat that hasn't blinked since Friday. So you walk around the side. [pause] There is no side.")],1.6),
([(N,"[quietly] It's a board. And behind it, a locked gate. And a room. A mailbag. An apron. A doll from the stroller. And a wall of faces. His is in the middle. Seven ten, bread. Nine, bus. Four, restless. [pause] They've written down his whole life.")],.7),
([(N,"[quietly] That's the trouble with infinite IQ. It's never wrong about what. So you stop asking why.")],.5),
([(N,"That evening, he pulls a napkin over and draws the street. Every door, to the inch. And behind number nine, the gate. [pause] Nobody told him about the gate."),(G,"[low, urgent] I have to get home. June's waiting."),(N,"June was Grandma. And his coat is already on. [pause] He's been planning an escape.")],.5),
([(N,"[tense] Mom's on a plane until morning. So it's you. The sun's going down. There's a keypad. And the code is printed right above it. This year, backwards. [pause] Who does that? No time. It opens.")],1.0),
([(N,"[relieved] He's out. [pause] Ten steps. Then he stops."),(G,"[frightened] Where is she? Where's June?"),(N,"[gently] Grandpa. Grandma died. Ten years ago.")],1.4),
([(N,"[quietly] And he hears it for the very first time."),(G,"[voice shaking] No. No, I just... [pause] Who are you?"),(N,"[tense] Infinite IQ finds forty ways to stop him. Every one of them scares him more. There's a puddle in the road. To him, it's a hole. [pause] And then, headlights.")],1.4),
([(M,"[calm, warm] Evening, Arthur. Bus is late again."),(G,"[shaky, slowly calming] It's always late."),(M,"[gently] Mind if I wait with you?"),(N,"[quietly] She doesn't grab him. She doesn't correct him. She just hums.")],3.6),
([(N,"[softly] He knows every note. [pause] And his hands stop shaking."),(M,"[quietly] You said she told you everything."),(N,"[quietly] So you open the envelope. First line. You always finish my sentences. Please read this one to the end. [pause] Grandpa has dementia.")],1.2),
([(N,"The street is a care home. The Netherlands has a real one, since two thousand nine. The cashiers are trained staff. Nobody pays, so nobody has to count. And German care homes really built bus stops with no bus. So when somebody's scared, and has to get home, someone can sit down with them.")],.4),
([(N,"[quietly] So infinite IQ plays it all again. Nobody looked at the plate. They were checking he hadn't fallen. That lock only stops you if you don't know what year it is. Home before dark, because at sunset, it gets worse. [pause] Mara never told you one lie. You told her one. Everything.")],.6),
([(M,"[dry] Two days. You broke him out in two days. Read the last line."),(N,"[quietly] Ask Mara to show you the plans.")],.5),
([(N,"[quietly] A drawing of a street. Six doors. A bus stop. A wall. Infinite IQ lays the napkin on top. [pause] Every line fits. He wasn't planning an escape. He was remembering his own drawing."),(M,"[softly] He built it for June. She lived behind the blue door. Later, he asked for the same house. While he still could.")],.8),
([(N,"[softly] And next to the wall, one note. In his handwriting. Left side, two bricks lower. [pause] So June can see the hills.")],1.4),
([(N,"Next Saturday. Seven ten. You put on the apron."),(G,"[friendly] You're new."),(N,"[softly] First day."),(G,"[warm, chuckling] My grandson's about your age. Smart kid. Never lets you finish a sentence."),(N,"[quietly] Infinite IQ has an answer for that. [pause] You don't say it. [pause] Tell me about him.")],1.2),
([(N,"[softly] So. Which clue would you have caught first?")],0),
]
json.dump([[[(w,t) for w,t in b],h] for b,h in S],open('/dev/null','w'))
ch=[{"who":w,"text":t,"prompt":t if (t[0]=='[' or w!='N') else "[casually] "+t} for b,_ in S for w,t in b]
n=sum(len(c["prompt"]) for c in ch); print(len(S),len(ch),n,n*1.2)
if __name__=='__main__' and not os.path.exists('chunks/00.mp3'): json.dump(ch,open('chunks.json','w'),indent=1)
k=0
for i,(b,h) in enumerate(S): k+=sum(len(re.sub(r'\[.*?\]','',t)) for _,t in b); print(i,k,round(k/14.5,1),end=' | ')
# ---- spec ----
def X(f,b,w=None,at=0,g=.4,n=0):
    d={"file":f"sfx/{f}.mp3","beat":b,"at":at,"gain":g}
    if w: d["word"]=w
    if n: d["nth"]=n
    return d
try: from sfxlist import SFX
except Exception: SFX=[]
spec={"style":"iq","flat":True,"landscape":True,"title":"This Whole Street Is Fake. Infinite IQ Noticed First.","music":"mystery",
"cast":{"N":{"name":"YOU","color":"#5ff2ff"},"MARA":{"name":"MARA","color":"#ff9d8a"},"GRANDPA":{"name":"GRANDPA","color":"#ffd76a"}},
"voices":{"N":"TtRFBnwQdH1k01vR0hMz","MARA":"vuw8rJElcMQRFPMdcL7R","GRANDPA":"n534w4THNGoXM5mLDi4g"},
"beats":[dict(lines=[{"who":w,"text":t} for w,t in b],**({"hold":h} if h else {})) for b,h in S],
"narration":{"audio":"narration.mp3","words":"words.json"},"sfx":SFX}
json.dump(spec,open('spec.json','w'),indent=1)
