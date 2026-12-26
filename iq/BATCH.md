# Batch of Dec 26, 2026: seven videos made ahead (owner's request)
One worker makes one video from one entry of "next_stories" in iq/stories.json (premise, trick, opponent, limit, facts, thumbnail, date, title).
Improve the brief where the logic is weak; keep its title, its place and its last turn unless you find a plot hole you cannot close.

1. READ: STYLE_IQ.md completely (its "## Click rules" and "## Polish rules" win over everything), engine/people.js (header and MOTION part, F.walkZ), engine/flat.js,
   engine/voices.py, engine/teaser.py, engine/render2.py (iq parts), and iq/unbeatable-vault/ (spec.json, chunks.json, scene.js) as the technical standard to beat.
   Do not copy its sets or story; do copy its small helpers (B, K, cu, walker, two, bigHand, gripHand, big, pop, setCam ...) and the hero's exact options.
2. SCRIPT: ending first; an opening whose first K beats end on a real cliffhanger 25-50 s in (they become the teaser Short); two attack passes. 3,900-4,900 characters of
   prompt text in total, 14-24 beats, 4:00-7:00. Check the facts with WebSearch and a web-fetch agent for the ones that matter. Clean: no gore, swearing, romance.
3. VOICE (load with ToolSearch "+Elevenlabs speech"): one creative_create_flow; one creative_generate_speech per chunk (eleven_v4, generations_count 1); N =
   TtRFBnwQdH1k01vR0hMz; other voices from creative_list_voices that fit age and character. HARD LIMIT 6,500 credits for this video including sound effects (about 1.2 per character).
   Never generate a chunk twice unless it failed. Reuse sounds from other folders' sfx/ (copy the files). python3 engine/voices.py <folder> must print OK.
4. SCENE: scene.js, 14-24 beats, average shot 2-3 s, none over 5 s, rich new sets with depth, new characters. At least 12 infinite IQ moments, each 2.5-4.5 s (Polish rules).
   Write it in several files' worth of steps (a few beats at a time), checking stills as you go.
5. CHECK: stills for every shot on contact sheets that you Read; strips of 10-15 frames per second for the 8 busiest shots and EVERY walk; fix (max 3 rounds). Then render
   video.mp4, compress to <slug>.mp4 (libx264, crf 24, maxrate 6000k, bufsize 12000k, -c:a copy, +faststart), ffprobe: 1920x1080, audio, 4:00-7:00, under 300 MB.
6. THUMBNAIL: SCENE.thumbnail -> thumb.jpg, by the Click rules; Read it at 1280x720 and 168x94 (max 3 rounds). TEASER: engine/teaser.py K, stills, render teaser/teaser.mp4 (25-50 s).
7. meta.json in the folder: slug, title, date, cast (name, voice_id), summary, shape, facts (each with its source URL), youtube_description, youtube_tags, tiktok_caption, short_title,
   short_description, thumb_log entry (layout, text, accent, face_side), iq_moments [{start, end, look, what}], avg_shot, seconds, credits_used, problems.
   Descriptions as in the main routine: fresh hook, "Real facts in this video:", one plain line per fact, "Stylized cartoon story.", a closing question, #whatif #infiniteiq #mystery;
   TikTok: hook with one emoji, a line that makes people want the ending, a question, #whatif #infiniteiq #mystery #fyp; Short: a cliffhanger title of max 80 characters ending in
   #Shorts, description: a hook line, "Full video on the channel: <title>", #whatif #infiniteiq #shorts.
RULES FOR WORKERS: work only inside iq/<slug>/. Never edit engine/, STYLE_IQ.md, stories.json or another video's folder (other workers use them at the same time): if the engine needs a fix, work
round it in scene.js and report it. Use your own temp names. No git commits, no uploads, no posts, no scheduling: the main session does those. Only 2 CPU cores are shared, so render
stills in small sets and render the full video once.
