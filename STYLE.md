# What If Animated: how each video is made

The nightly scheduled task follows this file. The approved reference video is
`examples/freezing-water` (spec.json + scene.js): match its format, framing and quality. `examples/earth-stopped-spinning`
is an older reference that is still useful for building blocks (procedural Earth, city, cars, tsunami water).
Read both before writing a new scene.

## Format (approved by the channel owner, updated 2026-12-02)

- **A person's timeline.** "What if you ...?" then what happens **to the person** (you) as time passes, each milestone
  worse than the last, ending on the worst one. Narration is about the person: their body, senses, mind, survival.
  Topics that are not about a person can still be told through one: what happens to someone standing there.
- **Running clock.** The panel on the left is the elapsed time and it never stops moving: it runs from 0:00:00 in the
  hook, fast-forwards to each milestone when a new beat starts, then keeps ticking toward the next one. Set
  `"clock": {"label": "Time in the water"}` (a short label that fits the topic) at the top of the spec, and on every beat
  `"time"` = the milestone in seconds (60 = 1 minute, 3600 = 1 hour, 86400 = 1 day...). Over 2 days it shows DAY n, over
  a year it shows years. For an open-ended last beat use `"timeText": "1 HR +"` style text instead of an exact time.
  Only use milestone times that are true for the science.
- **Each milestone** = a `stamp` label for your own reference ("1 minute", "Day 3"...; NOT shown on screen in clock
  videos, the clock shows the time) + one or two spoken sentences about what happens to the person at that time + a small **stat** chip under the clock:
  `"stat": "Muscle control lost"` or an animated number `"stat": {"label": "Core temp", "from": 37, "to": 35, "unit": "°C", "dec": 1}`.
  Every number must come from a source found that night, or be marked calculated in the description.
- Beat 0 is the hook: the question, spoken at second 0 and shown big at the top (`hook: true`, `hookLines`: two lines,
  the second shown in yellow), with `"time": 0`. No title card, the event is already happening.
- 6 to 8 milestones after the hook. Narration about 10 to 18 words per beat. Numbers with digits ("35 °C").
- **No question** at the end of the video. Total length about 35 to 45 seconds.
- Topics: survival, the human body, disasters, space, extreme environments, things that escalate over time. Avoid
  topics that don't build. Never repeat a topic in `topics.json`. Nothing gory or unsafe; no self-harm methods; for
  dangerous situations a safety note in the description is good ("wear a life jacket", "don't try this").

## Channel series rules (owner request 2026-12-06, based on what is going viral now)

- **Max is the star of every video.** Use `E.max()` (red hoodie, dark jeans, white sneakers, brown hair) as the person,
  in every video, so viewers recognise him. The narration still says "you"; Max is "you". Only change his outfit
  when the story needs it, by passing overrides: `E.max({jacket: 0xff6a00})`, `E.max({suit: true})`,
  `E.max({shirt: 0x3a5a3a})` for a winter coat, etc.
- **Inside your body.** In every video, at least 2 milestones cut to an X-ray view of Max with `E.xray()` (see-through
  body with a beating heart, breathing lungs, glowing brain, stomach, ribs and spine): show what is happening inside
  at that moment with `X.update(E.t, {bpm, breath, lungs, brain, stomach, temp})`, e.g. heart racing, lungs
  struggling, brain overloaded. Put the X-ray figure in the same environment, or on a dark backdrop for a "scan" look.
