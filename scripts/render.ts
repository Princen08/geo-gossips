/**
 *   npm run stills -- <id> [seconds,seconds,...]   contact sheet for review (default: 2 per beat)
 *   npm run render -- <id> [--draft] [--frames=0-299] [--concurrency=2] [--shards=4]
 *     --draft: 540x960 at 30 fps, same timing, several times faster
 *     --4k: 2160x3840 at 60 fps, several times slower. The sharpest file for YouTube
 *     --sound-sample: only the sound, as an MP3 beside the storyboard. Works with placeholders and draws no picture
 *     --sound-only: keeps the picture of the finished file and replaces only its sound
 *     --resume: goes on after a crash with the finished pieces
 *     --shards: separate browsers, for machines without a GPU
 * The finished file is loudness-normalised to -14 LUFS / -1 dBTP.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, renderMedia, selectComposition, type ChromiumOptions} from '@remotion/renderer';
import sharp from 'sharp';
import {ROOT, getVideo, pool} from './lib/util.ts';
import {startEsriRelay} from './lib/esri.ts';
import {loadTimeline} from './lib/load.ts';
import {imagesOf} from './lib/images.ts';

const video = await getVideo();
const stills = process.env.npm_lifecycle_event === "stills" || process.argv.includes("--stills");
const sample = process.argv.includes('--sound-sample');
const draft = process.argv.includes('--draft'), uhd = process.argv.includes('--4k');
if (draft && uhd) throw new Error('Choose --draft or --4k');
const flag = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
const list = process.argv.slice(3).find((a) => /^[\d.,]+$/.test(a));
const waiting = imagesOf(video).filter((x) => x.state === 'missing' || (x.state === 'placeholder' && !stills && !draft && !sample));
if (waiting.length) { console.error(`Pictures still needed: ${waiting.map((x) => x.name).join(', ')}. Run: npm run images -- ${video.id}`); process.exit(1); }
const out = path.join(ROOT, 'out', video.id);
fs.mkdirSync(out, {recursive: true});

const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const chromiumOptions: ChromiumOptions = {gl: (process.env.REMOTION_GL as 'angle' | 'swangle') ?? 'angle'};
const relay = video.imagery === 'esri' ? await startEsriRelay() : null;
const scale = draft ? 0.5 : uhd ? 2 : 1;
const inputProps = {id: video.id, timeline: null, esriTiles: relay?.url ?? null, density: scale};
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), symlinkPublicDir: true, webpackOverride: (c) => c});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const composition = await selectComposition({serveUrl, id: video.id, inputProps, puppeteerInstance, chromiumOptions, browserExecutable});
const {fps, durationInFrames} = composition;

if (stills) {
  const t = loadTimeline(video);
  const frames = (list ? list.split(',').map((s) => Math.round(Number(s) * fps)) : t.beats.flatMap((b) => [b.from + (b.to - b.from) * 0.4, b.from + (b.to - b.from) * 0.88]))
    .map((f) => Math.min(durationInFrames - 1, Math.round(f)));
  const [w, h] = video.format === 'wide' ? [768, 432] : [432, 768];
  const shots: {input: Buffer; left: number; top: number}[] = [];
  const cols = Math.min(video.format === 'wide' ? 4 : 5, frames.length);
  await pool(frames.map((f, i) => ({f, i})), Number(flag("pages") ?? 2), async ({f, i}) => {
    const {buffer} = await renderStill({serveUrl, composition, inputProps, frame: f, scale: uhd ? 2 : 1, puppeteerInstance, chromiumOptions, output: null, imageFormat: 'jpeg', onBrowserLog: process.env.DEBUG_MAP ? (l) => console.log(l.text) : undefined, jpegQuality: 92, timeoutInMilliseconds: 120000});
    if (list) fs.writeFileSync(path.join(out, `still-${(f / fps).toFixed(1)}s.jpg`), buffer!);
    const tag = Buffer.from(`<svg width="${w}" height="30"><rect width="120" height="30" fill="#000a"/><text x="8" y="21" font-family="sans-serif" font-size="18" fill="#fff">${(f / fps).toFixed(1)}s</text></svg>`);
    shots.push({input: await sharp(buffer!).resize(w, h).composite([{input: tag, left: 0, top: 0}]).toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h});
  });
  const file = path.join(out, `stills${process.env.TAGX ?? ''}.jpg`);
  await sharp({create: {width: cols * w, height: Math.ceil(frames.length / cols) * h, channels: 3, background: '#000'}}).composite(shots).jpeg({quality: 90}).toFile(file);
  console.log(file);
} else if (sample) {
  const wav = path.join(out, 'sound-sample.wav'), mp3 = path.join(out, 'sound-sample.mp3');
  await renderMedia({serveUrl, chromiumOptions, browserExecutable, puppeteerInstance, composition: {...composition, props: {...composition.props, soundOnly: true}}, inputProps: {...inputProps, soundOnly: true}, outputLocation: wav, codec: 'wav'});
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', '-b:a', '192k', mp3]);
  fs.rmSync(wav);
  console.log(mp3);
} else {
  const raw = path.join(out, 'raw.mkv'), file = path.join(out, `${video.id}${draft ? '-draft' : uhd ? '-4k' : ''}.mp4`);
  const range = flag('frames')?.split('-').map(Number) as [number, number] | undefined;
  const [first, last] = range ?? [0, durationInFrames - 1];
  const shards = Math.max(1, Number(flag('shards') ?? 1));
  const common = {
    serveUrl, chromiumOptions, browserExecutable, imageFormat: 'jpeg', jpegQuality: 95, pixelFormat: 'yuv420p', colorSpace: 'bt709',
    scale, timeoutInMilliseconds: 180000,
  } as const;
  const began = Date.now(), total = last - first + 1;
  let shown = -1;
  const progress = (i: number, frames: number) => {
    done[i] = frames;
    const p = Math.floor((done.reduce((x, y) => x + y, 0) / total) * 50) * 2;
    if (p > shown) console.log(`render ${(shown = p)}% (${Math.round((Date.now() - began) / 1000)} s)`);
  };
  // Pieces of two seconds. A finished piece is kept: a failed one is tried again, and --resume continues after a crash (only if nothing in the video changed).
  const size = Math.round(fps * 2), count = Math.max(1, Math.ceil(total / size)), pieces = path.join(out, `pieces${draft ? '-draft' : uhd ? '-4k' : ''}`);
  const keep = process.argv.includes('--sound-only');
  if (keep && !fs.existsSync(file)) throw new Error(`--sound-only needs a finished ${file}`);
  if (!keep && !process.argv.includes('--resume')) fs.rmSync(pieces, {recursive: true, force: true});
  fs.mkdirSync(pieces, {recursive: true});
  const parts = Array.from({length: count}, (_, i) => path.join(pieces, `${first + i * size}-${Math.min(last, first + (i + 1) * size - 1)}.mp4`));
  const done = Array(count).fill(0);
  const queue = parts.map((_, i) => i).filter((i) => !fs.existsSync(parts[i]) || !(done[i] = Math.min(size, total - i * size)));
  // One browser means one GPU process. Without a GPU that is one busy core, so shards use separate browsers.
  if (!keep) await Promise.all(Array.from({length: Math.min(shards, queue.length)}, async (_, worker) => {
    let browser = worker === 0 ? puppeteerInstance : await openBrowser('chrome', {browserExecutable, chromiumOptions});
    for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
      const piece = i, half = parts[piece].replace('.mp4', '.half.mp4'), range = path.basename(parts[piece], '.mp4').split('-').map(Number) as [number, number];
      for (let attempt = 1; ; attempt++) {
        try {
          await renderMedia({
            ...common, composition, inputProps, puppeteerInstance: browser, outputLocation: half, codec: 'h264', crf: uhd ? 20 : 17, // 4K at 17 would be about 70 Mbit/s
            muted: true, frameRange: range, concurrency: Number(flag('concurrency') ?? (shards > 1 ? 1 : 0)) || null,
            onProgress: ({renderedFrames}) => progress(piece, renderedFrames),
            onBrowserLog: (l) => { if (l.text.startsWith('map waits')) console.log(l.text); },
          });
          fs.renameSync(half, parts[piece]);
          break;
        } catch (e) {
          console.error(`piece ${range.join('-')} failed (${attempt}): ${String(e).slice(0, 160)}`);
          if (attempt === 4) throw e;
          if (worker) { await browser.close({silent: true}).catch(() => {}); browser = await openBrowser('chrome', {browserExecutable, chromiumOptions}); }
        }
      }
    }
    if (worker) await browser.close({silent: true});
  }));
  // Sound is rendered in one piece, without the map, so there is never a seam in it.
  const sound = path.join(out, 'sound.wav');
  await renderMedia({...common, composition: {...composition, props: {...composition.props, soundOnly: true}}, inputProps: {...inputProps, soundOnly: true}, puppeteerInstance, outputLocation: sound, codec: 'wav', frameRange: [first, last]});
  const joined = path.join(out, 'parts.txt');
  fs.writeFileSync(joined, parts.map((p) => `file '${path.basename(pieces)}/${path.basename(p)}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...(keep ? ['-i', file] : ['-f', 'concat', '-safe', '0', '-i', joined]), '-i', sound, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'pcm_s16le', raw]);
  for (const f of [sound, joined]) fs.rmSync(f, {force: true});
  if (!keep) fs.rmSync(pieces, {recursive: true, force: true});
  // Pieces that did not come from this very run (cut out of a finished file) may count time in other units; joined, they play at the wrong speed.
  const seconds = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw], {encoding: 'utf8'}));
  if (Math.abs(seconds - total / fps) > 1) throw new Error(`The joined picture lasts ${seconds} s instead of ${(total / fps).toFixed(1)} s. It is kept as ${raw}: rebuild its frame times, or render without --resume.`);
  const target = 'loudnorm=I=-14:TP=-1:LRA=11';
  const probe = spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', `${target}:print_format=json`, '-vn', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
  const m = JSON.parse(probe.slice(probe.lastIndexOf('{'), probe.lastIndexOf('}') + 1));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af',
    `${target}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=192000,alimiter=limit=0.8:level=false:attack=1:release=60`,
    '-ar', '48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', file]);
  fs.rmSync(raw);
  // The picture carries no credit line, so the description has to.
  fs.writeFileSync(path.join(out, 'credits.txt'), [
    video.imagery === 'esri' ? 'Imagery: Esri, Vantor, Earthstar Geographics, and the GIS User Community. NASA Blue Marble.'
      : 'Imagery: NASA Blue Marble. ESA WorldCover 2021, contains modified Copernicus Sentinel data (2021), CC BY 4.0.',
    'Terrain: Mapzen/Tilezen terrain tiles (SRTM, GMTED2010, ETOPO1). Boundaries: Natural Earth.',
    ...Object.values(video.images ?? {}).flatMap((x) => x.credit ?? []), ''].join('\n'));
  const length = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', file], {encoding: 'utf8'}));
  if (Math.abs(length - total / fps) > 0.1) console.error(`WARNING: the picture lasts ${length} s instead of ${(total / fps).toFixed(2)} s`);
  console.log(`rendered in ${Math.round((Date.now() - began) / 1000)} s`);
  console.log(file);
}
await puppeteerInstance.close({silent: true});
relay?.close();
