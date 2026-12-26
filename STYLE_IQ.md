# "What If You Had Infinite IQ in ___?" — iq format (flat 2D, 1 video a day, Dec 2026 trial week)

Pilot: `iq/haunted-house-part-1/` (spec.json + scene.js + chunks.json). Copy its structure for every new video.
Reference the owner sent: a TikTok "What If You Had Infinite IQ in an Interrogation Room?" (Part 1, 4.5 min). We copy the FORMAT,
never its story, characters or wording.

## Click rules (owner, Dec 26, 2026; these win over every older title, thumbnail and Shorts rule in this file)
Why: the vault video ("The Game Show Only Infinite IQ Could Beat", INFINITE IQ across the thumbnail) got a 1.1% click-through rate and 26 views in
its first day. Big videos in this niche mostly use "What If You Had Infinite IQ in [place]?".
- TITLES: about 3 of every 4 videos use "What If You Had Infinite IQ in/on/at/when [exciting, instantly pictured place or danger]?"; the fourth uses
  another template, always with "Infinite IQ". The PLACE does the work: a stranger must see it and the danger or prize at once. This replaces the rules
  "no template from the last 8 titles" and "never the same first three words". Never reuse a place. The story, hook, description, thumbnail, tags and
  closing question must be really different every time (looking mass-produced is a demonetization risk). Honest, max 70 characters.
- THUMBNAILS: the danger or the prize comes first and fills at least half the picture, with one kid's big face reacting to it (two faces only for a
  confrontation). Text: at most 1-3 words or one true number from the video that is NOT in the title ("$10,000,000"), or no text. "INFINITE IQ" is small or
  left out. A stranger must get what is at stake at 168x94 in one second. Never spoil the ending. F.iqTitle(x, y, size, {a, b: '', ca, glow}) draws
  any text. Example: iq/unbeatable-vault/thumb.jpg.
- PREMISES: when improving or inventing a story, pick a setting anyone can picture and would click on before knowing anything about the plot.
- TEASER SHORT: every full video gets one vertical Short made from its first beats: `python3 ../../engine/teaser.py K` in its folder, then render in teaser/.
  It reuses the narration, so it costs no credits. Write beats 0 to K-1 so that one of them ends on a cliffhanger 25-50 s in.

## Polish rules (owner, Dec 26, 2026, after watching the vault video; they win over older rules)
The owner said: the infinite IQ look "about the gold" was on screen "for like 1 sec", and walking into the vault "he was walking in place, not really
moving into it".
- ABILITY MOMENTS ARE EVENTS. Each one lasts 2.5-4.5 s in total (it may run across 2 shots) and has three readable steps: he switches it on (eyes, the
  world changes: about .5 s), he FINDS it (the camera goes to the clue, one label at a time, each label readable for at least 1.2 s after it has landed),
  and it MEANS something (a link, a replay, an x-ray, a prediction that then happens; hold about .8 s). At most 3 labels. Never start F.iqMode in the last
  1.5 s of a shot. If the words are too short, add a beat "hold" (silence costs no credits) or start the look before the line. The two or three most
  important moments get 5-7 s across several shots. Write every moment in meta.json with its start and end time, and check them: none under 2.5 s.
- WALKING MUST GO SOMEWHERE. Sideways: F.walk (at least 1.2 body heights travelled in the shot). Into or out of the picture (doors, corridors, vaults,
  toward the camera): F.walkZ(t, t0, {x, y, s}, {x, y, s}, speed): he crosses the floor and really gets smaller or bigger (s changes by at least 35%
  within the shot). Never play a side walk on a person seen from the back, never walk on the spot, never cover up a walk with only a camera push. Sets have
  things he passes (door frame, rows, floor lines), so the movement can be seen. A walk starts before the cut or ends after it, or he visibly stops.
- MORE ACTING: people sit, stand up, turn round, pick things up, hand things over, lean on things. Not everyone just stands facing us. At least 10 shots
  per video have a full-body action, and every prop he uses is really held.

## The format
- Second person: "you" have infinite IQ in a tense everyday situation (haunted house, bank lockdown, cruise ship blackout, escape room,
  airport, hospital at night, stuck elevator, school fire drill, ...). You notice tiny details nobody else sees and explain what's
  really going on, with 3-5 REAL facts (checked with WebSearch, plain words, no unchecked numbers, nothing dangerous to copy; safety
  facts must be the correct advice, e.g. CO suspected -> everyone into fresh air, call for help).
