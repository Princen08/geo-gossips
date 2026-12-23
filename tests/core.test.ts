import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fingerprint, imagesOf, markerOf} from '../scripts/lib/images.ts';
import {alignScript, key} from '../src/core/align.ts';
import {buildTimeline, parseSay, scriptWords} from '../src/core/timeline.ts';
import {cameraAt} from '../src/core/motion.ts';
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
