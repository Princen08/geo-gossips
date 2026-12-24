/**
 * npm run layout -- <id>    Estimates where names, numbers and figures stand on screen, without drawing a frame.
 * Reports what leaves the picture and what covers something else. Flat views only (pitch up to 5 degrees); sizes are estimates.
 */
import fs from 'node:fs';
import path from 'node:path';
import {cameraAt} from '../src/core/motion.ts';
import {H, MAP_PADDING, SAFE, W, setFormat} from '../src/core/theme.ts';
import {loadTimeline} from './lib/load.ts';
import {PUBLIC, getVideo} from './lib/util.ts';
import sharp from 'sharp';

const v = await getVideo(), t = loadTimeline(v), STAGE_TYPES = ['board', 'page', 'profile', 'depth', 'scene', 'footage'];
setFormat(v.format, v.captions);
const rad = Math.PI / 180, mercY = (lat: number) => 0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2)) / (2 * Math.PI);
type Box = {name: string; kind: string; l: number; r: number; t: number; b: number};
const shape = new Map<string, number>();
for (const {el} of t.elements) if (el.type === 'sticker' && !shape.has(el.src)) {
  const f = path.join(PUBLIC, 'stickers', el.src), m = fs.existsSync(f) ? await sharp(f).metadata() : null;
  shape.set(el.src, m ? m.height! / m.width! : 1);
}
const plain = (s: string) => s.replace(/\*\*/g, '');
const boxesAt = (frame: number): Box[] | null => {
  const pose = cameraAt(frame, v, t);
  if (pose.pitch > 5) return null;
  const world = 512 * 2 ** pose.zoom, a = -pose.bearing * rad, cx = (W + MAP_PADDING.left - MAP_PADDING.right) / 2, cy = (H + MAP_PADDING.top - MAP_PADDING.bottom) / 2;
  const at = ([lng, lat]: readonly [number, number]) => {
    const x = ((lng - pose.center[0]) / 360) * world, y = (mercY(lat) - mercY(pose.center[1])) * world;
    return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  };
  const box = (name: string, kind: string, x: number, y: number, w: number, h: number): Box => ({name, kind, l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2});
  const live = t.elements.filter((e) => e.from <= frame && e.to > frame);
  const stage = live.some(({el}) => STAGE_TYPES.includes(el.type) && (el.type !== 'footage' || el.shape === 'full'));
  return live.flatMap(({el}): Box[] => {
    if (stage && 'center' in el && el.center) return [];
    if (el.type === 'label') { const [x, y] = at(el.center), s = el.size ?? 76; return [box(plain(el.text), 'label', x + (el.dx ?? 0), y + (el.dy ?? 0), Math.max(...plain(el.text).split('\n').map((q) => q.length)) * s * 0.53, s * 0.95)]; }
    if (el.type === 'pin') { const [x, y] = at(el.center), w = el.text.length * 36, d = el.side === 'left' ? -1 : 1; return [box(el.text, 'pin', x + d * (44 + w / 2), y - 125, w, 62)]; }
    if (el.type === 'sticker') { const [x, y] = el.center ? at(el.center) : [el.x ?? SAFE.cx, el.y ?? H * 0.4]; return [box(el.src, 'figure', x, y, el.width * 0.86, el.width * shape.get(el.src)! * 0.92)]; }
    if (el.type === 'footage' && el.shape === 'card') { const w = el.width ?? 560; return el.center ? [] : [box(el.src, 'figure', el.x ?? SAFE.cx, el.y ?? 720, w, w * (el.ratio ?? 0.75))]; }
    if (el.type === 'counter') {
      const [x, y] = el.center ? at(el.center) : [el.x ?? SAFE.cx, el.y ?? 400], n = `${el.prefix ?? ''}${el.value.toLocaleString('en-US')}`.length * 70 + (el.suffix ?? '').length * 44;
      return [box(`${el.prefix ?? ''}${el.value}${el.suffix ?? ''}`, 'number', x, y, Math.max(n, (el.caption ?? '').length * 27), el.caption ? 190 : 125)];
    }
    return [];
  });
};
const M = 36; let count = 0;
t.beats.forEach((b, k) => {
  const found = new Map<string, string>(), sec = (f: number) => (f / t.fps).toFixed(1);
  for (let f = b.from + 6; f < b.to - 6; f += 12) {
    // While the camera travels things may pass the edge.
    if (t.moves.some((m) => m.from <= f && m.to > f + t.fps * 0.15)) continue;
    const boxes = boxesAt(f); if (!boxes) continue;
    for (const [i, x] of boxes.entries()) {
      const out = [x.l < M && `left ${Math.round(M - x.l)}`, x.r > W - M && `right ${Math.round(x.r - W + M)}`, x.t < M && `top ${Math.round(M - x.t)}`, x.b > H - M && `bottom ${Math.round(x.b - H + M)}`].filter(Boolean);
      if (out.length && !found.has(x.name)) found.set(x.name, `${sec(f)}s "${x.name}" is out of the picture: ${out.join(', ')} px`);
      for (const y of boxes.slice(i + 1)) {
        const w = Math.min(x.r, y.r) - Math.max(x.l, y.l), h = Math.min(x.b, y.b) - Math.max(x.t, y.t), id = `${x.name}|${y.name}`;
        if (w > 8 && h > 8 && (x.kind !== 'figure' || y.kind !== 'figure' || w * h > 0.35 * Math.min((x.r - x.l) * (x.b - x.t), (y.r - y.l) * (y.b - y.t))) && !found.has(id)) found.set(id, `${sec(f)}s "${x.name}" and "${y.name}" overlap by ${Math.round(w)} x ${Math.round(h)} px`);
      }
    }
  }
  for (const m of found.values()) { count++; console.log(`beat ${k + 1}, ${m}`); }
});
console.log(count ? `${count} places to look at` : 'layout is clear');
