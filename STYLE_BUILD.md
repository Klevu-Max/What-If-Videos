# "Jacob builds a ___" — build format (current format, 3 videos a day)

Approved reference: `build/rocket` (spec.json + scene.js) and the three 2026-12-09 videos in
`videos/2026-12-09/` (airplane, submarine, bridge). Match their pacing, framing, story beats and audio. Their models are
more toy-like than the owner now wants: the hero models must follow the REALISTIC model bar below.

## The story formula
- Narrator talks to the viewer about "your friend Jacob". Jacob tries to build something in a dumb way, it fails,
  then each beat is: **"So he <fix>. This is a <real term>. But <new problem>."** Each problem is caused by the
  previous fix or by going bigger. 8 to 10 beats. End: **"Great job, Jacob. You built a <thing>. What should he build next?"** (the spoken
  question invites comments; it is part of the last beat and counts toward the 900-1,150 characters). The last shot holds a
  wide hero view with Jacob waving until the question ends.
- Beat 1 always: the dumb version ("Boom, he has a <thing>."), it fails, then "[sighs] Jacob. Come on, bro."
- Slang humor: add 2-3 short bits of casual slang per script, said in the same calm, dry voice, for example "lowkey",
  "highkey", "no cap", "it's giving <thing>", "bro thought he cooked", "this is not it", "for real", "W" / "L"
  ("that's an L"), "he's so locked in". Write them as words the voice can say: "lowkey", not "lwk"; "for real", not
  "fr". Use them for reactions and failures, never inside a term's explanation (the engineering stays clear and correct).
  Nothing mean or crude, no swearing. Example: "Boom, he has a helicopter. Lowkey proud of him. The fan spins up... and
  the chair spins the other way. Bro thought he cooked."
