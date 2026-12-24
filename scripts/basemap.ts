/**
 * Builds local satellite tiles, so renders are offline and deterministic.
 *   npm run basemap                -> global layer (once per project)
 *   npm run basemap -- <video-id>  -> high-resolution regions declared by that video
 *
 * Colour: NASA Blue Marble (public domain) and ESA WorldCover Sentinel-2 2021 mosaic, 10 m (CC BY 4.0).
 * Relief + bathymetry: Terrain Tiles on AWS (Mapzen/Tilezen; SRTM, ETOPO1, GMTED).
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {fromUrl} from 'geotiff';
import type {Region} from '../src/core/types.ts';
import {PUBLIC, cached, getVideo, pool} from './lib/util.ts';

const T = 256;
const OUT = path.join(PUBLIC, 'basemap');
const WORLD_Z = 5;
const lon2x = (lon: number, z: number) => ((lon + 180) / 360) * 2 ** z;
const lat2y = (lat: number, z: number) => {
  const r = (lat * Math.PI) / 180;
  return ((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2) * 2 ** z;
};
const x2lon = (x: number, z: number) => (x / 2 ** z) * 360 - 180;
const y2lat = (y: number, z: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** z))) * 180) / Math.PI;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const demTile = async (z: number, x: number, y: number) =>
  cached(`dem/${z}/${x}/${y}.png`, `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`);

const elevation = async (z: number, x: number, y: number) => {
  const {data} = await sharp(await demTile(z, x, y)).removeAlpha().raw().toBuffer({resolveWithObject: true});
  const e = new Float32Array(T * T);
  for (let i = 0; i < e.length; i++) e[i] = data[i * 3] * 256 + data[i * 3 + 1] + data[i * 3 + 2] / 256 - 32768;
  return e;
};

/** Lambert hillshade lit from the north-west; 1 = flat ground. */
const hillshade = (e: Float32Array, px: number, py: number, metresPerPx: number, exaggeration: number) => {
  const at = (x: number, y: number) => e[clamp(y, 0, T - 1) * T + clamp(x, 0, T - 1)];
  // One-sided differences on tile edges keep the slope right without loading neighbours.
  const dx = (at(px + 1, py) - at(px - 1, py)) / ((px === 0 || px === T - 1 ? 1 : 2) * metresPerPx);
  const dy = (at(px, py + 1) - at(px, py - 1)) / ((py === 0 || py === T - 1 ? 1 : 2) * metresPerPx);
  const nx = -dx * exaggeration;
  const ny = -dy * exaggeration;
  const len = Math.hypot(nx, ny, 1);
  return (nx * -0.5 + ny * -0.5 + 0.7071) / len / 0.7071;
};

/** Teal ocean, measured from GeoGlobeTales frames: shelf #287481, slope #0d4a5c, abyss #07394a. */
const DEPTH: [number, number[]][] = [
  [0, [58, 138, 152]],
  [-60, [43, 121, 135]],
  [-300, [40, 116, 129]],
  [-1200, [22, 88, 106]],
  [-2800, [10, 71, 89]],
  [-4300, [7, 57, 74]],
  [-7000, [4, 38, 52]],
];
const oceanColour = (d: number) => {
  for (let i = 1; i < DEPTH.length; i++) {
    const [d1, c1] = DEPTH[i];
    const [d0, c0] = DEPTH[i - 1];
    if (d >= d1) return c0.map((c, k) => mix(c, c1[k], clamp((d0 - d) / (d0 - d1))));
  }
  return DEPTH[DEPTH.length - 1][1];
};

