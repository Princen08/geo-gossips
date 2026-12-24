# From sentence to picture

`src/core/types.ts` lists every option. `src/videos/style-demo.ts` shows the reference look in 12 seconds, `gallery.ts` and `techniques.ts` every technique, `lonar.ts` a full story.

| The sentence says | Show |
|---|---|
| "This is X" | `fill` (or `flag`) on the word, `label` on the word, camera already moving in |
| "X and Y" | two `fill`s, red and blue, two `label`s with `plate` |
| "right here", a small place | `callout` or `pin`, `radar` |
| "X is not a Y but a Z" | `label` with `swap: {word: 'Y', to: 'Z', after: 1.2}` |
| "N km apart", "N km wide" | `measure` (between two countries the reference uses a thin dashed line with km over mi): white double arrow with the real distance in yellow, km on one side, mi on the other |
| "as big as Z" | `lift`: a true-size copy flies there |
| "N deep", "N high" | `counter` with a white unit, second unit in `caption` |
| "N percent" | `split`, or `counter` with `suffix: '%'` |
| "they travelled", "trade" | `route` (`dashed` for sea or planned), camera follows |
| "the border moved" | `border` with `erase: true`, then a new `border` |
| "blocked", "impossible" | `x` on the route, `shake` |
| "thousands of...", density | `heatmap` or `swarm`, `grade: 'data'` |
| "underground", "how deep" | `card` with a component from `src/components/custom.tsx` |
| "in 1917" | `year` |
| "25 of the...", "most of them live here" | `crowd`: one disc each, `marked` turn red on the word in `mark`, land in `area` on the word in `fly`. `enter: 'past'` sends them past the lens first |
| "as tall as N of these" | `board`, then `stack`: copies beside a measuring line, `count` may be 1.9. Without `src` it draws people |
| a new chapter, disaster, "it all went up in smoke" | `smoke` in the beat that starts the new scene; once per video |
| the object matters, not the map | `blur`, then the `sticker` in the same beat. Everything that starts with or after the blur is sharp |
| a photo of an exact place | `footage`, `shape: 'card'`, `center` on the place, `dx`/`dy` for the picture: a white line joins them |
| "so high above", a valley, canyon, dam, bridge | `profile`: real `heights` in metres, `deck` for a bridge. `check` prints the drawn height, compare it with the text. Never invent the heights; say in `facts` where they come from |
| "but first", "now look at this", a change of stage | `slide: 'right'` on `board`, `page`, `profile` or full `footage`: it pushes in while the map keeps moving. Two in a row push each other |
| the hook | `label` in three short lines: `'World\'s\n**Highest**\nBridge'` with `glow: '#ff1030'`: lines step to the right, only the key word glows. On the dark map (`grade: 'data'`) for a threat |
| "in the middle of nowhere", one place in the dark | `light` on the place, with a `callout` |
| "the nearest neighbour is N km away", "alone in an area of" | `reach` with `to`: writes the real distance, then the empty disc sweeps round. Then `lift` a known country into it |
| "it is splitting apart", "it will drift away", land that becomes an island | `breakaway`: a GeoJSON piece of the real satellite ground turns clockwise around `pole` and sea fills the gap. Cut the shape from published plate or coast data and say it is not to scale. Example: `africa-rift.ts` |
| "volcanoes are active" | `eruption`: the library volcano on the real place with real simulated fire, smoke and sparks, and glowing streams. Put `shake` on the same word |
| "they sailed", "it was shipped" | `travel`: cut-out or `icon: 'ship'` along the course with a dashed trail; give way-points at sea, a great circle can cross land |
| "N people live here", "for each of them a sack of" | `gather`: up to 12 fall and pile up, the real number in `total` |
| "seven families", "all connected" | `network`, lines on the word in `link` |
| "in 1815", a jump into the past or back | `film` with the year, at the start of the new time. The map stays satellite |
| a portrait or old painting of a place | `footage`, `shape: 'pin'`, `center` |
| people decide, argue, meet | `scene`: photo of the place, cut-outs or drawn dolls, `lines` over the heads, `views` for close-ups. 10-20 s, once |
| "why is there no bridge" | `bridge` with `question`, later the same with `collapse` |
| "N m deep", "currents", "hard rock", "compared with" | `depth`: depth to scale, `currents`, `drill`, `compare` on their words |
| "earthquakes" | `quake` on real epicentres |
| a tunnel, road, pipeline with a length | `route` with `glow`, `spec` beside it |
| a strait, sea or river is the hero | `groundLabel` with `curve` and `glow` |
| "everything passes through here" | `flows`, `grade: 'data'` |
| "all this makes it too expensive" | `sum` |
| a face, an animal, "have you heard of" | `sticker` with `enter: 'rise'`, or `'past'` for something thrown at the viewer |
| "according to a study", an official number | `page`: the real report, `views` to travel over it, `marks` swiped on the spoken word. Real pages only, never a made-up report |
| the real place | `footage`, `shape: 'full'`, or a dive with `imagery: 'esri'` |
| wind, storm, dry, frozen | `weather`, or `fill` with `texture` |
| "this place", "known as X" | `ring`, the name beside it as a `callout` |
| "strange", "nobody knows why" on a border | `icons` with `question`, two or three along the line |
| "they feared", "refused", "closed" | `icons` with `stop` |
| "but that is wrong" | `icons` with `cross`, size 3, on the wrong place, map dimmed with `grade: 'data'` |
| an animal, object or tool, "twice the height of" | `board`, then `sticker`s on it (one, or two side by side), name and arrow |
| what people say | `bubble` over a `sticker` or a place |
| one country, then another, then a third | `fill` one colour each, name inside or below, camera pulls out to make room |
| "look at it the other way round" | `bearing: 180`: the map upside down, once, as a hook |
| two countries quarrel | `flagBuddy`, two to three seconds, once |