- Every story is TWO parts on consecutive days. Part 1 builds the mystery and ends on a cliffhanger line ("Part two. ..."). Part 2
  opens with a 1-sentence recap, solves it with a reveal, and ends with "What should you have infinite IQ in next?". Keep the story
  plan for both parts in `iq/stories.json` when writing Part 1, so the next night's run writes Part 2 from it.
- Length: 2:30-2:55 (must stay under 3:00 so YouTube counts it as a Short). About 400-430 spoken words plus holds.
- Cast: narrator "N" = you (voice Arthur TtRFBnwQdH1k01vR0hMz, calm, dry, smart), plus 1-3 characters. Characters get short lines
  (1-2 sentences); the narrator carries the story. Kid-friendly, no gore, no swearing, nothing mean.
- Beats: 8-10 beats; each beat = 1-4 shots. A shot holds 2.5-7 s (cards may hold longer). Every claim gets a visual: a polaroid,
  a fact card, a chart, callouts on a character, an evidence board.

## Look (engine/flat.js)
- Flat 2D cartoon panel (1920x1080) in the middle of the vertical frame; F.compose adds the blurred background, the white title card
  (spec "title"), captions with a speaker tag (spec "cast" names/colours), and the green "Part N" (spec "part").
- Characters: F.char({...}) round heads, big eyes, simple bodies, distinct hair/clothes per person. Use F.talk(who) for mouths,
  moods (calm, happy, focus, sly, smug, shock, scared, tired, sad), arm poses F.P.* (blend with F.mixPose), `glint` on YOU's
  eyes when the infinite IQ kicks in.
- HUD (F.hud) on every shot: left "IQ: ∞" + story clock; right 3-4 game-like counters that change on the story's key words
  (a countdown, "CLUES", "X BELIEVES YOU %", "GHOST EVIDENCE 0"...). Counters pop when they change.
- Anything a hand TOUCHES (rubbing the head, finger on the temple, hands beside the face, a hand on a door handle) uses
  F.reach(side, point, w) with F.spot('headSide' | 'temple' | 'face' | 'chin' | ...) and F.rubAt for rubbing. Never fake contact
  with an angle pose from F.P: those only approximate positions, so the hand ends up rubbing the air. F.P is for gestures (point,
  wave, shrug, hips, cross). Check every contact moment in the stills, over 3 consecutive frames.
- Sets are drawn with F.* shapes; give each a few moving details (candle flicker, pendulum, curtains, stars, particles) and night
  light (F.night + F.glow). Cards: F.card(title, lines), F.polaroid(..., drawFn, caption), F.sfx('KNOCK', ...), callout helpers in
  the pilot scene. Text on cards must read on a phone: titles ≥ 60 px, lines ≥ 44 px in panel space.

## Voice (ElevenLabs, model eleven_v4, generations_count 1)
1. Write spec.json beats as `lines: [{"who": "N" | "<CHAR>", "text": ...}]` (+ "hold" 0.5-0.8 s after reveals, none on the last).
   Use words, not digits ("nineteen eighties", "three in the morning"): the stitcher checks the words one by one.
2. Group consecutive lines of the same speaker into chunks (chunks.json: who, text, prompt). Narrator prompts start with
   `[casually]` unless they already start with a tag. Pick character voices with creative_list_voices (store the voice_id in spec
   "voices" and reuse the SAME voices in Part 2).