const saveParents = async (dir: string, ext: string, tiles: Set<string>, z: number, minZ: number) => {
  while (z > minZ) {
    const parents = new Set([...tiles].map((k) => k.split('/').map((n) => Number(n) >> 1).join('/')));
    await pool([...parents], 8, async (key) => {
      const [x, y] = key.split('/').map(Number);
      const parts = [0, 1, 2, 3].map((i) => ({
        input: `${dir}/${z}/${x * 2 + (i & 1)}/${y * 2 + (i >> 1)}.${ext}`,
        left: (i & 1) * T,
        top: (i >> 1) * T,
      }));
      const joined = await sharp({create: {width: T * 2, height: T * 2, channels: 4, background: '#0000'}})
        .composite(parts).png().toBuffer();
      const file = `${dir}/${z - 1}/${x}/${y}.${ext}`;
      fs.mkdirSync(path.dirname(file), {recursive: true});
      const img = sharp(joined).resize(T, T);
      await (ext === 'jpg' ? img.flatten().jpeg({quality: 92}) : img.webp({quality: 92})).toFile(file);
    });
    tiles = parents;
    z--;
  }
};

/** Slight midtone lift: Blue Marble is dark on phones. */
const TONE = Array.from({length: 256}, (_, i) => (i < 215 ? 1 : 1 - (i - 215) / 1000) * 255 * Math.pow(i / 255, 0.86));

/** Rough outline of the ice sheet, kept inland of the fjords. */
const GREENLAND_ICE = [[-48.5, 66], [-38, 66.5], [-30, 70], [-27, 74], [-27, 78], [-34, 81], [-50, 81.2], [-57.5, 80.7], [-62.5, 79.2], [-57, 76.5], [-52.5, 72.5], [-49.3, 69]];
const inGreenlandIce = (lon: number, lat: number) => GREENLAND_ICE.reduce((inside, [x1, y1], i) => {
  const [x2, y2] = GREENLAND_ICE[(i + 1) % GREENLAND_ICE.length];
  return (y1 > lat) !== (y2 > lat) && lon < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1 ? !inside : inside;
}, false);

