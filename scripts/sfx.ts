/** Synthesises the default SFX kit and a placeholder music loop: royalty-free by construction. npm run sfx */
import fs from 'node:fs';
import path from 'node:path';
import {PUBLIC} from './lib/util.ts';

const SR = 48000;
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 31 - 1);
const sin = (f: number, t: number) => Math.sin(2 * Math.PI * f * t);
fs.mkdirSync(path.join(PUBLIC, 'sfx'), {recursive: true});
const save = (name: string, secs: number, peak: number, fn: (t: number) => number) => {
  const n = Math.round(secs * SR);
  const s = Float32Array.from({length: n}, (_, i) => fn(i / SR));
  let max = 1e-9;
  for (const v of s) max = Math.max(max, Math.abs(v));
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round((s[i] / max) * peak * 32767), 44 + i * 2);
  fs.writeFileSync(path.join(PUBLIC, 'sfx', `${name}.wav`), b);
};
/** Band-passed noise with a moving centre frequency (state-variable filter). */
const noise = (freq: (t: number) => number, q: number) => {
  let low = 0, band = 0;
  return (t: number) => {
    const f = 2 * Math.sin((Math.PI * Math.min(freq(t), 7000)) / SR);
    low += f * band;
    band += f * (rnd() - low - q * band);
    return band;
  };
};
const bell = (t: number, c: number, w: number) => Math.exp(-(((t - c) / w) ** 2));
const out = (t: number, len: number) => Math.min(1, Math.max(0, (len - t) / 0.03));

// A deep push of air under a soft hiss, loudest at 0.35 s: timeline.ts puts that moment on the camera's fastest frame.
const rumble = noise((t) => 55 + 45 * bell(t, 0.35, 0.2), 0.5), hiss = noise((t) => 700 + 2600 * bell(t, 0.35, 0.2), 1.1);
save('whoosh', 0.95, 0.75, (t) => (rumble(t) * 1.5 + hiss(t) * 0.3 * bell(t, 0.35, 0.15)) * bell(t, 0.35, 0.17) * out(t, 0.95));
// Dry, bright click for lettering that lands on a word.
const cl = noise(() => 4300, 0.45);
save('tap', 0.12, 0.6, (t) => (cl(t) * 0.8 + 0.35 * sin(1850, t)) * Math.min(1, t * 90) * Math.exp(-Math.max(0, t - 0.012) * 62));
const sw = noise((t) => 700 + 3000 * t * 2, 0.6);
save('swoosh', 0.5, 0.55, (t) => sw(t) * bell(t, 0.25, 0.12) * out(t, 0.5));
save('pop', 0.16, 0.7, (t) => Math.sin(2 * Math.PI * (420 * t + 900 * t * t * 4)) * Math.exp(-t * 32) * Math.min(1, t * 500));
save('blip', 0.5, 0.6, (t) => (sin(880, t) + 0.35 * sin(3520, t) * Math.exp(-t * 30)) * Math.exp(-t * 11) * out(t, 0.5));
save('tick', 0.05, 0.5, (t) => sin(2100, t) * Math.exp(-t * 130));
save('chime', 1.3, 0.55, (t) => ([1318.5, 1975.5, 2637].reduce((a, f, i) => a + sin(f, t) / (i + 1), 0)) * Math.exp(-t * 4) * out(t, 1.3));
save('thud', 0.9, 0.9, (t) => Math.sin(2 * Math.PI * (48 * t + 5 * (1 - Math.exp(-t * 18)))) * Math.exp(-t * 5.5) * out(t, 0.9));
save('ping', 1.2, 0.5, (t) => sin(620, t) * Math.exp(-t * 4.5) * out(t, 1.2));
save('buzz', 0.45, 0.5, (t) => Math.sign(sin(110, t)) * 0.5 * Math.exp(-t * 4) * out(t, 0.45));
const sc = noise(() => 3200, 0.5);
save('scrub', 0.5, 0.45, (t) => sc(t) * (0.35 + 0.65 * Math.abs(sin(9, t))) * bell(t, 0.25, 0.17));
save('shimmer', 1.5, 0.45, (t) => [523, 784, 1046, 1568, 2093].reduce((a, f, i) => a + (t > i * 0.09 ? sin(f, t) * Math.exp(-(t - i * 0.09) * 4) : 0), 0) * out(t, 1.5));

// Placeholder bed: a slow A minor pad without a beat, so it carries mood and leaves the rhythm to the voice.
// Replace public/sfx/music.wav with a licensed ambient track when you have one.
const len = 32;
const voices: [number, number, number, number][] = [ // Hz, level, swells per loop, phase
  [55, 0.5, 2, 0], [110, 0.6, 3, 0.2], [164.81, 0.36, 4, 0.55], [220, 0.32, 3, 0.75], [261.63, 0.16, 5, 0.3],
  [329.63, 0.18, 4, 0.1], [392, 0.1, 6, 0.6], [440, 0.09, 5, 0.85], [659.26, 0.04, 7, 0.4],
];
const tau = 2 * Math.PI;
save('music', len, 0.6, (t) => voices.reduce((a, [f, level, swells, ph]) => {
  const whole = Math.round(f * len) / len; // whole cycles: the loop has no seam
  const slow = Math.round(f * 1.004 * len) / len;
  return a + level * (0.55 + 0.45 * Math.sin(tau * ((swells * t) / len + ph))) * (sin(whole, t) + 0.6 * sin(slow, t) + 0.12 * sin(whole * 2, t));
}, 0));
console.log('sfx kit ready');
