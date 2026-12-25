import type {Map as GLMap} from 'maplibre-gl';
import type {MultiPolygon, Position} from 'geojson';
import {random, staticFile} from 'remotion';
import {boxOf, centroid, groupParts, mercY} from './geo.ts';
import {leaving, ramp} from './motion.ts';
import type {TElement} from './timeline.ts';
import type {Element, LngLat} from './types.ts';

/** Picture made by scripts/shapes/border-shrink.py: red = km to the own border x 2, green = number of the country in `flags`, blue = share of land. */
export type Field = {box: [number, number, number, number]; flags: string[]; w: number; h: number; data: Uint8ClampedArray};
export type Fields = Record<string, Field>;
type Shrink = Extract<Element, {type: 'shrink'}>;
export type Grain = {p: LngLat; d: number; color: string; area: string};
/** Colours of the flags for the dust, by element: known once the map has painted them. */
export const grains: Record<string, Grain[]> = {};

const size = (ring: Position[]) => { const [a, b, c, d] = boxOf([ring]); return (c - a) * (d - b); };
const pixels = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true})!;
  draw(g);
  return g.getImageData(0, 0, w, h).data;
};

export const loadFields = async (elements: TElement[]): Promise<Fields> => {
  const names = [...new Set(elements.flatMap(({el}) => (el.type === 'shrink' ? [el.field] : [])))], out: Fields = {};
  if (!names.length) return out;
  const meta = await (await fetch(staticFile('shapes/shrink/fields.json'))).json();
  for (const n of names) {
    const img = new Image();
    img.src = staticFile(`shapes/shrink/${n}.png`);
    await img.decode();
    const [w, h] = [img.naturalWidth, img.naturalHeight];
    out[n] = {...meta[n], w, h, data: pixels(w, h, (g) => g.drawImage(img, 0, 0))};
  }
  return out;
};

/** The front of a shrinking country in km, at a frame. */
export const frontAt = (el: Shrink, cues: Record<string, number>, frame: number, fps: number, area?: string) =>
  (el.km ?? 100) * ramp(frame, cues[`go-${area}`] ?? cues.go, (el.duration ?? 1.5) * fps, 'glide');

