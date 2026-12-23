/**
 * Voiceover -> word timings, locally with whisper.cpp.
 *   npm run transcribe -- <video-id> [path/to/voice.wav|mp3|m4a] [--model large-v3-turbo]
 * Without a path it uses public/voiceover/<video-id>.<wav|mp3|m4a|aac|flac|ogg>.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {downloadWhisperModel, installWhisperCpp, toCaptions, transcribe, type Language, type WhisperModel} from '@remotion/install-whisper-cpp';
import {alignScript} from '../src/core/align.ts';
import {scriptWords} from '../src/core/timeline.ts';
import type {VoiceFile, Word} from '../src/core/types.ts';
import {measurePauses} from './lib/pauses.ts';
import {CACHE, PUBLIC, ROOT, getVideo} from './lib/util.ts';

const VERSION = '1.7.4';
const video = await getVideo();
const args = process.argv.slice(3);
const m = args.indexOf('--model');
const model = (m >= 0 ? args.splice(m, 2)[1] : video.language === 'en' ? 'small.en' : 'large-v3-turbo') as WhisperModel;

const dir = path.join(PUBLIC, 'voiceover');
let source = args[0] ? path.resolve(args[0]) : undefined;
source ??= ['wav', 'mp3', 'm4a', 'aac', 'flac', 'ogg'].map((e) => path.join(dir, `${video.id}.${e}`)).find((f) => fs.existsSync(f));
if (!source || !fs.existsSync(source)) {
  console.error(`No voiceover found. Put it at public/voiceover/${video.id}.wav (or .mp3/.m4a), or pass its path.`);
  process.exit(1);
}

const whisper = path.join(ROOT, 'whisper.cpp');
await installWhisperCpp({to: whisper, version: VERSION, printOutput: true});
const modelFile = path.join(whisper, `ggml-${model}.bin`);
if (!fs.existsSync(modelFile)) {
  console.log(`Downloading Whisper model ${model} (once)...`);
  await downloadWhisperModel({model, folder: whisper, printOutput: true});
}

fs.mkdirSync(CACHE, {recursive: true});
const wav = path.join(CACHE, `${video.id}-16k.wav`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', source, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
const durationMs = Math.round((fs.statSync(wav).size / 32000) * 1000);

console.log(`Transcribing ${path.basename(source)} (${(durationMs / 1000).toFixed(1)} s) with ${model}...`);
// Whisper can lose its place in a long recording and squeeze the rest into the last second, so it gets pieces cut in pauses.
const PIECE = 11;
const pauses = [...spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', 'silencedetect=n=-36dB:d=0.22', '-f', 'null', '-'], {encoding: 'utf8'}).stderr
  .matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)].map((m) => ({at: Number(m[1]) - Number(m[2]) / 2, long: Number(m[2])}));
const cuts = [0];
while (durationMs / 1000 - cuts.at(-1)! > PIECE * 1.3) {
  const from = cuts.at(-1)!, near = pauses.filter((x) => x.at > from + PIECE * 0.5 && x.at < from + PIECE * 1.3);
  cuts.push(near.length ? near.reduce((x, y) => (y.long > x.long ? y : x)).at : from + PIECE);
}
const heard: Word[] = [];
for (const [i, from] of cuts.entries()) {
  const piece = path.join(CACHE, `${video.id}-16k-${i}.wav`), to = cuts[i + 1] ?? durationMs / 1000;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(from), '-t', String(to - from), '-i', wav, '-c:a', 'pcm_s16le', piece]);
  const result = await transcribe({
    model, whisperPath: whisper, whisperCppVersion: VERSION, inputPath: piece, tokenLevelTimestamps: true,
    language: video.language as Language, splitOnWord: true, printOutput: false,
    additionalArgs: ['-t', String(Math.max(2, os.cpus().length)), '-mc', '0'],
  });
  fs.rmSync(piece);
  // Whisper reports sub-word tokens. A token without a leading space continues the previous word.
  let last: Word | undefined;
  for (const c of toCaptions({whisperCppOutput: result}).captions) {
    if (!c.text.trim() || /^\s*[[(].*[\])]\s*$/.test(c.text)) continue;
    const endMs = Math.min(c.endMs, (to - from) * 1000) + from * 1000;
    if (last && !c.text.startsWith(' ')) { last.text += c.text; last.endMs = endMs; }
    else heard.push((last = {text: c.text.trim(), startMs: c.startMs + from * 1000, endMs}));
  }
  console.log(`piece ${i + 1}/${cuts.length} done`);
}
// Whisper stretches a word over the silence behind it. Cap it, so captions clear and music rises in pauses.
for (const w of heard) w.endMs = Math.min(w.endMs, w.startMs + 250 + 95 * w.text.length);
if (!heard.length) throw new Error('Whisper heard no speech in this file');

const script = scriptWords(video);
const {words, matched} = alignScript(script, heard);
const ratio = matched / script.length;
console.log(`Heard: ${heard.map((w) => w.text).join(' ')}`);
console.log(`Matched ${matched}/${script.length} script words (${Math.round(ratio * 100)}%), others were interpolated.`);
if (ratio < 0.6) {
  console.error('The recording and the script differ too much. Update `say` in the video file to what is really said, then run this again.');
  process.exit(1);
}
// Broadcast chain: 80 Hz high-pass, 3:1 compression, clarity around 3.5 kHz. None of it changes the timing.
const audio = path.join(dir, `${video.id}.mix.wav`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', source, '-af',
  'highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=8:release=160:makeup=2,equalizer=f=3500:t=q:w=1:g=2.5,loudnorm=I=-16:TP=-2:LRA=9',
  '-ar', '48000', '-c:a', 'pcm_s16le', audio]);
// Nobody starts a word inside a pause: move it to where the voice really comes back.
for (const [i, w] of words.entries()) {
  const p = pauses.find((x) => w.startMs > (x.at - x.long / 2) * 1000 - 120 && w.startMs < (x.at + x.long / 2) * 1000);
  if (!p) continue;
  const back = Math.round((p.at + p.long / 2) * 1000);
  if (w.endMs <= back + 40 || (words[i + 1] && words[i + 1].startMs <= back + 40)) continue;
  w.startMs = back;
  if (i) words[i - 1].endMs = Math.min(words[i - 1].endMs, Math.round((p.at - p.long / 2) * 1000) + 60);
}
const rushed = words.filter((w, i) => i && w.startMs - words[i - 1].startMs < 45).length;
if (rushed > 3) console.warn(`warning: ${rushed} words are timed impossibly fast. Listen, and compare the timing before rendering.`);
const out: VoiceFile = {audio: `voiceover/${path.basename(audio)}`, durationMs, words, pauses: measurePauses(audio)};
fs.writeFileSync(path.join(dir, `${video.id}.json`), JSON.stringify(out, null, 1));
console.log(`Saved public/voiceover/${video.id}.json. Captions, cues and scene lengths now follow the voice.`);
