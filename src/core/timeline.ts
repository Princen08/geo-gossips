import type {Beat, Cue, Element, SfxName, VideoConfig, VoiceFile} from './types.ts';
import {key} from './align.ts';
import {peakOf} from './motion.ts';
import {pickSound} from './soundRoles.ts';

export type TWord = {text: string; from: number; to: number; emph: boolean};
export type TElement = {id: string; el: Element; from: number; to: number; /** Frames of a page's views and marks. */ page?: {views: number[]; marks: number[]}; /** Frames of the words that change an element while it is shown. */ cues?: Record<string, number>; /** Frame at which smoke or film hides everything. */ full?: number};
export type TMove = {from: number; to: number; center?: [number, number]; zoom?: number; pitch?: number; bearing?: number; ease: string};
export type TBeat = {from: number; to: number; words: TWord[]; grade: 'standard' | 'data'; projection: 'globe' | 'mercator'; seamless: boolean};
/** at: frame where it starts. skip: frames cut from its start, when it would begin before the video. */
export type TSound = {at: number; name: SfxName; file: string; volume: number; pitch: number; skip: number; length: number};
/** One uncut stretch of the recording. */
export type TVoice = {at: number; skip: number; length: number};
/** Too short to read or to look at, and no comma or full stop to breathe at. For npm run check. */
export type TShort = {what: string; at: number; has: number; needs: number};
export type Timeline = {
  fps: number; frames: number; draft: boolean; audio: string | null;
  beats: TBeat[]; elements: TElement[]; moves: TMove[]; sfx: TSound[]; voice: TVoice[]; tooShort: TShort[]; held: number;
};