## Copyable beats

Count, mark, send home (real numbers only, with their source in `facts`):

```ts
{type: 'crowd', count: 25, text: '**25** most venomous snakes', srcs: ['snake-1.png', 'snake-2.png'], enter: 'past',
 marked: 20, mark: 'twenty', fly: 'live', area: 'australia', until: 'video'}
```

Leave at least a second between `mark` and `fly`, and another after `fly`, so each step is seen. Landing spots are spread at random inside the country: they show how many, not where.
Say so in `facts`, and use `icons` with real coordinates when the place matters. Ask the user for the cut-outs (`npm run images`); two to five different ones are enough, they repeat.
For `stack` the cut-out must be cropped tight, or the heights are wrong. Check the sum: count x height of one = the number shown.

Name a country while pulling out:

```ts
{say: 'But it is also the **largest** country here.', hero: 'the name rushes in',
 camera: [{at: 'also', center: [82, 19], zoom: 3, duration: 1.4}],
 elements: [{type: 'callout', text: '**LARGEST** country', sub: 'in South Asia', center: [79, 23], at: 'largest', dx: 60, dy: -430, size: 78}]}
```

Correct a word:

```ts
{type: 'label', text: 'Caspian Sea', center: [51, 42], glow: '#1E9BFF', swap: {word: 'Sea', to: 'Lake', after: 1.2}}
```

Two far places without a cut: pull out, then dive.

```ts
camera: [{at: 0, center: [20, 30], zoom: 2.2, duration: 1.1}, {at: 'Island', center: [-63.05, 18.07], zoom: 10.5, duration: 2.5, ease: 'dive'}]
```

Reasons one by one, then the bill:

```ts
{type: 'depth', slide: 'right', metres: 900, text: '900 m', sub: '(2,953 ft)', shores: ['Europe', 'Africa'], bridge: true,
 currents: 'currents', drill: 'rock', compare: {metres: 75, text: '75 m', sub: '(246 ft)', at: 'Compare', tunnel: true}}
```

Leave 1.5 s or more between its cues. `metres` and `text` must say the same; `check` compares them.
In a `scene` the dialogue is a joke unless a source has it: no invented quotes for real people, and say so in `facts`. A spoken line shown as text stays silent, or the user records it; never generate a voice.
`network` needs about 330 px on each side, so rest the camera with its place near the middle of the picture.

