# Black figures: the look for every new "infinite IQ" video

Detailed black stick figures with real clothes, soft shading, coloured light and a small 3D stage. Drawn in code, no AI pictures, no costs.
`preview.jpg` shows the people. The first video in this look was "Hunted by Your Own Brain" (his own mind, copied by a machine, hunts him).
**That story is used: never reuse its plot, its villain or its twist.** Its places and props may appear again only when nothing new fits.

## Fixed rules
1. **The hero (`KID`) never changes**: messy brown hair, teal hoodie, black figure. Never redraw or recolour him. Everything around him changes.
2. **Make MORE people, places and props for every story.** Do not build a story only from what is here: a new story needs its own cast and its own main places, in this same style and with this much detail. No recolours or renames of an old one, and never the same setting, object or announcer in two videos close together.
3. Every held thing has a palm and fingers visibly around it. Look at each one in close-up.
4. Knees bend the way the person faces, elbows drop down, feet do not slide on the floor. Movement starts and stops softly.
5. Mix wide shots, close-ups and details; a new picture every 2-3 seconds; never a still picture with only a slow zoom.

## His ability and his character (owner, Dec 28, 2026 late evening: the NEWEST rules, they win over older ones)
The owner about "Hunted by Your Own Brain": it "doesn't really show his IQ ability activating". Never copy that mistake.