- **Mix of topics each night (4 videos):**
  1. One **"your whole life"** timeline: "What if you were born on Mars / in the year 1800 / as a [animal] / in
     [country]?" with `"clock": {"label": "Your age", "mode": "age"}` and each beat's `"time"` in YEARS
     (0, 5, 18, 40, 75...). Max grows from child to old age (use `scale` and `hairStyle`/hair colour changes).
  2. Two **survival / extreme situation** timelines in seconds-to-days (the freezing-water format).
  3. One **body or weird-science** what-if ("What if you never stopped eating sugar?", "What if you had
     3 hearts?"), heavy on the X-ray view.
- **Comments.** Every YouTube description and TikTok caption ends with a comment prompt, alternating between:
  "Comment what should happen to Max next 👇" and an A/B choice for the next video
  ("Should Max try the desert or the jungle next? A or B 👇"). The video itself still ends without a question.
- Put "Max's What If #<n>" as the first line of the YouTube description, where n counts up across nights
  (keep the next number in `series.json` in the repo; create it with {"next": 1} if missing).

## The person and models

- Use the shared character from `engine/kit.js`: `const p = E.person({shirt, pants, hair, skin, hairStyle, jacket, suit})`,
  add `p.root` to a group, then every frame `p.pose(name, E.t, k)`, `p.face(name, E.t)`, and `p.tint('cold'|'hot'|'pale'|'frost', k)`.
  Poses: stand, walk, run, tread, panic, shiver, weak, float, sit, lie, slump, wave, fall. Faces: calm, shock, scared,
  cold, tired, sleepy, happy, pain. Show the person's state changing with the clock (pose, face, tint, breath, sweat...).
- `E.particles(n, {color, size, opacity})` makes soft round particles (breath, snow, splash, dust, embers): call `.set(fn)` each frame.
- Build polished environments: smooth rounded shapes (RoundedBoxGeometry, lathe, subdivided spheres), noise-displaced
  terrain/ice/rock, animated water, sky gradient shaders, fog, weather particles. Things change as time passes
  (light, weather, colour). Reuse the reference scenes' building blocks.

## Model quality: polish everything, not just the person (owner feedback 2026-12-03)

The owner said the environment models still looked "a little trash" (the avalanche video was the worst): smooth grey
blobs for snow debris, a flat box with a blue ellipse for the snow cross-section, a plain torus for the life raft,
boxes and cylinders for the space station. Every model on screen must look finished, not like a placeholder.

- **No bare primitives as finished objects.** Never put a lone sphere, box, cylinder, cone or torus on screen as
  "a rock", "a snow chunk", "a raft" or "a module". Build each prop from several parts (body + trim + detail pieces),
  with rounded or bevelled edges, and give it surface detail: a canvas texture (panels, seams, grain, stripes, labels,
  scuffs), a roughness/colour variation, and small attached details (straps, ropes, valves, handrails, bolts, vents).
- **Natural shapes are noise-displaced and irregular**: snow, ice, rock, debris, terrain, clouds and waves use fbm
  displacement on subdivided geometry, flattened and non-uniformly scaled, randomly rotated, in several sizes, with a
  scatter of small bits around the big ones. A perfect sphere or smooth blob never stands in for a natural object.
- **Cut-aways and cross-sections** must look like real material: an irregular, displaced cut face (not a flat box
  side), layered/strata texture, a cavity with a ragged edge and depth (inner wall geometry and shadow, not a flat
  dark disc), embedded chunks and crystals that are noise-shaped.
- **Recognisable hero props**: anything within about 10 units of the camera (raft, spacecraft, vehicle, shelter, sign)
  gets the most detail and must be recognisable at a glance from its silhouette. Reference the real object: a life
  raft has two inflated tubes, a canopy, a boarding ladder, grab lines and a ballast pocket; the space station has
  truss segments with lattice detail, several modules with rings, radiators and solar arrays with frames.
- **Depth and layers**: every shot has foreground, midground and background elements. No big flat, untextured planes or
  walls, and no empty grey or black backgrounds; add distant detail (peaks, skyline, horizon haze, stars, clouds).
- **Light that shows form**: key light plus a rim/back light or emissive accents so shapes read; avoid flat, even grey.
- **Model check before the timeline stills**: render 2-3 stills that frame only the environment and props (person
  hidden, e.g. a temporary shot or a WHATIF_FRAMES run with the person moved away) and look at them. If any object
  would look cheap or unidentifiable to a viewer, rebuild it before going on. The contact-sheet check below also
  rejects any plain blob/box/sphere object, untextured flat surface or empty background.

## spec.json (example)

```json
{"title": "What If You Fell Into Freezing Water? 🥶",
 "clock": {"label": "Time in the water"},
 "beats": [
  {"hook": true, "hookLines": ["What if you fell into", "freezing water?"], "text": "What if you fell into freezing water?", "time": 0},
  {"stamp": "1 minute", "time": 60, "text": "After about a minute, the cold shock fades and you can breathe again.", "stat": "Cold shock passes"},
  {"stamp": "30 minutes", "time": 1800, "text": "...", "stat": {"label": "Core temp", "from": 37, "to": 35, "unit": "°C", "dec": 1}}
 ]}
```

## scene.js

`const SCENE = { setup(E), beats: [[shot, shot], [shot, shot, shot], ...] }` with **exactly one entry per spec beat**.
Each beat's time is split evenly between its shots, so 2 to 3 shots per beat gives a new camera angle every 1.5 to 2.5 s.
A shot is `(E, u, s, dur) => {...}`: u = 0..1 through the shot, s = seconds into it. It must set the camera every frame
(`E.look`, `E.move`) and animate everything from time alone (deterministic: frames are rendered out of real time).
Use `E.only('group', ...)` to choose which groups are visible. `E.shake`, `E.tint=[r,g,b]`, `E.flash` for escalation.
Helpers on E: rnd/R2/pick (seeded), ss/ease/easeOut, fbm3 noise, canvasTex, std material, mesh, group, person, particles, TL.

Look and quality rules:
- Lighting: hemisphere + one shadow-casting sun, intensities about 0.5 and 0.9. Avoid huge bright/white areas:
  the bloom pass makes them glow.
- Globes must fit the 9:16 width: camera distance about 6x the radius. Make sure the lit side faces the camera.
- Things get visibly worse beat by beat: darker/colder/redder light, worse weather, the person's state.
- Shake: the owner wants very little. The engine scales E.shake down and caps it; use E.shake only for one impact moment
  (0.3-0.5, decaying fast), never as a constant. No flashes at the start.
- Smooth animation: when the person's state changes between milestones, ease between poses with
  `p.mix([[from, 1 - w], [to, w]], E.t, k)` where w = E.ss(0, 1.5, seconds into the beat), instead of snapping.
  The engine adds a slow handheld drift to every shot automatically.

## Framing (owner feedback 2026-12-01: videos looked too zoomed in)

- The engine widens every shot (field of view at least 50, then x1.18). Do not fight it by moving the camera closer.
- The person should fill about a third to half of the frame height: for a standing person keep the camera 4-7 units
  away; for someone in water up to the chest, 2.5-4 units. Show the setting around them. Mix medium and wide shots;
  at most one wide "tiny figure" shot per video, and no face-filling close-ups.
- Keep the subject between 22% and 62% of the frame height and away from the clock panel (left side, 28-42% height)
  and the red stamp (top center, 13-22%). Captions sit at 66%.

## Narrator pronunciation (owner request 2026-12-07, required in every video)

A viewer pointed out that the narrator said "one thousand eight hundred" for the year 1800. Everything must be pronounced right.

- `spoken()` in `engine/render2.py` writes out years (1800 = "eighteen hundred"), units and symbols before the voice reads them.
- Every render prints a "PRONUNCIATION CHECK": the exact words and their phonetics. In the stills step, **read every line**
  (do not cut it off with `tail`) and check years, numbers, units, minus signs, abbreviations, place names, people's names,
  scientific words, and words with two pronunciations (lead, wind, live, tear, close).
- If anything would sound wrong, fix it before the full render: add a rule to `spoken()`, or reword the narration.
  Look up names and scientific words you are not sure about.

## Checking a video before it is used (required)

1. `WHATIF_FRAMES=<14-16 frame numbers across all shots> python3 engine/render2.py spec.json scene.js out.mp4`
   writes `out_<frame>.jpg` stills fast and prints the beat times. Paste them into one contact sheet and **look at it**
   (Read the image). Fix black/empty frames, washed-out frames, the person off-screen, hidden, too small or too close,
   objects blocking the camera, particles covering the face, text overlapping the subject or cut off, and any
   environment model that looks like a placeholder (see Model quality).
   Repeat until every shot reads clearly.
2. Full render: same command without WHATIF_FRAMES (about 8 minutes for 40 s). Check the file is 1080x1920,
   has audio, and is under 95 MB.
3. If a video still looks broken after 3 rounds of fixes, drop it. Better 3 good videos than 4 with a bad one.

## Captions for posting

- YouTube title: hook-style, a handful of words + one emoji + " #Shorts" (max 100 chars). Description: one-line summary,
  "Facts in this video:" bullet list with sources and the milestone times, a hypothetical/stylized note and any
  safety note, 3-4 hashtags. Tags list. Category 28 (Science & Technology), not made for kids, public.
- TikTok: the channel's voice: hook sentence with one emoji, 2-3 real facts with their times, one short question to
  drive comments, then 5-6 hashtags including #whatif and #fyp.
