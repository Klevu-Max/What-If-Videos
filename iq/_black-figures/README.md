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
`F.iqMode`, `F.eyes` and `F.mind` in engine/flat.js were made for the older people: test them with these figures in stills, and draw a new version that fits the black figures where they do not (keep it in `lib/added/` for the next video). Before filming, look at a contact sheet of all the moments: somebody without sound must be able to point at each one.

**B. He has aura AND charm: a mix.** The owner wants the cool, unbothered hero of the "aura" clips mixed with the kind of charm Patrick Jane has in the series The Mentalist. That is a flavour, never a copy: no names, lines, plots, tea cup, vest or red smiley from the show.
- Aura: relaxed and quiet while everybody else panics. Hands in his pockets, half-closed eyes, a tiny smile. One small move at the last moment instead of a big one. He never brags or explains himself first; other people's faces show how good it was.
- Charm: he reads PEOPLE, not only numbers: a hand that hides, a new shoe, a pause that is too long. He is playful and a little cheeky, says a calm true sentence that makes somebody freeze, asks a harmless question that is really a trap, lets the opponent think he is winning, and only then shows how he knew.
- Under it he hides something that hurts. The smile drops when that is touched. This is what makes him more than a cool pose.
- The danger stays real. In the worst moments the calm cracks: he is scared, wrong or hurt, and then gets it back. Mix it differently in each story, so he is not the same bored pose in every scene.
- At least 3 cold reads of a person and 3 quiet aura moments per video, always caused by a clue the viewer could also see.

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
| scene.js | `GUARD`, `SIS`, `COP`, `NIGHT` light, `idle`, `stride` (walk), `phone`, hand grips `front` `ear` `flat` `open`, `vig`, `label` |
| shared.js | screens with a face, floor phone, TV frame, chess king |
| cast.js | `ROSA`, `CRANE`, `TIGER`, `BOY`, `RICH[0..2]`, card and cone grips, dog and more people |
| places.js | `street cell seats river under bed voss dark tower lift game lever last`, and `cam`, `glow`, `room`, `rain`, `house`, `vanD`, `camera`, `bear`, `server` |
| more.js | `HOOD`, `FANS`, 16 more places, masks, keys, bike |
| move1.js | `runP` (run), `RS`, `town`, `quay`, `lampP`, `soft` (blurred background) and moving examples |
| added/*.js | **new drawings from later stories** (loaded by themselves) |
| zz-link.js | link to the engine; `on`, `via`, `blackout` |

`example/move2.js` to `move6.js` are NOT loaded. They hold about 100 finished moving shots of the first video to learn from (search them for a pose or a movement).

## The basics
- Camera: `cam(x,y,z,h,f)`; h = where the horizon sits (px), f = zoom. Person: `put(PERSON,x,z,{...pose},LIGHT)`; bigger z = further away; `kid(x,z,pose)` is the hero at night. Feet stand at y 0, a head is about 160 high.
- Pose: `L`/`R` hands `[x,y]` (y below 0 is up, resting about `[27,-74]`), `fl`/`fr` feet, `turn` -1..1, `eye:[x,y]`, `lid` 0..1, `brow`, `ba` (above 0 worried, below 0 angry), `mouth` 0..1, `smile` -1..1, `a` lean, `hd` head shift, `hy` lower the body, `y` lift off the floor, `fd` 1 or -1 = side the knees point to, `sc` size, `hold`/`holdL` = the thing in the right/left hand, `sweat`.
- Start a pose with `...idle(s)` so the person breathes. Walk `...stride(phase,dir,length,lift)`, run `...runP(s*speed,dir)` with x moving by `s*RS*speed`.
- Values over time: `K(s,[0,a],[1.2,b],[2,c,lin])`. **The easing goes inside the bracket.** Outside it gives NaN and the frame fails.
- Things at a distance: `pl(X,z,c=>{...})` draws flat at depth z. Blurred background: `soft(6,()=>{...})`, then set the camera again.

## Add new people, places and props
1. A person is an object: `{top,leg,hair,shoe,w,body(c,g,h,fx),head(c,g,T,ex)}`; `body` draws clothes on top of the shirt (h = shoulder height), `head` hats, glasses, scars. Give each one a shape you can tell apart as a black shadow, a job you can see, 3 or more small details (buttons, folds, badge, bag strap) and light and dark sides.
2. A place is `function name(s,t){cam(...);...}`: something in front, the people, something behind, a light with a colour, and one thing that moves.
3. Names must be new: a name used twice in any file breaks everything. Search the folder first.
4. Add the person to `demo/lineup.js`, look at the close-ups, fix what looks cheap.
5. **Save good new drawings for next time:** put them in `lib/added/<slug>.js` (people, places, props only, no shots of the story) and write one line per name in the list below. If they are in `lib/added/`, they must not be in story.js too. Commit this folder together with the story.

## Check before rendering
- Stills every 0.5 s of every shot, looked at in groups; close-ups of every held thing; knees and elbows frame by frame in walks, runs and falls.
- Every frame must draw: count the frames of the finished video (seconds x 30). A few stills miss an error between them.
- No page errors, nothing cut off, nothing important under the captions.

## Added later (name: what it is, file, story)
(nothing yet)
