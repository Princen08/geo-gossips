---
name: geo-shorts
description: Makes vertical satellite-map documentary Shorts in the GeoGlobeTales style, from topic to finished MP4, with Remotion, MapLibre and Whisper. One moving map camera, countries that flash white and fill with colour or their flag, bold names that pop in letter by letter and stick to the map, captions, sound effects and camera moves timed to the user's own recorded voiceover. Use it whenever the user wants a geography, border, country, ocean, history-on-a-map, "why does this country..." or "what if" video, a map animation, a YouTube Short, Reel or TikTok about a place, a script or storyboard for one, or wants to change, re-time, re-voice or render one, even if they never say "skill" or "GeoGlobeTales". Includes the cinematic-film skill for story, fact-checking and self-review.
---

# Geo Shorts

A map Short is one camera over one satellite map. The voice asks a question that sounds wrong, the map proves each
sentence the moment it is spoken, and the last line answers the first. The look here was measured from four
GeoGlobeTales videos (`references/style.md`). Copy the grammar, never their footage, music, wording or story.

The user records the voice. Do not generate one, unless `references/user-rules.md` lists an exception the user asked for: the project is built around their recording, and it re-times itself to it.

## Read when

| File | When |
|---|---|
| `references/user-rules.md` | First, every time: what this user has decided. It beats the other files |
| `references/story.md` | Before writing or editing any narration |
| `references/style.md` | Before choosing camera moves, colours, lettering or sound; when something looks "not like them" |
| `references/elements.md` | While writing the video file: which element shows which kind of sentence, and copyable beats |
| `cinematic-film/GUIDE.md` and its `references/story.md` | Before research: fact notes, one hero per line, hits on the word, the self-review list |

In a project that already has this skill in `.claude/skills/`, the cinematic guide is `.claude/skills/cinematic-film/SKILL.md`.
Its story and review rules apply here. Its own renderer (Skia boards) does not; `scripts/fetch_commons.py` is handy for licensed photos.

## Start

If the working folder has `src/core/MapStage.tsx`, the project exists: go to the workflow. Otherwise:

```bash
python3 <this skill>/scripts/start.py my-channel   # copies the engine
cd my-channel && npm install && npm run setup      # world imagery, sound library and music, once, one to five minutes
```

Needs Node 22+, ffmpeg, git, cmake and a C++ compiler (Whisper is compiled once). Hosts it downloads from:
registry.npmjs.org, github.com, raw.githubusercontent.com, huggingface.co, *.amazonaws.com, and services.arcgisonline.com for `imagery: 'esri'`.

## Workflow

Stop for the user's approval at each gate. A wrong fact or a dull hook costs a minute to fix in the table and an hour after rendering.

1. **Topic and facts.** Find the paradox. Write each claim with number, date and source. Drop what you cannot source.
2. **Script and beats.** `npm run new -- <id>`, then fill `src/videos/<id>.ts`: each beat has `say`, one `hero`, `camera`, `elements`. Cues are words from `say`.
3. **Check.** `npm run setup-video -- <id>`, `npm run check -- <id>`. Fix warnings, reading time above all, or tell the user why one stays. **Gate:** show `out/<id>/blueprint.md`.
4. **Ask for pictures.** See "Pictures from the user" below. Send the list together with the blueprint.
5. **Look.** `npm run stills -- <id>`, and stills in the middle of the big moves (`stills -- <id> 2.1,9.4`). Look at every one against the list below. **Gate:** show the sheet.
6. **Voice.** The user records the script (an AI voice only where `user-rules.md` allows it: `scripts/voice/record.py`, then `clean.sh`, then `transcribe ... --as-is` so its sound stays as approved). `npm run transcribe -- <id> <file>`. The recording is never stretched. If the voice is quick, use fewer labels and camera moves. Run check and stills again, because every time has moved.
7. **Draft.** `npm run render -- <id> --draft`. Measure it: `python3 <this skill>/scripts/measure.py out/<id>/<id>-draft.mp4` compares camera, pace and loudness with the reference. **Gate:** the user watches it. Changed only sounds or music? Add `--sound-only`: it keeps the picture and takes seconds.
8. **Final.** `npm run render -- <id> --4k` gives 2160x3840, 60 fps, the sharpest file (measured about 1.8 s per frame with `--shards=2`: a 55 s video takes over an hour). Without `--4k`: 1080x1920. If pieces fail with "Page crashed", memory ran out (a world view with many flags takes about 4 GB per shard): use `--shards=2 --resume`. Both -14 LUFS. Ask which one the user wants. Hand over `out/<id>/credits.txt` and remind the user to paste it into the description.

