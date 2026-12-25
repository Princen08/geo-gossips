# What this user asked for

These are the user's own decisions, collected over several rounds of drafts. They beat the measurements in `style.md`.
Add a line here whenever the user corrects something, so the same correction is never needed twice.

## Voice, words, length

- The user records the voiceover. Never generate a voice, not even as a stand-in.
  Exception for the long Greenland video, approved on 24 December 2026 ("Perfect. Let's create full voiceover"): the open-source voice VoxCPM2, made with
  `scripts/voice/record.py` and cleaned with `scripts/voice/clean.sh`. Before it the user heard Kokoro ("AI generated, no emotions"), Svara and Piper. What they asked of the voice: male, emotional, a bit soft and smooth, no background noise. No ElevenLabs.
  Other videos go back to the user's recording unless they ask for this voice again. Transcribe it back with Whisper and redo misread sentences (numbers above all: 1953 came out as 1903); `scripts/voice/patch.ts` swaps one sentence without a new transcription.
  Exception, only when the user asks for it in that video: Sarvam AI (`.mcp.json`), voice `aditya`, `bulbul:v3`, pace 1.15, pitch 0.1, temperature 0.4 (chosen for Majuli).
  Generate two or three lines at a time and transcribe each piece back: given the whole script at once it skipped a line. Ask before using it for another video.
- Shorts: 45-60 seconds. A long video, only when asked: `format: 'wide'` (1920x1080), chapters, about 8 minutes. English, Hindi or Hinglish, as the topic asks.
- The first second makes people curious; the end answers the opening. No greeting, logo, intro or "subscribe".

## Time to read and look

The user found drafts too fast: labels vanished before they could be read and scenes before they could be seen.

- One camera move per beat, two at most, and the view rests at least 1 s after each.
- At most three names on a map at once.
- A label needs the time its words take to read, counted after the camera has nearly stopped. 
  **Never add pauses to the user's recording:** it plays exactly as sent, from the first word to the last (`autoHold` stays off). The picture follows the voice:
  fewer labels and camera moves, shorter words, a label that starts a word earlier or stays over the next sentence.
- Fix the `has ... s, needs ... s` warnings of `npm run check` that way. With a quick voice a few short labels may stay slightly under.

## Picture

- Satellite imagery only. No parchment, vintage or plain-colour maps. Dark moments are dimmed satellite.
- Map colours, brightness and contrast like the GeoGlobeTales screenshot the user sent: teal ocean, natural land, fairly dark.
- Close-ups from Esri World Imagery (`imagery: 'esri'`), with **no credit label in any scene**. The credit goes into the description: hand over `credits.txt`.
- A featured country shows its real flag inside its exact borders, terrain visible.
- Colours carry meaning: danger `#E62E2D`, subject `#FF6B00`, water or distance `#00E5FF`, nature or safe `#32D74B`, rival `#1E6BFF`, key figure `#FFD60A`.
  Warm beside cool for neighbours. Bright desert: `blend: 'multiply'`, 0.35-0.48. Disputed land: `hatch: true`. Other countries stay satellite, dimmed, never grey.
- With `opening: 'clouds'`, no borders before 2.5 s and no clouds after it.
- Everything readable stays in x 64-930, y 220-1320; captions at y 1366.

## Lettering

- GeoGlobeTales lettering: bold white, one yellow key word, letters popping in, lying on the map.
- No black outline around labels. No rounded badges or pills, for numbers least of all: a width is a white double arrow with yellow numbers along it,
  a depth is a big yellow number with a white unit and the second unit in brackets.
- No captions: new videos get `captions: false` (24 December 2026, said about the Greenland video). Only add them when the user asks; then without a box.

## Sound

