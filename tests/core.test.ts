import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import {GROUPS, allNames, single} from '../scripts/lib/libraryItems.ts';
import {keyed, split, unborder} from '../scripts/lib/sheet.ts';
import {fingerprint, imagesOf, markerOf} from '../scripts/lib/images.ts';
import {alignScript, key, settleWords} from '../src/core/align.ts';
import {buildTimeline, parseSay, scriptWords} from '../src/core/timeline.ts';
import {EASE, cameraAt} from '../src/core/motion.ts';
import {distanceKm, offset, pointsInside, relocate, slice} from '../src/core/geo.ts';
import {videos} from '../src/videos/index.ts';
import {SOUNDS} from '../src/core/soundCatalog.ts';
import {ROLES, pickSound} from '../src/core/soundRoles.ts';

test('a picture is ready only when the placeholder has been replaced', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'images-')), file = path.join(dir, 'stickers/bird.png');
  const v = {...videos[0], images: {'bird.png': {what: 'a bird'}}, beats: [{say: 'a', hero: 'b', elements: [{type: 'sticker' as const, src: 'bird.png', width: 400}]}, {say: 'c', hero: 'd', elements: [{type: 'sticker' as const, src: 'bird.png', width: 600}]}]};
  const state = () => imagesOf(v, dir)[0].state;
  assert.equal(state(), 'missing');
  fs.mkdirSync(path.dirname(file)); fs.writeFileSync(file, 'grey box'); fs.writeFileSync(markerOf(file), fingerprint(file));
  assert.equal(state(), 'placeholder');
  fs.writeFileSync(file, 'real bird');
  assert.equal(state(), 'ready');
  const [x] = imagesOf(v, dir);
  assert.deepEqual([x.beats, x.minWidth, x.what], [[1, 2], 720, 'a bird']);
  fs.rmSync(dir, {recursive: true});
});

const heard = (s: string) => s.split(' ').map((text, i) => ({text, startMs: i * 400, endMs: i * 400 + 300}));

test('emphasis, pauses and trailing punctuation are parsed', () => {
  const t = parseSay('It is **very big**. [pause 0.3s] Yes');
  assert.deepEqual(t.map((x) => [x.text, x.emph, x.pauseAfter]), [['It', false, 0], ['is', false, 0], ['very', true, 0], ['big.', true, 0.3], ['Yes', false, 0]]);
});

test('script spelling wins, timing comes from the voice', () => {
  const {words, matched} = alignScript('Lonar crater is in Maharashtra.'.split(' '), heard('Loner crater is in Maharashtra'));
  assert.equal(matched, 5);
  assert.deepEqual(words.map((w) => w.text), ['Lonar', 'crater', 'is', 'in', 'Maharashtra.']);
  assert.equal(words[4].startMs, 1600);
});

test('missed and extra words do not shift the rest', () => {
  const {words} = alignScript('the lake is both salty and alkaline'.split(' '), heard('um the lake both salty and alkaline'));
  assert.equal(words[6].startMs, 2400);
  assert.ok(words.every((w, i) => i === 0 || w.startMs >= words[i - 1].startMs));
});

test('Roman Hinglish matches Devanagari', () => {
  assert.equal(key('भारत').replace(/a/g, ''), key('Bharat').replace(/a/g, ''));
  const {matched} = alignScript('yeh jheel bharat mein hai'.split(' '), heard('यह झील भारत में है'));
  assert.ok(matched >= 4, `matched ${matched}`);
});

test('the voiceover drives beats and cues', () => {
  const v = videos[0], words = scriptWords(v).map((text, i) => ({text, startMs: 200 + i * 500, endMs: 600 + i * 500}));
  const t = buildTimeline(v, {audio: 'a.wav', durationMs: words.at(-1)!.endMs, words});
  assert.equal(t.beats[1].words[0].from, t.beats[1].from + 7);
  const flag = t.elements.find((e) => e.el.type === 'flag')!;
  assert.ok(t.beats[2].words.some((w) => w.from === flag.from));
});

test('camera path has no jumps', () => {
  const v = videos[0], t = buildTimeline(v, null);
  for (let f = 1; f < t.frames; f++) {
    const [a, b] = [cameraAt(f - 1, v, t), cameraAt(f, v, t)];
    assert.ok(Math.abs(a.zoom - b.zoom) < 0.35 && Math.abs(a.pitch - b.pitch) < 2 && Math.abs(a.bearing - b.bearing) < 3, `jump at frame ${f}`);
  }
});

