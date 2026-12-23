# Style, measured

Four GeoGlobeTales Shorts were analysed frame by frame (camera tracking, colour sampling, voice/music separation, word timing).
Numbers are medians or ranges over all four. The analysis measured the sound; nobody listened to it, so words like "calm" are inferred from pitch and level.

Contents: Camera, Colour, Territories, Lettering, Captions, Sound, Ten more videos, Blueprint of two full videos, Blueprint of two more (C, D), What was not copied

## Camera

| | Reference | In the engine |
|---|---|---|
| Travels | 3.1-3.6 per 10 s, 28-37% of the time | one `camera` move per beat, two at most: this user wants more time to look (about 2-3 per 10 s) |
| Duration | half are 0.6-1.3 s | `duration: 1.1` to `1.4`, then at least 1 s of rest |
| Zoom change | half are 0.4-2.2 levels | |
| Big dive (world to city) | 9-12 levels in 2.4-2.6 s, fastest at 30% | `ease: 'dive'`, `duration: 2.5` |
| Pull-back | 4-6 levels in 1.5-2.3 s | |
| Speed curve | smooth, fastest at 42% of the move | `ease: 'glide'` (default) |
| Between moves | turns 2.6-3.8 degrees a second, creeps in or out | automatic, `sway: 1` |
| Hard cuts | 0-3 per video | none; use `footage` with `shape: 'full'` for one flash cut |

Move on the word before the place name, so the camera arrives as the name is spoken. Change direction from move to move.
Tilt is slight (0-20 degrees); tilt more only at mountains and craters. Before a precise size comparison use pitch 0 and `sway: 0.3`.

## Colour

| Role | Value |
|---|---|
| Deep ocean / shelf | `#033c4e`-`#0a3e4e` / `#296c78`-`#2e798a` |
| Forest / tan / sand | `#3e4c24` / `#92825b`-`#a38a66` / `#d1b28b`-`#eed0ab` |
| Snow | `#f9f8f7` |
| Table under the sheet | `#1a4d86` with faint grid |
| Subject country | red `#D2362A` (or orange `#FF6B00`), terrain visible |
| Second country | blue `#1E6BFF` |
| Subject water | `#068aea`-`#2aaeea` with a glow |
| Emphasis lettering | yellow `#FFF200` |
| Danger | `#d20606` |

Pictures are fairly dark (mean brightness 77-118 of 255 per video) so that white and yellow lettering glows. Do not brighten the map to "improve" it.
The user's colour meanings: danger `#E62E2D`, subject `#FF6B00`, water or distance `#00E5FF`, nature `#32D74B`, rival `#1E6BFF`, key figure `#FFD60A`.
Neighbours pair warm with cool. On bright desert use `blend: 'multiply'` with opacity 0.35-0.48. Disputed or buffer land gets `hatch: true`.
Everything not in the story stays plain satellite, dimmed with `spotlight` if needed, never grey.

## Territories

White flash for about 0.2 s, then the colour soaks in over about 0.7 s, with a thin white edge. The camera is usually pulling out while it happens.
`fill` does this by itself. A first mention of a country can use its real flag (`flag`), which is this user's signature. One area at a time: name, light up, move on.

## Lettering

- Heavy upright Franklin (engine: Libre Franklin 800/900, set tight), white, no outline. The shadow is **tight and close** (about 3% of the letter height): a wide soft shadow makes the same letters look blurred. First letters capital, not all capitals. One key word or number in yellow, about 15% bigger: `'**LARGEST** country'`.
- Letters grow from nothing, left to right, about 35 ms apart, each about 0.2 s.
- Fixed to the map: it tilts and scales with the camera. A name revealed in a pull-back starts huge and shrinks into place.
- Water names may have a blue `glow`. Italic only for things of the past (an ancient sea, an empire). Serif (`year`) for dates.
- Variants: solid name `plate` in the country's colour; red strike-through that swaps a word (`swap`); thick curved arrow (`callout`).
- No rounded badges anywhere. Numbers are lettering too, yellow with white units:
  - a length is a thick white double arrow on the map, `1200 km` in yellow running along one side and `745 mi` along the other (`measure`);
  - a depth or height is `3,363 ft` with `(1,025 m)` smaller below it, beside a white line (`counter` with `caption: '(1,025 m)'`);
  - a share is `**20%** of Earth's` with a smaller second line; a crowd is a yellow number over a ring of white figures.
  - One of the four videos uses small dark icon tags for casualty figures. That is the only box.
