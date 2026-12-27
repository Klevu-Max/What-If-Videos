import json,re,os
N,G,M,A="N","GUS","MATE","NIA"
S=[
([(N,"[quietly] A ship as long as two football fields. The engine is warm. The coffee is hot. Nobody aboard. So you put your ear to the steel. [pause] And something is breathing.")],.9),
([(N,"Four hours earlier. You work on a salvage tug. Big ships break down, you bring them home."),(G,"[stiff, official voice] This is the Coast Guard. Put down that sandwich, sunshine."),(N,"That's Gus. He does voices. When your dad's boat, the Marigold, never came back, he took you in. All that's left is her lantern.")],.3),
([(N,"[quietly] Then the fog opens. No answer on the radio. Just drifting. And there's a ladder, already hanging down her side.")],.5),
([(N,"Beds messy. Table set. Twenty-two names on the crew list. Nobody answers. Then, one mug. Infinite IQ reads the steam. Poured ten minutes ago. [pause] And the nearest land is ninety miles away.")],1.0),
([(N,"So where do twenty-two people go? Infinite IQ takes the ship apart. No fire. No leak. Every lifeboat in its place. But one raft is gone."),(G,"[low, playful] Ever hear of the Mary Celeste?"),(N,"Eighteen seventy-two. A good ship, no crew. Ten people, never seen again."),(G,"[dry] And the fellas who found her got paid. A sixth of what she was worth.")],.4),
([(N,"[confidently] So here's your answer. Something scares them. They go down the ladder, into the raft. Then the rope slips. And the fog takes them. Every piece fits."),(G,"[quietly, proud] That's my boy. Coast Guard, this is Gus. Ship's abandoned. Look for a raft.")],.5),
([(N,"Bring in an empty ship, and the reward can save your tug. Gus is three payments behind."),(G,"[casually] Kill the generator, would you? She'll tow easier cold."),(N,"You pull the switch yourself. [pause] And the whole ship goes quiet.")],1.2),
([(N,"[quietly] Three hours under tow. No lights. No pumps. [pause] So why do you hear water? In the wall. A tap. On. Then off. And on the tank, the needle drops. [pause] An empty ship doesn't drink.")],1.0),
([(N,"Infinite IQ goes back. Slower. The raft was gone. Now look next to it. Life jackets. All twenty-two. [pause] Who climbs into a raft and leaves the life jacket on the hook? [pause] Nobody did. That raft was empty when it hit the water.")],.7),
([(N,"[quietly] That's the hole in infinite IQ. It explains what it's shown. So to fool it, just choose what it sees. [pause] And every rescue boat out there is hunting an empty raft. Because of you.")],.6),
([(N,"You follow the pipe. Down. Past the engine. To a steel door with no handle. A lot of cargo ships have one. A citadel. If pirates come, the crew locks itself in. You put your ear to the steel.")],1.8),
([(N,"There's a phone. Dead ship, and it still works. Your voice makes the power. [pause] Somebody picks up. [gently] I'm not a pirate."),(M,"[whispering, out of breath] That's what a pirate would say. What's the word?"),(N,"[confused] What word?"),(M,"[whispering, cold] Then we stay shut.")],.5),
([(N,"[quietly] She's out of breath. She's been sitting down for eight hours. [pause] So infinite IQ looks up. The fan. It runs on ship's power. [pause] You turned it off. A room the size of a bus. Four hours of air. You've used three.")],1.0),
([(N,"[urgent] Who told you to hide?"),(M,"[whispering, breathless] The Coast Guard. Two in the morning. Pirates coming, lock yourselves in, stay off the radio, they're listening. Open for nobody without the word. [pause] He was nice about it. He said, sit tight, sunshine.")],1.8),
([(N,"[very quietly] Sunshine. [pause] For once, you want infinite IQ to be wrong. [pause] The ladder was down because he'd already climbed it. The raft. The voice. All while you slept.")],.8),
([(G,"[quietly, tired] I was going to let them out at the dock. If a captain says no thanks, I don't get a cent. That's the law. So I needed a ship with nobody to say no. They walk out safe. And you keep your bunk."),(N,"[flatly] Listen to that fan."),(G,"[confused] What fan? [pause] Oh, no.")],.7),
([(N,"[quietly] They'll only open for the word. And you know it. He had to pick one fast. One he'd never forget. [pause] It's painted on your lantern. [pause] You could say it. Instead, you hold out the phone.")],1.4),
([(G,"[long pause] [broken] Marigold.")],2.4),
([(N,"Eight bolts. Twenty-one people. And the best air they've ever tasted. [pause] A ship has a black box, like a plane. It records every call on the bridge. Gus knows that. He just hands you his radio.")],.5),
([(M,"[worried] Wait. Where's Nia? Our cadet. She never made it to the room."),(N,"[slowly] And infinite IQ goes back to the coffee. They locked that door at two. You found that mug at seven. Still hot. [pause] So who poured it?")],.9),
([(N,"[quietly] Play it back. The hallway. The stairs. The engine room. [pause] She's in every room you walked through. [pause] You never looked behind you.")],1.3),
([(A,"[quietly, dry] Your lantern squeaks."),(N,"[stunned] Why didn't you say something?"),(A,"[quietly] I heard that voice on the radio. Then I heard it on our stairs. With you. [pause] So I ran a tap. To see if either of you would care.")],.9),
([(N,"[quietly] They take Gus off at sunset."),(G,"[stiff voice, cracking] This is the Coast Guard. Eat your sandwich, sunshine."),(N,"[quietly] You found twenty-one people. The last one had to find you. [pause] So. Pick a place. Where does your infinite IQ wake up next?")],0),
]
def X(f,b,w=None,at=0,g=.4,n=0):
    d={"file":f"sfx/{f}.mp3","beat":b,"at":at,"gain":g}
    if w: d["word"]=w
    if n: d["nth"]=n
    return d
SFX=[X(*a) for a in json.load(open('sfx.json'))] if os.path.exists('sfx.json') else []
V={"N":"TtRFBnwQdH1k01vR0hMz","GUS":"Zww7Vk68Pv9fU5HAxzk9","MATE":"Xb7hH8MSUJpSbSDYk0k2","NIA":"FGY2WhTYpPnrIDTdsKH5"}
spec={"style":"iq","flat":True,"landscape":True,"title":"What If You Had Infinite IQ on a Ship Found With Nobody Aboard?","music":"mystery",
"cast":{"N":{"name":"YOU","color":"#5ff2ff"},"GUS":{"name":"CAPTAIN GUS","color":"#ffb35c"},"MATE":{"name":"FIRST MATE","color":"#8fe0c0"},"NIA":{"name":"NIA","color":"#ff8a5c"}},
"voices":V,"beats":[dict(lines=[{"who":w,"text":t} for w,t in b],**({"hold":h} if h else {})) for b,h in S],
"narration":{"audio":"narration.mp3","words":"words.json"},"sfx":SFX}
json.dump(spec,open('spec.json','w'),indent=1)
ch=[]
for b,_ in S:
    for w,t in b: ch.append({"who":w,"text":t,"prompt":t if (t[0]=='[' or w!='N') else "[casually] "+t})
if __name__=='__main__':
    json.dump(ch,open('chunks.json','w'),indent=1)
    n=sum(len(c["prompt"]) for c in ch); print(len(S),len(ch),n,n*1.2)
    k=0
    for i,(b,h) in enumerate(S): k+=sum(len(re.sub(r'\[.*?\]','',t)) for _,t in b); print(i,k,round(k/15.5,1),end=' | ')
