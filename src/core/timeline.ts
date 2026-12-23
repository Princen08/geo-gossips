import type {Beat, Cue, Element, SfxName, VideoConfig, VoiceFile} from './types.ts';
import {key} from './align.ts';
import {peakOf, ramp} from './motion.ts';
import {pickSound} from './soundRoles.ts';

export type TWord = {text: string; from: number; to: number; emph: boolean};
export type TElement = {id: string; el: Element; from: number; to: number};
export type TMove = {from: number; to: number; center?: [number, number]; zoom?: number; pitch?: number; bearing?: number; ease: string};
export type TBeat = {from: number; to: number; words: TWord[]; grade: 'standard' | 'data' | 'vintage'};
/** at: frame where it starts. skip: frames cut from its start, when it would begin before the video. */
export type TSound = {at: number; name: SfxName; file: string; volume: number; pitch: number; skip: number; length: number; /** Ends early, so the last frames fade. */ fade?: boolean};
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
  flag: ['tap', CLICK], fill: ['tap', CLICK], icons: ['tap', CLICK], swarm: ['tap', CLICK], sticker: ['tap', CLICK], flagBuddy: ['tap', CLICK], swap: ['tap', CLICK], x: ['tap', CLICK], heatmap: ['tap', CLICK],
  border: ['whoosh', AIR], route: ['whoosh', AIR], circle: ['whoosh', AIR], measure: ['whoosh', AIR], lift: ['whoosh', AIR], split: ['whoosh', AIR], card: ['whoosh', AIR], footage: ['whoosh', AIR], laser: ['whoosh', AIR], timeline: ['whoosh', AIR * 1.3],
  shake: ['impact', 0.9],
};
/** Seconds between the clicks of a run. */
const RUN = 0.135;
/** Longer lettering and groups click several times while they appear. */
const clicks = (el: Element): number => {
  if (el.type === 'icons') return Math.min(5, el.points.length);
  if (el.type === 'swarm') return Math.min(6, el.count ?? 6);
  if (el.type === 'counter') return 5;
  if (el.type === 'x' || el.type === 'year') return 2;
  const text = 'text' in el && typeof el.text === 'string' ? el.text.replace(/\*\*/g, '') : '';
  return Math.min(4, 1 + Math.floor(text.length / 7));
};
/** Lettering that appears letter by letter, and the seconds it takes (2.1 frames a letter at 60 fps, see Letters). */
const TYPED = new Set<Element['type']>(['groundLabel', 'label', 'callout', 'hook', 'year']);
const KEYS = 'fast-keyboard-typing', KEYS_SECONDS = 0.83;
const typingTime = (text: string) => Math.min(KEYS_SECONDS, Math.max(0.2, text.replace(/\*\*/g, '').length * 0.035 + 0.05));
export const COUNT_FRAMES_60 = 40;

const READABLE = new Set<Element['type']>(['groundLabel', 'label', 'callout', 'pin', 'hook', 'measure', 'counter', 'year', 'timeline', 'card', 'flag', 'split', 'icons']);
/** Seconds something has to stay: the time to appear, then the time to read it once without hurry. */
export const readingTime = (el: Element): number => {
  if (el.type === 'card') return 2.6;
  if (el.type === 'flag') return 1.6;
  if (el.type === 'timeline') return (el.slide ?? 0.9) + 1.1;
  const e = el as {text?: string; caption?: string; sub?: string};
  const main = (e.text ?? e.caption ?? '').replace(/\*\*/g, ''), sub = e.sub ?? '';
  const words = `${main} ${sub}`.split(/[\s/]+/).filter(Boolean).length + (el.type === 'counter' ? 1 : 0);
  const appear = el.type === 'hook' ? 0.2 : el.type === 'counter' ? COUNT_FRAMES_60 / 60 : Math.max(main.length, sub ? 6 + sub.length : 0) * 0.035 + 0.15;
  return appear + Math.max(1.1, 0.45 + 0.3 * words);
};
/** Seconds the camera rests after a move, so the place can be taken in. */
const REST = 1;
const MAX_HOLD = 1.6;

