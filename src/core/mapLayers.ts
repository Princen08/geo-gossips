import type {GeoJSONSource, Map as GLMap} from 'maplibre-gl';
import type {MultiPolygon, Position} from 'geojson';
import {random} from 'remotion';
import {boxOf, centreOf, centroid, circle, greatCircle, groupParts, mercY, offset, relocate, slice, splitParts} from './geo.ts';
import {leaving, ramp} from './motion.ts';
import {C, MAP_FONT} from './theme.ts';
import type {TElement} from './timeline.ts';
import type {LngLat} from './types.ts';

export type Areas = Record<string, MultiPolygon>;
export type Updater = (frame: number) => void;
type Quad = [LngLat, LngLat, LngLat, LngLat];

const EMPTY = {type: 'FeatureCollection' as const, features: []};
const rings = (g: MultiPolygon) => g.coordinates.flat();
/** Lower rank is drawn first. */
const RANK: Record<string, number> = {spotlight: 0, sea: 0.5, fill: 1, split: 1, heatmap: 2, flag: 2, lift: 3, border: 4, circle: 5, route: 6, groundLabel: 7};
export const isMapElement = (t: TElement) => t.el.type in RANK;

const addLine = (map: GLMap, id: string, color: string, o: {dashed?: boolean; width?: number; /** White-hot core with a coloured halo. */ neon?: boolean} = {}) => {
  const width = o.width ?? 3.5;
  map.addSource(id, {type: 'geojson', data: EMPTY, tolerance: 0.2});
  // A 30 px blur cannot show coastline detail, but would be redrawn over itself at every wiggle.
  map.addSource(`${id}-soft`, {type: 'geojson', data: EMPTY, tolerance: 4});
  const layers: [string, number, number, number][] = [['glow2', width + (o.neon ? 46 : 26), o.neon ? 38 : 22, o.neon ? 0.6 : 0.3], ['glow1', width + (o.neon ? 18 : 10), o.neon ? 14 : 8, o.neon ? 0.95 : 0.65], ['core', width, 0.4, 0.95]];
  for (const [n, w, blur] of layers)
    map.addLayer({
      id: `${id}-${n}`, type: 'line', source: n === 'core' ? id : `${id}-soft`,
      layout: {'line-cap': o.dashed ? 'butt' : 'round', 'line-join': 'round'},
      paint: {
        'line-color': o.neon && n === 'core' ? mix(color, 0.75) : color, 'line-width': w, 'line-blur': blur, 'line-opacity': 0,
        ...(o.dashed && n === 'core' ? {'line-dasharray': [16 / width, 12 / width]} : {}),
      },
    });
  let last = '';
  return (lines: Position[][], from: number, to: number, opacity: number) => {
    for (const [n, , , max] of layers) map.setPaintProperty(`${id}-${n}`, 'line-opacity', max * opacity);
    const key = opacity > 0 ? `${from.toFixed(5)}:${to.toFixed(5)}` : 'off';
    if (key === last) return;
    last = key;
    const data = key === 'off' || to <= from ? EMPTY
      : {type: 'Feature' as const, properties: {}, geometry: {type: 'MultiLineString' as const, coordinates: lines.map((l) => slice(l, from, to))}};
    for (const x of [id, `${id}-soft`]) map.getSource<GeoJSONSource>(x)!.setData(data);
  };
};

const addImage = (map: GLMap, id: string, canvas: HTMLCanvasElement, quad: Quad) => {
  map.addSource(id, {type: 'image', url: canvas.toDataURL(), coordinates: quad});
  map.addLayer({id, type: 'raster', source: id, paint: {'raster-opacity': 0, 'raster-fade-duration': 0}});
};