- Running gags: the neighbor's pool (things land in it), the neighbor himself. Keep it light and funny.
- Every term must be real engineering and correctly explained in plain words (look anything you are unsure of
  up with WebSearch first). No numbers you have not checked. Nothing dangerous to copy (no "how to make
  explosives/fuel/weapons" detail; rockets/engines stay at the level of "this is a combustion chamber").
- Topics: things a curious 12-year-old would love to see built: airplane, submarine, bridge, rocket (done),
  skyscraper, tunnel, dam, roller coaster, race car, helicopter, hot air balloon, space station, lighthouse,
  treehouse, volcano-proof house, robot, castle, ship, train, satellite, elevator, ... Never repeat a topic in
  topics.json "build_used".

## Script and voice (ElevenLabs connector, Elevenlabs_MCP)
- Whole script as ONE prompt, **900 to 1,150 characters** (about 200 words, 65-75 s). One credit is about one
  character; the monthly plan only fits 3 videos a day at this length.
- Tone: calm, dry, casual storyteller, NOT hyped. Start with `[casually]`. Use at most 4 other tags in total,
  only from: `[sighs]` (before "Jacob. Come on, bro."), `[dryly]` (once), `[chuckles]` (after the pool gag),
  `[pause]`. No `[excited]`, no ALL CAPS words, almost no exclamation marks.
- `creative_generate_speech`: model_id `eleven_v4`, voice_id `TtRFBnwQdH1k01vR0hMz` (Arthur), generations_count 1,
  one flow per night (`creative_create_flow` first, pass its flow_id to every call). Never call it twice for
  the same video unless the first failed.
- Word timings: `creative_transcribe_audio` (model eleven_scribe_v1, connect_from = the speech node_id), wait
  ~20 s, then `creative_get_flow_run_status` for its session. The answer is large and is saved to a file: parse
  that JSON file with Python, take `transcripts[i].words` (match by `source.url` containing the speech
  generation_id) and save it as `words.json`. Download the speech mp3 from the generation's preview/content URL
  with curl (elevenlabsusercontent.com is allowed) as `narration.mp3`.
- Caption sync: ElevenLabs word timings run ~0.1 s late (up to 0.5 s on sentence ends), so render2.py re-times
  every word on the real audio with `engine/align.py` (pocketsphinx, installed by setup.sh). The render prints an
  `[align]` line: it must say "captions re-timed to the audio". If it says "using ElevenLabs timings", the
  captions will lag: check that narration.mp3 is the same generation as words.json and that the beat texts match
  what was spoken, fix, and render again (say so in the final message if it still fails). Quick check before
  rendering: `python3 /home/claude/what-if-videos/engine/align.py narration.mp3 words.json`.

## spec.json
```json
{"style": "build", "follow_at": 0.55, "music_file": "../../../music/playful_pizzicato.mp3", "music_gain": 0.4,
 "narration": {"audio": "narration.mp3", "words": "words.json"},
 "beats": [{"text": "<exactly the words of this beat, with its [tags]>",
            "labels": [{"text": "COMBUSTION CHAMBER", "color": "gold", "word": "combustion"}]}]}
```
- The beats' texts joined with spaces must be the exact prompt sent to ElevenLabs (the renderer checks the word count).
- Labels: gold = the real term (shown on its first word), red = the failure, green = the fix working, last beat
  gold "SEND THIS TO JACOB". The label word must be spoken in that beat and must not appear earlier in that
  beat (labels trigger on the first match).

## scene.js (see engine/buildkit.js header for the API)
- `K = E.buildWorld(E, {river: true|false})` gives the sunny suburb: your house, the neighbor's pool (K.POOL),
  fences, trees, Jacob (K.jacob(...)), flame/smoke/dust/splash effects, K.prop(group) for props, K.reset().
- Every shot starts with `K.reset()` (or your own reset for extra sets like underwater/space/cabin, see the
  submarine scene's wrapper). Build each stage of the invention as parts you can show/hide per beat.
- `SCENE.cuts[bi]` = list of spoken words where the beat cuts to its next shot (one per extra shot, in order;
  the word must be spoken after the previous cut word). Put the action on the word (splash on "pool").
- 2-4 shots per beat, a cut every 2-4 s. Close-up of the part when its term is named; wide when it fails.
- Cut words must be unique after the previous cut (e.g. "He" also matches an earlier "he"; pick a word that only appears
  where the cut should happen).
- Close-ups: shoot from the open side of the model; nothing in front of the part (Jacob's head, columns, fences, trees).
- Framing: the subject large and clear, never hidden by fences, trees, wings, the camera inside an object,
  or a blown-out white background. Use E.move/E.look; little shake (only on impacts).

## Model quality bar: REALISTIC models (owner's request, Dec 11 2026)
The owner wants every model to look like the real thing, not like toys: the inventions, AND Jacob and the world. The look
stays stylised (bright cartoon colours and grade, flat-shaded foliage, thin outline on Jacob), but every model has realistic
proportions and real construction detail. engine/buildkit.js already gives a realistic Jacob (E.person real: true: sculpted skull and jaw, almond eyes in lids, shaped
nose, lips, real ears, styled hair; a realistic teen body: slim torso with chest and waist, t-shirt with sleeves, hem and
collar, belt and jeans, tapered arms and legs with fingers, real sneakers; K.makeJacob uses it, and any extra person should pass real: true too),
houses with lap siding, shingles, trimmed windows, shutters, gutters and a porch, branching trees, picket fences with posts,
and a pool with coping, ladder and loungers. Any extra people, sets or props you add must match that: real proportions,
real parts, stylised colours.
- Research first: before modelling, WebSearch the real object (its real parts, layout and typical dimensions) and write the
  key measurements as a comment at the top of scene.js. Build to real scale and real proportions (a race car is ~4 m long
  and ~1 m tall with ~0.65 m wheels, not a chunky go-kart; a dam is tall and long, not a box). No cartoon-inflated parts.
- Materials: use K.real(kind, color) for every hero surface: 'paint' (clearcoat car/aircraft paint), 'metal' (brushed steel or
  aluminium), 'chrome', 'rubber', 'plastic', 'concrete', 'asphalt', 'wood', 'fabric', 'wicker', 'rust', 'leather', 'carbon'. Set
  opts.repeat so the texture scale matches the part's size, and opts.dirt (.2-.5) on things that live outside. K.glass for
  windows. K.metal / K.gloss only for tiny details. Never a plain K.mat with metalness above .5.
- Colours: real-world colours, not toy primaries: real paint schemes (e.g. deep metallic blue with white and carbon, safety
  orange, concrete grey, aged galvanised steel, natural wicker brown). One accent colour at most. Keep enough contrast
  that the model separates from sky and grass, but never candy-coloured.
- Shapes: real silhouettes. Lathe, extrude with bevels, tubes along curves, K.bevelBox for panels. Many segments on round
  parts (32+). No plain BoxGeometry for anything bigger than about 0.2 m. Thin real parts stay thin (cables, rails, struts).
- Detail density: 40-150 meshes per final stage. Panel gaps (K.panelLine), bolts and rivets (K.bolts), hinges, latches,
  vents and grilles, hoses and cables with end fittings, warning labels and small text decals (K.decal), lights with
  lenses, mounting brackets, welds, tread or texture where real parts have it. Every part the narration names must
  look exactly like the real part (look it up).
- Outlines: no cartoon outline on hero models (or at most K.outline(prop, .006)). Only Jacob keeps his thin outline.
- Hero still check: before the contact sheet, render one close still of each hero model at its final stage and Read it.
  It must look like a real product or press photo of the real object: correct proportions, believable materials, visible
  surface texture, no toy look, no blown-out white, no black blobs. If it looks like a toy or a placeholder, fix the
  proportions, materials and detail before anything else.
- Use K.makeJacob() for any extra Jacob (pilot, driver).
- Jacob's model (Dec 12): one sculpted head mesh (brow ridge, eye sockets, cheekbones, nose, lips, chin, jaw) with painted skin
  tones, textured irises with catchlights, hair-tuft brows, detailed ears, strand-textured hair locks, skin with sheen and pores,
  jointed fingers with nails, knit t-shirt and denim jeans with seams and pockets. Check one close face still per video.
- Each "fix" must visibly change the model (new part slides/grows into place with E.easeOut, not just appears).
- Failures are physical and readable: things bend, tilt, crack into pieces, leak particles, catch fire, splash.
- Effects: use K.flame / K.smoke / K.dust / K.splash, add your own particles for sparks, water, wind lines.
- Close-ups fill 50-70% of the frame with the part being named; wides show the whole thing plus Jacob for scale.
- Before rendering, check every still: if a prop looks plainer, more toy-like or less real than the object it
  represents, add detail and fix materials first.

## Animation quality bar: NATURAL, REALISTIC motion (owner's request, Dec 12 2026)
Every movement must look like it obeys real physics and real body mechanics. Nothing teleports, pops, moves at constant speed or
stops dead. The engine helps (engine.js / kit.js / buildkit.js), but each scene must use it:
- People: E.person / K.makeJacob now breathe, shift their weight in 'stand', blink irregularly (with the odd double blink), glance
  around (eyes lead, head follows), walk and run with a real gait cycle, wave with follow-through, and flail with organic noise in
  'panic' / 'fall'. Every joint also eases toward the pose a scene sets (~0.15 s), so pose switches blend instead of snapping; this
  resets on every cut. Set `p.noSmooth = true` only for a deliberate instant snap.
- Moving Jacob across the set: use `K.walk(K.j, [x0, z0], [x1, z1], s, { speed, start, faceTo, end, run })`. The step cycle is locked
  to the distance covered (no foot sliding), he eases in and out of the walk and turns to face where he goes. Never slide a standing
  Jacob across the ground.
- Building parts slide or drop into place with overshoot and settle: `E.easeOutBack(u)` or `E.spring(s - t0, 2.2, .45)`, never a
  linear lerp. Heavy parts land with a short `E.wobble(...)` ring-down, a little dust and a tiny camera jolt (E.shake .05-.1).
- Things that fall use real gravity with bounces: `E.fallY(t, h0, restitution)`; things that tip rotate about their real pivot (a
  wheel, an edge) and accelerate, then bounce and settle with `E.wobble`.
- Wind-ups: before a jump, swing, launch or throw use a small anticipation (`E.anticip(u)`), and let loose parts follow through
  (antennas, hoses, branches and ropes lag and overshoot by a few degrees).
- Vehicles accelerate and brake (ease, don't snap to speed); wheels and tracks turn exactly with the distance travelled; bodies
  pitch slightly when they start and squat when they stop, and roll slightly in turns.
- Particles (dust, splashes, chips, sparks, smoke) spread out, slow down, fall under gravity and fade; never a looping cloud
  that freezes.
- Camera: moves start and end gently (E.ease / E.smooth on u), never jump mid-shot; the engine adds a subtle handheld float (as
  rotation, so close-ups don't shake more than wides) and a rotational jolt for E.shake. Keep E.shake for impacts only.
- Check motion, not just poses: in the stills round, render 3 consecutive frames (e.g. f, f+3, f+6) for every shot with movement
  and confirm the change between them is smooth and plausible.

## Check, render, post
- Stills first: WHATIF_FRAMES = 15-18 frames spread over every shot, contact sheet, Read it, fix, repeat (max 3 rounds).
- Full render: `python3 /home/claude/what-if-videos/engine/render2.py spec.json scene.js video.mp4` (about
  20-25 min each), then compress for upload: `ffmpeg -i video.mp4 -c:v libx264 -preset slow -crf 27 -c:a copy -movflags +faststart final.mp4`.
- YouTube: title "Jacob builds a <thing> 🛠️ #Shorts"-style (hook + one emoji, max 100 chars). Description starts
  "Jacob Builds #<n>" (series.json "build_next"), a one-line summary, "Real engineering in this video:" with
  each term and a one-line plain explanation, a short "Stylized cartoon, not instructions" note, then
  "What should Jacob build next? 👇", hashtags #engineering #howitworks #shorts. categoryId "28".
- TikTok draft: hook line with one emoji, 2-3 of the real terms, "What should Jacob build next? 👇",
  #engineering #howitworks #science #learnontiktok #fyp.