- Every name stays long enough to read after its letters land (`readingTime` in `core/timeline.ts`), and starts when the camera has nearly stopped. This user found faster drafts too rushed.
- One name at a time, gone when the camera leaves.

## Captions

White, about 41-49 px at 1080 wide (engine: 46), 1-5 words, at 71% of the height, fade in 2-3 frames, no box, no bounce.
Three of the four videos keep every word white; one turns the spoken word yellow. `captionHighlight`: `'emphasis'` (default, asked for by the user's brief), `'spoken'` or `'none'`.
The user's written brief says 52-60 px. 46 was chosen from the measurement; change it in `src/components/Captions.tsx` if they want the brief.

## Sound

| | Reference | In the engine |
|---|---|---|
| Whole mix | -14.3 to -14.7 LUFS | -14 LUFS, peak -1 dBTP |
| Music and effects under the voice | about 22 dB lower | bed -19 dB, 3 dB further down under speech |
| Music | sustained, low (most energy under 120 Hz), A minor, almost no beat | `music/where-maps-end.wav` (the user's track, equalised towards the reference); add others with `npm run music` |
| Effects | about one a second, almost all dry clicks | automatic, one family of sounds |
| Whoosh | mostly under 150 Hz, about 19 dB under the voice, peak at top camera speed | `whoosh`, aligned by the timeline |
| Name, flag, colour, icon | dry click, 0.025 s, 0.35-6 kHz, 13 dB under the voice; runs of 2-4 for longer names | `tap` |
| Big hit | deep rumble, one or two per video, at the disaster or reveal | `shake` or `sfx: 'thud'` |

The engine picks real recordings per event from `sounds/` (roles in `src/core/soundRoles.ts`). Add files with `npm run sounds -- <folder>`.
Leave the sounds to the engine. A deliberate `sfx:` from `src/core/soundCatalog.ts` is for one special moment, if the user wants it.

Weather and water scenes have a soft wind or water bed. The user's first brief asked for a 110-125 BPM marimba groove; later they chose dark ambient tracks to match the reference, so follow that.
Music prompt that worked: instrumental dark ambient documentary underscore, sustained sub-bass drone in A minor, warm low pads, airy shimmer, beatless, steady energy, room in the midrange for a narrator.

## Ten more videos, from stills

Three full-size stills each of ten later GeoGlobeTales Shorts (bridge, New York, penguins, Spain, Everest, Australia, upstate New York, UK weather, Brazil, dingo fence).
Only stills: YouTube would not play the videos to us. They say nothing about camera speed, letter timing or sound; for those the four measured videos above still count.

What they confirm
- Satellite with teal sea (`#13505a`-`#396f6b` near land, `#053543`-`#174d57` deep) in seven of ten. Mean brightness 54-116 on map stills: dark enough for white names.
- One flat strong colour per country, relief showing through, thin white edge: red `#d21322`, orange `#d27537`-`#cd7a10`, blue `#2d63cb`-`#2a83a5`, green `#57bb13`, purple `#8915d0`. Two to four colours at once at most.
- Names large, heavy, white, lying tilted on the map, no outline. Yellow is for the thing being pointed at (name, ring, arrow, question marks).
- Caption in the same place in all thirty stills, small, white, no box, one to four words.

What they add
- **The map is one of several stages.** Animals, objects and comparisons move to a blue blueprint table (`board`, `#0f5492` with a white grid). In the engine: `board` under `sticker`s.
- **Point by hand:** a loose double yellow ellipse (`ring`), a thin curved yellow arrow from the name, fat white arrows on an edge.
- **Repeat an icon to show amount or mood:** ninety pins for ninety bridges, stop hands on boroughs, camping signs over empty land, question marks along a border.
- **Real footage and photos full screen** for the bridge, the bird, a statistics sheet with the lines highlighted in yellow (`footage`, `shape: 'full'`).
- **A joke with a face:** country with angry eyes and a cartoon hand, a little man with an umbrella. Two or three seconds.
- **The wrong answer gets a big red cross** over a darkened globe, then the right answer.
- **Glow means "this one":** a bright yellow edge with a halo on the country in question (`border` over `fill`).
- **Turn the world:** Australia upside down as an opening picture.

Seen, but against this user's rules, so do not use: coloured name plates and rounded boxes (New York, UK weather), black country outlines and old plain-colour maps (Brazil), a sand-coloured relief map.

## Blueprint of two full videos

A: highest bridge (70 s, the file had **no sound**). B: dangerous Australia (83 s, with sound). Both 30 fps. Cuts, camera, brightness and sound measured; the rest read from frames.
Use this to plan a new topic; the user's rules win where they differ.

**Look.** Dark satellite, teal sea, one saturated country colour with a thin white edge, white lettering, yellow for the pointed-at thing. Mean brightness 115 (A), 98 (B). Mood: curious, slightly ominous, then a joke.
Before a threat the whole map darkens and one word gets a red halo (`grade: 'data'`, `label` with `glow`).

**Stages.** The map is home; the video leaves it for a reason and returns.
| Stage | Share, use | Engine |
|---|---|---|
| Satellite map | most of A, first 52 s of B | default |
| Real footage, full screen | A 38-56 s, a new shot about every 1.9 s | `footage`, `shape: 'full'` |
| Cut-out object over the blurred map | B, 27-31 s | `blur` and `sticker` |
| Flat side-view diagram, two known objects stacked for scale | A 56-63 s | `profile`, or `board` with `stack` |
| Source document, tilted, words marked in yellow-orange as they are spoken | B from 52 s to the end | `page` |

**Frame.** Lettering in the upper third (y 15-40%), subject in the middle (35-65%), caption at 71%, nothing below it. No hook banner: the hook is lettering on the map in the first second. Wide shot for context, close-up for the object, pull-back for the total.

**Type.** Three staggered lines, tilted with the map, key word bigger or haloed; hook complete at about 0.8 s. Captions: white Roboto, 1-5 words, one line, fade in 4-5 frames, whole phrase at once, no karaoke, no highlight. A label leaves the way it came, letters shrinking (automatic).

**Pace.**
| | A | B |
|---|---|---|
| Hard cuts | about 15, ten of them inside the footage block | 3 |
| Camera travels per 10 s | 2.9 | 3.3 |
| Time travelling | 34% | 24% |
| Typical travel, fastest point | 0.9 s, 42% | 0.6 s, 43% |
So average shot length says little: B is almost one shot. What counts is a new thing every 2-3 s: a name, a fill, a ring, a travel, an icon crowd, a change of stage.

**Transitions.** Map to map: travel, never a cut. Stage to stage: the next picture slides over from the side while the camera keeps moving (`slide`), or objects fly past the lens and shrink into a grid (B 9 s: `crowd`, `enter: 'past'`), or a close-up rises from below (B 27 s: `sticker`, `enter: 'rise'`), or smoke covers the frame (B 40 s: `smoke`). Cuts only between real shots.

**Crowds.** Amount is shown by repeating an icon (25 snakes, 30 spiders, 90 dots); the ones that matter turn red, then all fly to the country (`crowd`). One icon shape per kind.

**Sound (B only, voice removed by software, nobody listened).** Music: drone, 64% of the energy under 120 Hz, no measurable beat, about 19 dB under the voice, quieter in the document part. 48 effects, 5.8 per 10 s, median 18 dB under the voice.
| When | What was measured |
|---|---|
| first 2 s, objects popping in | six clicks, the densest spot of the video |
| names, icons, numbers | dry click on the pop, runs of 2-5 |
| snake grid flies in (8.8 s), smoke (40.2 s) | the only low booms |
| match lands (37.9 s), red fill (47.0 s) | loud bright hit, 2-4 dB under the voice |
| big close-up (27.2 s) | short mid-range hit as it stops |
| document part | almost silent: four or five faint swishes and clicks in 30 s |
No long riser was found.

**Not for this user:** the plain white street map (A 9-15 s), yellow boxes behind words (A 29 s), lengths over 60 s, facts taken from these videos without checking.

The user asked for smoother movement than the references: least-jerk curves, softer exits (0.27 s), slides of 0.67 s, no flash cuts.

## Blueprint of two more (C, D)

C: the most remote island (85 s). D: no bridge between Europe and Africa (60 s). Both 30 fps with sound. Cuts, camera, brightness and sound measured; the rest read from frames. The user's rules win where they differ.

**Look.** Same dark satellite and white lettering as A and B. Mean brightness 81 (C), 86 (D). C goes very dark (25-47) around the island, so the green island is the only bright thing. D changes light on purpose: night-dark map, then a pale diagram, then satellite again. Mood: C curious, warm, funny; D engineer's puzzle.
Country fills are strong and light (orange beside sky blue), with the name in a darker tone of the same colour. Halo colours carry the topic: teal for the strait, red for the verdict.

**Stages.**
| Stage | Where | Engine |
|---|---|---|
| World, dark except one circle | C 1-2.5 s | `light` |
| Distance to the neighbour, then the empty disc sweeps round | C 8-13 s | `reach` |
| Real outline laid into the disc for scale | C 13-15 s | `lift` |
| Film strip with the year | C 19.7-21 s | `film` |
| Photo in a map pin, dashed course, ship | C 24-34 s, 61-67 s | `footage` `shape: 'pin'`, `travel` |
| Characters on a photo of the place, close-ups of single faces, short dialogue | C 35-60 s, 30% of the video | `scene` |
| Things and people falling onto the island, number counting up | C 5.5-7 s, 68-75 s | `gather` |
| Names around the island, joined by glowing lines | C 77-83 s | `network` |
| Imagined bridge with "?", later it crumbles | D 2-5 s, 50-53 s | `bridge` |
| Name in the water along its shape, neon halo | D 8-10 s | `groundLabel` with `curve`, `glow` |
| Tunnel or road as a neon line, thin bent line with name and length | D 14-22 s | `route` with `glow`, `spec` |
| Streams through one point on a black map | D 24-27 s | `flows`, `grade: 'data'` |
| Cut through the strait: depth, piers, currents, drill, then split screen with the other tunnel at the same scale | D 27-46 s, 32% of the video | `depth` |
| Shock rings | D 47-50 s | `quake` |
| Reasons in discs = $ | D 55-58 s | `sum` |
| Verdict in huge lettering shrinking into place, camera pulls out to the opening view | D 58-60 s | `label` with `glow` |

**Frame.** Subject at 40-55% of the height, lettering above it, caption at 71%. In the acted scene heads stand at 45-50%, speech right above the head with a short stem, no bubble. Split screen: vertical yellow line in the middle, both halves at one scale.

**Type.** Names bold white; C uses a brush script for names of the past and places: this user keeps the Franklin. Captions: C 1-5 words, D up to 6; white, one line, whole phrase, fade of 3-5 frames, no highlight.

**Pace.**
| | C | D |
|---|---|---|
| Hard cuts | 2, plus the film strip | 3 |
| Average shot | about 21-28 s | 15 s |
| Camera travels per 10 s | 3.6 | 2.5 |
| Typical travel, fastest point | 0.6 s, 43% | 1.8 s, 44% |
| Time travelling | 31% | 43% |
D shows that long, slow travels work too, which suits this user. Something new still comes every 1.5-3 s. Pattern interrupts: hand reaching in (C 2.4 s), cartoon punch (C 23.5 s), animal flying past the lens (C 83.7 s), whole look changing (D 24, 27, 46 s).

**Sound (voice removed by software, nobody listened).** Music: low drone, 79% (C) and 90% (D) of the energy under 120 Hz, no clear beat, 13-14 dB under the voice including effects.
| | C | D |
|---|---|---|
| Effects per 10 s | 10.5 | 11.3 |
| Median level under the voice | 17 dB | 19 dB |
| Typical effect | 25 ms rise, 80 ms fall | 15 ms rise, 55 ms fall |
| Runs of clicks | names flying out (77.8-78.6 s), figures (70.5-71.3 s) | piers rising (28.3-30.3 s, low knocks) |
| Loud moments | film strip (bright rattle, 7-10 dB under the voice), punch (23.5 s), sacks landing (68.4 s, four low thuds, the loudest) | bridge deck in the current (33.9 s), quake and collapse (50.3, 51.3 s) |
| Quiet | acted scene: soft pops and air only | comparison (41-46 s) |
No long riser was found in either.

**Not for this user:** the flat vintage map of C (21-34 s; tell the past on satellite after a `film` jump), yellow box behind the number, brush script, 85 s.

## What was not copied

Their recordings, music, drawings and scripts. Old paper maps and plain-colour maps (this user rules them out). Runtimes over 60 s.
