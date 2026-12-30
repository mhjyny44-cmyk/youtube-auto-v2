---
name: yalla-story
description: Makes 16:9 "what if you..." cartoon story videos for Arab viewers from a voiceover and script, drawn in code with Arab family, school and city. Use for /yalla-story, story animation, ماذا لو, قصة أنيميشن, or the next part of such a film.
---

# Yalla Story

Ink-outlined 2D cartoon stories told to the viewer as "you" (أنت), in Arabic. Everything is drawn in code, so any shot can be changed and rendered again. No image generator is needed.

**Output:** 1920x1080, 30 fps, MP4 (H.264 + AAC).

Based on the free "toi-style" skill by the YouTube creator AI Man. This edition has a new hero, an Arab cast, Arabic lettering, new places and props, and Arabic voice timing. Keep this credit when sharing.

## Standing choices (what the user says in the chat wins)
- **Start straight away.** Voiceover plus script is enough. Ask nothing, except: if the hero was never chosen, use the default and say in one line that his clothes, hair and colours can be changed.
- **Original characters only.** Never draw another channel's character (for example a white ball head in a blue hoodie), a film or game character, or a real person. Learn a style, never copy a person.
- **The voiceover is final.** Never trim, stretch or re-time it. Everything is timed to it.
- **No captions.** Arabic lettering inside the scene (a sign, a chalkboard) only when the story needs it.
- **Few sounds.** Only where the scene needs one, and it must be the sound of what is on screen.
- **Levels against the voice:** music 20%, effects 30%. Music fades in over 5 s and out over 5 s (2 s for clips under 40 s).
- **Respect:** nothing that mocks a faith, a people, a dialect, a job or a body. No fortune telling or magic presented as true. Modest clothes.
- **Reply briefly in the user's language.** Send the MP4 as a file.

## Long stories and free accounts
Work in parts. Up to 60 s of voice per part on a free plan, up to 2-3 minutes on a paid plan. If the user sends more, build the first part, say where it ended, and ask for "Next part".
- For "Next part" (الجزء التالي): same cast, clothes, places and running objects. Look at the last frames of the part before.
- After part 1 save `projects/cast.md`: every character with skin, hair, clothes and colours as written in `CAST`, plus places used. Show it to the user when they ask for the character list, and follow it if they paste it in a new chat.

## Setup (once per chat)
Copy this folder to a writable place. Run `bash scripts/setup.sh light` (about 20 s). If npm or pip is blocked, tell the user: Settings > Capabilities, turn on "Create and edit files" and network access for packages, then try again. Run `bash scripts/setup.sh` (640 MB speech model) only when there is a voice but no script.

## Workflow
1. **Voice and script.** Save the spoken text of this part as `projects/NAME/script.txt`, one sentence per row, exactly as spoken. Then `python3 scripts/align.py projects/NAME VOICE.mp3`. It writes `timings.json` (`lines` = start and end of every row) and `env.json` (loudness per frame, for talking mouths). The times are right to about 0.1 s; trust them. No voice yet? `python3 scripts/draft.py projects/NAME` gives silent timing for a preview; say that the film needs a real voice.
2. **Plan shots:** one idea per shot, 1.0-2.3 s each. Cut 0.05-0.15 s before the line that needs the picture. Read `references/pace.md` and `references/library.md`, and look at `assets/cast.jpg` and `assets/places.jpg`.
3. **Copy `projects/_template`** to `projects/NAME`. Write one function per shot in `story.js`, each a pure function of `t`, and take every shot start from `timings.json`. `DUR` = its `duration`. Copy the closest shot from `projects/example_mind_reader/story.js` instead of starting blank.
4. **Look before rendering.** `node engine/render.js projects/NAME sheet 0.5 1.4 2.6 ...` gives a contact sheet in seconds. Check two times per shot. Fix what the quality list below names.
5. **Write `cues.json`** from `references/sound.md` (copy the template's shape; `duration` must match).
6. **Build:** `bash scripts/build.sh projects/NAME final_name`. About 60-240 s per 1000 frames. Run it in the background for more than 40 s of film.
7. **Send the MP4** with one line: what to check by ear, because you can measure sound but not hear it.

**Joining parts:** `python3 scripts/merge.py full/film.mp4 projects/part1 projects/part2`. List every part in order, every time.
**Only the sound changes:** edit `cues.json`, then the same command with `--sound-only`.

## Story recipe
- **0-2.5 s hook:** the hero in trouble in frame 1; the first line opens a contradiction.
- **The secret or the rule** by 8 s, shown rather than explained.
- **Things get bigger** three times. Someone with status enters like a star: low angle, one insert that proves it.
- **The turn** at about 55-60%: hard sound, music cuts out.
- **Feelings get an object** (a key, a shoe, a cup of tea) that comes back changed at the end.
- **Last beat:** a silent reaction, or an open question the viewer wants to answer in the comments.
- Short present-tense sentences of 3-9 words, in simple Gulf Arabic that Egypt, Morocco and Algeria follow. The narrator also speaks the other characters' lines.

## Engine cheat sheet
```js
const Q = require('../../library/arab.js');                       // everything
view(c, {x:960, y:540, z:1.1, ...hand}, c => { schoolGate(c, t); fig(c, 'haris', 760, 960, .62, pose); });
const cm = new Camera({x,y,z,yaw,pitch,roll,f}); S.corridor(c, cm, {blur}); place(c, cm, 'hero', {x,z}, pose, light);   // 3D set, metres
pose = {exp:'sad' | blend(a,b,k), yaw, pitch, tilt, bodyYaw, lean, bob, blink, blush, tear, lookX, lookY,
        armL:{hand:[x,y], pose:'rest|open|fist|point|grip|flat', bend, ang}, legL:{foot:[x,y], rot}, prop, front:{armR:'over'}}
```
- Units: feet at y = 0, up is negative. `yaw` turns the head (+ = screen right, PI = from behind); `bodyYaw` turns the body.
- Expressions: neutral sad worried shock smile soft smirk angry scared sly. `blend` between them over 0.2-0.4 s. Talking: `{...EXP.neutral, mo: voice*.7}`.
- `kf`, `ramp`, `kick` = keyframes, eased moves, springy settle. `walkFront(phase)`, `walkSide(distance, dir, stride)` = walks without sliding feet.
- **Change the hero** in `engine/character.js`, line `hero:` (skin, top, col, dk, lt, pants, hair, hairC, glasses).

## Quality list: do not deliver until all are true
- [ ] Right length, no black or frozen frames (`qc.py`).
- [ ] You looked at the rendered film as strips: `ffmpeg -i out/picture.mp4 -vf "fps=2,scale=240:-1,tile=8x8" -frames:v 1 strip.jpg`.
- [ ] Frame 1 shows the hero and would work as a thumbnail.
- [ ] No dark strip at an edge: a background drawn inside `view` must cover -480..2400 x -270..1350 (all ready places do).
- [ ] Characters look the same in every shot and match `assets/cast.jpg` or `projects/cast.md`.
- [ ] Hands hold what they hold, elbows point down, no hand or prop covers a face, feet do not slide.
- [ ] Every Arabic word is spelled right, joined, and reads right to left. Three dots stand at the left end.
- [ ] `mix.py` prints no warning.
