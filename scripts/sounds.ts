/**
 * Imports the sound library: trims silence, evens out loudness and measures where each sound hits.
 *   npm run sounds                       everything in sounds/
 *   npm run sounds -- file|folder ...    adds those files to sounds/ first
 * Writes public/sfx/library/*.wav and src/core/soundCatalog.ts. Which event plays what: src/core/soundRoles.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFile, execFileSync} from 'node:child_process';
import {promisify} from 'node:util';
import {PUBLIC, ROOT, pool} from './lib/util.ts';

const AUDIO = /\.(wav|mp3|m4a|ogg|flac|aac)$/i;
const src = path.join(ROOT, 'sounds'), out = path.join(PUBLIC, 'sfx/library');
fs.mkdirSync(src, {recursive: true});
fs.mkdirSync(out, {recursive: true});
for (const arg of process.argv.slice(2)) {
  const p = path.resolve(arg);
  const files = fs.statSync(p).isDirectory() ? (fs.readdirSync(p, {recursive: true}) as string[]).map((f) => path.join(p, f)) : [p];
  for (const f of files.filter((x) => AUDIO.test(x))) fs.copyFileSync(f, path.join(src, path.basename(f)));
}
const run = promisify(execFile), SR = 48000;
const db = (v: number) => 20 * Math.log10(v + 1e-9);
const catalog: Record<string, {hit: number; seconds: number; hz: number}> = {};
const files = fs.readdirSync(src).filter((f) => AUDIO.test(f)).sort();
await pool(files, 4, async (file) => {
  const slug = path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const {stdout} = await run('ffmpeg', ['-v', 'error', '-i', path.join(src, file), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], {encoding: 'buffer', maxBuffer: 2 ** 28});
  const x = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.byteLength & ~3)));
  const step = SR / 200, env: number[] = []; // 5 ms
  for (let i = 0; i + step <= x.length; i += step) { let e = 0; for (let k = i; k < i + step; k++) e += x[k] * x[k]; env.push(Math.sqrt(e / step)); }
  const top = Math.max(...env);
  if (!(top > 0.0005)) return console.log(`skipped (silent): ${file}`);
  const on = env.findIndex((e) => e > top * 0.06), end = env.findLastIndex((e) => e > top * 0.02) + 1;
  // Loudness over 50 ms is what the ear compares, not the highest sample.
  let loud = 0;
  for (let i = 0; i < env.length; i++) { const w = env.slice(i, i + 10); loud = Math.max(loud, Math.sqrt(w.reduce((a, e) => a + e * e, 0) / 10)); }
  const peak = x.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
  const gain = Math.min(-15 - db(loud), -1.5 - db(peak), 24);
  const from = Math.max(0, on * 0.005 - 0.005), seconds = end * 0.005 - from;
  let cross = 0;
  for (let i = 1; i < x.length; i++) if (x[i] > 0 !== x[i - 1] > 0) cross++;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', from.toFixed(3), '-t', seconds.toFixed(3), '-i', path.join(src, file),
    '-af', `volume=${gain.toFixed(1)}dB,afade=t=in:d=0.002,afade=t=out:st=${Math.max(0, seconds - 0.04).toFixed(3)}:d=0.04`, '-ar', String(SR), '-c:a', 'pcm_s16le', path.join(out, `${slug}.wav`)]);
  catalog[slug] = {hit: Number((env.indexOf(top) * 0.005 - from).toFixed(3)), seconds: Number(seconds.toFixed(3)), hz: Math.round((cross / 2 / x.length) * SR)};
});
const rows = Object.keys(catalog).sort().map((k) => `  '${k}': ${JSON.stringify(catalog[k]).replace(/"/g, '').replace(/:/g, ': ').replace(/,/g, ', ')},`);
fs.writeFileSync(path.join(ROOT, 'src/core/soundCatalog.ts'), `// Written by npm run sounds. hit: seconds until the loudest moment. hz: rough brightness.\nexport const SOUNDS: Record<string, {hit: number; seconds: number; hz: number}> = {\n${rows.join('\n')}\n};\n`);
console.log(`${rows.length} sounds ready`);
