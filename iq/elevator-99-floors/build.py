import json,re,os
N,K,I,V,R,T="N","KELLER","INES","VOICE","RAF","TOM"
S=[
([(N,"[quietly] The screen says ninety-nine. Five cables just snapped. A voice in the ceiling wants a confession. And infinite IQ already knows how to open these doors. [pause] You don't tell anyone.")],.25),
([(N,"Nine minutes earlier. The tallest tower in the city opens next week. Four cards. First ride to the top. Keller built it. Ines inspected it. A guy in a new coat and old boots says he won a raffle. And you. Last summer's intern.")],.05),
([(N,"Ninety-nine floors. Fifty seconds. The raffle guy clicks his pen. And infinite IQ notices your ears. They feel fine. [pause] Then everything stops.")],.6),
([(V,"[slow, cold] Six cables. One of you ruined my life. Tell the truth, or I cut them. One by one."),(N,"The car drops. You let go of your coin. It hits the floor. [pause] Infinite IQ says it shouldn't have.")],.7),
([(K,"[panicked] Get the doors! Help me pull!"),(N,"[firmly] Don't touch them. [calmly] In a stuck elevator, you stay inside. Press the alarm. Call for help. Wait for trained people. Never force the doors. [pause] All true. It's just not your only reason.")],.4),
([(N,"The alarm gets you the voice. The phones get nothing. So you try facts. One cable can hold this car by itself. And there's a brake. In eighteen fifty-four, Elisha Otis stood on a platform and had the rope cut. It fell a few inches."),(I,"[shaky, hopeful] So we can't fall?"),(V,"[cold] Brakes only work if somebody checks them. Ask them who signed.")],.9),
([(N,"Infinite IQ looks around. Keller's climbing watch. The water in Ines's bottle. The raffle guy, clicking. You keep all of it to yourself."),(I,"[whispering] Is this about Danny?"),(N,"Nobody said Danny. [firmly] It was you. You signed something. And somebody got hurt.")],.4),
([(I,"[breaking] Danny Reyes. He fixed the elevators. The platform on ninety-nine broke under him. And I signed the form that said it was safe."),(V,"[calm, cold] Good. That's one."),(N,"[confused] One?"),(V,"[slow, cold] Three people signed it. The builder. The inspector. [pause] And the kid.")],1.4),
([(N,"[quietly] Last summer. A Friday. The second inspector never showed up. So somebody handed the pen to the intern. Just sign, kid. And you had a bus to catch. [pause] Infinite IQ can read a page in one second. You didn't give it one.")],.7),
([(N,"[quietly] That's what infinite IQ can't do. It can't go back. [pause] But it can count. Four people. Three names.")],1.2),
([(V,"[cold] Last cable. Sixty seconds."),(K,"[shouting] Fine! We signed it! Nobody read it! Now let us out!"),(N,"That should be the end. But infinite IQ plays that Friday again. Slower. Eight pages in your hand. And at the bottom of the last one. Page eight, of nine. [pause] Somebody took a page out. Before you ever held the pen.")],.6),
([(N,"[quietly] So you can open the doors right now. Everybody goes home. And that page stays gone forever. [pause] Ines can't stop shaking. Thirty seconds. [pause] You wait.")],.6),
([(N,"[calmly] Who took page nine? [pause] The pen clicks. Clicks again. And for the first time, the voice has nothing to say."),(I,"[slowly, realizing] I wrote a page nine. Platform not safe. Do not use. [pause] I thought I forgot to put it in.")],.5),
([(K,"[breaking down] I took it out! We were six weeks late. I was going to fix it Monday."),(I,"[quietly] Danny went up on Sunday.")],1.1),
([(N,"[quietly] Zero. [pause] And nothing falls. [pause] You can stop clicking the pen now."),(T,"[quietly, raw] I'm Tom Reyes. Danny was my brother. I sat behind you at the hearing. None of you even recognized me.")],.5),
([(N,"Infinite IQ can work out a building. It can't work out what a man does with a year of that. [pause] He grabs Keller by the collar."),(T,"[shaking] I read that form a hundred times. [pause] I only looked at the names."),(N,"[quietly] And his hands just open.")],.8),
([(K,"[scared] And the last cable?"),(N,"[quietly] What cable? [pause] You take your hand off the wall. You peel back the tape. Green button. Exit. It was under your hand the whole time.")],2.2),
([(N,"[softly] Ground floor. [pause] It's a ride. Somebody patented a fake elevator back in nineteen oh five. This one opens Monday. Keller signed for it. Guess what he didn't read.")],.4),
([(N,"And that box told you everything. Go up that fast, and your ears should pop. Keller's watch measures height by air pressure. It never moved. Hang from a cable, and the water swings with you. This water stayed flat while the room tilted. And if you're really falling, a coin falls with you. It floats. Yours didn't.")],.6),
([(N,"A scared man's confession isn't worth much. So Ines asks again, calmly. Where's the page?"),(K,"[quietly] In my desk. I couldn't throw it away."),(N,"Tom sits down on the step and waits for the police. He locked people in a box. He knows.")],.5),
([(T,"[tired] When did you know?"),(N,"[quietly] The coin."),(T,"[stunned] That was the first minute. You could have opened it the whole time."),(N,"[quietly] You asked them a real question. Somebody had to answer it.")],.8),
([(N,"[quietly] But it wasn't the coin. Infinite IQ plays it back one last time. The tape. The green light under it. Your hand was already there. Before the voice ever said a word. [pause] You dropped the coin to be sure.")],.9),
([(N,"[quietly] Infinite IQ says you did the right thing. [pause] Ines shook for nine minutes. You could have stopped it in one. [pause] So. What should you have infinite IQ in next?")],0),
]
CAST={"N":{"name":"YOU","color":"#5ff2ff"},"KELLER":{"name":"KELLER","color":"#ffc266"},"INES":{"name":"INES","color":"#ff9fc0"},"VOICE":{"name":"THE VOICE","color":"#ff5a4a"},"TOM":{"name":"TOM","color":"#a8e08a"}}
VO={"N":"TtRFBnwQdH1k01vR0hMz","KELLER":"wBXNqKUATyqu0RtYt25i","INES":"pFZP5JQG7iQjIQuC4Bku","VOICE":"N2lVS1w4EtoT3dr4eOWO","TOM":"N2lVS1w4EtoT3dr4eOWO"}
def X(f,b,w=None,at=0,g=.4,n=0):
    d={"file":f"sfx/{f}.mp3","beat":b,"at":at,"gain":g}
    if w: d["word"]=w
    if n: d["nth"]=n
    return d
SFX=json.load(open('sfx.json')) if os.path.exists('sfx.json') else []
spec={"style":"iq","flat":True,"landscape":True,"title":"What If You Had Infinite IQ in an Elevator Stuck 99 Floors Up?","music":"mystery","cast":CAST,"voices":VO,
"beats":[dict(lines=[{"who":w,"text":t} for w,t in b],**({"hold":h} if h else {})) for b,h in S],
"narration":{"audio":"narration.mp3","words":"words.json"},"sfx":SFX}
json.dump(spec,open('spec.json','w'),indent=1)
ch=[{"who":w,"text":t,"voice":VO[w],"prompt":t if (t[0]=='[' or w!='N') else "[casually] "+t} for b,_ in S for w,t in b]
json.dump(ch,open('chunks.json','w'),indent=1)
if __name__=="__main__":
    n=sum(len(c["prompt"]) for c in ch); print(len(S),len(ch),n,n*1.2)
    k=0
    for i,(b,h) in enumerate(S): k+=sum(len(re.sub(r'\[.*?\]','',t)) for _,t in b); print(i,k,round(k/15.5,1),end=' | ')
