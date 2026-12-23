/**
 *   npm run stills -- <id> [seconds,seconds,...]   contact sheet for review (default: 2 per beat)
 *   npm run render -- <id> [--draft] [--frames=0-299] [--concurrency=2] [--shards=4]
 *     --draft: 540x960 at 30 fps, same timing, several times faster
 *     --sound-only: keeps the picture of the finished file and replaces only its sound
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

const video = await getVideo();
const stills = process.env.npm_lifecycle_event === "stills" || process.argv.includes("--stills");
const draft = process.argv.includes('--draft');
const flag = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
const list = process.argv.slice(3).find((a) => /^[\d.,]+$/.test(a));
const out = path.join(ROOT, 'out', video.id);
fs.mkdirSync(out, {recursive: true});

const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const chromiumOptions: ChromiumOptions = {gl: (process.env.REMOTION_GL as 'angle' | 'swangle') ?? 'angle'};
const relay = video.imagery === 'esri' ? await startEsriRelay() : null;
const inputProps = {id: video.id, timeline: null, esriTiles: relay?.url ?? null, draft};
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), symlinkPublicDir: true, webpackOverride: (c) => c});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const composition = await selectComposition({serveUrl, id: video.id, inputProps, puppeteerInstance, chromiumOptions, browserExecutable});
const {fps, durationInFrames} = composition;

if (stills) {
  const t = loadTimeline(video);
  const frames = (list ? list.split(',').map((s) => Math.round(Number(s) * fps)) : t.beats.flatMap((b) => [b.from + (b.to - b.from) * 0.4, b.from + (b.to - b.from) * 0.88]))
    .map((f) => Math.min(durationInFrames - 1, Math.round(f)));
  const [w, h] = [432, 768];
  const shots: {input: Buffer; left: number; top: number}[] = [];
  const cols = Math.min(5, frames.length);
  await pool(frames.map((f, i) => ({f, i})), 2, async ({f, i}) => {
    const {buffer} = await renderStill({serveUrl, composition, inputProps, frame: f, puppeteerInstance, chromiumOptions, output: null, imageFormat: 'jpeg', onBrowserLog: process.env.DEBUG_MAP ? (l) => console.log(l.text) : undefined, jpegQuality: 92, timeoutInMilliseconds: 120000});
    if (list) fs.writeFileSync(path.join(out, `still-${(f / fps).toFixed(1)}s.jpg`), buffer!);
    const tag = Buffer.from(`<svg width="${w}" height="30"><rect width="120" height="30" fill="#000a"/><text x="8" y="21" font-family="sans-serif" font-size="18" fill="#fff">${(f / fps).toFixed(1)}s</text></svg>`);
    shots.push({input: await sharp(buffer!).resize(w, h).composite([{input: tag, left: 0, top: 0}]).toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h});
  });
  const file = path.join(out, `stills${process.env.TAGX ?? ''}.jpg`);
  await sharp({create: {width: cols * w, height: Math.ceil(frames.length / cols) * h, channels: 3, background: '#000'}}).composite(shots).jpeg({quality: 90}).toFile(file);
  console.log(file);
} else if (process.argv.includes('--sound-sample')) {
  // Voice, effects and music without the picture, for approval with the storyboard.
  const wav = path.join(out, 'sample.wav'), mp3 = path.join(out, `${video.id}-sound-sample.mp3`);
  await renderMedia({serveUrl, chromiumOptions, browserExecutable, composition: {...composition, props: {...composition.props, soundOnly: true}}, inputProps: {...inputProps, soundOnly: true}, puppeteerInstance, outputLocation: wav, codec: 'wav'});
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', '-b:a', '192k', mp3]);
  fs.rmSync(wav);
  console.log(mp3);
} else {
  const raw = path.join(out, 'raw.mkv'), file = path.join(out, `${video.id}${draft ? '-draft' : ''}.mp4`);
  const range = flag('frames')?.split('-').map(Number) as [number, number] | undefined;
  const [first, last] = range ?? [0, durationInFrames - 1];
  const shards = Math.max(1, Number(flag('shards') ?? 1));
  const common = {
    serveUrl, chromiumOptions, browserExecutable, imageFormat: 'jpeg', jpegQuality: 95, pixelFormat: 'yuv420p', colorSpace: 'bt709',
    scale: Number(flag('scale') ?? (draft ? 0.5 : 1)), timeoutInMilliseconds: 180000,
  } as const;
  const began = Date.now(), total = last - first + 1, done = Array(shards).fill(0);
  let shown = -1;
  const progress = (i: number, frames: number) => {
    done[i] = frames;
    const p = Math.floor((done.reduce((x, y) => x + y, 0) / total) * 20) * 5;
    if (p > shown) console.log(`render ${(shown = p)}% (${Math.round((Date.now() - began) / 1000)} s)`);
  };
  const parts = Array.from({length: shards}, (_, i) => path.join(out, `part-${i}.mp4`));
  const keep = process.argv.includes('--sound-only');
  if (keep && !fs.existsSync(file)) throw new Error(`--sound-only needs a finished ${file}`);
  // One browser means one GPU process. Without a GPU that is one busy core, so shards use separate browsers.
  if (!keep) await Promise.all(parts.map(async (outputLocation, i) => {
    const browser = i === 0 ? puppeteerInstance : await openBrowser('chrome', {browserExecutable, chromiumOptions});
    await renderMedia({
      ...common, composition, inputProps, puppeteerInstance: browser, outputLocation, codec: 'h264', crf: 17, muted: true,
      frameRange: [first + Math.round((total * i) / shards), first + Math.round((total * (i + 1)) / shards) - 1],
      concurrency: Number(flag('concurrency') ?? (shards > 1 ? 1 : 0)) || null,
      onProgress: ({renderedFrames}) => progress(i, renderedFrames),
    });
    if (i) await browser.close({silent: true});
  }));
  // Sound is rendered in one piece, without the map, so there is never a seam in it.
  const sound = path.join(out, 'sound.wav');
  await renderMedia({...common, composition: {...composition, props: {...composition.props, soundOnly: true}}, inputProps: {...inputProps, soundOnly: true}, puppeteerInstance, outputLocation: sound, codec: 'wav', frameRange: [first, last]});
  const joined = path.join(out, 'parts.txt');
  fs.writeFileSync(joined, parts.map((p) => `file '${path.basename(p)}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...(keep ? ['-i', file] : ['-f', 'concat', '-safe', '0', '-i', joined]), '-i', sound, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'pcm_s16le', raw]);
  for (const f of [...parts, sound, joined]) fs.rmSync(f, {force: true});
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
    'Terrain: Mapzen/Tilezen terrain tiles (SRTM, GMTED2010, ETOPO1). Boundaries: Natural Earth.', ...(video.credits ?? []), ''].join('\n'));
  console.log(`rendered in ${Math.round((Date.now() - began) / 1000)} s`);
  console.log(file);
}
await puppeteerInstance.close({silent: true});
relay?.close();
