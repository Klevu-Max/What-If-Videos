import json
d=json.load(open('cuts.json')); c=[0]+d['cuts']+[d['T']]; L=[b-a for a,b in zip(c,c[1:])]
n=lambda t: min(c,key=lambda x:abs(x-t)); 
M=[(.55,10.6,"the bright street is swept into an architect's blueprint, only the actors stay in colour","everybody is acting, house nine is a board, and nine people are watching one old man"),
(n(28.87)+.5,n(35.61),"eyes light up, blueprint of the bus stop","no tire marks, no oil, a dandelion where the wheels should go"),
(n(57.3)+.05,n(61.09),"card in his eyes, then a blueprint replay","the ace went up Grandpa's sleeve"),
(n(69.48)+1.55,n(79.53),"blueprint, then the three staff in full colour","the register is not plugged in; three strangers, same shoes, same clip"),
(n(84.22),n(88.66),"blueprint of the shop with red sight lines","nobody looks at the plate, all nine look at Grandpa"),
(n(90.43)+.85,n(93.91),"blueprint portrait with two real-colour windows","Mara is not lying"),
(n(98.56),n(101.7),"measuring line and ghost bricks","the left side is exactly two bricks lower"),
(n(106.33)+.3,n(109.87),"blueprint window","the lamp has no cord, the cat is paint"),
(n(111.63)+1.75,n(116.88),"house nine turned to its edge","four inches thick, a gate behind it"),
(n(125.37),n(130.36),"notes light up one by one","somebody has written down his whole day"),
(n(133.11),n(139.58),"his mind as a drawing board","five times WHAT, and an empty box: WHY"),
(n(144.85)+1.45,n(149.2),"the gate stays real on the napkin, then his glowing eyes","Grandpa knows about the gate"),
(n(154.75),n(157.45),"route drawn over the blueprint","reads the napkin as an escape route (wrong)"),
(n(162.37)+.1,n(165.33),"blueprint of the lock","the code is printed on the lock"),
(n(188.54),n(193.58),"counter to forty in his eyes, then four see-through versions of himself","every way to stop him scares him more"),
(n(247.09),n(261.71),"replay of the clues, red lines turn green, a curve of the day","the same clues mean care, not guarding"),
(n(276.75),n(280.97),"napkin slides onto the plan in blueprint","every line fits: he drew the street"),
(n(313.8),n(316.23)+.6,"blueprint with the answer written out, then it is swept away","he could say who he is, and chooses to listen")]
iq=[dict(start=round(a,1),end=round(b,1),look=l,what=w) for a,b,l,w in M]
for q in iq: print(q['start'],q['end'],round(q['end']-q['start'],2))
T="This Whole Street Is Fake. Infinite IQ Noticed First."
F=[("De Hogeweyk in Weesp, the Netherlands, is a real care village for people with dementia; it opened in December 2009, residents shop in its supermarket and carers wear normal clothes. Staff do not deceive residents who ask directly.","https://en.wikipedia.org/wiki/Hogeweyk"),
("At Hogeweyk there are no price tags and no money changes hands at the checkout; staff wear street clothes; the entrance is the one door residents cannot open.","https://99percentinvisible.org/episode/557-model-village/"),
("Cashiers, bartenders and hairdressers in the village are staff trained for Alzheimer's.","https://worldcrunch.com/culture-society/inside-the-staged-normalcy-of-breakthrough-alzheimer039s-village/amp/"),
("The Benrath Senior Center in Duesseldorf had a copy of a city bus stop put up; a nurse can sit there with a frightened resident until the panic fades. The idea spread to other homes.","https://hekint.org/2017/01/23/the-phantom-bus-stop/"),
("Fake bus stops in German care homes are described in the medical ethics literature; no studies yet prove that they work, and they are debated because they can be a form of deception.","https://pmc.ncbi.nlm.nih.gov/articles/PMC6407192"),
("Sundowning: many people with dementia get more confused in the late afternoon and evening; fading light seems to be a trigger.","https://www.webmd.com/alzheimers/manage-sundowning"),
("Dementia can make somebody see one thing as another, such as a dark rug as a hole in the floor (basis for the puddle).","https://www.alzheimers.org.uk/get-support/publications-and-factsheets/dementia-together/support-person-dementia-vision-perception-problems"),
("Brain areas for long-known music are relatively less affected by Alzheimer's than other areas (basis for the humming).","https://pmc.ncbi.nlm.nih.gov/articles/PMC4511859/"),
("Old skills are often kept until quite late in most kinds of dementia (basis for the drawing and the cards).","https://www.psychologytoday.com/us/blog/managing-your-memory/201906/how-can-grandma-play-piano-when-she-cant-recall-my-name"),
("Six in ten people with dementia wander at least once; wanting to go home or to work is a warning sign; reassure the person.","https://www.alz.org/care/alzheimers-dementia-wandering.asp")]
desc="""The bus is always four minutes away. The bakery never takes money. And house number nine is four inches thick.

You came to spend a weekend with your grandpa. By lunch on Saturday, infinite IQ has proof that everybody on his street is playing a part. So you make a plan to get him out. You are right about every clue, and wrong about the one thing that matters.

Real facts in this video:
- The Netherlands has a real village for people with dementia, De Hogeweyk. It opened in 2009.
- The people at its checkout are trained staff, and no money changes hands.
- German care homes really have put up bus stops where no bus comes, so somebody who is scared and wants to go home can sit down with company. People still debate whether that is right.
- Many people with dementia get more confused when the light goes. It is called sundowning.
- Dementia can make a dark patch on the floor look like a hole.
- Songs somebody has known for a long time can stay when other memories fade.

Stylized cartoon story.

Which clue gave the street away for you: the bus, the shoes, or the lock?

#whatif #infiniteiq #mystery"""
m=dict(slug="fake-street",title=T,date="2027-01-06",cast=[dict(name="You (narrator)",voice_id="TtRFBnwQdH1k01vR0hMz"),dict(name="Mara, who runs the street",voice_id="vuw8rJElcMQRFPMdcL7R"),dict(name="Grandpa (Arthur Bell)",voice_id="n534w4THNGoXM5mLDi4g")],
summary="A boy spends a weekend at his grandfather's new street. His mother tries twice to tell him something and he finishes her sentence twice, so she gives him an envelope that he does not open. He proves that the street is staged (a bus that never comes, a shop that takes no money, staff with the same clips, a house front that is a board) and that everybody watches his grandfather. When Grandpa draws a perfect map with a hidden gate and says he has to get home, the boy breaks him out at sunset. Outside, Grandpa is lost, and the boy tells him that Grandma is dead, which he hears for the first time. Mara, who runs the street, sits down with him at a bus stop, hums, and brings him back. The letter says it: Grandpa has dementia, and the street is a care home. Last turn: the napkin fits the street's old plans line for line. Grandpa was the architect. He built it for his wife June and left the wall two bricks low so she could see the hills. A week later the boy puts on the baker's apron and, for once, lets somebody finish a sentence.",
shape="paranoid thriller in sunshine -> every clue is right and the conclusion is wrong -> the rescue is the disaster -> the watcher is the carer and never lied -> the escape map is the architect's own drawing -> he plays his part and listens",
facts=[dict(fact=a,url=u) for a,u in F],youtube_description=desc,
youtube_tags=["what if","infinite iq","what if you had infinite iq","fake street","fake town","paranoid thriller","animated thriller","plot twist","dementia village","hogeweyk","fake bus stop","story with a twist","mystery animation"],
tiktok_caption="The bus has been 4 minutes away for an hour 🚌 Watch who they look at when the plate breaks. The last drawing changes everything. Would you have opened the gate? #whatif #infiniteiq #mystery #fyp",
short_title="The Bus Is Always 4 Minutes Away. Then I Looked Down. #Shorts",
short_description="Nine people on this street are acting, and they are all watching one old man.\nFull video on the channel: "+T+"\n#whatif #infiniteiq #shorts",
thumb_log=dict(date="2027-01-06",layout="sunny house front seen from the side on the left: a flat board held up by beams; his big glowing-eyed face peeking round its edge from violet darkness on the right",text="NOBODY LIVES HERE",accent="mint, orange and yellow on dark violet",face_side="right"),
iq_moments=iq,avg_shot=round(d['T']/len(L),2),longest_shot=round(max(L),2),shots=len(L),seconds=round(d['T'],1),
credits_used=6037,credits_note="own count: 5,012 prompt characters x 1.2 = 6,014, plus 22 for three sound effects (plate, humming, car). The per-chunk credit_costs shown at the start of each generation add up to less (about 5,000), and the later status calls list 2,528 in total (a 50 percent launch discount is mentioned there). No chunk was generated twice; one price estimate made an empty flow.",
teaser=dict(file="teaser/teaser.mp4",beats=3),problems=["The sound mix was checked by levels and word timings, not by ear (speech, humming, plate, car).","The film was rendered in five segments with a scratch copy of render2.py (seg_render2.py) plus three short patches, then joined; the final loudness was set with an ffmpeg gain and limiter after render2's own mix.","The studies do not prove that fake bus stops work and they are debated on ethical grounds; the video shows one calm use of them.","Hogeweyk itself is reported as not deceiving residents who ask; the fake house front, the keypad with the code over it, the staff clips and the street are invented for the story.","De Hogeweyk is drawn as a simplified plan from above, not a true map.","The curve in the sundowning shot is an illustration, not data.","The puddle seen as a hole is based on a source about dark rugs, not puddles.","Grandpa's 'sharp by day, lost at dusk' is a simplification: dementia differs from person to person.","The shots after a cut to a new pose (for example Grandpa sitting down on the bench) skip the moment of sitting down."])
json.dump(m,open('meta.json','w'),indent=1,ensure_ascii=False)
