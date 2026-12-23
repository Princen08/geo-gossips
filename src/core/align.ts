import type {Word} from './types.ts';

const IND: Record<string, string> = {
  अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ऋ: 'ri', ए: 'e', ऐ: 'e', ओ: 'o', औ: 'o', ऑ: 'o',
  क: 'k', ख: 'k', ग: 'g', घ: 'g', ङ: 'n', च: 'c', छ: 'c', ज: 'j', झ: 'j', ञ: 'n', ट: 't', ठ: 't', ड: 'd', ढ: 'd', ण: 'n',
  त: 't', थ: 't', द: 'd', ध: 'd', न: 'n', प: 'p', फ: 'f', ब: 'b', भ: 'b', म: 'm', य: 'y', र: 'r', ल: 'l', ळ: 'l', व: 'v',
  श: 's', ष: 's', स: 's', ह: 'h', 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'e', 'ो': 'o', 'ौ': 'o', 'ॉ': 'o', 'ं': 'n', 'ँ': 'n',
};
/** Rough phonetic key: lets Whisper's Devanagari match a script written in Roman Hinglish. */
export const key = (s: string) => {
  const roman = [...s.normalize('NFC').toLowerCase()].map((c) => IND[c] ?? c).join('').replace(/[^\p{L}\p{N}]/gu, '');
  if (/^\d+$/.test(roman)) return roman;
  return roman
    .replace(/ph/g, 'f').replace(/([kgcjtdpbs])h/g, '$1').replace(/w/g, 'v').replace(/z/g, 'j').replace(/q/g, 'k')
    .replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/(.)\1+/g, '$1');
};
const bare = (k: string) => k.replace(/(?!^)[aeiouy]/g, '');

const distance = (a: string, b: string) => {
  let row = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
};
const similarity = (a: string, b: string) => {
  if (a === b) return 1;
  if (!a || !b) return 0;
  const full = 1 - distance(a, b) / Math.max(a.length, b.length);
  const [x, y] = [bare(a), bare(b)];
  return Math.max(full, x.length > 1 && x === y ? 0.8 : 0);
};

/**
 * Needleman-Wunsch: gives every scripted word the timing at which it was really spoken.
 * Captions therefore show your spelling, never Whisper's guesses.
 */
export const alignScript = (script: string[], heard: Word[]): {words: Word[]; matched: number} => {
  const n = script.length, m = heard.length;
  const a = script.map(key), b = heard.map((w) => key(w.text));
  const GAP = -0.4;
  const score = Array.from({length: n + 1}, () => new Float64Array(m + 1));
  const from = Array.from({length: n + 1}, () => new Uint8Array(m + 1));
  for (let i = 1; i <= n; i++) { score[i][0] = i * GAP; from[i][0] = 1; }
  for (let j = 1; j <= m; j++) { score[0][j] = j * GAP; from[0][j] = 2; }
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const options = [score[i - 1][j - 1] + similarity(a[i - 1], b[j - 1]) * 2 - 1, score[i - 1][j] + GAP, score[i][j - 1] + GAP];
      const best = options.indexOf(Math.max(...options));
      score[i][j] = options[best];
      from[i][j] = best;
    }
  const hit: (Word | null)[] = Array(n).fill(null);
  for (let i = n, j = m; i > 0 || j > 0; ) {
    const f = from[i][j];
    if (f === 0) { if (similarity(a[i - 1], b[j - 1]) >= 0.5) hit[i - 1] = heard[j - 1]; i--; j--; }
    else if (f === 1) i--;
    else j--;
  }
  // Unmatched words share the gap between their matched neighbours, weighted by length.
  const words: Word[] = [];
  const end = heard.at(-1)?.endMs ?? 0;
  for (let i = 0; i < n; ) {
    const h = hit[i];
    if (h) { words.push({text: script[i], startMs: h.startMs, endMs: h.endMs}); i++; continue; }
    let k = i;
    while (k < n && !hit[k]) k++;
    const t0 = words.at(-1)?.endMs ?? heard[0]?.startMs ?? 0;
    const t1 = Math.max(t0, hit[k]?.startMs ?? end);
    const run = script.slice(i, k), total = run.reduce((s, w) => s + w.length + 1, 0);
    let t = t0;
    for (const w of run) {
      const d = ((t1 - t0) * (w.length + 1)) / total;
      words.push({text: w, startMs: Math.round(t), endMs: Math.round(t + d)});
      t += d;
    }
    i = k;
  }
  return {words, matched: hit.filter(Boolean).length};
};