/** Builds the timeline, then adds breaths at sentence breaks until every label can be read. */
export const buildTimeline = (v: VideoConfig, voice: VoiceFile | null): Timeline => {
  const holds: Record<number, number> = {};
  let t = build(v, voice, holds);
  for (let pass = 0; pass < 5 && v.autoHold !== false; pass++) {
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
        return {text: t.text, emph: t.emph, from: f(w.startMs / 1000), to: Math.max(f(w.endMs / 1000), f(w.startMs / 1000) + 6)}; // a corrected end can land before its start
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
  // Whisper's word times are up to 0.15 s off, so the recording may only be split where it is measured to be silent.
  const silence = (n: number) => {
    if (!voice?.pauses || n <= 0 || n >= total) return undefined;
    const at = (Math.min(voice.words[n - 1].endMs, voice.words[n].startMs) + voice.words[n].startMs) / 2;
    const far = (p: [number, number]) => Math.max(p[0] - at, at - p[1], 0);
    const best = [...voice.pauses].sort((a, b) => far(a) - far(b))[0];
    return best && far(best) <= 260 ? best : null;
  };
  // Where a breath is put, the words on both sides follow the measured silence.
  flat.forEach((w, n) => {
    const p = holds[n] ? silence(n) : null;
    if (!p) return;
    flat[n - 1].to = Math.max(flat[n - 1].from + 6, Math.min(flat[n - 1].to, f(p[0] / 1000)));
    w.from = Math.max(w.from, f(p[1] / 1000));
    for (let k = n; k < total && (k === n || flat[k].from < flat[k - 1].from + 6); k++) {
      if (k > n) flat[k].from = flat[k - 1].from + 6;
      flat[k].to = Math.max(flat[k].to, flat[k].from + 6);
    }
  });
  flat.forEach((w, n) => {
    const p = silence(n), h = p === null ? 0 : f(holds[n] ?? 0);
    if (h) {
      const cut = p ? f((p[0] + p[1]) / 2000) : n ? Math.round((flat[n - 1].to - shift + w.from) / 2) : 0; // flat[n - 1] has already moved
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
    to: 0, words: w, grade: v.beats[k].grade ?? 'standard',
  }));
  beats.forEach((b, k) => (b.to = beats[k + 1]?.from ?? frames));

  const cue = (c: Cue | undefined, k: number, fallback: number) => {
    if (c === undefined) return fallback;
    if (typeof c === 'number') return beats[k].from + f(c);
    const want = c.split(/\s+/).map(key);
    const at = words[k].findIndex((_, s) => want.every((q, d) => words[k][s + d] && key(words[k][s + d].text) === q));
    if (at < 0) throw new Error(`Beat ${k + 1} of "${v.id}": cue "${c}" is not in the narration "${v.beats[k].say}"`);
    return words[k][at].from;
  };

  // on: the frame the sound belongs to.
  const sfx: Placed[] = [];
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
      const from = cue(el.at, k, beats[k].from);
      const to = el.until === 'video' ? frames : cue(el.until, k, beats[k].to);
      if (to <= from) throw new Error(`Beat ${k + 1} of "${v.id}": ${el.type} ends before it starts`);
      elements.push({id: `b${k}e${n}`, el, from, to});
      if (el.sfx === false || (el.type === 'groundLabel' && el.quiet)) return;
      if (el.typed && !el.sfx && TYPED.has(el.type) && 'text' in el && el.text) {
        sfx.push({on: from, name: KEYS, volume: CLICK, seconds: typingTime(el.text)});
        return;
      }
      if (el.type === 'timeline' && !el.sfx) {
        // The slider ticks as the years pass, so it speeds up and slows down with the knob, and clicks into place.
        const start = from + 6 * (fps / 60), slide = (el.slide ?? 0.9) * fps, steps = Math.round((el.slide ?? 0.9) * 13);
        for (let step = 0, t = 0; t <= slide; t++) {
          const now = Math.floor(ramp(t, 0, slide, 'glide') * steps + 1e-6);
          if (now > step) sfx.push({on: Math.round(start + t), name: 'tap', volume: CLICK * (now >= steps ? 1.5 : 0.7), run: true});
          step = now;
        }
      }
      const d = el.sfx ? ([el.sfx, 0.5] as const) : el.type === 'border' && el.erase ? (['scrub', 0.5] as const) : el.type === 'counter' ? (['tap', CLICK] as const) : DEFAULT_SFX[el.type];
      if (d) for (let n = d[0] === 'tap' ? clicks(el) : 1, i = 0; i < n; i++) sfx.push({on: from + f(i * RUN), name: d[0], volume: d[1] * (i ? 0.8 : 1)});
    });
  });
  moves.sort((a, b) => a.from - b.from);
  // What is too short, and the word in front of which a breath would help.
  const wanted: Wanted[] = [];
  const breath = (end: number): number | null => {
    if (end >= frames) return total;
    const n = flat.findIndex((w) => w.from >= end);
    return n > 0 && /[.,:;?!।]$/.test(flat[n - 1].text) && silence(n) !== null ? n : null;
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
  moves.forEach((m, n) => want('the view after a camera move', m.to, moves[n + 1]?.from ?? frames, REST));
  return {wanted, voice: takes, fps, frames, draft: !voice, audio: voice?.audio ?? null, beats, elements, moves, sfx: placeSounds(sfx, fps, frames)};
};

const m80 = (m: TMove) => m.from + (m.to - m.from) * 0.8;

/** These accompany a movement, so they begin with it. All others put their loudest moment on the cue. */
const FROM_START = new Set<string>(['swoosh', 'scrub', 'crowd', 'type', 'paper', 'shimmer']);
const VARIED = new Set<string>(['pop', 'blip', 'tick', 'swoosh', 'tap', 'whoosh', 'water']);

type Placed = {on: number; name: SfxName; volume: number; /** Cut off after this long. */ seconds?: number; /** Part of a fast run: always kept. */ run?: boolean};
const placeSounds = (list: Placed[], fps: number, frames: number): TSound[] => {
  const used: Record<string, number> = {}, kept: typeof list = [];
  // One click at a time, and at most two sounds at the same moment, the strongest first.
  for (const s of [...list].sort((a, b) => b.volume - a.volume)) {
    if (s.on >= frames) continue;
    if (s.run) { kept.push(s); continue; }
    if (s.name === 'tap' && kept.some((k) => k.name === 'tap' && Math.abs(k.on - s.on) < fps * 0.09)) continue;
    if (kept.filter((k) => !k.run && Math.abs(k.on - s.on) < fps * 0.09).length < 2) kept.push(s);
  }
  return kept.sort((a, b) => a.on - b.on).map((s, i) => {
    const {file, hit, seconds: whole} = pickSound(s.name, (used[s.name] = (used[s.name] ?? -1) + 1));
    const seconds = s.seconds ?? whole;
    const start = s.on - (s.seconds || FROM_START.has(s.name) ? 0 : Math.round(hit * fps));
    // Repeats vary by up to 10% in pitch, so quick runs never sound mechanical.
    return {at: Math.max(0, start), skip: Math.max(0, -start), length: Math.max(1, Math.ceil(seconds * fps * (s.seconds ? 1 : 1.12))), ...(s.seconds ? {fade: true} : {}), name: s.name, file, volume: s.volume, pitch: VARIED.has(s.name) ? 0.9 + ((i * 7) % 11) / 50 : 1};
  });
};
