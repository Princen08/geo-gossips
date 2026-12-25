/** The northern half of Sudan by area, for the video "monuments": npx tsx scripts/shapes/sudan-north.ts */
import fs from 'node:fs';
import path from 'node:path';
import {clipHalf} from '../../src/core/geo.ts';
import {PUBLIC, cached} from '../lib/util.ts';
const name = 'ne_10m_admin_0_countries_ind';
const world = JSON.parse((await cached(`${name}.geojson`, `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/${name}.geojson`)).toString());
const g = world.features.find((f: any) => f.properties.ADM0_A3 === 'SDN').geometry, m = {type: 'MultiPolygon' as const, coordinates: g.type === 'Polygon' ? [g.coordinates] : g.coordinates};
// True area on the sphere (Lambert's equal-area y = sin latitude).
const size = (x: typeof m) => x.coordinates.reduce((s: number, p: any) => s + Math.abs(p[0].reduce((a: number, q: number[], i: number) => { const b = p[0][(i + 1) % p[0].length], y = (l: number) => Math.sin((l * Math.PI) / 180); return a + q[0] * y(b[1]) - b[0] * y(q[1]); }, 0)), 0);
let [a, b] = [8, 23];
for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (size(clipHalf(m, 1, c, true) as typeof m) > size(m) / 2) a = c; else b = c; }
fs.writeFileSync(path.join(PUBLIC, 'shapes/sudan-north.geojson'), JSON.stringify({type: 'Feature', properties: {name: 'Northern half of Sudan by area', source: 'Natural Earth 1:10m'}, geometry: clipHalf(m, 1, a, true)}));
console.log(`Half of Sudan lies north of ${a.toFixed(2)} N`);