type Token = {text: string; emph: boolean; pauseAfter: number};
/** "The **Moon** is... [pause 0.3s] small" -> words with emphasis and pauses. */
export const parseSay = (say: string): Token[] => {
  const tokens: Token[] = [];
  let emph = false;
  for (const part of say.split(/(\[pause\s*[\d.]+s?\]|\*\*|\s+)/)) {
    if (!part?.trim()) continue;
    if (part === '**') { emph = !emph; continue; }
    const pause = part.match(/^\[pause\s*([\d.]+)/);
    if (pause) { if (tokens.length) tokens[tokens.length - 1].pauseAfter += Number(pause[1]); continue; }
    // Punctuation split off by a closing ** belongs to the previous word.
    if (tokens.length && !/[\p{L}\p{N}]/u.test(part)) { tokens[tokens.length - 1].text += part; continue; }
    tokens.push({text: part, emph, pauseAfter: 0});
  }
  return tokens;
};
export const scriptWords = (v: VideoConfig) => v.beats.flatMap((b) => parseSay(b.say).map((t) => t.text));

/** Volumes put clicks about 13 dB and whooshes about 19 dB under the voice, as measured in the reference. */
const CLICK = 0.32, AIR = 0.12;
const DEFAULT_SFX: Partial<Record<Element['type'], [SfxName, number]>> = {
  groundLabel: ['tap', CLICK], label: ['tap', CLICK], pin: ['tap', CLICK], callout: ['tap', CLICK], hook: ['tap', CLICK], year: ['tap', CLICK],
  flag: ['tap', CLICK], fill: ['tap', CLICK], icons: ['tap', CLICK], swarm: ['tap', CLICK], crowd: ['tap', CLICK], stack: ['tap', CLICK], sticker: ['tap', CLICK], flagBuddy: ['tap', CLICK], swap: ['tap', CLICK], x: ['tap', CLICK], heatmap: ['tap', CLICK], bubble: ['tap', CLICK],
  border: ['whoosh', AIR], route: ['whoosh', AIR], circle: ['whoosh', AIR], ring: ['whoosh', AIR], board: ['whoosh', AIR], blur: ['whoosh', AIR * 0.7], profile: ['whoosh', AIR], page: ['whoosh', AIR], measure: ['whoosh', AIR], lift: ['whoosh', AIR], split: ['whoosh', AIR], card: ['whoosh', AIR], footage: ['whoosh', AIR], laser: ['whoosh', AIR],
  reach: ['whoosh', AIR], quake: ['whoosh', AIR], breakaway: ['crumple', 0.34], flows: ['whoosh', AIR], light: ['whoosh', AIR * 0.7], travel: ['whoosh', AIR], bridge: ['whoosh', AIR], depth: ['whoosh', AIR], scene: ['whoosh', AIR],
  morph: ['whoosh', AIR * 1.3], tide: ['whoosh', AIR * 1.3], shout: ['tap', CLICK],
  network: ['tap', CLICK], gather: ['tap', CLICK], sum: ['tap', CLICK], spec: ['tap', CLICK],
  shake: ['impact', 0.9],
};
type Cued = {on: number; name: SfxName; volume: number; /** Plays this many seconds from `begin` on, instead of the whole file. */ lasts?: number; begin?: number; first?: boolean};
/** Sounds that run while something is written or drawn. loop: seconds until it repeats without a gap, starts: where in the file each use begins, just before a keystroke. */
const LASTING: Record<string, {volume: number; loop: number; starts: number[]}> = {
  typing: {volume: 0.75, loop: 1.4, starts: [0, 0.69, 1.42]},
  ratchet: {volume: 0.26, loop: 0.78, starts: [0]},
};
/** Seconds between the clicks of a run. */
const RUN = 0.135;
/** Longer lettering and groups click several times while they appear. */
const clicks = (el: Element): number => {
  if (el.type === 'icons') return Math.min(5, el.points.length);
  if (el.type === 'crowd') return Math.min(5, el.count);
  if (el.type === 'stack') return Math.min(5, Math.ceil(el.count));
  if (el.type === 'swarm') return Math.min(6, el.count ?? 6);
  if (el.type === 'gather') return Math.min(5, el.count);
  if (el.type === 'network') return Math.min(5, el.names.length);
  if (el.type === 'sum') return el.icons.length + 1;
  if (el.type === 'counter') return 5;
  if (el.type === 'x' || el.type === 'year') return 2;
  if (el.type === 'shout') return 3;
  const text = 'text' in el && typeof el.text === 'string' ? el.text.replace(/\*\*/g, '') : '';
  return Math.min(4, 1 + Math.floor(text.length / 7));
};
export const COUNT_FRAMES_60 = 40;

const READABLE = new Set<Element['type']>(['groundLabel', 'label', 'callout', 'pin', 'hook', 'measure', 'counter', 'year', 'card', 'flag', 'split', 'icons', 'bubble', 'crowd', 'stack', 'profile', 'spec', 'network', 'sum', 'gather', 'depth', 'reach']);
/** Everything an element writes on screen, without markup. */
const lettering = (el: Element) => {
  if (el.type === 'network') return {main: el.names.join(' '), sub: ''};
  if (el.type === 'sum') return {main: el.result, sub: ''};
  if (el.type === 'spec') return {main: `${el.text} ${el.value}`, sub: el.sub ?? ''};
  if (el.type === 'reach') return {main: el.text ?? 'km', sub: ''};
  const e = el as {text?: string; caption?: string; sub?: string};
  return {main: (e.text ?? e.caption ?? '').replace(/\*\*/g, ''), sub: e.sub ?? ''};
};
/** Seconds until all of an element's lettering is on screen. */
export const appearTime = (el: Element): number => {
  const e = lettering(el), main = e.main, sub = e.sub;
  if (el.type === 'network') return el.names.length * 0.07 + 0.4;
  if (el.type === 'sum') return el.icons.length * 0.2 + 0.4;
  if (el.type === 'gather') return el.count * 0.1 + 0.4;
  return el.type === 'hook' ? 0.2 : el.type === 'counter' ? COUNT_FRAMES_60 / 60 : Math.max(main.length, sub ? 6 + sub.length : 0) * 0.035 + 0.15;
};
/** A value for cues that never come. */
const NEVER = 1e9;
/** Seconds something has to stay: the time to appear, then the time to read it once without hurry. */
export const readingTime = (el: Element): number => {
  if (el.type === 'card') return 2.6;
  if (el.type === 'flag') return 1.6;
  const {main, sub} = lettering(el);
  const words = `${main} ${sub}`.split(/[\s/]+/).filter(Boolean).length + (el.type === 'counter' ? 1 : 0);
  return appearTime(el) + Math.max(1.1, 0.45 + 0.3 * words);
};
/** Seconds the camera rests after a move, so the place can be taken in. */
const REST = 1;
const MAX_HOLD = 1.6;

/** Builds the timeline, then adds breaths at sentence breaks until every label can be read. */
export const buildTimeline = (v: VideoConfig, voice: VoiceFile | null): Timeline => {
  const holds: Record<number, number> = {};
  let t = build(v, voice, holds);
  for (let pass = 0; pass < 5 && v.autoHold; pass++) {
    const more: Record<number, number> = {};
    for (const s of t.wanted) if (s.word !== null) more[s.word] = Math.max(more[s.word] ?? 0, s.needs - s.has);
    let changed = false;
    for (const [w, extra] of Object.entries(more)) {
      const now = holds[Number(w)] ?? 0, next = Math.min(MAX_HOLD, now + extra);
      if (next - now > 0.02) { holds[Number(w)] = next; changed = true; }
    }
    if (!changed) break;
    t = build(v, voice, holds);
  }
  const {wanted, ...timeline} = t;
  return {...timeline, held: Object.values(holds).reduce((a, b) => a + b, 0), tooShort: wanted.filter((s) => s.needs - s.has > 0.15).map(({word: _, ...s}) => s)};
};

type Wanted = TShort & {word: number | null};
const build = (v: VideoConfig, voice: VoiceFile | null, holds: Record<number, number>): Omit<Timeline, 'tooShort' | 'held'> & {wanted: Wanted[]} => {
  const fps = v.fps ?? 60;
  const f = (s: number) => Math.round(s * fps);
  const LEAD = 0.1; // seconds of picture before the first word in draft mode

  const perBeat = v.beats.map((b) => parseSay(b.say));
  let i = 0, clock = LEAD;
  const words: TWord[][] = perBeat.map((tokens) =>
    tokens.map((t) => {
      if (voice) {
        const w = voice.words[i++];
        if (!w || w.text !== t.text) throw new Error(`Script changed after transcription near "${t.text}". Run: npm run transcribe -- ${v.id}`);
        return {text: t.text, emph: t.emph, from: f(w.startMs / 1000), to: f(w.endMs / 1000)};
      }
      const spoken = (0.13 + key(t.text).length * 0.043) * (3.1 / (v.wordsPerSecond ?? 3.1));
      const from = clock;
      clock += spoken + (/[.?!।]$/.test(t.text) ? 0.36 : /[,:;]$/.test(t.text) ? 0.1 : 0) + t.pauseAfter;
      return {text: t.text, emph: t.emph, from: f(from), to: f(from + spoken)};
    }),
  );
  // Breaths: everything from the held word on moves back, and the recording is split in the silence before it.
  const flat = words.flat(), total = flat.length, takes: TVoice[] = [];
  let shift = 0, cutAt = 0;
  flat.forEach((w, n) => {
    const h = f(holds[n] ?? 0);
    if (h) {
      const cut = n ? Math.round((flat[n - 1].to - shift + w.from) / 2) : 0; // flat[n - 1] has already moved
      if (cut > cutAt) takes.push({at: cutAt + shift, skip: cutAt, length: cut - cutAt});
      cutAt = cut;
      shift += h;
    }
    w.from += shift;
    w.to += shift;
  });
  const lastWord = flat.at(-1);
  if (!lastWord) throw new Error(`Video "${v.id}" has no narration`);
  const recorded = voice ? f(voice.durationMs / 1000) : 0;
  const frames = Math.max(lastWord.to + f(v.tail ?? 1.2), voice ? recorded + shift : 0) + f(holds[total] ?? 0);
  if (recorded > cutAt) takes.push({at: cutAt + shift, skip: cutAt, length: recorded - cutAt});

  const beats: TBeat[] = words.map((w, k) => ({
    // Cut slightly ahead of the voice, so the picture is moving when the sentence starts.
    from: k === 0 ? 0 : Math.max(0, w[0].from - f(0.12)),
    to: 0, words: w, grade: v.beats[k].grade ?? 'standard', projection: v.beats.slice(0, k + 1).findLast((b) => b.projection)?.projection ?? v.projection ?? 'mercator', seamless: !!v.beats[k].seamless,
  }));
  beats.forEach((b, k) => (b.to = beats[k + 1]?.from ?? frames));

  const cue = (c: Cue | undefined, k: number, fallback: number): number => {
    if (c === undefined) return fallback;
    if (typeof c === 'number') return beats[k].from + f(c);
    if (/^\+\d+$/.test(c)) return beats[Math.min(beats.length - 1, k + Number(c))].to;
    // "+1 word": a word of the next beat, for something that goes on across beats.
    const later = c.match(/^\+(\d+)\s+(.+)$/);
    if (later) return cue(later[2], Math.min(beats.length - 1, k + Number(later[1])), fallback);
    const want = c.split(/\s+/).map(key);
    const at = words[k].findIndex((_, s) => want.every((q, d) => words[k][s + d] && key(words[k][s + d].text) === q));
    if (at < 0) throw new Error(`Beat ${k + 1} of "${v.id}": cue "${c}" is not in the narration "${v.beats[k].say}"`);
    return words[k][at].from;
  };

  // on: the frame the sound belongs to.
  const sfx: Cued[] = [];
  const elements: TElement[] = [];
  const moves: TMove[] = [];
  v.beats.forEach((b: Beat, k) => {
    b.camera?.forEach((m) => {
      const from = cue(m.at, k, beats[k].from);
      const {at: _, duration, ease, ...pose} = m;
      moves.push({from, to: from + f(duration), ease: ease ?? 'glide', ...pose});
      if (m.zoom !== undefined || m.center) sfx.push({on: from + f(duration * peakOf(ease ?? 'glide')), name: duration >= 1.6 ? 'dive' : 'whoosh', volume: duration >= 1.6 ? AIR * 1.3 : AIR});
    });
    b.elements?.forEach((el, n) => {
      const on = cue(el.at, k, beats[k].from);
      if (el.type === 'smoke' || el.type === 'film') {
        elements.push({id: `b${k}e${n}`, el, from: Math.max(0, on - f(0.7)), to: Math.min(frames, on + f(el.type === 'film' ? 1.7 : 0.9)), full: on});
        if (el.sfx !== false) sfx.push({on, name: el.sfx ?? 'dive', volume: el.sfx ? 0.5 : AIR * 1.3});
        if (el.sfx !== false && el.type === 'film') for (const d of [-0.3, 0.14, 0.4]) sfx.push({on: Math.max(0, on + f(d)), name: 'tap', volume: CLICK * 0.8});
        return;
      }
      const from = on;
      const to = el.until === 'video' ? frames : cue(el.until, k, beats[k].to);
      if (to <= from) throw new Error(`Beat ${k + 1} of "${v.id}": ${el.type} ends before it starts`);
      const page = el.type === 'page' ? {views: (el.views ?? []).map((x) => cue(x.at, k, from)), marks: (el.marks ?? []).map((x) => cue(x.at, k, from + f(0.7)))} : undefined;
      const cues: Record<string, number> | undefined = el.type === 'crowd' ? {mark: cue(el.mark, k, NEVER), fly: cue(el.fly, k, NEVER)}
        : el.type === 'morph' && el.acts ? Object.fromEntries(el.acts.map((a, i) => [`act${i}`, cue(a.at, k, from)]))
        : el.type === 'flagBuddy' ? {wake: cue(el.wake, k, NEVER)}
        : el.type === 'network' ? {link: cue(el.link, k, NEVER)}
        : el.type === 'card' && el.marks ? Object.fromEntries(el.marks.map((m, i) => [`mark${i}`, cue(m, k, NEVER)]))
        : el.type === 'bridge' ? {collapse: cue(el.collapse, k, NEVER)}
        : el.type === 'depth' ? {currents: cue(el.currents, k, NEVER), drill: cue(el.drill, k, NEVER), compare: cue(el.compare?.at, k, NEVER)}
        : el.type === 'scene' ? Object.fromEntries([
          ...el.actors.map((a, i) => [`actor${i}`, cue(a.at, k, from)]), ...(el.lines ?? []).map((l, i) => [`line${i}`, cue(l.at, k, from)]), ...(el.views ?? []).map((x, i) => [`view${i}`, cue(x.at, k, from)])])
        : undefined;
      elements.push({id: `b${k}e${n}`, el, from, to, page, cues});
      if (cues && el.sfx !== false) {
        const play = (key: string, name: SfxName, volume: number, late = 0) => { if (cues[key] < NEVER) sfx.push({on: cues[key] + f(late), name, volume}); };
        if (el.type === 'morph') el.acts!.forEach((a, i) => play(`act${i}`, a.do === 'hop' ? 'tap' : 'whoosh', a.do === 'hop' ? CLICK : AIR));
        if (el.type === 'flagBuddy') play('wake', 'tap', CLICK);
        if (el.type === 'network') play('link', 'whoosh', AIR);
        if (el.type === 'bridge') play('collapse', 'thud', 0.5, 0.1);
        if (el.type === 'depth') {
          if (el.bridge) for (let i = 0; i < 3; i++) sfx.push({on: from + f(0.5 + i * RUN), name: 'tap', volume: CLICK});
          play('currents', 'whoosh', AIR); play('drill', 'whoosh', AIR * 1.3); play('compare', 'whoosh', AIR); play('compare', 'tap', CLICK, 0.5);
        }
        if (el.type === 'scene') for (const key of Object.keys(cues)) play(key, key.startsWith('view') ? 'whoosh' : 'tap', key.startsWith('view') ? AIR : CLICK, key.startsWith('view') ? 0.3 : 0);
      }
      if (el.type === 'crowd' && el.sfx !== false) {
        if (el.mark !== undefined) for (let i = 0; i < 3; i++) sfx.push({on: cue(el.mark, k, 0) + f(i * RUN), name: 'tap', volume: CLICK * (i ? 0.8 : 1)});
        if (el.fly !== undefined) sfx.push({on: cue(el.fly, k, 0) + f(0.4), name: 'whoosh', volume: AIR});
      }
      if (el.type === 'sticker' && el.enter && el.enter !== 'pop' && el.sfx !== false) sfx.push({on: from + f(0.2), name: 'whoosh', volume: AIR});
      if (page && el.sfx !== false) {
        page.views.slice(1).forEach((on) => sfx.push({on: on + f(0.35), name: 'whoosh', volume: AIR}));
        page.marks.forEach((on) => sfx.push({on, name: 'scrub', volume: 0.2}));
      }
      if (el.sfx === false || (el.type === 'groundLabel' && el.quiet)) return;
      if (el.sfx && el.sfx in LASTING) {
        const {volume, loop, starts} = LASTING[el.sfx], nth = sfx.filter((s) => s.name === el.sfx && s.first).length;
        // A route or border draws for `draw` seconds, everything else writes its letters.
        const lasts = Math.max(0.4, 'draw' in el || el.type === 'route' || el.type === 'border' ? ('draw' in el ? (el.draw as number) : 0.6) : appearTime(el));
        for (let done = 0; done < lasts - 0.05; done += loop) sfx.push({on: from + f(done), name: el.sfx, volume, first: !done, begin: starts[nth % starts.length], lasts: Math.min(loop, lasts - done)});
        return;
      }
      const d = el.sfx ? ([el.sfx, 0.5] as const) : el.type === 'border' && el.erase ? (['scrub', 0.5] as const) : el.type === 'counter' ? (['tap', CLICK] as const) : DEFAULT_SFX[el.type];
      if (d) for (let n = d[0] === 'tap' ? clicks(el) : 1, i = 0; i < n; i++) sfx.push({on: from + f(i * RUN), name: d[0], volume: d[1] * (i ? 0.8 : 1)});
    });
  });
  // A flag that turns into a figure stays lit until the figure, drawn in the same flag, covers it.
  for (const m of elements) if (m.el.type === 'morph' && m.el.iso2) for (const x of elements) if (x.el.type === 'flag' && x.el.area === m.el.area && Math.abs(x.to - m.from) <= 2) x.to = Math.min(frames, m.from + f(0.45));
  moves.sort((a, b) => a.from - b.from);
  // What is too short, and the word in front of which a breath would help.
  const wanted: Wanted[] = [];
  const breath = (end: number): number | null => {
    if (end >= frames) return total;
    // The end of a beat is its own case: after a very short last word, rounding could pick that word instead of the next beat's first.
    const next = beats.find((b) => b.from === end)?.words[0], n = next ? flat.indexOf(next) : flat.findIndex((w) => w.from >= end);
    return n > 0 && /[.,:;?!।]$/.test(flat[n - 1].text) ? n : null;
  };
  const want = (what: string, from: number, to: number, needs: number) => {
    const has = (to - from) / fps;
    if (needs - has > 0.02) wanted.push({what, at: from / fps, has, needs, word: breath(to)});
  };
  for (const {el, from, to} of elements) {
    if (!READABLE.has(el.type)) continue;
    // Nobody reads while the map rushes: the clock starts when the move under it is nearly done.
    const move = moves.find((m) => from >= m.from && from < m.to), start = move ? Math.max(from, Math.round(m80(move))) : from;
    want(('text' in el && el.text ? `"${el.text.replace(/\*\*/g, '').replace(/\n/g, ' ')}"` : el.type), start, to, readingTime(el));
  }
  for (const {el, to, cues} of elements) if (el.type === 'scene') el.lines?.forEach((l, i) =>
    want(`"${l.text.replace(/\n/g, ' ')}"`, cues![`line${i}`], cues![`line${i + 1}`] ?? to, readingTime({type: 'label', text: l.text, center: [0, 0]})));
  moves.forEach((m, n) => want('the view after a camera move', m.to, moves[n + 1]?.from ?? frames, REST));
  // A flag that goes on in the next scene stays lit instead of going out and coming back. This comes last, so it never changes the timing.
  for (let n = 0; n < elements.length; n++) {
    const next = elements[n], {el} = next;
    if (el.type !== 'flag') continue;
    const last = elements.slice(0, n).find((x) => x.el.type === 'flag' && x.el.area === el.area && x.el.iso2 === el.iso2 && x.el.opacity === el.opacity && Math.abs(next.from - x.to) <= f(0.5));
    if (last) { last.to = next.to; elements.splice(n--, 1); }
  }
  return {wanted, voice: takes, fps, frames, draft: !voice, audio: voice?.audio ?? null, beats, elements, moves, sfx: placeSounds(sfx, fps, frames)};
};

const m80 = (m: TMove) => m.from + (m.to - m.from) * 0.8;

/** These accompany a movement, so they begin with it. All others put their loudest moment on the cue. */
const FROM_START = new Set<string>(['swoosh', 'scrub', 'crowd', 'type', 'paper', 'shimmer', 'crumple']);
const VARIED = new Set<string>(['pop', 'blip', 'tick', 'swoosh', 'tap', 'whoosh', 'water']);

const placeSounds = (list: Cued[], fps: number, frames: number): TSound[] => {
  const used: Record<string, number> = {}, kept: typeof list = [];
  // One click at a time, and at most two sounds at the same moment, the strongest first.
  for (const s of [...list].sort((a, b) => b.volume - a.volume)) {
    if (s.on >= frames) continue;
    if (s.name === 'tap' && kept.some((k) => k.name === 'tap' && Math.abs(k.on - s.on) < fps * 0.09)) continue;
    if (kept.filter((k) => Math.abs(k.on - s.on) < fps * 0.09).length < 2) kept.push(s);
  }
  return kept.sort((a, b) => a.on - b.on).map((s, i) => {
    if (s.lasts) return {at: s.on, skip: Math.round(s.begin! * fps), length: Math.round(s.lasts * fps), name: s.name, file: pickSound(s.name, 0).file, volume: s.volume, pitch: 1};
    const {file, hit, seconds} = pickSound(s.name, (used[s.name] = (used[s.name] ?? -1) + 1));
    const start = s.on - (FROM_START.has(s.name) ? 0 : Math.round(hit * fps));
    // Repeats vary by up to 10% in pitch, so quick runs never sound mechanical.
    return {at: Math.max(0, start), skip: Math.max(0, -start), length: Math.max(1, Math.ceil(seconds * fps * 1.12)), name: s.name, file, volume: s.volume, pitch: VARIED.has(s.name) ? 0.9 + ((i * 7) % 11) / 50 : 1};
  });
};
