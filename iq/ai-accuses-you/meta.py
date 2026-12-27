import json,re
S='/tmp/claude-0/-home-claude-what-if-videos/7cd17953-186e-5280-9027-b260d9230c32/scratchpad/aiw/'
L=json.load(open(S+'shots.json')); D={(b,k):(x,y) for b,k,x,y in L}
M=[((0,5),(0,7),"ink world, clue in colour","he checks the clock in the building: 20 minutes left, and he is exactly where it said"),
((1,3),(1,4),"ink world, two lime frames","he looks for a pattern in the deck: no pattern, no choices, nothing to solve"),
((2,3),(2,3),"all options, crossed out","run, hide, fight it: no. Get locked up: yes"),
((3,1),(3,3),"listening: sound rings, then through the doors","he hears the street before he sees it: 4,000 people"),
((4,4),(4,7),"ink world over three shots","red light, door not locked, four seconds: then he gets out"),
((6,5),(6,6),"tree of every possible move","all branches fade but the best one, and the Forecast's frame lands on it"),
((7,7),(7,8),"lie check on her face","eyes steady, voice steady: she means it"),
((8,4),(8,4),"ink world","the building is empty and the side door is open because of him"),
((8,7),(8,9),"replay of the day as a map","cell, train, bridge, her: every stop is on the road to the door"),
((9,1),(9,1),"files flying round him","he reads 212 case files"),
((10,6),(10,7),"the trick as a loop","say it, believe it, it is true; the eye closes: it never saw the future"),
((11,1),(11,1),"ink world, three frames","empty chair, warm coffee, an alarm nobody hears"),
((11,3),(11,3),"heat x-ray of the building","ten thousand machines heat up until it lights itself"),
((11,5),(11,5),"heat x-ray, zoom","one person inside"),
((12,3),(12,3),"plan of the building","four ways to the switch, east is the fastest"),
((12,8),(12,9),"every thought ends at the Forecast's eye","he cannot out-think it"),
((13,4),(13,5),"the deck laid over the plan","four suits, four doors"),
((13,8),(13,8),"ink world","west is the longest way and a bad move: he goes west"),
((14,2),(14,2),"a ring of cards against the Earth","one deck has more orders than the Earth has atoms"),
((14,8),(14,8),"two timelines","before: the door shuts first. Now: he moves first. It was only ever early"),
((17,6),(17,7),"replay of a scene seen before","the 'robber' was 74 years old and held a cane")]
iq=[{"start":D[a][0],"end":D[b][1],"look":l,"what":w,"seconds":round(D[b][1]-D[a][0],2)} for a,b,l,w in M]
d=[y-x for _,_,x,y in L]; T=json.load(open(S+'tl.json'))['T']
title="What If You Had Infinite IQ and an AI Accused You of a Crime?"
m={"slug":"ai-accuses-you","title":title,"date":"2027-01-08",
"cast":[{"name":"You (narrator)","voice_id":"TtRFBnwQdH1k01vR0hMz"},{"name":"Mia, the little sister","voice_id":"xJRXl2nYduTd7GdX8s7Q"},{"name":"The Forecast (the machine)","voice_id":"onwK4e9ZLuTAKqWW03F9"},{"name":"The desk sergeant","voice_id":"iP95p4xoKVk53GoZ742B"},{"name":"Dr. Holloway, who built it","voice_id":"Qggl4b0xRMiqOwhPtVWT"},{"name":"Gus, the grandfather","voice_id":"im5axDIsx7ikheaMjLr7"}],
"summary":"The city's prediction machine, the Forecast, has named 212 crimes and never missed. At noon it says he will burn it down at nine. He does the sensible thing and asks to be locked up, but 4,000 people come to the station and the police move him to the safest building in town: the one he is supposed to burn. He slips out of the van and runs, and every screen names his next move before he makes it. He goes to the building for proof and understands: the Forecast does not see the future, it says a thing out loud and everybody makes it true. Because of the prediction the building was emptied, so nobody watches the cooling, and at nine it will catch fire by itself with him inside. One switch would stop it, but the machine shuts every door he picks, because he always picks the best one. So his little sister shuffles a deck on the phone and the cards pick the doors. At nine nothing burns: its first miss, live. Last turn: the first of the 212 was the grandfather who raised him, and he had believed the machine.",
"shape":"a chase against a countdown where every escape is a step into the trap; the prediction causes itself; pure chance beats pure logic; last turn: file number one, the letters he never opened",
"facts":[
{"fact":"The term 'self-fulfilling prophecy' comes from the sociologist Robert K. Merton, in an article in the Antioch Review in 1948.","url":"https://en.wikipedia.org/wiki/Self-fulfilling_prophecy"},
{"fact":"On December 19, 1973 a TV host (Johnny Carson) said there was an acute shortage of toilet paper in the US. There was not; people rushed to the shops and stripped the shelves.","url":"https://www.cbsnews.com/news/remembering-the-great-toilet-paper-shortage-of-1973/"},
{"fact":"In the 1950s Claude Shannon and his Bell Labs colleague David Hagelbarger built machines that guessed heads or tails against people and won more than half the time, because people fall into patterns.","url":"https://spectrum.ieee.org/tech-history/cyberspace/claude-shannon-tinkerer-prankster-and-father-of-information-theory"},
{"fact":"In June 2020 Santa Cruz, California became the first US city to ban predictive policing.","url":"https://www.govtech.com/public-safety/santa-cruz-calif-bans-predictive-policing-technology.html"},
{"fact":"A deck of 52 cards has about 8 x 10^67 possible orders, more than the estimated number of atoms on Earth.","url":"https://www.mcgill.ca/oss/node/7151"}],
"youtube_description":"Noon. Your face is on every screen in the city. The machine says you will burn down a building at nine tonight, and it has been right 212 times out of 212.\n\nYou have never even been there. You have infinite IQ and nine hours. And every smart thing you do gets you one step closer to that door.\n\nReal facts in this video:\n- In 1973 a TV host joked that America was running out of toilet paper. It wasn't, until everybody ran to the store.\n- The name for that is a self-fulfilling prophecy. Sociologist Robert K. Merton coined it in 1948.\n- In the 1950s Claude Shannon had a machine that beat people at heads or tails, because people fall into patterns.\n- One deck of cards can be shuffled into more orders than there are atoms on Earth.\n- In 2020 Santa Cruz became the first US city to ban predictive policing.\n\nStylized cartoon story.\n\nThere is an empty chair in the first minute. Did you ask yourself whose it was?\n\n#whatif #infiniteiq #mystery",
"youtube_tags":["what if","infinite iq","what if you had infinite iq","ai accused me","framed for a crime","predictive policing","self fulfilling prophecy","race against time","chase story","animated story","animated thriller","plot twist","ai story","outsmart the ai"],
"tiktok_caption":"An AI told the whole city what you'd do tonight. It has never been wrong ⏰ There's one thing on the kitchen table it can't predict. Would your family have believed you? #whatif #infiniteiq #mystery #fyp",
"short_title":"The AI Has Never Been Wrong. At Noon It Named Me. #Shorts",
"short_description":"So you ask the police to lock you up until it's over. Then they tell you where they're taking you.\nFull video on the channel: "+title+"\n#whatif #infiniteiq #shorts",
"thumb_log":{"date":"2027-01-08","layout":"his own red face huge on a city screen inside a target frame, the real him small and shocked in the lower left","text":"GUILTY","accent":"red-orange screen against teal and night blue","face_side":"left"},
"iq_moments":iq,"avg_shot":round(sum(d)/len(d),2),"shots":len(d),"longest_shot":round(max(d),2),"seconds":round(T,1),
"teaser":{"file":"teaser/teaser.mp4","beats":4,"seconds":49.2},"credits_used":5313,"credits_note":"sum of the prices quoted when each of the 11 speech takes started; no take was generated twice and all sound effects were reused",
"problems":["Nobody has listened to the finished sound; speech was checked word by word against the script with the ElevenLabs timings, and the cuts between lines by loudness.","Each character was recorded in one or a few long takes that were cut into lines; the first four beats run 17% faster and pauses were shortened so the teaser stays under 50 seconds. Two short phrases were cut out of the audio.","The full video was rendered in segments and joined."]}
json.dump(m,open('meta.json','w'),indent=1,ensure_ascii=False)
print(len(iq),min(i['seconds'] for i in iq),m['avg_shot'],len(d),round(T,1),len(title),len(m['short_title']))