3. One creative_create_flow per video, one creative_generate_speech per chunk (same flow). creative_get_flow_run_status returns
   media[].words (the take's word timings) and generation_links (audio): save chunks/NN.mp3 + chunks/NN.json.
   No transcription step is needed.
4. `python3 engine/voices.py <folder>` joins the takes into narration.mp3 + words.json and must print "OK". Add
   `"narration": {"audio": "narration.mp3", "words": "words.json"}` to spec.json.
   (The [align] re-timing fails on multi-voice audio and falls back to the ElevenLabs timings: that is expected and fine.)
Credits: about 2,500 per video.

## Sound effects (never narrate a sound)
- Sounds in the story (knocks, footsteps, a click, a creak, an alarm chirp, a door, a splash) are REAL sound effects, never spoken
  words like "Knock. Knock." Generate each once with creative_generate_in_flow (node_type "sfx", model eleven_text_to_sound_v3,
  generations_count 1, model_parameters {duration_seconds, prompt_influence .6}), a single hit per file when it repeats, ~1-5 credits
  each. Save to <folder>/sfx/*.mp3, find the hit onsets, and list them in spec "sfx":
  [{"file": "sfx/knock.mp3", "beat": 1, "word": "Every", "at": -2.75, "gain": .8}] (start = that word's time in that beat + "at";
  render2.py mixes them in). Time the picture to the same moments (F.sfx text pops, shakes, characters reacting).
- Leave room in the script for the sound: the line before it ends, then the sound plays in the pause (or under a short line).

## Check and render
- Stills first: `WHATIF_FRAMES=<20-30 frames, one every ~6 s> python3 engine/render2.py spec.json scene.js /tmp/.../s.mp4`, crop
  the panel (y 656-1264) into a contact sheet and Read it: nothing hidden by the captions (bottom ~110 px of the panel) or the HUD
  (top corners), text readable, every fact has its visual, characters' mouths move when they speak. Max 3 rounds.
- Full render: `python3 engine/render2.py spec.json scene.js video.mp4` (about 10 min), then
  `ffmpeg -i video.mp4 -c:v libx264 -preset slow -crf 25 -c:a copy -movflags +faststart <slug>.mp4`.
  Check: 1080x1920, audio, 150-179 s, under 60 MB.

## Post (1 a day)
- YouTube title: the title card text + " #Shorts" (max 100 chars), e.g. "What If You Had Infinite IQ in a Haunted House? (Part 1) #Shorts".
  Description: one-line hook, "Real facts in this video:" with each fact in one plain line, "Stylized cartoon story.",
  "Part 2 tomorrow 👇" (Part 1) or "Where should you have infinite IQ next? 👇" (Part 2), #whatif #infiniteiq #shorts. categoryId "24".
- TikTok caption: hook line with one emoji, 1-2 of the facts, the part line, #whatif #infiniteiq #mystery #fyp.
- Times (America/New_York): YouTube 12:00; TikTok 19:00 Monday-Friday, 16:00 Saturday-Sunday.

## 16:9 full videos (from Dec 23, 2026; overrides the vertical / two-part / Shorts rules above)
- ONE full-length 16:9 video per story (no Part 1 / Part 2, no "Part N", no cliffhanger line), posted every other day (Dec 23, 25,
  27, ...) so the ElevenLabs credits last. The off nights in between make no video.
- spec.json: `"landscape": true` (no "part"). The frame is the 1920x1080 panel itself: engine.js/render2.py render 1920x1080,
  F.compose draws the panel full-frame (no blurred background, no vertical crop), captions sit at the bottom of the frame
  (64 px, speaker tag above them), the title is a small white top-left badge (under the HUD's left column, y 214-270) for the
  first 4 s and the last 6 s, the HUD is unchanged. Without "landscape" the vertical mode renders exactly as before.
- Compose for 16:9: use the full width (wide two-shots, set details on both sides), keep faces, hands, props and cards out of the
  caption band (bottom ~190 px, F.CAP) and the HUD's top corners (left ~270 px tall x 600 wide while the title badge shows,
  right ~270 x 560).
- Story: setup, rising clues, a mid-point twist, the reveal, ending line "What should you have infinite IQ in next?". 14-24 beats,
  3-5 real facts (each WebSearch-checked, each used inside the plot). Vary the story SHAPE from video to video (who is lying, what the
  trick is, how the reveal lands); never an earlier story with the place swapped.
- Length 4:00-7:00. Credits: speech costs about 1.2 credits per character of prompt text; plan at most 7,000 credits of new
  speech per video and leave at least 2,000 credits for every remaining video night before the monthly reset. If the budget
  forces it, shorten the story (never skip it, never go over the remaining credits; otherwise use the fallback voice).
- Post: YouTube as a normal video (no #Shorts, no part number) at 12:00 America/New_York; TikTok 19:00 Mon-Fri, 16:00 Sat-Sun.
  Description: a fresh one-line hook, "Real facts in this video:" + one plain line per fact, "Stylized cartoon story.", a closing
  question (vary it), #whatif #infiniteiq #mystery. Write the hook, TikTok caption and closing question new each time (no reused
  sentence patterns) and vary the tags beyond the core ones.
- TITLES (owner's rule, Dec 23, 2026: "Infinite IQ" is in EVERY title because it pulls people in; the rest still varies, since channels
  get demonetized for repetitive uploads). Keep "title_log" in iq/stories.json ([{"date", "template", "title"}]). Never use a template
  from the last 8 entries; never start with the same first three words as any of the last 4 titles; honest (no fake promises, no shock
  claims, no ALL CAPS words, at most one "?" or "!"), max 70 characters; any number must match the video. Also the spec "title".
  Templates (new ones in the same spirit are welcome, always with "Infinite IQ"):
   1. What If You Had Infinite IQ in a {place}?
   2. You Have Infinite IQ. You're Stuck in a {place}.
   3. Everyone Panics in the {place}. You Have Infinite IQ.
   4. The {place} Mystery Only Infinite IQ Could Solve
   5. Nobody Could Explain the {thing}. Infinite IQ Could.
   6. {person} Is Lying. Infinite IQ Knows Why.
   7. Could Infinite IQ Get You Out of This {place}?
   8. What Infinite IQ Notices in a {place}
   9. The Tiny Clue Only Infinite IQ Noticed in the {place}
   10. Solving a {place} Mystery With Infinite IQ
   11. The {thing} Wasn't an Accident (Infinite IQ)
   12. {N} Clues Only Infinite IQ Noticed in the {place}
   13. Infinite IQ vs. a {place}
   14. A {place} With a Secret. A Kid With Infinite IQ.
   15. The {place} Looked Normal. Not to Infinite IQ.
   16. If You Had Infinite IQ, You'd Notice This {thing}
   17. The {thing} Only Infinite IQ Could Beat
- Stills check for landscape: Read the WHOLE 1920x1080 frame (contact sheet of full frames, not a panel crop): nothing under the
  captions or the HUD, text readable, every fact has its visual, mouths move with their speaker, hands touch what they touch.
- Compress: `ffmpeg -i video.mp4 -c:v libx264 -preset slow -crf 24 -maxrate 6000k -bufsize 12000k -c:a copy -movflags +faststart
  <slug>.mp4`; check 1920x1080, audio, 4:00-7:00, under 300 MB, no silent gaps inside speech.

## Story (owner's rule, Dec 23, 2026: "the stories feel like they're made for 3-year-olds"; wins over older story notes above)
AUDIENCE: 14-25. Write it like a thriller a smart 17-year-old would finish, not a lesson. Clean (no gore, swearing, romance) but never cute,
never explaining the obvious, never a cartoon villain with a silly plan. No "neighbour in a bathrobe with a fan" (Scooby-Doo) endings.
What the genre's hits do (YouTube, last 30 days, researched Dec 23, 2026; take the principles, never their stories, names or lines):
Doomsday Bunker 3.4M views, Chess 1.4M, Never Stopped Snowing 1.2M, Dinosaurs 586K, Backrooms 580K, Mental Hospital 458K; from the
creator of the owner's reference, "1,000-Pound Weights for 10 Years" 8.6M and "100x Gravity" 5.2M.
1. BIG PREMISE IN ONE LINE. A situation you'd click on by itself, with huge stakes (freedom, a life, a city, a family's name). Test: say
   it in 12 words; if a friend would not say "wait, what?", throw it out. Not a small household mystery.
2. OPEN ON A LINE YOU CAN'T LEAVE. First sentence = impossible or dangerous situation plus his calm. Then jump back.
3. HE IS UNDERESTIMATED. The world thinks he has nothing. We know better. The payoff is everyone finding out.
4. A LIMIT INFINITE IQ CAN'T BEAT. Say early what it cannot do (make people believe him, be in two places, get back time, know what
   someone feels). The plot attacks exactly that weak spot. He gets one big thing WRONG around the middle and it costs him.
5. A WORTHY OPPONENT. Smart, with a reason that makes sense, one step ahead at least once. Never stupid so he can look clever.
6. THE PLAN PAYS OFF. Plant 3 odd details in the first third (a strange request, an object, a lie he tells) with no explanation. The
   ending reveals he set it up all along, and every planted detail clicks. Write the ENDING FIRST, then work backwards.
   In the owner's reference he gives a false name early on; two minutes later that lie is what saves his life.
7. REAL REASONING. Show the chain: what he sees -> what it rules out -> what is left. The viewer has every clue BEFORE he explains, so a
   sharp viewer could solve it. Simple trick, not a complicated machine. If a commenter could say "why didn't they just...", fix it.
8. A REASON THAT HURTS. One person he does it for. One quiet scene. The last cost is a choice, not a puzzle.
9. TWO TURNS: one at the middle that changes what the story is about, one in the last 30 s that makes you want to rewatch.
10. FACTS HIDE INSIDE THE PLOT. 3-5 real facts, each one a weapon he uses, one sentence each. Never stop the story to teach.
WRITING: short lines, concrete numbers and objects, dry humour, silence before a reveal. No "suspiciously cheap", no telling the viewer
how to feel, no characters asking obvious questions so he can explain. Characters talk like real teenagers and adults.
BEFORE ANY VOICE IS GENERATED: write the script, then attack it as (a) a 17-year-old about to scroll, (b) a commenter hunting plot holes.
List the 5 weakest lines and every hole, rewrite, repeat once. Only then spend credits. Also check: could this happen without infinite
IQ? If yes, it is the wrong story.
Never set a story in someone else's world (Squid Game, Hunger Games, anime, films): others do, and it risks copyright claims.
Never reuse another channel's premise either; the list above is there to show the scale, not to copy.
"next_stories" in iq/stories.json holds prepared briefs: use the first one whose "used" is false, improve it, then mark it used.

## People v2 (owner's rule, Dec 23, 2026: better 2D models; replaces F.char and F.P in every new video)
- Every character is an F.person from engine/people.js (read its header: options, moods, turn, back view, hands, rim light). NEVER F.char:
  the big round heads and tube arms look like a toddler show. Example cast, close-ups, back view and hand contact:
  iq/_people-demo/scene.js (preview.jpg shows the look to match or beat).
- The hero (YOU) is always the same boy: teen, messy brown hair, teal hoodie, white trainers (copy his options from the demo).
- CONTACT: `st.pose = [p.reach(st, -1, X, Y), ...]` puts a palm exactly on set point X, Y; p.spot(st, 'temple' | 'chin' | ..., side) gives
  body points. This replaces F.reach / F.spot for these people. Gestures: F.PP.* (F.mixPose blends them).
- ACTING: turn every head toward what it reacts to (turn +-.3 to .8), eyes lead (look), then the head, then the body. Change mood on the
  exact word. Use the back view and over-the-shoulder often. Fidgets: weight shift (lean +-2), a hand that moves, a glance away.
- LIGHT: pick one light side per scene (light -1 or 1) and one rim colour that fits the set (gold studio, blue moonlight, red alarm).
- CLOSE-UPS: s 1800-2600 with a blurred set behind; full figures s 600-800. Vary builds, ages, hair and outfits so silhouettes differ.
- SETS deserve the same care: depth in 3 layers (front object, people, far background), real light sources, F.crowd for audiences
  (react: 'sit' | 'shock' | 'cheer'), small details that say who lives there. No flat empty rooms.

## Hands (owner's feedback, Dec 25, 2026: the first close-up hand "looks awful", "the fingers look like sausages"; the redraw: "much better")
- The people's own hands (engine/people.js: relax, point, open, fist / grip) are redrawn: tapered fingers, one joined outline. Keep them.
- Close-up hands: copy bigHand (pointing), gripHand (holding paper: 'back' before the object, 'front' after) and remoteHand from
  iq/unbeatable-vault/scene.js. Never build a hand from plain rounded bars: fingers taper, bend at joints, have a nail, creases and
  knuckles, the back of the hand is as long as the index finger, and the cuff is drawn over the wrist.

## Motion (owner's rule, Dec 23, 2026: "make sure the animations are good")
- Every person moves with F.act(t, keys): springs for turn, look, lean, tilt, pose (eyes first, then head, body, arms; hands drag and settle).
  Never set a pose that pops from one frame to the next inside a shot, and never a frozen body: F.act adds breathing, weight shifts and
  small eye moves. Working example with walking, talking, pointing, recoiling and a hand on the temple: iq/_people-demo/motion.js.
- WALKING: always F.walk (steps match the distance, so feet do not slide); pass x, phase, walk, dir. Never slide a standing person.
- ONE clear action per shot, started 2-4 frames BEFORE the word it belongs to, and give it 0.4-0.8 s. Then a reaction from someone else.
- TALKING: F.speech(who, t) for mouth, nods and tilt on the words, plus a new gesture (F.PP.open, hands, present, point, a lean) about
  every 1.5-2.5 s of speech. Listeners react: a blink, a glance away, a turn, a brow change.
- Hands that touch something: a key with contact: true and p.reach; check 3 frames before, at and after the touch.
- PROPS MOVE TOO: doors swing with weight, dials turn, paper bends, lights sway, screens flicker, crowds react (F.crowd). Nothing just
  appears: it slides, drops, grows or is revealed by the camera.
- CHECK before the full render: node engine/motioncheck.js; then for the 6 most active shots render 10-15 frames per second of the
  action as a strip (not single stills) and Read them: arms take a natural path (never through the body or head), no sliding feet, no
  snapping, no two people moving in perfect sync. Watch the pose in the FIRST frame of every shot: it starts mid-life, not from a T-pose.

## Cinematic pace (owner's rule, Dec 23, 2026: "cool and interesting to watch"; wins over the older shot lengths above)
The owner sent a reference video in this genre and wants that energy. Take the TECHNIQUES only: never its story, names, characters,
designs, arena, wording, or anybody's anime characters. Our cast, sets and look stay our own. None of this costs ElevenLabs credits.
- PACE: something new on screen about every 1.5-2.5 s (a cut, a push-in, a new angle, a reveal). Average shot 2-3 s, hard maximum 5 s;
  a card or fact holds 4 s at most and keeps moving. The haunted house video averaged about 5 s a shot: too slow. A 5-minute video
  needs about 110-150 shots: many small shots per beat, cut on the words ("cuts"), reusing one set from many cameras.
- COLD OPEN: the first 5-8 s start inside the most intense moment of the story with infinite IQ already on (odds, freeze, eyes), then jump
  back to the beginning. Never open on a slow house exterior. It must be a real moment from later in the same video.
- CAMERA VARIETY: never two shots in a row at the same size. Rotate: tiny figure in a huge set, over the shoulder (big blurred head in
  front), low angle, tilted frame (F.roll 4-8 deg), extreme close-up of one object (a hand, a key, a watch), eyes only (F.eyes), top down.
  Every shot moves: slow push, drift, or whip into the next one (F.whip, at most about 6 per video).
- DEPTH: close-ups use a blurred background (draw the set, F.blurAll(10-14), then the character sharp).
- COLOUR TELLS THE STORY: F.grade 'memory' for flashbacks, 'warm' for safe moments, 'cold' / 'night' for tension, 'danger' for the peak.
  Change the look at every story turn, not at random.
- INFINITE IQ LOOKS DIFFERENT EACH TIME; rotate these, never the same one twice in a row: F.eyes with the clue reflected in his eyes;
  F.mind (inside his head, clue words connect); F.odds (possible futures with chances: his own guesses, never presented as real
  statistics); F.blueprint (the world as glowing lines, seeing through walls, x-ray on one thing); F.iqMode (scan with boxes);
  time frozen with only him moving; a replay of an earlier shot with the missed clue lit up.
- QUIET SCREEN: HUD = the IQ badge plus ONE counter that matters right now. Bring another in only for the 2-3 s when it changes. No wall
  of pills in every shot.
- STAKES: a visible clock or countdown, a person who doubts him, and a new question every 20-30 s. The villain or suspect gets a real
  entrance (silhouette, feet, low angle, then the face).
- NOBODY STANDS STILL: everyone in frame does something (leans, turns, points, breathes, reacts with eyes and brows).
- VOICE: short punchy sentences, present tense, no filler. Two or three lines a viewer would repeat.
- KEEP IT READABLE: no strobing (never more than 3 full-screen flashes in any second), captions always clear.

## Infinite IQ moments (owner's rule, Dec 23, 2026: it is his special ability, people watch to see him USE it)
- At least 12 per video: the first within 10 s, never more than about 30 s without one, the biggest at the reveal.
- Each one shows him switching it on AND what he sees: F.iqMode(k, {face: YOU, targets, links}) in engine/flat.js, called after the set
  and before the HUD (scan look, boxes with 1-3 word labels on the clues, dashed thought lines between clues, his glowing-eyed face in a
  corner inset). When his face is already big in the shot, leave out `face` and give him `glint: 1`. Keep targets clear of the inset
  (bottom left, or side: 'right'), the HUD and the captions.
- The ability always DOES something, and it varies: spots a detail, connects two clues, replays a moment, predicts what someone will say,
  catches a lie, plans a move. He solves the mystery with it; not luck, not an adult.
- The narrator says "infinite IQ" / "your IQ" at least 6 times across the story, tied to what he works out right then. These lines
  replace other lines: the credits budget does not grow. The visuals cost no credits.
- Labels only say what the story or a checked fact supports. One short soft activation sound (sfx) can be reused for all of them.

## Thumbnails (custom, drawn by us; never AI slop)
- `SCENE.thumbnail(E)` in scene.js draws ONE 1920x1080 panel with F.* exactly like a shot, using the video's own characters, sets
  and props, with its own big-text helper (see `thumbText` in iq/haunted-house-part-1/scene.js). Render:
  `WHATIF_THUMB=thumb.jpg python3 engine/render2.py spec.json scene.js x.mp4` -> 1280x720 JPEG under 2 MB (quality 90, lower only if
  needed), no captions, HUD, title badge or fades, no narration needed. `SCENE.thumbT` sets E.t for it (default 0).
- Never an AI image generator, stock photos, or a random frame grabbed from the video.
- One clear focal point: a big character face (a third of the frame or more) with a specific, story-matching expression
  (suspicious side-eye, calm smirk, wide-eyed realization, worried glance at a clue; not the same shocked face every time), plus
  ONE key clue or object from the story drawn large and clean. Two characters only when the story is a confrontation.
- TEXT (owner's rule, Dec 23, 2026): EVERY thumbnail shows "INFINITE IQ" huge, because those words grab attention (this replaces the old
  "never repeat the title" and "sometimes no text" rules). Use F.iqTitle (engine/people.js): white INFINITE + glowing IQ in Anton, about
  300-350 px in panel space, top of the frame, fully inside it, never over a face. At most ONE extra short hook (1-3 words or a number
  that is true in the video), and only if it reads at 168x94; usually none. Example: iq/_people-demo/thumb.js -> thumb-vault.jpg.
- MADE TO BE CLICKED: his eyes glow (glint: 1) and he is calm while someone else is losing it; faces at s 3000-3500 with turn and look aimed
  at each other or at the clue; two fighting colours behind them (cool behind him, hot behind the threat); one object that raises a
  question. Max 3 elements plus the text. Keep the bottom-right corner free (YouTube's time stamp covers it).
- KEEP IT FRESH: the words stay, everything else changes: layout, colours, his expression, where the text sits, the IQ colour (cb).
- Clean and high contrast: simple darkened or softly blurred set background, 3-4 main colours, strong rim light or glow behind the
  subject, nothing small or busy, at most one arrow or circle (often none), no emoji, no fake 3D gloss, no lens flares, no random
  sparkles, no misspelled or garbled text.
- Honest: it shows a real moment, character or clue from the video (no bait).
- Variety: keep "thumb_log" in iq/stories.json ([{"date", "layout", "text"}]). Layouts: face + clue split, close-up clue in a hand
  with the face behind, two characters face-off, wide set with one lit detail, over-the-shoulder discovery, before/after split.
  Never repeat the layout of the last 3 videos; change the accent colour and the side the face is on from the previous video.
- Check: Read it at full size, at 320x180 and at 168x94 (a phone's sidebar). Even at 168x94 the face, the clue and the text must read
  instantly. Fix and re-render (max 3 rounds). Commit thumb.jpg with the video's files. Upload it to Antwork (image/jpeg) and pass
  its firebasestorage url as YouTube platform_options.thumbnailUrl; if refused (e.g. channel not phone-verified), post without it
  and give the owner the url to add in YouTube Studio.
