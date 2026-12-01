# What If Animated: how each video is made

The nightly scheduled task follows this file. The approved reference video is
`examples/earth-stopped-spinning` (spec.json + scene.js). Match its quality, read it before writing a new scene.

## Format (approved by the channel owner)

- **Escalation:** "What if X?" then 6 to 8 consequence beats, **each worse or bigger than the last**, ending on the worst one.
  Ending: **no question** at the end of the video. Stop right after the final payoff.
- Beat 0 is the hook: the question, spoken at second 0 and shown big at the top (`hook: true`, `hookLines`: two lines,
  the second shown in yellow). No title card, the event is already happening.
- Each later beat has a **time stamp** (`stamp`): e.g. "0 seconds", "seconds later", "1 hour", "day 3", "years later", "forever".
  Only use time stamps that are true for the science.
- Each beat has a **live counter** on the left (`meter`): label, number counting from `from` to `to`, `unit`, short `note`.
  Every number must come from a source found that night, or be marked calculated in the description. The hook can have
  a meter too (e.g. a value dropping at the moment of the event: `at` negative = seconds before the beat ends, `dur`).
- Narration = the beat `text`, read by the narrator. One or two short spoken sentences per beat, about 8 to 18 words.
  Numbers written with digits ("1,670 km/h"), they are expanded for speech. No hard symbols beyond km, km/h, °C, %.
- Total length about 30 to 40 seconds.
- Topics: ones that naturally escalate (disasters, physics gone wrong, survival scenarios, space, body, planet).
  Avoid topics that don't build. Never repeat a topic in `topics.json`. Nothing unsafe, gory or clickbait-false.
  For impossible premises, say "hypothetical" in the description (not in the narration).

## spec.json

```json
{"title": "What If ...? 🌍",
 "beats": [
  {"hook": true, "hookLines": ["What if Earth", "stopped spinning?"], "text": "What if Earth suddenly stopped spinning?",
   "meter": {"label": "Spin speed", "from": 1670, "to": 0, "unit": "km/h", "note": "at the equator", "at": -0.85, "dur": 0.35}},
  {"stamp": "0 seconds", "text": "...", "meter": {"label": "...", "from": 0, "to": 1670, "unit": "km/h", "note": "..."}}
 ]}
```
Optional meter keys: `at` (seconds after beat start, or negative = before beat end), `dur`, `step`, `dec` (decimals).

## scene.js

`const SCENE = { setup(E), beats: [[shot, shot], [shot, shot, shot], ...] }` with **exactly one entry per spec beat**.
Each beat's time is split evenly between its shots, so 2 to 3 shots per beat gives a new camera angle every 1.5 to 2.5 s.
A shot is `(E, u, s, dur) => {...}`: u = 0..1 through the shot, s = seconds into it. It must set the camera every frame
(`E.look`, `E.move`) and animate everything from time alone (deterministic: frames are rendered out of real time).
Use `E.only('group', ...)` to choose which groups are visible. `E.shake`, `E.tint=[r,g,b]`, `E.flash` for escalation.
Helpers on E: rnd/R2/pick (seeded), ss/ease/easeOut, fbm3 noise, canvasTex, std material, mesh, group, TL (timeline).

Look and quality rules:
- Smooth, polished 3D (RoundedBoxGeometry, subdivided spheres/icospheres, procedural textures), not blocky.
- Lighting: hemisphere + one shadow-casting sun, intensities about 0.5 and 0.95. Avoid huge bright/white areas:
  the bloom pass makes them glow. Keep the subject in the upper-middle; captions sit at 66% height, the counter on the left.
- Globes must fit the 9:16 width: camera distance about 6x the radius at fov 40. Make sure the lit side faces the camera.
- Things get visibly worse beat by beat: more shake, darker/redder tint, more debris and particles.
- Reuse building blocks from the example (procedural Earth shader, city, people, cars, water, particles).

## Framing (owner feedback 2026-12-01: videos looked too zoomed in)

- The engine now widens every shot (field of view at least 50, then x1.18). Do not fight it by moving the camera closer.
- Show the whole subject with room around it: a character or object should fill about a third to half of the frame
  height, never more. For a person 2 units tall, keep the camera at least 6-8 units away. Show the setting around it.
- Wide and medium shots are the default. At most ONE close-up per video, under 1.5 s, and never on a face.
- Keep the subject between 22% and 62% of the frame height and away from the left counter panel (left side,
  28-41% height) and the red stamp (top center, 13-22%). Captions sit at 66%.
- In the stills check, reject any frame where the subject is cropped by the frame edges, fills most of the frame,
  or is hidden behind the counter, stamp or captions.

## Checking a video before it is used (required)

1. `WHATIF_FRAMES=<10-16 frame numbers across all shots> python3 engine/render2.py spec.json scene.js out.mp4`
   writes `out_<frame>.jpg` stills fast and prints the beat times. Paste them into one contact sheet and **look at it**
   (Read the image). Fix black/empty frames, washed-out frames, subjects off-screen or hidden, objects blocking the
   camera, text overlapping the subject, and shots that are too close (see Framing). Repeat until every shot reads clearly.
2. Full render: same command without WHATIF_FRAMES (about 6 to 8 minutes for 35 s). Check the file is 1080x1920,
   has audio, and is under 95 MB.
3. If a video still looks broken after 3 rounds of fixes, drop it. Better 3 good videos than 4 with a bad one.

## Captions for posting

- YouTube title: hook-style, a handful of words + one emoji + " #Shorts" (max 100 chars). Description: one-line summary,
  "Facts in this video:" bullet list with sources, a "Hypothetical"/stylized note, 3-4 hashtags. Tags list.
  Category 28 (Science & Technology), not made for kids, public.
- TikTok: the channel's voice: hook sentence with one emoji, 2-3 real facts, one short question to drive comments,
  then 5-6 hashtags including #whatif and #fyp.
