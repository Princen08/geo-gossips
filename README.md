# Geo Shorts

Reusable Remotion project for cinematic map Shorts. You write a script and record it. Whisper finds when each word is
spoken, and captions, camera moves, flags, counters and sound effects land on those words.

Needs Node 22+, ffmpeg, git, cmake and a C++ compiler (Xcode tools, build-essential or Visual Studio Build Tools).

```bash
npm install
npm run setup                         # once: global satellite layer + sound kit
npm run setup-video -- lonar          # tiles, boundaries and flags for the sample
npm run studio                        # preview
```

## Make a video

```bash
npm run new -- my-video               # creates src/videos/my-video.ts
npm run setup-video -- my-video
npm run check -- my-video             # lint + full blueprint in out/my-video/blueprint.md
npm run stills -- my-video            # contact sheet, or: stills -- my-video 2.5,8
npm run images -- my-video            # which photos and objects to send; add one with  photo.png=/path/to/file
npm run transcribe -- my-video ~/voice.m4a
npm run render -- my-video --draft    # 540x960, 30 fps
npm run render -- my-video            # 1080x1920, 60 fps, -14 LUFS
npm run render -- my-video --4k       # 2160x3840, 60 fps, sharpest, much slower
```

Before you record, timing is estimated from the script, so you can animate first. After `transcribe`, the same file follows your voice.
If you change `say`, transcribe again.

## A beat

```ts
{
  say: 'We are in **India**. [pause 0.3s] And this border is strange.',   // **emphasis**, pauses
  hero: 'India in its flag',
  camera: [{at: 'India', center: [80, 22], zoom: 4, pitch: 10, duration: 2.4}],
  elements: [{type: 'flag', area: 'india', iso2: 'in', at: 'India', until: 'border'}],   // cues are spoken words or seconds
}
```

On the map (`groundLabel` has land, water and mountain lettering, and can curve): `fill` `border` (also `erase`) `flag` `spotlight` `route` `circle` `lift` (true-size comparison) `groundLabel` `split` `heatmap`.
On screen: `hook` `label` `pin` `callout` `radar` `measure` `sticker` `counter` `year` `x` `shake` `card` `swarm` `icons`
`laser` `crowd` `stack` `smoke` `blur` `profile` `light` `reach` `travel` `gather` `network` `flows` `quake` `bridge` `spec` `sum` `depth` `scene` `film` `footage` `page` `flagBuddy` `weather` `swap`. See them all in the `gallery` and `techniques` videos.
Each one brings its own sound; `sfx: false` mutes it, `sfx: 'glass-shatter'` plays any role or library file. Stickers are transparent PNGs in `public/stickers`.

Map names: `label` and `callout`. `**word**` turns yellow, `swap` strikes a word out and replaces it, `plate` makes a name tag.
Countries flash white and fill with colour by themselves. `src/videos/style-demo.ts` shows the whole look in 12 seconds.

## The skill

`.claude/skills/geo-shorts` teaches Claude to make these videos: measured style, story shape, workflow, review list. It works with
`.claude/skills/cinematic-film` (by Moh4696, MIT). `npm run skill` packs both with this engine into `out/geo-shorts.skill`, to install elsewhere.

## Whisper

Runs locally. English uses `small.en`; Hindi and Hinglish (`language: 'hi'`) use `large-v3-turbo` (1.6 GB, downloaded once).
Choose another with `--model medium.en`. Captions always show your spelling: Whisper only supplies timing, and a Hinglish
script in Roman letters is matched to Whisper's Devanagari by sound.

## Imagery and credits

| `imagery` | Source | Notes |
|---|---|---|
| `'local'` (default) | NASA Blue Marble, ESA WorldCover Sentinel-2 (10 m) | On disk, offline. Declare close-ups in `regions`. |
| `'esri'` | Esri World Imagery (often below 1 m) | Streamed while rendering, never saved. Nothing is drawn on the picture; the credit is in `credits.txt`. |

Every render writes `out/<id>/credits.txt`. Paste it into the video description. Esri's terms require its credit and forbid harvesting tiles. We found no Esri statement covering monetised video, so check with Esri
before you rely on it commercially. Put these in the video description:

- Local imagery: "NASA Blue Marble. ESA WorldCover 2021, contains modified Copernicus Sentinel data (2021), CC BY 4.0."
- Both: "Terrain: Mapzen/Tilezen terrain tiles (SRTM, GMTED2010, ETOPO1). Boundaries: Natural Earth."

`worldview: 'ind'` draws India's official boundary, `'default'` the de-facto lines.

Sound effects come from `sounds/`. Drop new files there (or `npm run sounds -- <file or folder>`), run `npm run sounds`,
and they are trimmed, levelled and measured. `src/core/soundRoles.ts` says which event plays which files; several files take turns.
The loudest moment of a sound lands on the word, or on the camera's fastest frame.

Music: `npm run music -- <file>`, then `music: 'music/<name>.wav'` in the video (or `false`). The default is `where-maps-end`.
Changed only sounds or music? `npm run render -- <id> --draft --sound-only` keeps the finished picture and takes seconds.

## Servers without a GPU

`REMOTION_GL=swangle` uses software WebGL (slow); add `--shards=4` to use all cores. `REMOTION_BROWSER=/path/to/chrome-headless-shell` uses an installed browser.
Behind a proxy, set `NODE_USE_ENV_PROXY=1`. Remotion needs a paid licence for companies with more than three people: https://remotion.dev/license
