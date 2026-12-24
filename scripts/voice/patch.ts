/**
 * npx tsx scripts/voice/patch.ts <id> <from> <to> <clip.wav>
 * Puts a newly recorded clip in place of the seconds from..to of public/voiceover/<id>.mix.wav, listens to it for its word times,
 * and moves every later word. For one misread sentence in a long recording, where a new transcription would take half an hour.
 * from and to lie in pauses. The clip is already cleaned and as loud as the rest.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {toCaptions, transcribe, type Language} from '@remotion/install-whisper-cpp';
import {alignScript} from '../../src/core/align.ts';
import type {VoiceFile, Word} from '../../src/core/types.ts';
import {CACHE, PUBLIC, ROOT, getVideo} from '../lib/util.ts';

const video = await getVideo(), [from, to] = process.argv.slice(3, 5).map(Number), clip = path.resolve(process.argv[5]);
const dir = path.join(PUBLIC, 'voiceover'), mix = path.join(dir, `${video.id}.mix.wav`), json = path.join(dir, `${video.id}.json`);
const voice: VoiceFile = JSON.parse(fs.readFileSync(json, 'utf8'));
const run = (...args: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);
const wav = path.join(CACHE, `${video.id}-patch.wav`), next = path.join(CACHE, `${video.id}-patched.wav`);
run('-i', clip, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav);
const long = (fs.statSync(wav).size - 44) / 32000, shift = Math.round((from + long - to) * 1000);
const result = await transcribe({model: 'large-v3-turbo', whisperPath: path.join(ROOT, 'whisper.cpp'), whisperCppVersion: '1.7.4', inputPath: wav,
  tokenLevelTimestamps: true, language: video.language as Language, splitOnWord: true, printOutput: false, additionalArgs: ['-t', '2', '-mc', '0']});
const heard: Word[] = [];
for (const c of toCaptions({whisperCppOutput: result}).captions) {
  if (!c.text.trim()) continue;
  if (heard.length && !c.text.startsWith(' ')) { heard.at(-1)!.text += c.text; heard.at(-1)!.endMs = c.endMs; }
  else heard.push({text: c.text.trim(), startMs: c.startMs, endMs: c.endMs});
}
for (const w of heard) w.endMs = Math.min(w.endMs, w.startMs + 250 + 95 * w.text.length);
const a = voice.words.findIndex((w) => w.startMs >= from * 1000 - 60), end = voice.words.findIndex((w) => w.startMs >= to * 1000 - 60), b = end < 0 ? voice.words.length : end;
const {words, matched} = alignScript(voice.words.slice(a, b).map((w) => w.text), heard);
console.log(`Heard: ${heard.map((w) => w.text).join(' ')}\nReplaced: ${voice.words.slice(a, b).map((w) => w.text).join(' ')}\nMatched ${matched}/${b - a}, later words move ${shift} ms`);
if (matched < (b - a) * 0.6) { console.error('This clip says something else. Nothing was changed.'); process.exit(1); }
const move = (w: Word, by: number): Word => ({...w, startMs: Math.round(w.startMs + by), endMs: Math.round(w.endMs + by)});
voice.words = [...voice.words.slice(0, a), ...words.map((w) => move(w, from * 1000)), ...voice.words.slice(b).map((w) => move(w, shift))];
voice.durationMs += shift;
run('-i', mix, '-i', clip, '-filter_complex', `[0]atrim=0:${from},asetpts=PTS-STARTPTS[x];[1]aresample=48000,aformat=channel_layouts=mono[y];[0]atrim=${to},asetpts=PTS-STARTPTS[z];[x][y][z]concat=n=3:v=0:a=1`, '-ar', '48000', '-c:a', 'pcm_s16le', next);
fs.copyFileSync(next, mix);
fs.writeFileSync(json, JSON.stringify(voice, null, 1));
