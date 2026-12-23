/**
 *   npm run music [-- file ...]    copies tracks to music/, trims silence, sets the level the mix expects
 * Writes public/music/<name>.wav. Use it with `music: 'music/<name>.wav'` in a video; the default is in src/Short.tsx.
 * A text file music/<name>.eq holds extra ffmpeg filters for one track, e.g. to clear room for the voice.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {PUBLIC, ROOT} from './lib/util.ts';

const src = path.join(ROOT, 'music'), out = path.join(PUBLIC, 'music');
fs.mkdirSync(src, {recursive: true});
fs.mkdirSync(out, {recursive: true});
const slug = (f: string) => path.parse(f).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const f of process.argv.slice(2)) fs.copyFileSync(f, path.join(src, slug(f).replace(/^[0-9a-f]{8}-/, '') + path.extname(f).toLowerCase()));
for (const f of fs.readdirSync(src).filter((x) => /\.(wav|mp3|m4a|ogg|flac|aac)$/i.test(x))) {
  const eq = path.join(src, `${path.parse(f).name}.eq`);
  const chain = ['silenceremove=stop_periods=-1:stop_duration=0.5:stop_threshold=-60dB', ...(fs.existsSync(eq) ? [fs.readFileSync(eq, 'utf8').trim()] : []), 'loudnorm=I=-17.7:TP=-3:LRA=7', 'aresample=48000'];
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(src, f), '-vn', '-af', chain.join(','), '-c:a', 'pcm_s16le', path.join(out, `${slug(f)}.wav`)]);
  console.log(`public/music/${slug(f)}.wav`);
}