## More than the map

The two videos in "Blueprint of two full videos" (`references/style.md`) leave the map three to five times; C and D there spend a third of their time on one strong stage. Plan at least one other kind of scene per video
(`footage`, `page`, `profile`, `depth`, `scene`, `board`, or `blur` with a `sticker`), each for a reason, then come back to the map: it is home.
`check` warns when there is none, and when no lettering is complete by about 1 s. Do not add a scene only to silence the warning.

## Pictures from the user

First look in the library: `npm run library` (`references/library.md`). Ask only for what is not there.

The user wants to be asked for every photo, object or clip a video needs, instead of finding a gap or a weak substitute in the result.

1. While writing the beats, look for lines a real picture would make stronger: an animal, a person, a tool, a building, the place itself. Two to four per video; a map that already proves the line needs none.
2. Use them as `sticker`, `swap`, `crowd`, `stack`, `footage` or `page` with a clear file name, and describe each in `images` of the video file: `what` in plain words, `prompt` for an image generator, `real: true` when it shows a real person, event or place as proof.
3. `npm run images -- <id>` writes `out/<id>/images-needed.md` and puts marked placeholders in, so the storyboard already shows where each picture goes.
4. Send the request in the chat, in the user's language, numbered: what it shows, which scene, format, and the prompt if AI is fine. Say which are essential and what you will do without the others. For real places, first offer a free licensed photo from Wikimedia Commons (`cinematic-film/scripts/fetch_commons.py`), with its credit.
5. When files arrive, look at each one, then `npm run images -- <id> name.png=/path/to/file`. It checks transparency and size. If something is wrong, say what and ask again.
6. Redraw the storyboard for approval. Storyboard and draft work with placeholders; the final render stops until all are replaced. If the user has no picture, take the element out or use another one, with their agreement.

Never show an AI image as if it were a real photo, and never use a picture whose rights are unknown: ask.

## The style in ten lines

1. The first frame is already the story: map moving, voice at 0.1 s, no intro.
2. Flat satellite sheet, not a globe: teal ocean, natural land. Fully zoomed out it is a sheet with a white edge on a blue table.
3. The camera travels 2-3 times in 10 seconds, 1.1-1.3 s each, then rests at least 1 s so the place can be seen. While resting it keeps swaying gently.
4. Far apart places: pull out, slide, dive in. No cuts, so the viewer always knows where they are.
5. When a country is named, it flashes white, then its colour soaks in. Warm for the subject, blue for its rival.
6. Names are bold, upright, white. The one word that matters is yellow and bigger. Letters pop left to right.
7. Names belong to the map: they tilt and scale with it, and rush in huge during a pull-back.
8. Captions are small, white, 1-4 words, under the action. The map lettering does the shouting, and stays until it has been read. No outlines, no badges.
9. A soft whoosh peaks when the camera is fastest; a dry click lands on the word as a name appears. Two or three story moments get their own sound. Music is a quiet, dark bed without a beat.
10. Every number gets a familiar object: a three-storey building, a city, a country everyone knows.

## Check every still

- Can every label be read twice, slowly, before it leaves? More than three names at once? Remove some.
- Can you tell in one second what the shot is about? If two things compete, remove one.
- Is a name cut by the frame, under the captions (y 1320-1420) or in the right 150 px?
- Is the filled area the right one, islands included, and is the real terrain still visible through it?
- Does an empty corner show? The camera is past the map: move the centre or zoom in.
- Do neighbours have clearly different colours? Is any lettering black-outlined or boxed by accident?
- In the middle of a big move, is the place you are leaving or reaching still in the picture?

## Rules that hold when something conflicts

- What the user says now beats everything here. Then `references/user-rules.md`, then the measurements. Write new corrections into that file.
- Satellite imagery only: no parchment, no plain-colour maps. (The reference sometimes uses old paper maps; this user does not want them.) Dark moments use `grade: 'data'`.
- Boundaries come from Natural Earth or a GeoJSON file, flags from the flag set. Never draw either by hand or with an image model: viewers from that country notice at once.
- Esri tiles are streamed, not saved. The user wants no credit label in the scenes, so the credit Esri requires goes in the video description: always hand over `credits.txt`.
- State only what you checked. A draft without a voice has estimated timing; say so.
