import json,re,os
N,T,C,D,P="N","THIEF","CHIEF","DOT","DAD"
S=[
([(N,"[quietly] Two people on Earth have infinite IQ. You're one of them. [pause] The other one robs this tower at midnight. And she's already seen every move you'll make.")],.5),
([(N,"One hour earlier. New Year's Eve. A million people in the square. And every screen goes red."),(T,"[calm, amused] Good evening. At midnight, I'm taking the most valuable thing in this tower. While you all watch."),(N,"Everybody looks up. The Midnight Star. Eighty million dollars of diamond.")],.4),
([(T,"[playful] And you. Teal hoodie. Yes, you. [pause] Try and stop me."),(N,"[quietly] A million faces. She found yours in one second. [pause] You've never met her. But infinite IQ knows exactly how she thinks. [pause] She thinks like you.")],1.0),
([(C,"[sharp] You know this girl?"),(N,"[calmly] No. But I know what she'll do. It's what I'd do."),(N,"New York has dropped a ball since nineteen oh seven. This city drops its diamond. At eleven it leaves its stand in the clock room and goes up the mast. At midnight, it comes down."),(D,"[dry] Mind the brass, hon. I just polished that.")],.4),
([(N,"So infinite IQ shuts every door. She can get into any phone. So every phone, every watch, every tablet goes in a steel box. Locked until midnight. Twelve guards on the roof. Two on the clock room. One staircase. And from now on, everybody runs on the big clock.")],.5),
([(T,"[friendly] You locked up the phones. I'd have done that."),(N,"[calmly] What do you want?"),(T,"[playful] Somebody who can keep up. Quick. How many seconds in the last minute of the year?"),(N,"Sixty. Sixty-one, if they add a leap second. They did in twenty sixteen."),(T,"And tonight?"),(N,"Sixty."),(T,"[softly] We'll see.")],.6),
([(N,"[quietly] Nobody has ever finished your thoughts before. You go left. She's already left. You guard one door. She takes the other. [pause] Here's what infinite IQ can't do. It can't out-think itself.")],.6),
([(N,"Quarter to twelve. The big clock strikes. Then, across the square, the old church bells. Forty-five seconds late. A man of eighty-one rings them by hand. [pause] So you let it go.")],.8),
([(N,"Ten seconds. The roof is full. The stairs are empty. So where is she? [pause] Three. Two. One. [pause] Midnight. The diamond comes down. And nobody takes it."),(C,"[laughing] She never showed! You did it, kid!"),(N,"The guards are hugging. The doors are wide open. You just beat the only mind like yours.")],1.0),
([(N,"[slowly] Then infinite IQ hears something wrong. [pause] Nothing. No bells. [pause] He was never late. The clock was early.")],.9),
([(N,"That clock counts the beat in the power line. Sixty beats, one second. In twenty eighteen the beat dropped, and clocks across Europe ran six minutes slow. She gave this one sixty-one. One extra second, every minute, for an hour.")],.3),
([(C,"[confused] Kid? My phone says eleven fifty-nine."),(N,"People down there see it too. You can't un-cheer a million people. Everyone was guarding midnight. So she gave them one. [pause] The real one is in fifty seconds.")],.4),
([(T,"[gently] You took their phones. So nobody could check. [pause] Thank you."),(N,"[quietly] Your perfect plan was a piece of hers.")],.7),
([(N,"[tense] Fifty seconds. Infinite IQ says, guard the diamond. She knows that. So don't. She knows that too. Every door you pick, she picked it first.")],.6),
([(N,"[quietly] So you do the one thing you have never done. [pause] You ask for help. [pause] What would you do?"),(D,"[surprised] Me? Everybody's staring at that rock. Nobody ever looks at what it sat on. There's a name on it. I polish it every week."),(N,"You don't check it. You don't run the odds. You just go.")],.8),
([(N,"Twelve seconds. The guards are gone. And there she is."),(T,"[stunned] No. You go to the roof. You always go to the roof."),(N,"[dryly] I asked the cleaning lady."),(T,"[laughs] I never thought of that.")],.4),
([(N,"[quietly] You see every move she's got. She sees every one of yours. And nobody moves. [pause] Then, the bells. The real ones. Right on time.")],1.3),
([(N,"She opens the stand. No diamond. A time capsule. Sealed for fifty years. Inside, one tape."),(T,"[quietly] My dad ran this clock. He died before I was born. I asked them for it. Nicely. Eleven times."),(N,"[softly] She remembers every word anyone has ever said to her. And she has never heard his voice.")],.6),
([(N,"[quietly] Boots on the stairs. One shout, and you win. [pause] You close the door.")],1.4),
([(P,"[warm, shy] Is it on? Okay. Hi, kid. We don't know your name yet. Your mom says I'm always early. It's true. I set every clock we own one minute fast. [pause] That way, you get one extra minute with the people you love.")],1.2),
([(N,"[quietly] Nobody had ever played that tape. [pause] She set the clock one minute fast anyway.")],.9),
([(C,"[breathless] Is anything missing?"),(N,"[calmly] No. Everything's back where it was."),(C,"Then who's that?"),(N,"Your new clock keeper."),(C,"[dry] Good. That thing's a minute fast.")],.5),
([(N,"[quietly] The most valuable thing in this tower. She never said diamond. [pause] The whole city thinks you won. Two people know better. How many seconds in the last minute of the year? [pause] Tonight, a hundred and twenty. [pause] So. You just got one extra minute. Where does your infinite IQ go next?")],0),
]
def X(f,b,w=None,at=0,g=.4,n=0):
    d={"file":f"sfx/{f}.mp3","beat":b,"at":at,"gain":g}
    if w: d["word"]=w
    if n: d["nth"]=n
    return d
SFX=json.load(open('sfx.json')) if os.path.exists('sfx.json') else []
SFX=[X(*a) for a in SFX]
V={"N":"TtRFBnwQdH1k01vR0hMz","THIEF":"cgSgspJ2msm6clMCkdW9","CHIEF":"6H1r4Tcvs5iefXXWRtbq","DOT":"InPfT8SCsBWmxrEUIkkQ","DAD":"bIHbv24MWmeRgasZH58o"}
spec={"style":"iq","flat":True,"landscape":True,"title":"What If You Had Infinite IQ but the Thief Did Too?","music":"mystery",
"cast":{"N":{"name":"YOU","color":"#5ff2ff"},"THIEF":{"name":"THE THIEF","color":"#ff5a7d"},"CHIEF":{"name":"HEAD OF SECURITY","color":"#ffc46b"},"DOT":{"name":"DOT, CLEANER","color":"#b6e58a"},"DAD":{"name":"THE TAPE","color":"#f3e2c0"}},
"voices":V,"beats":[dict(lines=[{"who":w,"text":t} for w,t in b],**({"hold":h} if h else {})) for b,h in S],
"narration":{"audio":"narration.mp3","words":"words.json"},"sfx":SFX}
json.dump(spec,open('spec.json','w'),indent=1)
ch=[]
for b,_ in S:
    for w,t in b: ch.append({"who":w,"text":t,"prompt":t if (t[0]=='[' or w!='N') else "[casually] "+t})
json.dump(ch,open('chunks.json','w'),indent=1)
if __name__=='__main__':
    n=sum(len(c["prompt"]) for c in ch); print(len(S),len(ch),n,n*1.2)
    k=0
    for i,(b,h) in enumerate(S): k+=sum(len(re.sub(r'\[.*?\]','',t)) for _,t in b); print(i,k,round(k/15.5,1),end=' | ')