**A. The viewer SEES the ability switch on.** At least 12 infinite IQ moments per video, the first within 10 seconds, each with these four steps in about 1 to 3 seconds:
1. ON: his eyes light up teal (#5ff2ff) in a close-up and the sound drops away.
2. The world slows or freezes and goes dark. Only what matters stays lit.
3. We see what he sees, tied to the real clue: lines jumping from clue to clue, ghost outlines of what people will do next, bad options crossed out, a plan drawn into the room, a replay of a detail from earlier. Rotate them, never the same one twice in a row.
4. OFF: it snaps back to full speed and he makes ONE small move that pays off.
The first and the biggest one are full size, the ones between may be a one-second flash. The loss (about 60% in) shows it failing: it flickers, glitches and dies. An opponent with a similar mind gets the same effect in another colour.
The tools for these four steps are ready in `lib/iq.js` (read its top lines) and shown in `demo/story.js` and `example/ability.js`: `iqOn`, `dim` + `FZ` + `iqKid`, `trace` `node` `tag` `cross` `ghost`, `iqOff`, `flick` for the failing one. Use them, and draw NEW ways to see his thinking for each story next to them. Do not use the older `F.iqMode`, `F.eyes` and `F.mind` with these figures. Sound of ON: everything goes silent for a blink, then one deep hit with glass and sparks, then the world is muffled until OFF. Before filming, look at a contact sheet of all the moments: somebody without sound must be able to point at each one.

**B. His personality: Patrick Jane, but with infinite IQ (owner, Dec 29, 2026: "the whole personality of him").** Every video, every scene. It is the TYPE of person, never a copy: no name, face, lines, plots, red smiley, tea cup or vest from the series.
- **Charming and playful.** He is polite, amused and a little cheeky while everybody else panics. He sits where he should not, eats somebody's grapes at a crime scene, compliments the person he is about to catch.
- **He reads PEOPLE, not only numbers.** Cold reads from small true things the viewer can see too: a hand that hides, new shoes on a broke man, a pause that is too long, the one person who never looks at the empty box. Said calmly, in one short sentence, and the other person freezes.
- **He tricks people into showing the truth.** A harmless question that is a trap, a lie told with a smile ("Good news, everyone! The ring is a fake."), and the guilty one gives himself away. This is his favourite way to win: a small show with everybody in the room, better than a chase.
- **Cool, with aura.** Hands in his pockets, half-closed eyes, a tiny smile, one small move at the last moment. He never brags or explains first; the faces of the others show how good it was. When asked how he knew, he gives a short, funny, honest answer.
- **He does not care about rules or rank**, but he is kind to frightened people and children, and he never humiliates somebody innocent.
- **Under it he hides a loss that hurts.** The smile drops when somebody touches it, he changes the subject, and we see it for two seconds. This story's personal reason grows out of it. It is what makes him more than a cool pose.
- **The danger stays real.** In the worst moments the charm stops working: he is scared, wrong or hurt, and wins it back. Not the same bored pose in every scene.
- At least 3 cold reads, 1 trap that makes somebody give themselves away, 3 quiet aura moments and 1 moment where the mask drops, in every video. `example/ability.js` shows all of it in 58 seconds. The examples above are from that clip: invent new ones, never repeat them.

**C. The story FLOWS (owner, Dec 29, 2026).** The owner about "Hunted by Your Own Brain": it "feels kinda like rushed and weird", "it cuts from one thing to the next saying like 3 days later it needs to be smooth". That video pushed seven days and about 14 places into 11 minutes. Never again:
- **One unbroken stretch of time**: one night, one flight, one trial, a few hours. The clock runs on screen or in the story, and it never skips.
- **No "3 days later", "DAY 4", "the next morning", "meanwhile"**, not spoken, not written on screen.
- **Every scene causes the next one.** Between two scenes you must be able to say "so" or "but", never "and then". The last thing we see in a scene (a key, a call, a sound, a door) is what takes him into the next one, and we SEE him go.
- **Fewer places, more time in each**: 3 to 5 main places in a 4 to 7 minute video (up to 6 in a longer one), at least a minute in each. Every place has a beginning, a problem that gets worse, and an end. A quiet moment of 5 to 10 seconds after each big one, so the viewer can breathe and feel it.
- **Nothing important happens off screen.** If he gets, loses or plans something, we see it.
- **Joins**: use `carry(a,b,kind,len,at)` from flow.js, or a match (the same shape, movement or sound on both sides of the cut). Sound of the next place starts about half a second before the picture. If a little time really must pass, show it in the same place with `'melt'`.
- **Check before recording voices**: write one line per scene, "he leaves BECAUSE ..., and arrives BY ...". A line that cannot be filled in means the story is rewritten.

## Use it in a story
In `iq/<slug>/` write **story.js** (new people, new places, the shots, `SCENE={...}`), then:

    python3 ../_black-figures/build.py story.js scene.js

`scene.js` then works with `engine/render2.py` like any other (captions, speaker names, cuts on words, thumbnail). Commit both files. Never edit scene.js by hand.
`demo/story.js` is a small working example with a new person in it; `demo/lineup.js` shows everybody in close-up.

    SCENE={flat:true,setup(){},beats:[[shot(s1),shot(s2)],[shot(s3)]],cuts:[['word'],[]],thumbnail(){picture(s2,1,1);}};

- `shot(fn)` wraps a drawing `fn(s,t,u,d)`: s = seconds since the cut, t = video time, u = 0..1 through the shot, d = its length.
- `cuts[i]` = one word per cut in beat i (one fewer than its shots). With the wrong number the shots are spread evenly.
- `mouthOf('KID',t)` = mouth while that cast name speaks. `picture(fn,s,t)` = a drawing for the thumbnail.
- Keep faces, hands and important things above the bottom 190 px (captions) and out of the top left for the first 4 s (title).

## The Short (every full video gets one; it is how people in the Shorts feed find the channel)
`engine/teaser.py K` cuts the first K beats into a vertical Short with the same voices (no credits). With these figures the picture fills most of the phone screen by itself, with big captions and the green "Full video on the channel" line.
- `shot(fn, focus)`: the Short shows a 1080 px wide piece of the 1920 px drawing. Give `focus` (0..1920, or `s=>number` to follow somebody) for **every shot of the first K beats** where the important thing is not in the middle; `'wide'` shows the whole width, smaller, only when two far-apart things must both be seen. It changes nothing in the long video.
- Write the opening FOR the feed: danger visible in the very first picture and first words (no greeting, no title talk, no slow start), something new every 1-2 seconds, 25-50 seconds long, and stop **right before** the answer, so the only way to know is the full video. Never give the twist or ending away.
- It must be understood by somebody who has never seen the channel. Never end on a finished moment.
- Look at a vertical still of every shot: no cut-off faces, hands or held things, nothing important under the captions, or in the lowest 350 px and the right-hand 130 px (YouTube's own buttons).
- After posting, in YouTube Studio set the Short's "Related video" to the full video, so that it can be tapped.

## Files in lib/ (joined in this order, everything in one shared space)
| File | What is in it |
|---|---|
| base.js | drawing tools, the figure `fig`, clothes `WEAR`, hair, shoes, light, camera and stage; `KID` |
| rig.js | the studio body: shaped arms and legs, folds, hands, real hoodie pockets (`pk:[left,right]` 0..1 puts a hand in: raise it slowly from 0 to 1, never jump), mouth shapes from the spoken words, follow-through, motion blur, film finish. Works by itself on everybody |
| flow.js | `carry` : one scene runs into the next |
| iq.js | his ability: `IQ`, `iqOn`, `iqOff`, `iqKid`, `iqWave`, `eyeGlow`, `dim`, `dust`, `FZ`, `KL`, `trace`, `node`, `tag`, `cross`, `flick` |
| scene.js | `GUARD`, `SIS`, `COP`, `NIGHT` light, `idle`, `stride` (walk), `phone`, hand grips `front` `ear` `flat` `open`, `vig`, `label` |
| shared.js | screens with a face, floor phone, TV frame, chess king |
| cast.js | `ROSA`, `CRANE`, `TIGER`, `BOY`, `RICH[0..2]`, card and cone grips, dog and more people |
| places.js | `street cell seats river under bed voss dark tower lift game lever last`, and `cam`, `glow`, `room`, `rain`, `house`, `vanD`, `camera`, `bear`, `server` |
| more.js | `HOOD`, `FANS`, 16 more places, masks, keys, bike |
| move1.js | `runP` (run), `RS`, `town`, `quay`, `lampP`, `soft` (blurred background) and moving examples |
| added/*.js | **new drawings from later stories** (loaded by themselves) |
| zz-link.js | link to the engine; `on`, `via`, `blackout` |

`example/ability.js` (his character and ability) and `example/move2.js` to `move6.js` are NOT loaded. The move files hold about 100 finished moving shots of the first video to learn from (search them for a pose or a movement).

## The basics
- Camera: `cam(x,y,z,h,f)`; h = where the horizon sits (px), f = zoom. Person: `put(PERSON,x,z,{...pose},LIGHT)`; bigger z = further away; `kid(x,z,pose)` is the hero at night. Feet stand at y 0, a head is about 160 high.
- Pose: `L`/`R` hands `[x,y]` (y below 0 is up, resting about `[27,-74]`), `fl`/`fr` feet, `turn` -1..1, `eye:[x,y]`, `lid` 0..1, `brow`, `ba` (above 0 worried, below 0 angry), `mouth` 0..1, `smile` -1..1, `a` lean, `hd` head shift, `hy` lower the body, `y` lift off the floor, `fd` 1 or -1 = side the knees point to, `sc` size, `hold`/`holdL` = the thing in the right/left hand, `sweat`.
- Start a pose with `...idle(s)` so the person breathes. Walk `...stride(phase,dir,length,lift)`, run `...runP(s*speed,dir)` with x moving by `s*RS*speed`.
- Values over time: `K(s,[0,a],[1.2,b],[2,c,lin])`. **The easing goes inside the bracket.** Outside it gives NaN and the frame fails.
- Things at a distance: `pl(X,z,c=>{...})` draws flat at depth z. Blurred background: `soft(6,()=>{...})`, then set the camera again.

## The detail standard: new drawings must look like the ones in here
The owner wants the quality of an animation studio. A new person, place or prop is finished only when it can stand NEXT TO one from this folder and nobody can tell which is new. Put them side by side in one picture (new left, library right) and look at both at full size. If the new one is plainer, it is not finished.

**A new PERSON has all of this** (compare with `DET`, `DOC`, `BRO` in `added/mansion.js`, `ROSA` and `CRANE` in `cast.js`):
- drawn with `put(PERSON,...)`, so body, hands, folds, mouth, blinking, pockets and motion blur come from rig.js. Never draw your own arms, legs or hands.
- its own outline: hair or hat, coat length, shoulders, age, so it is known as a black shadow.
- 3 or more layers of clothes (shirt, jacket, coat or apron) with collar, lapels, seams or stitching, buttons with a shine, pocket flaps, folds where it bends, a darker side and a light edge.
- 5 or more small things that tell who they are: badge, glasses with a reflection, scarf, watch, flour on a sleeve, a torn shoe, a name tag. One of them can be a clue.
- hair as a full shape with 10 or more strands and a shine, never one flat blob. The face has its own lines (cheeks, wrinkles, lashes, beard).
- every colour is a gradient (`lg`, `rg`, `shade`) with 3 tones. No flat colour bigger than a hand.
- coat tails, scarves, hair and cords swing a little with `wob`.

**A new PLACE has all of this** (compare with `mansion`, `street`, `last`, `voss`):
- 4 depths: something in front (blurred or dark), the people, furniture, the wall or street behind, and something seen through a window or door.
- start a room with `room(Z,wall,floor,'home'|'stone'|'tech')` (panels, skirting, boards and shading come with it), a street with `house`, `shopD`, `wet`; furniture with `bedD`, `table`, `woodG`, `windowD`, `doorD`. Then add what makes THIS place: at least 12 different things, 3 of them that nobody expects.
- materials you can recognise: wood grain, brick edges, cloth folds, metal with a bright line, glass with a sheen, scratches, dust and stains. No empty wall wider than a person.
- a light with a reason (lamp, window, fire, screen): its glow, its patch on the floor, the same colour on the people, shadows on the far side, dark corners.
- 2 or more things that always move: rain, flames, steam, dust, a curtain, a clock, a screen.

**A new PROP** has thickness, a shine, a dark side, a shadow under it, 3 or more parts and a trace of use. In a hand: `grip`, palm and fingers around it.

**Movement**: weight goes down before a jump or a step, starts and stops softly, eyes move first, then the head, then the body. Hands travel to a place, they never jump there. Clothes and pockets exist in every picture. Nobody stands completely still except in his frozen world.

**It must stay fast to draw**: never set `filter='blur'` or `shadowBlur` inside a loop; draw soft light with gradients or two or three see-through shapes. One picture should take under about 1 second (`time` a few stills); a library place is the measure.

## Add new people, places and props
1. A person is an object: `{top,leg,hair,shoe,w,body(c,g,h,fx),head(c,g,T,ex)}`; `body` draws clothes on top of the shirt (h = shoulder height), `head` hats, glasses, scars. Give each one a shape you can tell apart as a black shadow, a job you can see, 3 or more small details (buttons, folds, badge, bag strap) and light and dark sides.
2. A place is `function name(s,t){cam(...);...}`: something in front, the people, something behind, a light with a colour, and one thing that moves.
3. Names must be new: a name used twice in any file breaks everything. Search the folder first.
4. Add the person to `demo/lineup.js`, look at the close-ups, fix what looks cheap.
5. **Save good new drawings for next time:** put them in `lib/added/<slug>.js` (people, places, props only, no shots of the story) and write one line per name in the list below. If they are in `lib/added/`, they must not be in story.js too. Commit this folder together with the story.

## Check before rendering
- New people, places and props side by side with library ones (see the detail standard); redraw what looks plainer.
- Stills every 0.5 s of every shot, looked at in groups; close-ups of every held thing; knees and elbows frame by frame in walks, runs and falls.
- Every frame must draw: count the frames of the finished video (seconds x 30). A few stills miss an error between them.
- No page errors, nothing cut off, nothing important under the captions.

## Added later (name: what it is, file, story)
- `mansion(t,sofa)` rich house on a stormy night, with `couch` `pedestal` `ringBox` `fireP` `shelf` `chandelier` `stormWin`, light `RM`; people `DET` (detective in a trench coat), `MAID` (`flour` on her sleeve), `DOC` (old doctor), `BRO` (spoiled brother, gold `watch`, torn shoe): added/mansion.js, private test clip about a stolen ring (do not repeat that plot)
