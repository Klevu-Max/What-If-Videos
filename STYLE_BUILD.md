# "Jacob builds a ___" — build format (current format, 3 videos a day)

Approved reference: `build/rocket` (spec.json + scene.js) and the three 2026-12-09 videos in
`videos/2026-12-09/` (airplane, submarine, bridge). Match their pacing, framing, story beats and audio. Their models are
more toy-like than the owner now wants: the hero models must follow the REALISTIC model bar below.

## The story formula
- Narrator talks to the viewer about "your friend Jacob". Jacob tries to build something in a dumb way, it fails,
  then each beat is: **"So he <fix>. This is a <real term>. But <new problem>."** Each problem is caused by the
  previous fix or by going bigger. 10 to 13 beats, built up ONE visible step at a time (see "Pacing" below). End: **"Great job, Jacob. You built a <thing>. What should he build next?"** (the spoken
  question invites comments; it is part of the last beat and counts toward the 1,150-1,450 characters). The last shot holds a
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
- Whole script as ONE prompt, **1,150 to 1,450 characters** (about 250 words; 80-100 s once the beat holds are added).
  The ElevenLabs creator plan (131k credits a month, about half a credit per character with the MCP discount) fits 3 a day.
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
            "hold": 0.8,
            "labels": [{"text": "COMBUSTION CHAMBER", "color": "gold", "word": "combustion"}]}]}
