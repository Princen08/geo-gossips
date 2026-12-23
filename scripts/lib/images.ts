import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {VideoConfig} from '../../src/core/types.ts';
import {PUBLIC} from './util.ts';

/** Written beside a placeholder. The placeholder counts as such only while the file is unchanged, so overwriting it by hand works too. */
export const markerOf = (file: string) => `${file}.placeholder`;
export const fingerprint = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/** Every picture file the video uses, once, with its description and whether the real file is there. */
export const imagesOf = (v: VideoConfig, dir = PUBLIC) => {
  const found = new Map<string, {name: string; file: string; cutout: boolean; shape?: string; beats: number[]; minWidth: number; state: 'ready' | 'placeholder' | 'missing'; what?: string; prompt?: string; real?: boolean}>();
  v.beats.forEach((b, i) => {
    for (const el of b.elements ?? []) {
      if (el.type !== 'sticker' && el.type !== 'swap' && el.type !== 'footage' && el.type !== 'page') continue;
      const photo = el.type === 'footage' || el.type === 'page';
      const file = path.join(dir, photo ? 'footage' : 'stickers', el.src), old = found.get(file);
      const minWidth = el.type === 'page' ? Math.round(1080 * Math.max(1, ...(el.views ?? []).map((x) => x.zoom))) : el.type === 'footage' ? (el.shape === 'full' ? 1080 : Math.round((el.width ?? 560) * 1.2)) : Math.round(el.width * 1.2);
      if (old) { if (!old.beats.includes(i + 1)) old.beats.push(i + 1); old.minWidth = Math.max(old.minWidth, minWidth); continue; }
      const state = !fs.existsSync(file) ? 'missing' : fs.existsSync(markerOf(file)) && fs.readFileSync(markerOf(file), 'utf8') === fingerprint(file) ? 'placeholder' : 'ready';
      found.set(file, {name: el.src, file, cutout: !photo, shape: el.type === 'page' ? 'page' : el.type === 'footage' ? el.shape : undefined, beats: [i + 1], minWidth, state, ...v.images?.[el.src]});
    }
  });
  return [...found.values()];
};