const world = async () => {
  const src = await cached('bluemarble-8k.jpg', [
    'https://raw.githubusercontent.com/franky-adl/threejs-earth/main/src/assets/Albedo.jpg',
    'https://raw.githubusercontent.com/turban/webgl-earth/master/images/2_no_clouds_4k.jpg',
  ]);
  const {data, info} = await sharp(src, {limitInputPixels: false}).removeAlpha().raw().toBuffer({resolveWithObject: true});
  // In the picture parts of the great lakes look like land, so their real outlines decide. The Aral Sea has dried up.
  const ne = JSON.parse((await cached('ne_10m_lakes.geojson', 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson')).toString());
  const LW = 8192, LH = 4096;
  const rings = ne.features.filter((f: any) => f.properties.scalerank === 0 && !/Aral/.test(f.properties.name))
    .flatMap((f: any) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates))
    .map((poly: number[][][]) => poly.map((ring) => `M${ring.map(([a, b]) => `${(((a + 180) / 360) * LW).toFixed(1)} ${(((90 - b) / 180) * LH).toFixed(1)}`).join('L')}Z`).join(''));
  const lakes = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${LW}" height="${LH}"><rect width="100%" height="100%"/><path fill="#fff" fill-rule="evenodd" d="${rings.join('')}"/></svg>`), {unlimited: true})
    .extractChannel(0).raw().toBuffer();
  const n = 2 ** WORLD_Z;
  const keys = Array.from({length: n * n}, (_, i) => `${i % n}/${Math.floor(i / n)}`);
  const dir = path.join(OUT, 'world');
  let done = 0;
  await pool(keys, 24, async (key) => {
    const [x, y] = key.split('/').map(Number);
    const file = `${dir}/${WORLD_Z}/${key}.jpg`;
    if (fs.existsSync(file) && process.argv[2] !== '--force') return void done++;
    const e = await elevation(WORLD_Z, x, y);
    const out = Buffer.alloc(T * T * 3);
    for (let py = 0; py < T; py++) {
      const lat = y2lat(y + (py + 0.5) / T, WORLD_Z);
      const mpp = (40075016 * Math.cos((lat * Math.PI) / 180)) / (n * T);
      const sy = clamp(((90 - lat) / 180) * info.height - 0.5, 0, info.height - 1.001);
      const y0 = Math.floor(sy);
      for (let px = 0; px < T; px++) {
        const sx = ((x + (px + 0.5) / T) / n) * info.width - 0.5;
        const x0 = Math.floor(sx);
        const tx = sx - x0, ty = sy - y0;
        const l = (y0 * info.width + ((x0 + info.width) % info.width)) * 3;
        const r = (y0 * info.width + ((x0 + 1 + info.width) % info.width)) * 3;
        const row = info.width * 3;
        const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
        const cr = data[l] * w00 + data[r] * w10 + data[l + row] * w01 + data[r + row] * w11;
        const cg = data[l + 1] * w00 + data[r + 1] * w10 + data[l + row + 1] * w01 + data[r + row + 1] * w11;
        const cb = data[l + 2] * w00 + data[r + 2] * w10 + data[l + row + 2] * w01 + data[r + row + 2] * w11;
        const h = e[py * T + px];
        // Water needs both signals: elevation alone would flood the Caspian shore and the Netherlands.
        const blue = clamp((cb - Math.max(cr, cg) - 4) / 10) * clamp((150 - cr) / 40);
        const silty = h < 0 ? clamp((cb - cr - 15) / 20) * clamp((170 - cr) / 40)
          : clamp((Math.min(cb, cg) - cr - 35) / 25); // bright turquoise is never land: algae and silt in lakes
        // Arctic sea ice: white, but the terrain model has deep sea floor below it. Antarctica keeps its ice shelves.
        // So does Greenland: under its ice sheet the ground is pressed below sea level, but it is no sea.
        const ice = lat > 50 && h < -4 && !(lat > 65 && lat < 82 && inGreenlandIce(((x + (px + 0.5) / T) / n) * 360 - 180, lat)) ? clamp((Math.min(cr, cg, cb) - 70) / 40) : 0;
        const lx = Math.min(LW - 2, (sx + 0.5) * (LW / info.width)), ly = Math.min(LH - 2, (sy + 0.5) * (LH / info.height));
        const li = Math.floor(ly) * LW + Math.floor(lx), fx = lx % 1, fy = ly % 1;
        const lake = ((lakes[li] * (1 - fx) + lakes[li + 1] * fx) * (1 - fy) + (lakes[li + LW] * (1 - fx) + lakes[li + LW + 1] * fx) * fy) / 255;
        const sea = Math.max(blue, silty, ice, lake);
        const depth = h < 0 ? h : h < 15 ? -15 : -300; // coast pixels above datum, then inland lakes
        const shade = hillshade(e, px, py, mpp, 4.5);
        const land = 1 + (clamp(shade, 0.55, 1.35) - 1) * 0.75;
        const water = clamp(shade, 0.72, 1.25);
        const o = sea > 0 ? oceanColour(depth) : DEPTH[0][1];
        const i = (py * T + px) * 3;
        // Forest greens are pulled back to olive; sand and snow stay as they are.
        const green = clamp((cg - Math.max(cr, cb)) / 14) * 0.24, grey = (cr + cg + cb) / 3 + 5 * green;
        out[i] = clamp(mix(TONE[Math.round(mix(cr, grey, green))] * land, o[0] * water, sea), 0, 255);
        out[i + 1] = clamp(mix(TONE[Math.round(mix(cg, grey, green))] * land, o[1] * water, sea), 0, 255);
        out[i + 2] = clamp(mix(TONE[Math.round(mix(cb, grey, green))] * land, o[2] * water, sea), 0, 255);
      }
    }
    fs.mkdirSync(path.dirname(file), {recursive: true});
    await sharp(out, {raw: {width: T, height: T, channels: 3}}).jpeg({quality: 92}).toFile(file);
    if (++done % 256 === 0) console.log(`world: ${done}/${keys.length}`);
  });
  await saveParents(dir, 'jpg', new Set(keys), WORLD_Z, 0);
};

/** ESA WorldCover Sentinel-2 composite, 1 degree tiles named by their south-west corner. */
const worldCoverUrl = (lat: number, lon: number) => {
  const ns = `${lat < 0 ? 'S' : 'N'}${String(Math.abs(lat)).padStart(2, '0')}`;
  const ew = `${lon < 0 ? 'W' : 'E'}${String(Math.abs(lon)).padStart(3, '0')}`;
  return `https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/${ns}/ESA_WorldCover_10m_2021_v200_${ns}${ew}_S2RGBNIR.tif`;
};

const region = async (r: Region) => {
  const {minZoom: a, maxZoom: b} = r;
  const [w, s, e, n] = r.bbox;
  const metaFile = path.join(OUT, 'regions', r.id, 'meta.json');
  const spec = JSON.stringify(r);
  if (fs.existsSync(metaFile) && JSON.parse(fs.readFileSync(metaFile, 'utf8')).spec === spec) return console.log(`region ${r.id}: up to date`);
  // Snap outwards to the coarsest level so that every zoom level is completely covered.
  const X0 = Math.floor(lon2x(w, a)), X1 = Math.ceil(lon2x(e, a));
  const Y0 = Math.floor(lat2y(n, a)), Y1 = Math.ceil(lat2y(s, a));
  const f = 2 ** (b - a);
  const [x0, x1, y0, y1] = [X0 * f, X1 * f, Y0 * f, Y1 * f];
  const W = (x1 - x0) * T, H = (y1 - y0) * T;
  if (W * H > 12000 * 12000) throw new Error(`Region "${r.id}" is ${W}x${H}px: shrink bbox or lower maxZoom`);
  const [west, east, north, south] = [x2lon(x0, b), x2lon(x1, b), y2lat(y0, b), y2lat(y1, b)];
  console.log(`region ${r.id}: ${(x1 - x0) * (y1 - y0)} tiles at z${b}, bounds ${[west, south, east, north].map((v) => v.toFixed(3))}`);

  const res = 360 / 2 ** b / T;
  const MW = Math.ceil((east - west) / res), MH = Math.ceil((north - south) / res);
  const mosaic = new Uint16Array(MW * MH * 3);
  const cells: [number, number][] = [];
  for (let la = Math.floor(south); la < north; la++) for (let lo = Math.floor(west); lo < east; lo++) cells.push([la, lo]);
  let missing = 0;
  await pool(cells, 10, async ([la, lo]) => {
    const cx0 = Math.max(0, Math.round((lo - west) / res)), cx1 = Math.min(MW, Math.round((lo + 1 - west) / res));
    const cy0 = Math.max(0, Math.round((north - la - 1) / res)), cy1 = Math.min(MH, Math.round((north - la) / res));
    if (cx1 <= cx0 || cy1 <= cy0) return;
    const url = worldCoverUrl(la, lo);
    // Open-ocean cells do not exist. Any other failure must stop the build, not leave a silent hole.
    const head = await fetch(url, {method: 'HEAD'});
    if (head.status === 404 || head.status === 403) return void missing++;
    if (!head.ok) throw new Error(`HTTP ${head.status} for ${url}`);
    const tiff = await fromUrl(url);
    const bands = (await tiff.readRasters({
      bbox: [west + cx0 * res, north - cy1 * res, west + cx1 * res, north - cy0 * res],
      width: cx1 - cx0, height: cy1 - cy0, samples: [0, 1, 2], resampleMethod: 'bilinear', fillValue: 0,
    })) as unknown as Uint16Array[];
    const cw = cx1 - cx0;
    for (let y = cy0; y < cy1; y++)
      for (let x = cx0; x < cx1; x++)
        for (let k = 0; k < 3; k++) mosaic[(y * MW + x) * 3 + k] = bands[k][(y - cy0) * cw + x - cx0];
  });
  if (missing) console.log(`region ${r.id}: ${missing} cells have no Sentinel-2 data (open ocean), shown as the global layer`);

  // Percentile stretch, one curve for all bands so that colours stay true.
  const sample: number[] = [];
  for (let i = 0; i < mosaic.length; i += 3 * 97) if (mosaic[i]) sample.push((mosaic[i] + mosaic[i + 1] + mosaic[i + 2]) / 3);
  sample.sort((p, q) => p - q);
  const lo = (sample[Math.floor(sample.length * 0.01)] ?? 0) * 0.6;
  const hi = Math.max(1600, (sample[Math.floor(sample.length * 0.995)] ?? 3000) * 1.15);

  const dir = path.join(OUT, 'regions', r.id);
  fs.rmSync(dir, {recursive: true, force: true});
  const keys: string[] = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) keys.push(`${x}/${y}`);
  const feather = Math.min(W, H) * 0.09;
  await pool(keys, 16, async (key) => {
    const [x, y] = key.split('/').map(Number);
    const dem = b <= 13 ? await elevation(b, x, y) : null;
    const out = Buffer.alloc(T * T * 4);
    for (let py = 0; py < T; py++) {
      const lat = y2lat(y + (py + 0.5) / T, b);
      const mpp = (40075016 * Math.cos((lat * Math.PI) / 180)) / (2 ** b * T);
      const my = clamp((north - lat) / res - 0.5, 0, MH - 1.001);
      const iy = Math.floor(my);
      const gy = (y - y0) * T + py;
      for (let px = 0; px < T; px++) {
        const gx = (x - x0) * T + px;
        const ix = Math.min(gx, MW - 1);
        const o = (py * T + px) * 4;
        const i0 = (iy * MW + ix) * 3, i1 = i0 + MW * 3;
        if (!mosaic[i0 + 1] || !mosaic[i1 + 1]) continue;
        const shade = dem ? mix(1, clamp(hillshade(dem, px, py, mpp, 2), 0.6, 1.3), 0.45) : 1;
        const v = [0, 1, 2].map((k) => Math.pow(clamp((mix(mosaic[i0 + k], mosaic[i1 + k], my - iy) - lo) / (hi - lo)), 0.62) * 255 * shade);
        const grey = (v[0] + v[1] + v[2]) / 3;
        for (let k = 0; k < 3; k++) out[o + k] = clamp(grey + (v[k] - grey) * 0.95, 0, 255);
        const edge = clamp(Math.min(gx, gy, W - 1 - gx, H - 1 - gy) / feather);
        out[o + 3] = 255 * edge * edge * (3 - 2 * edge);
      }
    }
    const file = `${dir}/${b}/${key}.webp`;
    fs.mkdirSync(path.dirname(file), {recursive: true});
    await sharp(out, {raw: {width: T, height: T, channels: 4}}).webp({quality: 92}).toFile(file);
  });
  await saveParents(dir, 'webp', new Set(keys), b, a);

  // Heights reach two tiles past the imagery: ground without heights counts as sea level and drops out at the horizon.
  const ring = 2, last = 2 ** a;
  const [DX0, DX1, DY0, DY1] = [Math.max(0, X0 - ring), Math.min(last, X1 + ring), Math.max(0, Y0 - ring), Math.min(last, Y1 + ring)];
  let demMax = 0;
  if (r.terrain) {
    demMax = Math.min(b, 13);
    const demKeys: [number, number, number][] = [];
    for (let z = a; z <= demMax; z++) {
      const g = 2 ** (z - a);
      for (let x = DX0 * g; x < DX1 * g; x++) for (let y = DY0 * g; y < DY1 * g; y++) demKeys.push([z, x, y]);
    }
    await pool(demKeys, 16, async ([z, x, y]) => {
      const file = `${dir}/dem/${z}/${x}/${y}.png`;
      const buf = await demTile(z, x, y);
      fs.mkdirSync(path.dirname(file), {recursive: true});
      fs.writeFileSync(file, buf);
    });
  }
  const inset = 1e-6; // keeps MapLibre from requesting the neighbouring column
  fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({
    bounds: [west + inset, south + inset, east - inset, north - inset], minZoom: a, maxZoom: b, demMaxZoom: demMax, spec,
    demBounds: [x2lon(DX0, a) + inset, y2lat(DY1, a) + inset, x2lon(DX1, a) - inset, y2lat(DY0, a) - inset],
  }));
};

if (!fs.existsSync(path.join(OUT, 'world/0/0/0.jpg')) || process.argv[2] === '--force') await world();
if (process.argv[2] && process.argv[2] !== '--force') {
  const video = await getVideo();
  for (const r of video.regions ?? []) await region(r);
}
console.log('basemap ready');
