import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {Element, VideoConfig} from '../../src/core/types.ts';
import {PUBLIC} from './util.ts';

/** Written beside a placeholder. The placeholder counts as such only while the file is unchanged, so overwriting it by hand works too. */
export const markerOf = (file: string) => `${file}.placeholder`;
export const fingerprint = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

type Picture = {src: string; photo: boolean; shape?: string; minWidth: number};
const sticker = (src: string | undefined, minWidth: number): Picture[] => (src ? [{src, photo: false, minWidth: Math.round(minWidth)}] : []);
/** The picture files one element shows. A new element with a `src` is added here, so the user is asked for it. */
const picturesOf = (el: Element): Picture[] => {
  switch (el.type) {
    case 'sticker': case 'swap': return sticker(el.src, el.width * 1.2);
    case 'bloom': return sticker(el.src, el.stay ? 400 : (el.width ?? 500) * 1.1);
    case 'petals': return sticker(el.src, 400);
    case 'garden': return sticker(el.src, el.width * 1.2);
    case 'crowd': return (el.srcs ?? []).flatMap((x) => sticker(x, 400));
    case 'stack': return sticker(el.src, 600);
    case 'travel': return sticker(el.src, (el.width ?? 190) * 2);
    case 'gather': return sticker(el.src, 400);
    case 'footage': return [{src: el.src, photo: true, shape: el.shape, minWidth: el.shape === 'full' ? 1080 : Math.round((el.width ?? 560) * 1.2)}];
    case 'page': return [{src: el.src, photo: true, shape: 'page', minWidth: Math.round(1080 * Math.max(1, ...(el.views ?? []).map((x) => x.zoom)))}];
    case 'scene': { const zoom = Math.max(1, ...(el.views ?? []).map((x) => x.zoom));
      return [...(el.src ? [{src: el.src, photo: true, shape: 'full', minWidth: Math.round(1080 * zoom)}] : []), ...el.actors.flatMap((a) => sticker(a.src, (a.height ?? 330) * 0.7 * zoom))]; }
    default: return [];
  }
};

/** Every picture file the video uses, once, with its description and whether the real file is there. */
export const imagesOf = (v: VideoConfig, dir = PUBLIC) => {
  const found = new Map<string, {name: string; file: string; cutout: boolean; shape?: string; beats: number[]; minWidth: number; state: 'ready' | 'placeholder' | 'missing'; what?: string; prompt?: string; real?: boolean}>();
  v.beats.forEach((b, i) => {
    for (const el of b.elements ?? []) {
      for (const {src, photo, shape, minWidth} of picturesOf(el)) {
      const file = path.join(dir, photo ? 'footage' : 'stickers', src), old = found.get(file);
      if (old) { if (!old.beats.includes(i + 1)) old.beats.push(i + 1); old.minWidth = Math.max(old.minWidth, minWidth); continue; }
      const state = !fs.existsSync(file) ? 'missing' : fs.existsSync(markerOf(file)) && fs.readFileSync(markerOf(file), 'utf8') === fingerprint(file) ? 'placeholder' : 'ready';
      found.set(file, {name: src, file, cutout: !photo, shape, beats: [i + 1], minWidth, state, ...v.images?.[src]});
      }
    }
  });
  return [...found.values()];
};