test('geodesy: distances and relocated shapes keep their true size', () => {
  assert.ok(Math.abs(distanceKm([72.8777, 19.076], [77.209, 28.6139]) - 1150) < 15);
  assert.ok(Math.abs(distanceKm([0, 0], offset([0, 0], 500, 1)) - 500) < 0.01);
  const box = {type: 'MultiPolygon' as const, coordinates: [[[[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]]]]};
  const moved = relocate(box, [1, 1], [60, 55]).coordinates[0][0];
  assert.ok(Math.abs(distanceKm(moved[0], [60, 55]) - distanceKm([0, 0], [1, 1])) < 0.01);
  const half = slice([[0, 0], [2, 0]], 0, 0.5);
  assert.ok(Math.abs(half.at(-1)![0] - 1) < 1e-6);
});

test('every sound exists and lands on its cue', () => {
  for (const v of videos) {
    const t = buildTimeline(v, null);
    for (const s of t.sfx) assert.ok(s.at >= 0 && s.skip >= 0 && s.length > 0 && s.volume <= 1, `${v.id}: ${s.name}`);
  }
  for (const [name, r] of Object.entries(ROLES)) for (const f of r.use) assert.ok(SOUNDS[f], `${name}: ${f} is not in the library`);
  assert.throws(() => pickSound('no-such-sound', 0));
});

test('breaths: a fast voice is split only in silence, no word is lost, labels get their time', () => {
  const v = videos[0], ms = 230;
  const words = scriptWords(v).map((text, i) => ({text, startMs: 100 + i * ms, endMs: 100 + i * ms + 190}));
  const t = buildTimeline(v, {audio: 'a.wav', durationMs: words.at(-1)!.endMs + 300, words});
  assert.ok(t.held > 3 && t.voice.length > 3);
  t.voice.slice(1).forEach((b, i) => {
    const a = t.voice[i];
    assert.equal(a.skip + a.length, b.skip); // nothing dropped, nothing repeated
    assert.ok(b.at >= a.at + a.length);
  });
  t.beats.flatMap((b) => b.words).forEach((w, i) => {
    const take = t.voice.find((x) => w.from >= x.at && w.to <= x.at + x.length);
    assert.ok(take, `"${w.text}" is cut`);
    assert.ok(Math.abs(w.from - take.at + take.skip - (words[i].startMs / 1000) * t.fps) <= 1, `"${w.text}" is out of sync`);
  });
});

test('a crowd lands on land, spread out, the same way every time', () => {
  const square = (x: number, y: number, r: number) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r], [x - r, y - r]];
  const g = {type: 'MultiPolygon' as const, coordinates: [[square(0, 0, 10), square(0, 0, 4)], [square(40, 0, 1)]]};
  const p = pointsInside(g, 30, 'a');
  assert.equal(p.length, 30);
  for (const [x, y] of p) assert.ok(Math.max(Math.abs(x), Math.abs(y)) <= 10 && Math.max(Math.abs(x), Math.abs(y)) >= 4, `${x},${y}`);
  assert.deepEqual(p, pointsInside(g, 30, 'a'));
});

test('smoke covers exactly at the scene change, a crowd turns on its words', () => {
  const v = {...videos[0], beats: [{say: 'one two three four five six.', hero: 'a', elements: [{type: 'crowd' as const, count: 9, marked: 3, mark: 'three', fly: 'five', area: 'x'}]}, {say: 'seven eight nine.', hero: 'b', elements: [{type: 'smoke' as const}]}]};
  const t = buildTimeline(v, null), [crowd, smoke] = t.elements, [one, two] = t.beats;
  assert.deepEqual(crowd.cues, {mark: one.words[2].from, fly: one.words[4].from});
  assert.equal(smoke.full, two.from);
  assert.ok(smoke.from < two.from && smoke.to > two.from);
});

test('new stages: cues turn into frames, film hides the cut on its word, every picture is asked for', () => {
  const v = videos.find((x) => x.id === 'techniques')!, t = buildTimeline(v, null);
  const get = (type: string) => t.elements.find((e) => e.el.type === type)!;
  const depth = get('depth').cues!, film = get('film'), scene = get('scene').cues!;
  assert.ok(depth.currents < depth.drill && depth.drill < depth.compare && depth.compare < get('depth').to);
  assert.ok(film.from < film.full! && film.full! < film.to);
  assert.ok(scene.line0 < scene.line1 && scene.actor1 > scene.actor0);
  assert.ok(get('network').cues!.link < t.frames && get('bridge').cues!.collapse < t.frames);
  const asked = imagesOf({...v, beats: [{say: 'x', hero: 'x', elements: [
    {type: 'scene', src: 'shore.jpg', actors: [{src: 'anna.png', x: 1}, {x: 2}]}, {type: 'travel', points: [[0, 0], [1, 1]], src: 'boat.png'}, {type: 'gather', center: [0, 0], count: 2, src: 'sack.png'}]}]}).map((x) => `${x.name}:${x.cutout}`);
  assert.deepEqual(asked, ['shore.jpg:false', 'anna.png:true', 'boat.png:true', 'sack.png:true']);
});