/** The real flag, never stretched, clipped to the exact boundary in map coordinates. */
const flagCanvas = (flag: HTMLImageElement, polys: Position[][][]): [HTMLCanvasElement, Quad] => {
  const [w, s, e, n] = boxOf(polys.map((p) => p[0]));
  const spanX = e - w, spanY = mercY(n) - mercY(s);
  const k = 1800 / Math.max(spanX, spanY);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.round(spanX * k));
  canvas.height = Math.max(2, Math.round(spanY * k));
  const ctx = canvas.getContext('2d')!;
  for (const p of polys) for (const r of p) {
    r.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo']((x - w) * k, (mercY(n) - mercY(y)) * k));
    ctx.closePath();
  }
  ctx.clip('evenodd');
  const cover = Math.max(canvas.width / flag.naturalWidth, canvas.height / flag.naturalHeight);
  const [fw, fh] = [flag.naturalWidth * cover, flag.naturalHeight * cover];
  // Emblems sit on the mainland's visual centre, not on the centre of a box widened by islands.
  const [cx, cy] = centroid(polys[0][0]);
  const place = (centre: number, size: number, full: number) => Math.min(0, Math.max(full - size, centre - size / 2));
  ctx.drawImage(flag, place((cx - w) * k, fw, canvas.width), place((mercY(n) - mercY(cy)) * k, fh, canvas.height), fw, fh);
  return [canvas, [[w, n], [e, n], [e, s], [w, s]]];
};

type LabelLook = {glow?: string; color: string; water: boolean; curve: number; italic?: boolean};
/** Bold, letter by letter so that the baseline can bend. */
const textCanvas = (text: string, {color, water, curve, italic, glow}: LabelLook) => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const px = 190, gap = px * (water ? 0.12 : -0.02);
  const letters = [...text];
  const font = `${italic ? 'italic 700' : '800'} ${px}px ${MAP_FONT}`;
  ctx.font = font;
  const widths = letters.map((l) => ctx.measureText(l).width + gap + (l === ' ' ? px * 0.07 : 0));
  const length = widths.reduce((x, y) => x + y, 0) - gap;
  const bend = (curve * Math.PI) / 180;
  const radius = bend ? length / Math.abs(bend) : 0;
  const rise = bend ? radius * (1 - Math.cos(bend / 2)) : 0;
  const pad = glow ? 130 : 60;
  canvas.width = Math.ceil(length + pad * 2);
  canvas.height = Math.ceil(px * 1.3 + Math.abs(rise) + pad * 2);
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const mid = canvas.height / 2, sign = Math.sign(bend);
  const each = (draw: (l: string) => void) => {
    let at = -length / 2;
    letters.forEach((l, i) => {
      const c = at + (widths[i] - gap) / 2, a = radius ? c / radius : 0;
      ctx.save();
      ctx.translate(canvas.width / 2 + (radius ? radius * Math.sin(a) : c), mid + sign * (radius * (1 - Math.cos(a)) - rise / 2));
      ctx.rotate(a * sign);
      draw(l);
      ctx.restore();
      at += widths[i];
    });
  };
  if (glow) {
    ctx.fillStyle = glow;
    ctx.shadowColor = glow;
    for (const blur of [110, 60, 30]) { ctx.shadowBlur = blur; each((l) => ctx.fillText(l, 0, 0)); }
  }
  // Soft shadow only, no outline. Drawn for the whole word first, so no letter darkens its neighbour.
  ctx.fillStyle = color;
  ctx.shadowColor = `rgba(0,0,0,${water ? 0.45 : 0.7})`;
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 7;
  each((l) => ctx.fillText(l, 0, 0));
  ctx.shadowColor = 'transparent';
  each((l) => ctx.fillText(l, 0, 0));
  return canvas;
};

/** 45 degree stripes, 4 px wide, 16 px apart (measured across the stripes, so 22.6 px along the tile edge). */
const hatch = (map: GLMap, id: string, color: string) => {
  const n = 16 * Math.SQRT2, size = 68; // three periods, close enough to a whole pixel to tile without a seam
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d')!;
  x.scale(size / (3 * n), size / (3 * n));
  x.strokeStyle = color;
  x.lineWidth = 4;
  for (let o = 0; o <= 6; o++) { x.beginPath(); x.moveTo(-9, o * n + 9); x.lineTo(o * n + 9, -9); x.stroke(); }
  map.addImage(id, x.getImageData(0, 0, size, size));
};

