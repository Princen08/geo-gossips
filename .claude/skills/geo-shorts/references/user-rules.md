# What this user asked for

These are the user's own decisions, collected over several rounds of drafts. They beat the measurements in `style.md`.
Add a line here whenever the user corrects something, so the same correction is never needed twice.

## Voice, words, length

- The user records the voiceover. Never generate a voice, not even as a stand-in.
- 45-60 seconds, breaths included. English, Hindi or Hinglish, as the topic asks.
- The first second makes people curious; the end answers the opening. No greeting, logo, intro or "subscribe".

## Time to read and look

The user found drafts too fast: labels vanished before they could be read and scenes before they could be seen.

- One camera move per beat, two at most, and the view rests at least 1 s after each.
- At most three names on a map at once.
- A label needs the time its words take to read, counted after the camera has nearly stopped. The engine adds breaths at commas and
  full stops, in the recording too. It cannot do that in the middle of a phrase, so end labels at a comma or with the beat.
- Every `has ... s, needs ... s` warning of `npm run check` gets fixed, not explained away.

## Picture

- Satellite imagery, except for history: beats about the past use `grade: 'vintage'` (aged paper map) with a `timeline` slider. No plain-colour maps. Dark moments are dimmed satellite.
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
- No box behind captions.

## Sound

- Effects come from the user's own library in `sounds/` (105 files), chosen by meaning. Cartoon sounds only under a joke.
- Map names appear with a dry click, like GeoGlobeTales (`tap`: one tick of 0.05 s, cut from the user's own click files). Not a bubble pop.
- The user confirmed that the sounds and music are licence free. Ask again only for files that are added later.
- Default music is the user's track `where-maps-end`; `tracing-latitude` is the alternative. The aim is GeoGlobeTales music: a dark, steady drone with almost no beat.
- New files: `npm run sounds -- <file or folder>`, `npm run music -- <file>`. Never lift sound from other people's videos.

## Working together

- Chat with the user in English, even when the script or voice is Hindi.
- Save every image the user sends: original in `images/originals`, cleaned version in `public/stickers`, one line in `images/README.md`. Look there first before asking for or drawing an icon.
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
- Typing only on names of countries and places, never on every text: `typed: true` on the label plays Fast Keyboard Typing while letters appear, cut to the length of the word. The file called Rapid Keyboard Typing is slow and has gaps.
- The `timeline` slider ticks as the years pass and clicks into place (automatic).
- The video is exactly as long as the voiceover: `autoHold: false, tail: 0`. Do not add breaths or split the recording. Make labels readable by moving cues and shortening camera moves.
- Send a sound sample with the storyboard.

## Voice
- Offer to rewrite a weak script: comparison with something Indian viewers know in the first line, one clear mystery, answer near the end, last line worth repeating.
- After transcribing, read the word times. A warning about words timed impossibly fast means Whisper lost its place.