export const addShrink = (map: GLMap, t: TElement, areas: Record<string, MultiPolygon>, flags: Record<string, HTMLImageElement>, f: Field, fps: number) => {
  const el = t.el as Shrink, cues = t.cues!, {w, h, data} = f, [W, S, E, N] = f.box, k = w / (E - W), s = fps / 60;
  const at = ([x, y]: number[]) => [(x - W) * k, (mercY(N) - mercY(y)) * k];
  const names = Object.keys(el.flags ?? {});
  /** Number in the picture -> area name. */
  const owner = [undefined, ...f.flags.map((c) => names.find((n) => n === c.toLowerCase()))];
  const flag = pixels(w, h, (g) => {
    for (const n of names) {
      const parts = groupParts(areas[n])[0], [x0, y0, x1, y1] = boxOf(parts.map((p) => p[0])), img = flags[el.flags![n]];
      g.save();
      g.beginPath();
      // The land mask of the picture gives the edge, so the outer rings are enough here, a little too wide.
      for (const p of areas[n].coordinates) { p[0].forEach((q, i) => { const [x, y] = at(q); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); }
      g.clip();
      const [a, b] = [at([x0, y1]), at([x1, y0])], bw = b[0] - a[0], bh = b[1] - a[1], cover = Math.max(bw / img.naturalWidth, bh / img.naturalHeight);
      const [fw, fh] = [img.naturalWidth * cover, img.naturalHeight * cover], c = at(centroid(parts[0][0]));
      const place = (centre: number, size: number, from: number, full: number) => Math.min(from, Math.max(from + full - size, centre - size / 2));
      g.drawImage(img, place(c[0] + fw * (0.5 - (el.centre?.[n] ?? 0.5)), fw, a[0], bw), place(c[1], fh, a[1], bh), fw, fh);
      g.restore();
    }
  });
  if (el.dust) {
    const list: Grain[] = [], own = (i: number) => owner[data[i + 1]], all: Record<string, number[]> = {};
    for (let i = 0; i < data.length; i += 4) { const n = own(i); if (n && el.dust.includes(n) && data[i + 2] > 200) (all[n] ??= []).push(i); }
    for (const [n, spots] of Object.entries(all)) for (let j = 0; j < 2600; j++) {
      const i = spots[Math.floor(random(`${n}${j}`) * spots.length)], x = (i / 4) % w, y = Math.floor(i / 4 / w);
      const m = mercY(N) - (y + 0.5) / k;
      list.push({p: [W + (x + 0.5) / k, (Math.atan(Math.exp((m * Math.PI) / 180)) * 360) / Math.PI - 90], d: data[i] / 2, color: `rgb(${flag[i]},${flag[i + 1]},${flag[i + 2]})`, area: n});
    }
    grains[t.id] = list;
  }

  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d')!, img = g.createImageData(w, h), out = img.data;
  map.addSource(t.id, {type: 'canvas', canvas, animate: false, coordinates: [[W, N], [E, N], [E, S], [W, S]]} as never);
  map.addLayer({id: t.id, type: 'raster', source: t.id, paint: {'raster-opacity': 0, 'raster-fade-duration': 0}});
  // The picture goes to the graphics card only when it has changed, and only once the map shows the place.
  const src = map.getSource(t.id) as unknown as {tiles: object; _playing?: boolean; prepare(): void}, prepare = src.prepare.bind(src);
  let dirty = true, last = '';
  src.prepare = () => {
    if (!dirty || !Object.keys(src.tiles).length) return prepare();
    src._playing = true;
    prepare();
    src._playing = false;
    dirty = false;
  };

  const max = (el.opacity ?? 0.8), kmPerPx = (E - W) / w * 111.2 * Math.cos((((S + N) / 2) * Math.PI) / 180), soft = 1.4 * kmPerPx, ember = 7 * kmPerPx;
  const paint = (frame: number) => {
    const front = owner.map((n) => frontAt(el, cues, frame, fps, n)), km = el.km ?? 100;
    const lit = owner.map((n) => (n ? max * ramp(frame, cues[`show-${n}`] ?? t.from, 26 * s, 'glide') : 0));
    const key = [...front, ...lit].map((x) => x.toFixed(3)).join();
    if (key === last) return;
    last = key; dirty = true;
    const hot = front.map((x) => (x <= 0 ? 0 : 1 - Math.max(0, x / km - 0.8) / 0.2));
    for (let i = 0; i < data.length; i += 4) {
      const land = data[i + 2];
      if (!land) { out[i + 3] = 0; continue; }
      const n = data[i + 1] < front.length ? data[i + 1] : 0, F = front[n], behind = F - data[i] / 2;
      const lost = F <= 0 ? 0 : behind > soft ? 1 : behind < -soft ? 0 : (behind + soft) / (2 * soft);
      let r = 0, gr = 0, b = 0, a = 0;
      if (lost < 1) {
        a = (flag[i + 3] / 255) * lit[n]; r = flag[i]; gr = flag[i + 1]; b = flag[i + 2];
        // Thin bright shore round what is left.
        const shore = F > 0 ? Math.max(0, 1 + behind / Math.min(24, 3.2 * soft)) * 0.75 : 0;
        if (shore > 0) { const sum = shore + a * (1 - shore); r = (255 * shore + r * a * (1 - shore)) / sum; gr = (255 * shore + gr * a * (1 - shore)) / sum; b = (255 * shore + b * a * (1 - shore)) / sum; a = sum; }
      }
      if (lost > 0) {
        // New sea: bright and shallow beside the land that is left, deep farther out.
        const deep = Math.min(1, Math.max(0, behind) / 60) ** 0.6, glow = hot[n] * Math.exp(-Math.max(0, behind) / ember), heat = Math.min(1, glow * 1.3);
        const sr = 34 - 27 * deep, sg = 104 - 54 * deep, sb = 118 - 50 * deep;
        const lr = sr + (255 - sr) * heat, lg = sg + (90 + 150 * glow * glow - sg) * heat, lb = sb + (30 + 90 * glow ** 3 - sb) * heat;
        const la = 0.97 * lost, sum = la + a * (1 - lost);
        r = (lr * la + r * a * (1 - lost)) / sum; gr = (lg * la + gr * a * (1 - lost)) / sum; b = (lb * la + b * a * (1 - lost)) / sum; a = sum;
      }
      out[i] = r; out[i + 1] = gr; out[i + 2] = b; out[i + 3] = a * land;
    }
    g.putImageData(img, 0, 0);
  };
  // The old outline stays as a thin ghost, so one sees what has gone.
  const ghosts = names.map((n) => {
    const id = `${t.id}-${n}`;
    map.addSource(id, {type: 'geojson', tolerance: 2.5, data: {type: 'Feature', properties: {}, geometry: {type: 'MultiPolygon', coordinates: groupParts(areas[n])[0].filter((p, _, all) => size(p[0]) > 0.02 * Math.max(...all.map((q) => size(q[0]))))}}});
    map.addLayer({id, type: 'line', source: id, layout: {'line-join': 'round'}, paint: {'line-color': '#ff5a4a', 'line-width': 2, 'line-opacity': 0}});
    return {id, n};
  });
  return (frame: number) => {
    const o = frame < t.from || frame >= t.to ? 0 : ramp(frame, t.from, 16 * s, 'glide') * (el.until === 'video' ? 1 : leaving(frame, t.to, fps, 0.4));
    map.setPaintProperty(t.id, 'raster-opacity', o);
    for (const {id, n} of ghosts) map.setPaintProperty(id, 'line-opacity', o * 0.8 * Math.min(1, frontAt(el, cues, frame, fps, n) / 25));
    if (o > 0) paint(frame);
  };
};
