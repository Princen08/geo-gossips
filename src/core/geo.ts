import type {MultiPolygon, Position} from 'geojson';
import {random} from 'remotion';
import type {Element, LngLat} from './types.ts';

const R = 6371.0088;
const rad = Math.PI / 180;
export const distanceKm = (a: Position, b: Position) => {
  const h = Math.sin(((b[1] - a[1]) * rad) / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(((b[0] - a[0]) * rad) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
};
export const bearing = (a: Position, b: Position) => {
  const dl = (b[0] - a[0]) * rad;
  return Math.atan2(Math.sin(dl) * Math.cos(b[1] * rad), Math.cos(a[1] * rad) * Math.sin(b[1] * rad) - Math.sin(a[1] * rad) * Math.cos(b[1] * rad) * Math.cos(dl));
};
/** Point at a true ground distance. Bearing in radians, clockwise from north. */
export const offset = (p: Position, km: number, brg: number): LngLat => {
  const d = km / R, la = p[1] * rad;
  const la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(brg));
  return [p[0] + Math.atan2(Math.sin(brg) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2)) / rad, la2 / rad];
};
export const greatCircle = (points: LngLat[]): LngLat[] => {
  const out: LngLat[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const d = distanceKm(a, b), brg = bearing(a, b), n = Math.max(2, Math.min(96, Math.ceil(d / 40)));
    for (let k = 1; k <= n; k++) out.push(k === n ? b : offset(a, (d * k) / n, brg));
  }
  return out;
};
export const circle = (c: LngLat, km: number) => Array.from({length: 129}, (_, i) => offset(c, km, (i / 128) * 2 * Math.PI));

const lengths = new WeakMap<Position[], Float64Array>();
/** The first (or, for from > 0, the last) part of a line. */
export const slice = (line: Position[], from: number, to: number): Position[] => {
  if (from <= 0 && to >= 1) return line;
  let cum = lengths.get(line);
  if (!cum) {
    cum = new Float64Array(line.length);
    for (let i = 1; i < line.length; i++) cum[i] = cum[i - 1] + distanceKm(line[i - 1], line[i]);
    lengths.set(line, cum);
  }
  const total = cum[cum.length - 1], a = from * total, b = to * total;
  const at = (d: number): Position => {
    let i = 1;
    while (i < line.length - 1 && cum![i] < d) i++;
    const t = (d - cum![i - 1]) / (cum![i] - cum![i - 1] || 1);
    return [0, 1].map((k) => line[i - 1][k] + (line[i][k] - line[i - 1][k]) * t);
  };
  return [at(a), ...line.filter((_, i) => cum![i] > a && cum![i] < b), at(b)];
};

type Box = [number, number, number, number];
export const boxOf = (rings: Position[][]): Box => {
  const b: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const r of rings) for (const [x, y] of r) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
  return b;
};
const size = (b: Box) => (b[2] - b[0]) * (b[3] - b[1]);
/** Mainland with nearby islands, then every remote territory on its own. */
export const groupParts = (g: MultiPolygon): MultiPolygon['coordinates'][] => {
  const parts = g.coordinates.map((p) => ({p, b: boxOf([p[0]])})).sort((x, y) => size(y.b) - size(x.b));
  const m = parts[0].b, px = (m[2] - m[0]) * 0.3, py = (m[3] - m[1]) * 0.3;
  const near = parts.filter(({b}) => b[0] < m[2] + px && b[2] > m[0] - px && b[1] < m[3] + py && b[3] > m[1] - py);
  return [near.map((x) => x.p), ...parts.filter((x) => !near.includes(x)).map((x) => [x.p])];
};
export const centreOf = (g: MultiPolygon): LngLat => {
  const b = boxOf(groupParts(g)[0].map((p) => p[0]));
  return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
};
/** Moves a shape over the sphere and keeps every distance from its centre true. */
export const relocate = (g: MultiPolygon, from: LngLat, to: LngLat): MultiPolygon => ({
  type: 'MultiPolygon',
  coordinates: groupParts(g)[0].map((p) => p.map((r) => r.map((q) => offset(to, distanceKm(from, q), bearing(from, q))))),
});
export const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2)) / rad;
/** Area centroid of one ring, in degrees. */
export const centroid = (r: Position[]): LngLat => {
  let a = 0, x = 0, y = 0;
  for (let i = 0; i < r.length - 1; i++) {
    const c = r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
    a += c; x += (r[i][0] + r[i + 1][0]) * c; y += (r[i][1] + r[i + 1][1]) * c;
  }
  return a ? [x / (3 * a), y / (3 * a)] : [r[0][0], r[0][1]];
};
/** The part of a shape on one side of a meridian (axis 0) or parallel (axis 1). */
export const clipHalf = (g: MultiPolygon, axis: 0 | 1, at: number, above: boolean): MultiPolygon => {
  const inside = (p: Position) => (above ? p[axis] >= at : p[axis] <= at);
  const clip = (r: Position[]) => {
    const out: Position[] = [];
    for (let i = 0; i < r.length - 1; i++) {
      const [a, b] = [r[i], r[i + 1]];
      if (inside(a)) out.push(a);
      if (inside(a) !== inside(b)) {
        const t = (at - a[axis]) / (b[axis] - a[axis]);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    if (out.length) out.push(out[0]);
    return out;
  };
  return {type: 'MultiPolygon', coordinates: g.coordinates.map((p) => p.map(clip).filter((r) => r.length > 3)).filter((p) => p.length)};
};
type Split = Extract<Element, {type: 'split'}>;
export const splitParts = (el: Split, g: MultiPolygon) => {
  const axis = el.lng !== undefined ? 0 : 1, at = el.lng ?? el.lat ?? 0;
  return {axis, at, parts: [clipHalf(g, axis, at, false), clipHalf(g, axis, at, true)]} as const;
};
export const splitAnchors = (el: Split, g: MultiPolygon): LngLat[] => splitParts(el, g).parts.map((p) => {
  const big = p.coordinates.map((x) => x[0]).sort((a, b) => size(boxOf([b])) - size(boxOf([a])))[0];
  return centroid(big);
});

const inRing = ([x, y]: Position, ring: Position[]) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
};
/** `n` well-spread points on the main landmass of an area (never in a hole or the sea). The same seed gives the same points. */
export const pointsInside = (g: MultiPolygon, n: number, seed: string): LngLat[] => {
  const parts = groupParts(g)[0], [w, s, e, t] = boxOf(parts.map((p) => p[0])), out: LngLat[] = [];
  const land = (p: Position) => parts.some(([outer, ...holes]) => inRing(p, outer) && !holes.some((h) => inRing(p, h)));
  const squeeze = Math.cos((((s + t) / 2) * Math.PI) / 180);
  let k = 0;
  while (out.length < n) {
    let best: LngLat | null = null, far = -1;
    for (let tries = 0; tries < 12 && k < 200000; k++) {
      const p: LngLat = [w + (e - w) * random(`${seed}x${k}`), s + (t - s) * random(`${seed}y${k}`)];
      if (!land(p)) continue;
      tries++;
      const d = Math.min(Infinity, ...out.map((q) => Math.hypot((q[0] - p[0]) * squeeze, q[1] - p[1])));
      if (d > far) { far = d; best = p; }
    }
    if (!best) throw new Error('No point found inside the area');
    out.push(best);
  }
  return out;
};