test('movement is smooth: no jolt in any camera path, also when a move starts before the last one ends', () => {
  const jolt = (v: (typeof videos)[number], t: ReturnType<typeof buildTimeline>) => {
    let worst = 0, last: number[] | null = null;
    for (let f = 1; f < t.frames; f++) {
      const a = cameraAt(f - 1, v, t), b = cameraAt(f, v, t), k = (512 * 2 ** b.zoom) / 360, turn = (Math.PI / 180) * 960;
      const speed = [(b.center[0] - a.center[0]) * k, ((b.center[1] - a.center[1]) * k) / Math.cos((b.center[1] * Math.PI) / 180), (b.zoom - a.zoom) * Math.LN2 * 960, (b.bearing - a.bearing) * turn, (b.pitch - a.pitch) * turn];
      if (last) worst = Math.max(worst, Math.hypot(...speed.map((x, i) => x - last![i])));
      last = speed;
    }
    return worst; // pixels per frame, gained or lost from one frame to the next
  };
  for (const v of videos) assert.ok(jolt(v, buildTimeline(v, null)) < 6, `${v.id}: the camera jolts`);
  const v = videos.find((x) => x.id === 'lonar')!, t = buildTimeline(v, null);
  const early = {...t, frames: 200, moves: [{from: 0, to: 120, center: [80, 20] as [number, number], zoom: 5, ease: 'glide'}, {from: 55, to: 175, center: [78, 22] as [number, number], zoom: 6, ease: 'glide'}]};
  assert.ok(jolt({...v, start: {center: [70, 15], zoom: 4, pitch: 0, bearing: 0}}, early) < 3);
  for (const name of ['glide', 'snap', 'dive', 'soft']) { assert.ok(EASE[name](0.01) < 0.004 && EASE[name](0.99) > 0.996, name); assert.equal(EASE[name](1), 1); }
});

test('a sheet is cut into its figures in reading order, on green as well as transparent', async () => {
  const shapes = '<g stroke="#432" stroke-width="6"><circle cx="150" cy="150" r="80" fill="#c33"/><rect x="380" y="60" width="150" height="190" fill="#36c"/><ellipse cx="160" cy="450" rx="110" ry="60" fill="#eee"/><path d="M460 360L560 540H360Z" fill="#fb0"/></g><circle cx="150" cy="50" r="9" fill="#432"/>';
  const mark = '<path d="M285 500l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill="#fff" opacity="0.4"/>'; // a generator's faint sparkle beside the ellipse
  for (const back of ['<rect width="620" height="600" fill="#00ff00"/>', '<rect width="620" height="600" fill="#ff00ff"/>', '']) {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-')), 'a.png');
    await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="620" height="600">${back}${shapes}${back && mark}</svg>`)).png().toFile(file);
    const pieces = await split(await keyed(file)), near = (a: number, b: number) => Math.abs(a - b) <= 5;
    assert.equal(pieces.length, 4);
    assert.ok(near(pieces[0].width, 166) && near(pieces[0].height, 192), 'the loose dot belongs to the circle');
    assert.ok(near(pieces[1].width, 156) && near(pieces[2].width, 226), `${pieces.map((p) => p.width)}`);
    const {data, info} = await sharp(pieces[2].png).raw().toBuffer({resolveWithObject: true}), mid = (Math.floor(info.height / 2) * info.width + Math.floor(info.width / 2)) * 4;
    assert.deepEqual([...data.subarray(mid, mid + 4)], [238, 238, 238, 255]);
    assert.equal(data[3], 0);
    for (let i = 0; i < data.length; i += 4) { const [r, g, b, alpha] = data.subarray(i, i + 4); assert.ok(alpha < 128 || Math.max(g - Math.max(r, b), Math.min(r, b) - g) < 12, 'no coloured fringe'); }
  }
  const white = path.join(os.tmpdir(), 'white-sheet.png');
  await sharp({create: {width: 90, height: 90, channels: 3, background: '#fff'}}).png().toFile(white);
  await assert.rejects(keyed(white), /neither transparent/);
});

test('library list: unique names, full sheets, plants never on green', () => {
  assert.equal(new Set(allNames).size, allNames.length);
  for (const g of GROUPS) {
    // 1: a picture that needs the whole image for itself, asked for with its single prompt.
    assert.ok([1, 6, 8, 9].includes(Object.keys(g.items).length), g.title);
    for (const [name, what] of Object.entries(g.items)) { assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/); assert.ok(g.pink || !/green|leaf|palm/.test(what), `${name} would lose its green`); assert.ok(single(g, name).includes(what)); }
  }
});

test('a white sticker border comes off, white inside the outline stays', async () => {
  const svg = (border: boolean) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">${border ? '<circle cx="100" cy="100" r="80" fill="#fdfdfd"/>' : ''}<circle cx="100" cy="100" r="60" fill="#f6f6f6" stroke="#4a2c1a" stroke-width="8"/></svg>`);
  const png = async (b: boolean) => sharp(svg(b)).png().toBuffer();
  const done = await unborder(await png(true));
  assert.ok(done.bordered && Math.abs(done.width - 128) <= 3, `cut to the outline, got ${done.width}`);
  const {data, info} = await sharp(done.png).raw().toBuffer({resolveWithObject: true});
  assert.equal(data[(Math.floor(info.height / 2) * info.width + Math.floor(info.width / 2)) * info.channels + 3], 255, 'the white body stays');
  assert.equal((await unborder(await png(false))).bordered, false, 'a picture without a border is left alone');
});

