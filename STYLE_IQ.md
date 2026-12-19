# "What If You Had Infinite IQ in ___?" — iq format (flat 2D, 1 video a day, Dec 2026 trial week)

Pilot: `iq/haunted-house-part-1/` (spec.json + scene.js + chunks.json). Copy its structure for every new video.
Reference the owner sent: a TikTok "What If You Had Infinite IQ in an Interrogation Room?" (Part 1, 4.5 min). We copy the FORMAT,
never its story, characters or wording.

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