/** Layers in this set darken what is below them instead of covering it. */
const multiply = new WeakMap<GLMap, Set<string>>();
/** MapLibre has no blend modes, so the GL blend function is swapped while these layers draw: result = ground * colour. */
const enableMultiply = (map: GLMap, layer: string) => {
  let set = multiply.get(map);
  if (!set) {
    multiply.set(map, (set = new Set()));
    const names = set, painter = map.painter as any, draw = painter.renderLayer;
    painter.renderLayer = function (this: any, ...args: any[]) {
      if (!names.has(args[2]?.id)) return draw.apply(this, args);
      const normal = this.colorModeForRenderPass, gl = this.context.gl;
      this.colorModeForRenderPass = function (this: any) {
        const mode = normal.call(this);
        return Object.assign(Object.create(Object.getPrototypeOf(mode)), mode, {blendFunction: [gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA]});
      };
      try { return draw.apply(this, args); } finally { delete this.colorModeForRenderPass; }
    };
  }
  set.add(layer);
};

/** Seamless cracked soil or ice, from a wrapping Voronoi pattern. */
const texture = (map: GLMap, id: string, kind: 'cracked' | 'ice') => {
  const n = 160, img = new ImageData(n, n);
  const seeds = Array.from({length: 22}, (_, i) => [random(`${kind}x${i}`) * n, random(`${kind}y${i}`) * n]);
  const wrap = (d: number) => Math.min(Math.abs(d), n - Math.abs(d));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = seeds.map(([a, b]) => Math.hypot(wrap(x - a), wrap(y - b))).sort((a, b) => a - b);
    const crack = Math.max(0, 1 - (d[1] - d[0]) / (kind === 'ice' ? 2 : 4));
    img.data.set(kind === 'ice' ? [235 - 70 * crack, 244 - 40 * crack, 252, 215] : [178 - 140 * crack, 132 - 110 * crack, 86 - 72 * crack, 205], (y * n + x) * 4);
  }
  map.addImage(id, img);
};

/** Open ocean of the world imagery as the maps show it. */
const SEA = '#0a3a4c';

/** Colour mixed towards white. */
const mix = (hex: string, k: number) => `rgb(${[1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16); return Math.round(c + (255 - c) * k); }).join(',')})`;