- Effects come from the user's own library in `sounds/` (105 files), chosen by meaning. Cartoon sounds only under a joke.
- Map names appear with a dry click, like GeoGlobeTales (`tap`: one tick of 0.05 s, cut from the user's own click files). Not a bubble pop.
- The user confirmed that the sounds and music are licence free. Ask again only for files that are added later.
- Default music is the user's track `where-maps-end`; `tracing-latitude` is the alternative. The aim is GeoGlobeTales music: a dark, steady drone with almost no beat.
- New files: `npm run sounds -- <file or folder>`, `npm run music -- <file>`. Never lift sound from other people's videos.

## Working together

- Send the draft video as soon as it is ready and checked; the user should not have to ask.
- Say plainly what is a placeholder, what is estimated and what was only measured. You cannot hear: ask the user to judge sounds.
- Check every fact, border and number against a source. If sources disagree, say so or leave it out.

## Storyboard first
- "Create storyboard first": before rendering any new video, run `npm run storyboard -- <id>`, look at every frame, fix faults, send `out/<id>/storyboard.pdf` and wait for approval.
- Check the user's script for claims that are not strictly true and say so with the storyboard, before the voice is locked in.
- Bright desert: set `brightness: 0.78` so white and yellow lettering stands out.

## Sound effects like GeoGlobeTales
- "make sure sfx should sound like geoglobetales": measured in four of their videos, nearly every effect is a dry 25 ms click, about 13 dB under the voice, 7-15 per 10 s. Longer names click 2-4 times, 0.13 s apart. Whooshes are low and about 19 dB under the voice. One boom per video, at the turning point (`shake`).
- The engine does this by itself (`tap`, `whoosh`, `impact` = Map Click / Map Whoosh / Map Boom, shaped from the user's own files). Do not add sparkles, bells, sword slashes, typewriter, cartoon or water sounds, and no boom on coloured areas, unless the user asks.
- Send a sound sample with the storyboard.

## More GeoGlobeTales looks
- The user sent ten more of their Shorts and asked for the skill to follow them. What the stills showed is in `style.md`, "Ten more videos". The rules in this file still win where the two differ: no badges, no black outlines, no plain-colour maps.
- `board` (blueprint) is for objects and animals only. Every map stays satellite.

## Sharpness
- "text is very clear and high quality, while in our case it's not": lettering is Libre Franklin with a tight shadow. Do not go back to wide soft shadows.
- "highest possible resolution": offer `--4k` (2160x3840, 60 fps) for the final. Judge sharpness on the final file, not on a draft (540x960) or a copy sent through a chat app.
- Render a video only when the user asks for one. For changes to the skill, stills are enough.

## Pictures
- "update skill so that it will ask for images, objects it needed for video": list every photo, object and clip the video needs and ask for them with the script, before the storyboard. Steps in `SKILL.md`, "Pictures from the user".

## Voice
- Offer to rewrite a weak script: comparison with something Indian viewers know in the first line, one clear mystery, answer near the end, last line worth repeating.
- After transcribing, read the word times. A warning about words timed impossibly fast means Whisper lost its place.

## Movement and pictures (latest)

- Every animation and transition is very smooth: nothing starts, stops, appears or disappears with a jolt. Use the eases in `motion.ts` (`glide`, `snap`, `dive` for the camera, `soft` for fades, `leaving` for exits); never `linear` for something visible that comes or goes, no white flash into footage. `npm test` fails when a camera path jolts.
- Characters, boats, trees and objects are chibi cut-outs from the shared library, made by the user from our prompts, stored in the repo and reused in every video.
- Library figures and objects have no white sticker border; the dark outline is the edge. Prompts must say so.

## Typing and ratchet sounds
- Asked for in africa-rift: names of countries, plates and places type on with "Rapid Keyboard Typing" (`sfx: 'typing'`), lines being drawn run with "Rapid Mechanical Clicks" (`sfx: 'ratchet'`). Both stop when the letters or the line are done.
- Use them the same way in new videos. Numbers, sentences and coloured areas keep the dry click. When a flag and its name appear together, give the flag `sfx: false`; of two lines drawn at once, only one sounds.
- Land tearing apart (`breakaway`) sounds like crumpling paper ("Paper Crumple"). The engine does this by itself.

## Fire and smoke
- Drawn drops looked "like pills": fire, lava and smoke use the simulated frames in `public/fx/fire` (`eruption`, made by `scripts/fx/fire.py`), never drawn shapes.
- Library figures get no white border from the engine either.

## Flags with sacred text
- Saudi Arabia, Iraq, Iran, Afghanistan: no arrow, label or crack across the writing on the flag. Bring callouts in from the side.

## Skipping the gates
- monuments, 25 December 2026: "don't wait for my approval, go ahead with final video 1080p 60fps". Said for that video, after the storyboard was asked for. Other videos keep their gates unless the user says it again.
  Without gates the checking is ours: look at frames in the middle of every change, not only at rest, and at the finished file, before sending it.
- The seven monuments in `public/stickers/monuments` are drawn by code (`scripts/fx/monuments.ts`), because no pictures were sent. `npm run images -- monuments monuments/taj-mahal.png=/path` puts the user's own in place.