test('words timed inside a pause move behind it and keep a length', () => {
  const w = (text: string, startMs: number, endMs: number) => ({text, startMs, endMs});
  const out = settleWords([w('है।', 2300, 2750), w('ये', 2750, 2930), w('है', 2930, 3000), w('माजुली।', 3000, 3520), w('असम', 3520, 3750)], [{at: 2.85, long: 0.4}]);
  assert.ok(out.slice(1, 4).every((x) => x.startMs >= 3050));
  assert.ok(out.every((x, i) => x.endMs > x.startMs && (!out[i + 1] || x.endMs <= out[i + 1].startMs)));
});

test('a flag that goes on in the next scene stays lit', () => {
  const flag = {type: 'flag' as const, area: 'x', iso2: 'de', at: 0, opacity: 0.8};
  const base = {...videos[0], images: undefined, areas: {x: {country: 'DEU'}}};
  const at = (second: object) => buildTimeline({...base, beats: [{say: 'one two three four five.', hero: 'a', elements: [flag]}, {say: 'six seven eight nine ten.', hero: 'b', elements: [{...flag, ...second}]}]}, null);
  const same = at({}), flags = same.elements.filter((e) => e.el.type === 'flag');
  assert.equal(flags.length, 1);
  assert.equal(flags[0].to, same.beats[1].to);
  assert.equal(at({iso2: 'fr'}).elements.filter((e) => e.el.type === 'flag').length, 2);
});

test('morph: its flag stays lit into it, acts follow their words, a cue may be a word of the next beat', () => {
  const base = {...videos[0], images: undefined, areas: {x: {country: 'DEU'}}};
  const t = buildTimeline({...base, beats: [
    {say: 'one two three four five.', hero: 'a', elements: [
      {type: 'flag', area: 'x', iso2: 'de', at: 0, until: 'three'},
      {type: 'morph', area: 'x', iso2: 'de', src: 'a.png', width: 300, at: 'three', until: '+1', acts: [{at: '+1 eight', do: 'become', src: 'b.png'}]}]},
    {say: 'six seven eight nine ten.', hero: 'b', elements: [], seamless: true}]}, null);
  const flag = t.elements.find((e) => e.el.type === 'flag')!, morph = t.elements.find((e) => e.el.type === 'morph')!;
  assert.ok(flag.to > morph.from, 'no frame without the flag before the outline lifts off');
  assert.equal(morph.cues!.act0, t.beats[1].words[2].from);
  assert.equal(morph.to, t.beats[1].to);
  assert.deepEqual(t.beats.map((b) => b.seamless), [false, true]);
  const v = {...base, beats: [{say: 'x', hero: 'x', elements: [morph.el]}]};
  assert.deepEqual(imagesOf(v).map((x) => x.name), ['a.png', 'b.png']);
});