/** Creates every map-pinned layer once, and returns one function that sets their state for a given frame. */
export const createMapElements = (map: GLMap, all: TElement[], areas: Areas, flags: Record<string, HTMLImageElement>, fps: number, accent: string): Updater => {
  const s = fps / 60;
  const updaters: Updater[] = [];
  for (const t of all.filter(isMapElement).sort((a, b) => RANK[a.el.type] - RANK[b.el.type])) {
    const {el, id, from, to} = t;
    const before = map.getLayersOrder().length;
    const fade = (frame: number, len = 22) =>
      frame < from || frame >= to ? 0 : ramp(frame, from, len * s, 'glide') * leaving(frame, to, fps, 0.35);

    if (el.type === 'spotlight') {
      // Everything but the area is dimmed to about 70%. The cut-out is a blurred mask, so the light falls off softly.
      const polys = groupParts(areas[el.area])[0];
      const [w, so, e, n] = boxOf(polys.map((p) => p[0]));
      const px = (e - w) * 0.35, py = (n - so) * 0.35;
      const [W0, S0, E0, N0] = [w - px, Math.max(-84, so - py), e + px, Math.min(84, n + py)];
      const k = 700 / Math.max(E0 - W0, mercY(N0) - mercY(S0));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round((E0 - W0) * k);
      canvas.height = Math.round((mercY(N0) - mercY(S0)) * k);
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#10161d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'destination-out';
      const shape = () => {
        ctx.beginPath();
        for (const p of polys) for (const r of p) {
          r.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo']((x - W0) * k, (mercY(N0) - mercY(y)) * k));
          ctx.closePath();
        }
        ctx.fill('evenodd');
      };
      ctx.filter = 'blur(22px)';
      shape();
      ctx.filter = 'none';
      shape();
      map.addSource(`${id}-o`, {type: 'geojson', data: {type: 'Feature', properties: {}, geometry: {type: 'Polygon', coordinates: [
        [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]], [[W0, S0], [W0, N0], [E0, N0], [E0, S0], [W0, S0]]]}}});
      map.addLayer({id: `${id}-o`, type: 'fill', source: `${id}-o`, paint: {'fill-color': '#10161d', 'fill-opacity': 0, 'fill-antialias': false}});
      addImage(map, id, canvas, [[W0, N0], [E0, N0], [E0, S0], [W0, S0]]);
      const max = el.strength ?? 0.36;
      updaters.push((f) => {
        map.setPaintProperty(`${id}-o`, 'fill-opacity', max * fade(f));
        map.setPaintProperty(id, 'raster-opacity', max * fade(f));
      });
    }

    if (el.type === 'fill') {
      const color = el.color ?? accent, deep = el.blend === 'multiply';
      const max = el.opacity ?? (deep ? 0.44 : el.hatch ? 0.45 : 0.6);
      map.addSource(id, {type: 'geojson', tolerance: 0.2, data: {type: 'Feature', properties: {}, geometry: areas[el.area]}});
      if (deep) {
        map.addLayer({id: `${id}-m`, type: 'fill', source: id, paint: {'fill-color': color, 'fill-opacity': 0, 'fill-antialias': false}});
        enableMultiply(map, `${id}-m`);
      }
      map.addLayer({id, type: 'fill', source: id, paint: {'fill-color': color, 'fill-opacity': 0}});
      if (el.edge !== false) map.addLayer({id: `${id}-e`, type: 'line', source: id, layout: {'line-join': 'round'}, paint: {'line-color': '#fff', 'line-width': 2.2, 'line-blur': 0.6, 'line-opacity': 0}});
      const pattern = el.hatch || el.texture;
      if (pattern) {
        if (el.texture) texture(map, `${id}-p`, el.texture);
        else hatch(map, `${id}-p`, color);
        map.addLayer({id: `${id}-h`, type: 'fill', source: id, paint: {'fill-pattern': `${id}-p`, 'fill-opacity': 0}});
      }
      updaters.push((f) => {
        const o = fade(f, 10);
        // The land flashes white, then the colour soaks in over 0.7 s.
        const flash = el.flash === false || el.texture ? 0 : ramp(f, from, 8 * s, 'linear') * (1 - ramp(f, from + 10 * s, 36 * s, 'glide'));
        map.setPaintProperty(id, 'fill-color', flash > 0 ? mix(color, flash) : color);
        if (el.edge !== false) map.setPaintProperty(`${id}-e`, 'line-opacity', 0.8 * o);
        // Never exactly 1: MapLibre draws opaque fills in another pass, without the blend.
        // Multiply carries the colour; a thin normal tint keeps dark terrain from swallowing it.
        if (deep) map.setPaintProperty(`${id}-m`, 'fill-opacity', Math.min(0.99, max * 1.9) * o);
        map.setPaintProperty(id, 'fill-opacity', Math.max(max * (deep ? 0.3 : el.hatch ? 0.5 : 1), 0.86 * flash) * o);
        if (pattern) map.setPaintProperty(`${id}-h`, 'fill-opacity', (el.texture ? 0.8 : 0.35) * o);
      });
    }

    if (el.type === 'sea') {
      map.addSource(id, {type: 'geojson', tolerance: 0.2, data: {type: 'Feature', properties: {}, geometry: areas[el.area]}});
      map.addLayer({id, type: 'fill', source: id, paint: {'fill-color': SEA, 'fill-opacity': 0}});
      map.addLayer({id: `${id}-foam`, type: 'line', source: id, layout: {'line-join': 'round'}, paint: {'line-color': '#c9f1f6', 'line-width': 7, 'line-blur': 5, 'line-opacity': 0}});
      updaters.push((f) => {
        // Shallow and bright first, then deep. Never exactly 1, see fill.
        const wet = ramp(f, from, 44 * s, 'glide'), foam = ramp(f, from, 14 * s, 'soft') * (1 - ramp(f, from + 22 * s, 50 * s, 'soft'));
        map.setPaintProperty(id, 'fill-color', mix(SEA, 0.38 * (1 - ramp(f, from + 14 * s, 56 * s, 'glide'))));
        map.setPaintProperty(id, 'fill-opacity', 0.985 * wet * leaving(f, to, fps, 0.35));
        map.setPaintProperty(`${id}-foam`, 'line-opacity', 0.85 * foam);
      });
    }

    if (el.type === 'flag') {
      // One picture per flag and area, however often the video shows it: a long video would run out of memory otherwise.
      const same = all.filter((x) => x.el.type === 'flag' && x.el.area === el.area && x.el.iso2 === el.iso2).sort((x, y) => x.from - y.from);
      if (same[0] !== t) continue;
      const shows = same.map((x) => ({from: x.from, to: x.to, max: (x.el as typeof el).opacity ?? 0.74}));
      const next = (i: number) => shows[i + 1] && shows[i + 1].from <= shows[i].to + 2 * s;
      const strength = (f: number) => shows.reduce((m, x, i) => {
        if (f < x.from || f >= Math.max(x.to, next(i) ? shows[i + 1].from : 0)) return m;
        // A flag that goes on in the next scene stays, without a dip.
        const before = i > 0 && next(i - 1) ? shows[i - 1].max : 0;
        return Math.max(m, (before + (x.max - before) * ramp(f, x.from, 34 * s, 'glide')) * (next(i) ? 1 : leaving(f, x.to, fps, 0.35)));
      }, 0);
      const seen = new Map<string, boolean>();
      const paint = (layer: string, property: 'line-opacity' | 'raster-opacity', o: number) => {
        if (seen.get(layer) !== o > 0) { map.setLayoutProperty(layer, 'visibility', o > 0 ? 'visible' : 'none'); seen.set(layer, o > 0); }
        map.setPaintProperty(layer, property, o);
      };
      map.addSource(`${id}-s`, {type: 'geojson', tolerance: 3, data: {type: 'Feature', properties: {}, geometry: areas[el.area]}});
      map.addLayer({id: `${id}-s`, type: 'line', source: `${id}-s`, paint: {'line-color': '#000', 'line-width': 26, 'line-blur': 18, 'line-translate': [0, 8], 'line-opacity': 0}});
      const ids = groupParts(areas[el.area]).map((polys, i) => {
        const [canvas, quad] = flagCanvas(flags[el.iso2.toLowerCase()], polys);
        addImage(map, `${id}-${i}`, canvas, quad);
        return `${id}-${i}`;
      });
      updaters.push((f) => {
        const o = strength(f);
        paint(`${id}-s`, 'line-opacity', Math.min(1, o * 1.4) * 0.4);
        ids.forEach((x) => paint(x, 'raster-opacity', o));
      });
    }

    if (el.type === 'border') {
      const draw = addLine(map, id, el.color ?? C.white);
      const lines = rings(areas[el.area]);
      const len = (el.draw ?? 1.1) * fps;
      updaters.push((f) => {
        const p = ramp(f, from, len, 'glide');
        if (el.erase) draw(lines, p, 1, f < from || p >= 1 ? 0 : 1);
        else draw(lines, 0, p, f < from ? 0 : fade(f, 4));
      });
    }

    if (el.type === 'route' || el.type === 'circle') {
      const line = el.type === 'route' ? greatCircle(el.points) : circle(el.center, el.km);
      const draw = addLine(map, id, el.color ?? (el.type === 'route' ? C.yellow : C.cyan), {neon: el.type === 'route' && el.glow, dashed: el.type === 'route' && el.dashed, width: el.type === 'route' ? 6 : 4});
      updaters.push((f) => draw([line], 0, ramp(f, from, (el.draw ?? 0.6) * fps), fade(f, 3)));
    }

    if (el.type === 'heatmap') {
      map.addSource(id, {type: 'geojson', data: {type: 'FeatureCollection', features: el.points.map(([x, y, w]) => ({type: 'Feature', properties: {w}, geometry: {type: 'Point', coordinates: [x, y]}}))}});
      map.addLayer({id, type: 'heatmap', source: id, paint: {'heatmap-weight': ['get', 'w'], 'heatmap-radius': el.radius ?? 70, 'heatmap-opacity': 0,
        'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,229,255,0)', 0.2, C.cyan, 0.45, C.yellow, 0.7, C.focus, 1, C.danger]}});
      updaters.push((f) => {
        map.setPaintProperty(id, 'heatmap-opacity', 0.85 * fade(f));
        map.setPaintProperty(id, 'heatmap-intensity', 0.15 + 0.85 * ramp(f, from, 1.2 * fps));
      });
    }

    if (el.type === 'split') {
      const {axis, at, parts} = splitParts(el, areas[el.area]);
      const colors = el.colors ?? [C.cyan, C.focus];
      parts.forEach((g, i) => {
        map.addSource(`${id}-${i}`, {type: 'geojson', data: {type: 'Feature', properties: {}, geometry: g}});
        map.addLayer({id: `${id}-${i}`, type: 'fill', source: `${id}-${i}`, paint: {'fill-color': colors[i], 'fill-opacity': 0}});
      });
      const [w, so, e, n] = boxOf(groupParts(areas[el.area])[0].map((p) => p[0]));
      const line: Position[] = axis === 0 ? [[at, n + 1], [at, so - 1]] : [[w - 1, at], [e + 1, at]];
      const draw = addLine(map, `${id}-line`, C.cyan, {width: 6});
      updaters.push((f) => {
        [0, 1].forEach((i) => map.setPaintProperty(`${id}-${i}`, 'fill-opacity', 0.36 * fade(f)));
        draw([line], 0, ramp(f, from, 28 * s), fade(f, 3));
      });
    }

    if (el.type === 'lift') {
      const g = areas[el.area];
      const start = centreOf(g);
      const path = greatCircle([start, el.to]);
      const color = el.color ?? accent;
      map.addSource(id, {type: 'geojson', data: EMPTY});
      map.addLayer({id: `${id}-shadow`, type: 'fill', source: id, paint: {'fill-color': '#000', 'fill-opacity': 0, 'fill-translate': [10, 22]}});
      map.addLayer({id: `${id}-fill`, type: 'fill', source: id, paint: {'fill-color': color, 'fill-opacity': 0}});
      map.addLayer({id: `${id}-line`, type: 'line', source: id, paint: {'line-color': C.white, 'line-width': 3.5, 'line-opacity': 0}});
      let last = -1;
      updaters.push((f) => {
        const o = fade(f, 14);
        map.setPaintProperty(`${id}-shadow`, 'fill-opacity', 0.3 * o);
        map.setPaintProperty(`${id}-fill`, 'fill-opacity', (el.opacity ?? 0.45) * o);
        map.setPaintProperty(`${id}-line`, 'line-opacity', 0.95 * o);
        const p = o > 0 ? ramp(f, from + 14 * s, (el.duration ?? 1.4) * fps, 'glide') : -1;
        if (p === last) return;
        last = p;
        map.getSource<GeoJSONSource>(id)!.setData(p < 0 ? EMPTY : {type: 'Feature', properties: {}, geometry: relocate(g, start, slice(path, 0, p).at(-1) as LngLat)});
      });
    }

    if (el.type === 'groundLabel') {
      const water = el.kind === 'water';
      const canvas = textCanvas(el.text, {color: el.color ?? (water ? '#cfeaf5' : C.white), water, curve: el.curve ?? 0, italic: el.italic, glow: el.glow});
      const w = el.widthKm / 2, h = (w * canvas.height) / canvas.width, turn = ((el.rotate ?? 0) * Math.PI) / 180;
      const corner = (x: number, y: number) => offset(el.center, Math.hypot(x, y), Math.atan2(x, y) + turn);
      addImage(map, id, canvas, [corner(-w, h), corner(w, h), corner(w, -h), corner(-w, -h)]);
      updaters.push((f) => map.setPaintProperty(id, 'raster-opacity', (el.quiet ? 0.78 : 1) * fade(f, 16)));
    }

    // An invisible layer still costs a clipping mask over the whole picture. A long video has hundreds, so each is switched off outside its own time.
    const own = map.getLayersOrder().slice(before);
    let on = true;
    updaters.unshift((f) => {
      if (on === (f >= from && f < to)) return;
      on = !on;
      for (const l of own) map.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none');
    });
  }
  return (frame) => updaters.forEach((u) => u(frame));
};