```
- The beats' texts joined with spaces must be the exact prompt sent to ElevenLabs (the renderer checks the word count).
- `hold` (seconds, per beat, optional; or `beat_hold` for all beats): silence inserted after the beat's last word while the picture
  keeps going, so a build step or a failure can finish before the next line. Use 0.6-1.2 s after build beats and failures,
  0.3-0.5 s elsewhere, none on the last beat. The renderer shifts the word timings for you.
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

## Pacing: one visible step at a time (owner's request, Dec 14 2026)
The owner found the videos too fast and skipping steps (the wind turbine jumped from a bike wheel on a post straight to a finished
18 m tower). Every video now builds up believably, and each step stays on screen long enough to be seen and understood.
- Plan the build as a chain of stages BEFORE writing the script. Each stage adds or changes ONE thing you can point at, using what
  the previous stage already has (the same base, frame, wheel, tower, hull), and the failure of each stage motivates the next fix.
  Never replace the whole machine between two beats; if the machine has to grow (taller, bigger), show that growth as its own step.
  Write the chain as a comment at the top of scene.js, e.g. for a wind turbine: bike wheel + flat boards on a fence post ->
  carved wooden blades with an airfoil shape on the same post -> taller pole (wind is stronger higher up) -> generator + gearbox in
  a box behind the hub, wire down to a lamp -> tail vane that swings it into the wind -> steel tower and nacelle housing with a
  yaw drive -> pitch control. 10-13 beats; the term of each stage is named while that stage is on screen.
- Every fix gets a visible build moment of at least 2.5 s: Jacob does the action (p.act, below) and the new part slides, drops or
  grows into place with overshoot and settle, then the result HOLDS for at least 1 s before the close-up of the term.
- Shot lengths: 2.5-4.5 s (reaction cuts at least 1.5 s), at most 3 shots per beat. Never cut away while something is still moving
  into place. Use spec "hold" (above) after build beats and failures so the picture can finish before the next line.
- Failures play in full: the cause (what breaks or goes wrong), the motion, and the result, at least 2 s, before Jacob's reaction.
- Watch the whole video in the stills round (one frame every ~2 s across the full length): each new step must follow from the one
  before without a missing link, and nothing important may happen in under a second.

## Jacob: rig, actions and contact (Dec 14 2026 - use these, never hand-typed shoulder angles)
The Dec 9-13 scenes set Jacob's arm joints by hand (`j.aR.sh.rotation.set(...)`); that is why his arms clipped through his body and
props and his actions were too small to read. Do not copy that code. Jacob (and every E.person with real: true) now has:
- `p.act(name, tau, o)` after `K.jacob(...)` / `p.pose(...)`: an action with a wind-up, a contact/peak at tau = 0 and a
  follow-through. Always time it to the narration or the event: `tau = E.t - W(bi, 'word')` (or the time the part lands, the bang,
  the splash). Actions: present (open palm toward the build, o.dir), point (o.dir), cheer (fist pump), victory (both arms up),
  facepalm, shrug, scratchHead, thumbsUp, clap, flinch (startle, arms up, step back), jump (o.land), hammer (o.at = world point
  struck; he bends to low targets), push (o.at = [left, right] world contact points, o.strain), pull (o.at = rope/handle point),
  grip (o.at = [left, right] handle points: handlebars, steering wheel, levers, rails, lap bars), lift (o.at = [left, right] points
  on the object's sides, o.up 0..1 while standing up with it). Hand-over-hand, strikes and claps repeat on their own timing.
- `p.reach(side, worldPoint, {hand, palm, pole})` puts a palm exactly on a world point (two-bone IK), `p.legReach(side, worldPoint)`
  puts a foot on one (pedals, ladder rungs), `p.hand(side, 'fist'|'grip'|'flat'|'point'|'thumbsUp'|'open'|'relaxed')`.
  Anything he holds, pushes, presses or rests a hand on is driven by a contact point on the prop (compute it in the prop's frame
  with localToWorld every frame), so hands sit ON handles and surfaces, never in or through them.
- A collision guard runs every frame after pose blending: arms that would pass through his torso, hips, thighs or head swing out
  or swivel at the elbow (keeping the hand on its contact). It cannot see props: keep his body clear of props yourself.
- Base poses: stand, walk, run, sit (hands resting on the thighs), wave, panic, fall, tread, float, lie, slump, shiver, weak.
  Faces: calm, happy, proud, focus (building), shock, scared, tired, sleepy, pain, cold - pick the one that matches the moment;
  use focus while he builds, shock/scared when something fails, tired for the "Come on, bro" close-up, happy/proud on success.
- Check in the stills round: one close face still, and for every action 3 frames (wind-up, contact, follow-through) from the shot's
  camera; the action must read at a glance from that camera (if it doesn't, change the camera or the action, not the angles).

## Arms must never glitch: armcheck (owner's request, Dec 16 2026 - "make sure the arms are fully fine")
The Dec 9-16 videos still had arm glitches: arms snapping 30-150 deg in one frame, wrists spinning 180-350 deg, elbows flipping,
arms shaking or sinking into the body. Causes and fixes now in engine/kit.js: joints blend as quaternions (Euler blending spun arms
the long way round), every joint has a top speed and an acceleration limit (no snaps, no snap starts), the wrist twist is wrapped
and limited to a human range, the elbow swivel is continuous and remembered between frames, the guard keeps its swivel side, and a
reach target behind or through the body is moved to the nearest reachable place. Wind-ups are slower (point/present/facepalm
0.55-0.6 s, cheer/victory punch 0.28 s, flinch 0.2 s). Rules for every scene:
- Run the arm check on every video BEFORE the stills round and again before the full render, from inside the video folder:
  `python3 /home/claude/what-if-videos/engine/armcheck.py spec.json scene.js` (about 15 s, poses every frame without drawing).
  It must end with "armcheck: 0 problem(s) ... arms OK". Any POP, JITTER, CLIP, BACKBEND, TWIST or UNREACH line is a glitch: fix
  the shot it names and run it again. The only allowed exception is a JITTER line for a deliberate tremble you wrote yourself
  (strain, cold, arms giving out); say so in the commit message.
- UNREACH means a contact target is behind Jacob or on the far side of his body (e.g. the right hand holding something at his left
  hip, a hand on a rail behind his back): move Jacob, turn him (root rotation) or use the other hand - never leave it.
- When an arm switches from one action to another mid-shot (e.g. thumbsUp, then flinch when the thing breaks), measure the new
  action's tau from the switch moment so it starts with its own wind-up, never from an older word that is already in the past.
- Give every action its wind-up time: the key word must come at least 0.6 s after the shot starts (cut earlier or time it to a
  later word), otherwise the arm has to rush.
- Pointing: give o.dir in front or to the side (dir z > 0 in spine space); the arm is picked automatically from dir x. To point at
  something behind him, turn Jacob (root rotation) toward it first.
- Engine regression test: `cd engine/rigtest && WHATIF_ALIGN=0 python3 ../armcheck.py spec.json scene.js` must stay at 0 problems
  after any change to kit.js.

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
- People (see also "Jacob: rig, actions and contact"): E.person / K.makeJacob now breathe, shift their weight in 'stand', blink irregularly (with the odd double blink), glance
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
- Arm check first (`engine/armcheck.py`, see "Arms must never glitch"): 0 problems, then stills.
- Stills: WHATIF_FRAMES = 20-30 frames spread over every shot (at least one every ~3 s), contact sheet, Read it, fix, repeat (max 3 rounds).
  Re-run the arm check after every scene fix and once more right before the full render.
- Full render: `python3 /home/claude/what-if-videos/engine/render2.py spec.json scene.js video.mp4` (about
  20-25 min each), then compress for upload: `ffmpeg -i video.mp4 -c:v libx264 -preset slow -crf 27 -c:a copy -movflags +faststart final.mp4`.
- YouTube: title "Jacob builds a <thing> 🛠️ #Shorts"-style (hook + one emoji, max 100 chars). Description starts
  "Jacob Builds #<n>" (series.json "build_next"), a one-line summary, "Real engineering in this video:" with
  each term and a one-line plain explanation, a short "Stylized cartoon, not instructions" note, then
  "What should Jacob build next? 👇", hashtags #engineering #howitworks #shorts. categoryId "28".
- TikTok draft: hook line with one emoji, 2-3 of the real terms, "What should Jacob build next? 👇",
  #engineering #howitworks #science #learnontiktok #fyp.