## Long widescreen videos

`src/videos/greenland.ts` is the model: 72 scenes in 9 chapters. It is generated from `drafts/greenland/scenes.ts.txt`; edit that file, then `python3 drafts/greenland/build.py`.

- `format: 'wide'` on the video: 1920x1080. Safe area x 96-1824, y 90-900, captions at y 985.
- Every map element is switched off outside its own time (`mapLayers.ts`), and the map draws once per frame, when all tiles are in (`MapStage.tsx`). Keep both: without them a long video needs eight times as long. New map elements must be fully invisible outside `from`-`to`.
- `chapter: 'Name'` on a beat starts a chapter; `check` writes `out/<id>/chapters.txt` for the YouTube description.
- `projection: 'globe'` or `'mercator'` on a beat holds from there on and bends over in 1.6 s. On the globe `zoom` is the size of the planet: 2.5-3 fills the height, whatever the latitude.
- `until: '+1'` keeps an element to the end of the next beat, `'+2'` one further.
- `flip: true` turns a ship or sled that travels left: library figures face right.
- Full-screen cards in `components/greenlandCards.tsx`: filled stadium, stacked towers, sea level, squeezed tunnel, survey people, steps, money bars, art with a "not to scale" note.
- Memory: about 8 frames per browser. `storyboard` splits them itself, and `--keep` draws only what is missing. Do not record a voice at the same time.

### The Earth of the past (`drift`)

`src/videos/india-island.ts` (built from `drafts/india-island/`) shows a globe on which the continents travel. It uses a published plate model, so it is not a drawing.

- `{type: 'drift', name: 'a', keys: [{age: 84, lat: -24, lon: 57, R: 900, flag: 0.6}, {at: 0, duration: 7, age: 66}]}`: `age` in million years, `R` the globe's radius in pixels, `flag`, `lava` and `margin` 0-1. A key holds what it does not name.
- Lettering that rides on a plate: `rides: 501` (India), 701 Africa, 802 Antarctica, 801 Australia, 702 Madagascar, 704 Seychelles, 201 South America, 0 = fixed to the globe.
- Cues may point ahead: `'1:word'` is that word in the next beat, `'2:'` the start of the one after.
- Clips are drawn before the storyboard: `prepare.py <model>` once, then `npx tsx scripts/drift/plan.ts <id>` and `render.py <id> <model>` (`--small` for the storyboard). After any change of timing run plan and render again; unchanged clips are kept.
- The model is `bundle_data/reconstruction/Z22` of the PyPI package `pybacktrack` (Zahirovic et al. 2022, EarthByte): credit it. Python packages: pygplates numpy numba pillow scipy pyshp cairosvg.
- `prepare.py <model> .cache/drift/now <land with ice shelves>` makes the picture for globes of today (age 0); render.py uses it by itself.
- Satellite photos of high snow mountains are washed out and have seams. `scripts/drift/everest.py` flies around Everest instead: real heights, computed snow, rock and light, shown as a full card (`Everest1`...). Labels stand 400 px above the centre, in the sky.
- A camera move to a far place goes into the beat before, under a full-screen card or globe: a jump of half a second fails `npm test`.

## Things that go wrong

- A label that ends in the middle of a phrase cannot be given more time. Write "wide, and about 150 metres deep" and end it at `until: 'and about'`.
- Cues must be words of the same beat, in the same spelling. `check` names the ones that are not.
- `until` defaults to the end of the beat. A fill that should stay needs `until: 'video'`.
- `center` is [longitude, latitude]. Swapped values land in the sea.
- A close-up needs a `regions` entry (free Sentinel-2, 10 m) or `imagery: 'esri'` (sharper). World imagery alone blurs above zoom 6.
- `size` is the size where the camera comes to rest; during the move the name is bigger or smaller.
- A move that ends after the video ends never shows its payoff. The last pull-back takes about 2 s: start it that much before the last word, or raise `tail`.
- Labels stay to the end of their beat. If the camera zooms on inside the beat, end them with `until`, or they get cut by the frame.
- At zoom 1-1.5 most of the frame is blue table. Use it for a second, for scale, not as a resting place.
