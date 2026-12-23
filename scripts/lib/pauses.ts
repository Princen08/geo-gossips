import {spawnSync} from 'node:child_process';

/** Measured silences of a recording in ms, [start, end]. Breaths may only be put in these. */
export const measurePauses = (file: string): [number, number][] =>
  [...spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'silencedetect=n=-42dB:d=0.12', '-f', 'null', '-'], {encoding: 'utf8'}).stderr
    .matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)].map((m) => [Math.round((Number(m[1]) - Number(m[2])) * 1000), Math.round(Number(m[1]) * 1000)]);
