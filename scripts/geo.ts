/**
 * Extracts exact boundaries (Natural Earth 1:10m, public domain) and flags for one video.
 *   npm run geo -- <video-id>
 */
import fs from 'node:fs';
import path from 'node:path';
import type {Position} from 'geojson';
import {PUBLIC, cached, getVideo} from './lib/util.ts';

const video = await getVideo();
const NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson';
const suffix = video.worldview === 'default' ? '' : `_${video.worldview}`;
const load = async (name: string) => JSON.parse((await cached(`${name}.geojson`, `${NE}/${name}.geojson`)).toString());
const out = path.join(PUBLIC, 'geo', video.id);
fs.mkdirSync(out, {recursive: true});

const polygons = (g: any): Position[][][] => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const round = (p: Position): Position => [Number(p[0].toFixed(4)), Number(p[1].toFixed(4))];

/** Iterative Douglas-Peucker, tolerance in degrees. */
const simplify = (pts: Position[], tol: number) => {
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = pts[a], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len = dx * dx + dy * dy;
    let best = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const t = len ? Math.max(0, Math.min(1, ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / len)) : 0;
      const d = Math.hypot(pts[i][0] - ax - t * dx, pts[i][1] - ay - t * dy);
      if (d > best) [best, idx] = [d, i];
    }
    if (best > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
};

const countries = await load(`ne_10m_admin_0_countries${suffix}`);
const areas: Record<string, unknown> = {};
let states: any;
for (const [name, ref] of Object.entries(video.areas ?? {})) {
  let feature: any;
  if ('country' in ref) feature = countries.features.find((f: any) => f.properties.ADM0_A3 === ref.country);
  if ('state' in ref) {
    states ??= await load('ne_10m_admin_1_states_provinces');
    feature = states.features.find((f: any) => f.properties.iso_3166_2 === ref.state);
  }
  if ('disputed' in ref) feature = (await load('ne_10m_admin_0_disputed_areas')).features.find((f: any) => f.properties.BRK_NAME === ref.disputed);
  if ('file' in ref) feature = JSON.parse(fs.readFileSync(path.join(PUBLIC, ref.file), 'utf8'));
  if (!feature) throw new Error(`Area "${name}" not found: ${JSON.stringify(ref)}`);
  areas[name] = {type: 'MultiPolygon', coordinates: polygons(feature.geometry).map((p) => p.map((r) => r.map(round)))};
  console.log(`area ${name}: ${feature.properties?.NAME ?? feature.properties?.name ?? ref}`);
}
fs.writeFileSync(path.join(out, 'areas.json'), JSON.stringify(areas));

const lines: Position[][] = [];
for (const f of countries.features) for (const p of polygons(f.geometry)) for (const r of p) if (r.length > 30) lines.push(simplify(r, 0.01).map(round));
fs.writeFileSync(path.join(out, 'borders.json'), JSON.stringify({type: 'MultiLineString', coordinates: lines}));

// Coast and rivers for the paper look, only around the places the camera visits in those beats.
if (video.beats.some((b) => b.grade === 'vintage')) {
  const [w, s, e, n] = [55, -5, 125, 50];
  const near = (l: Position[]) => l.some(([x, y]) => x > w && x < e && y > s && y < n);
  const collect = async (name: string, tol: number) => (await load(name)).features.filter((f: any) => f.geometry)
    .flatMap((f: any) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates) as Position[][]).filter(near).map((l: Position[]) => simplify(l, tol).map(round));
  const land = countries.features.flatMap((f: any) => polygons(f.geometry)).filter((p: Position[][]) => near(p[0])).map((p: Position[][]) => p.map((r) => (r.length > 30 ? simplify(r, 0.004) : r).map(round)));
  fs.writeFileSync(path.join(out, 'vintage.json'), JSON.stringify({land: {type: 'MultiPolygon', coordinates: land},
    coast: {type: 'MultiLineString', coordinates: await collect('ne_10m_coastline', 0.004)}, rivers: {type: 'MultiLineString', coordinates: await collect('ne_10m_rivers_lake_centerlines', 0.002)}}));
  console.log('vintage paper map');
}

// These flag files keep each country's official proportions (unlike 4:3 icon sets).
const flags = new Set(video.beats.flatMap((b) => b.elements ?? []).flatMap((el) => (el.type === 'flag' ? [el.iso2.toLowerCase()] : [])));
for (const code of flags) {
  const svg = await cached(`flags/${code}.svg`, `https://raw.githubusercontent.com/hampusborgos/country-flags/main/svg/${code}.svg`);
  fs.mkdirSync(path.join(PUBLIC, 'flags'), {recursive: true});
  fs.writeFileSync(path.join(PUBLIC, `flags/${code}.svg`), svg);
  console.log(`flag ${code}`);
}
console.log(`geo ready (worldview: ${video.worldview})`);
