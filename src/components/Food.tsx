import React, {useLayoutEffect, useRef} from 'react';
import type {MultiPolygon} from 'geojson';
import {random} from 'remotion';
import {useAreas, useProject} from '../core/MapStage.tsx';
import {boxOf, groupParts, mercY} from '../core/geo.ts';
import {leaving, pop, ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, FoodName, LngLat} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

/**
 * Countries that turn into a dish. The dish is painted once, clipped to the real boundary, and then laid on the map in every frame.
 * Painting units: the country's longer side is 1000, 0,0 is the middle of its box. Needs a flat map (pitch 0).
 */
type Of<T extends Element['type']> = Extract<Element, {type: T}>;
type G = CanvasRenderingContext2D;
const INK = '#3b1d0c', K = 1.7, PAD = 260;
const TAU = Math.PI * 2;
const rnd = (seed: string, a = 0, b = 1) => a + random(seed) * (b - a);
const disc = (g: G, x: number, y: number, r: number, fill: string | CanvasGradient, line?: string, w = 6) => {
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill();
  if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); }
};
const oval = (g: G, x: number, y: number, rx: number, ry: number, turn: number, fill: string, line?: string, w = 5) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); g.fillStyle = fill; g.fill();
  if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); }
};
type Shape = {/** Painting position of a real coordinate. */ spot: (lng: number, lat: number) => [number, number]; path: Path2D; box: [number, number, number, number]; inside: (x: number, y: number, room?: number) => boolean};
/** Spots inside the country, not closer than `gap` to each other. */
const scatter = (s: Shape, seed: string, n: number, gap: number, room = 0): [number, number][] => {
  const got: [number, number][] = [];
  for (let i = 0; i < n * 60 && got.length < n; i++) {
    const p: [number, number] = [rnd(`${seed}x${i}`, s.box[0], s.box[2]), rnd(`${seed}y${i}`, s.box[1], s.box[3])];
    if (s.inside(p[0], p[1], room) && got.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > gap)) got.push(p);
  }
  return got;
};
/** A band along the inside of the coast. The clip is already set. */
const rim = (g: G, s: Shape, width: number, color: string) => { g.lineJoin = 'round'; g.strokeStyle = color; g.lineWidth = width * 2; g.stroke(s.path); };

const PAINT: Record<FoodName, {side: string; skin: (g: G, s: Shape) => void; below?: (g: G, s: Shape) => void; above?: (g: G, s: Shape) => void}> = {
  pizza: {
    side: '#8a4a16',
    skin: (g, s) => {
      const [x0, y0, x1, y1] = s.box, full = (c: string) => { g.fillStyle = c; g.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40); };
      full('#ffc63d');
      scatter(s, 'melt', 60, 40).forEach(([x, y], i) => oval(g, x, y, rnd(`ma${i}`, 22, 52), rnd(`mb${i}`, 16, 34), rnd(`mc${i}`, 0, 3), i % 3 ? '#ffd766' : '#ffb11f'));
      rim(g, s, 27, '#c8361c'); rim(g, s, 20, '#e8a04a'); rim(g, s, 9, '#c97a2b');
      scatter(s, 'pep', 26, 74, 30).forEach(([x, y], i) => {
        disc(g, x, y, 27, '#c92f1f', '#7d1710', 5); disc(g, x - 5, y - 6, 17, '#de4a33');
        [0, 1, 2].forEach((k) => disc(g, x + rnd(`pa${i}${k}`, -13, 13), y + rnd(`pb${i}${k}`, -13, 13), 3.4, '#8f1c12'));
      });
      scatter(s, 'leaf', 16, 95, 22).forEach(([x, y], i) => { const a = rnd(`la${i}`, 0, 3); oval(g, x, y, 21, 10, a, '#3f9a2d', '#1f5a16', 4); g.beginPath(); g.moveTo(x - 15 * Math.cos(a), y - 15 * Math.sin(a)); g.lineTo(x + 15 * Math.cos(a), y + 15 * Math.sin(a)); g.lineWidth = 2.5; g.stroke(); });
    },
  },
  baguette: {
    side: '#7c4312',
    skin: (g, s) => {
      const [x0, y0, x1, y1] = s.box, f = g.createLinearGradient(x0, y0, x1, y1);
      f.addColorStop(0, '#f0b15c'); f.addColorStop(0.5, '#dc8f3a'); f.addColorStop(1, '#b8681f');
      g.fillStyle = f; g.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
      rim(g, s, 40, 'rgba(140,72,20,.35)'); rim(g, s, 20, 'rgba(120,58,14,.45)');
      // Slashes of the baker's knife.
      for (let i = -3; i <= 3; i++) {
        g.save(); g.translate(i * 60, i * 150); g.rotate(-0.42);
        oval(g, 0, 0, 420, 40, 0, '#a85c1c'); oval(g, 0, 7, 405, 30, 0, '#ffe3ae'); oval(g, 0, 14, 380, 17, 0, '#f7cd86');
        g.restore();
      }
      scatter(s, 'flour', 160, 12).forEach(([x, y], i) => disc(g, x, y, rnd(`fr${i}`, 1.5, 4.5), 'rgba(255,248,230,.75)'));
    },
  },
  sushi: {
    side: '#8f9a94',
    skin: (g, s) => {
      const [x0, y0, x1, y1] = s.box;
      g.fillStyle = '#fbfaf4'; g.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
      scatter(s, 'rice', 1500, 9).forEach(([x, y], i) => oval(g, x, y, 8, 4.2, rnd(`ra${i}`, 0, 3), i % 4 ? '#ffffff' : '#ecebe0', '#d3d2c4', 1.2));
      // Salmon leaves a border of rice free.
      const fish = document.createElement('canvas'), k = K; fish.width = fish.height = (1000 + PAD * 2) * k;
      const f = fish.getContext('2d')!; f.scale(k, k); f.translate(500 + PAD, 500 + PAD);
      f.fillStyle = '#ff7b3d'; f.fill(s.path, 'evenodd');
      f.globalCompositeOperation = 'source-atop';
      for (let i = -14; i < 15; i++) { f.beginPath(); f.moveTo(-700, i * 60 - 330); f.quadraticCurveTo(0, i * 60 + 90, 700, i * 60 + 160); f.lineWidth = i % 2 ? 9 : 14; f.strokeStyle = '#ffd0ad'; f.stroke(); }
      f.globalCompositeOperation = 'destination-out'; f.lineJoin = 'round'; f.lineWidth = 26; f.stroke(s.path);
      g.drawImage(fish, -500 - PAD, -500 - PAD, 1000 + PAD * 2, 1000 + PAD * 2);
      // Seaweed belts across the long side.
      for (const [lng, lat, a] of [[130.9, 32.6, 0.2], [133.4, 34.9, 1.45], [140.4, 39, 0.1], [142.8, 43.4, 0.9]]) {
        const [x, y] = s.spot(lng, lat);
        g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#17301f'; g.fillRect(-190, -27, 380, 54); g.fillStyle = '#2c5236'; g.fillRect(-190, -18, 380, 7); g.fillRect(-190, 6, 380, 4); g.restore();
      }
    },
  },
  taco: {
    side: '#a8640f',
    below: (g, s) => {
      // The filling looks out behind the shell, along the northern edge.
      g.lineJoin = 'round';
      const main = scatter(s, 'fill', 520, 11);
      for (const [x, y] of main) disc(g, x + 20, y - 34, 20, '#4fae35');
      main.forEach(([x, y], i) => { if (i % 3 === 0) disc(g, x + 20 + rnd(`ta${i}`, -8, 8), y - 38, 13, '#8ed85a'); });
      main.forEach(([x, y], i) => { if (i % 9 === 0) { g.save(); g.translate(x + 16, y - 36); g.rotate(rnd(`tr${i}`, 0, 2)); g.fillStyle = '#e23b27'; g.fillRect(-13, -13, 26, 26); g.strokeStyle = '#8f1c12'; g.lineWidth = 3; g.strokeRect(-13, -13, 26, 26); g.restore(); } });
    },
    skin: (g, s) => {
      const [x0, y0, x1, y1] = s.box, f = g.createLinearGradient(0, y0, 0, y1);
      f.addColorStop(0, '#ffd15a'); f.addColorStop(1, '#eda02a');
      g.fillStyle = f; g.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
      rim(g, s, 22, 'rgba(190,105,15,.45)');
      scatter(s, 'toast', 120, 26).forEach(([x, y], i) => oval(g, x, y, rnd(`oa${i}`, 5, 17), rnd(`ob${i}`, 4, 10), rnd(`oc${i}`, 0, 3), i % 4 ? 'rgba(200,115,20,.55)' : 'rgba(140,70,12,.6)'));
      scatter(s, 'bub', 70, 30).forEach(([x, y], i) => oval(g, x, y, rnd(`ba${i}`, 5, 12), rnd(`bb${i}`, 3, 7), 0.4, 'rgba(255,240,180,.75)'));
    },
  },
  thali: {
    side: '#6f7a84',
    skin: (g, s) => {
      const [x0, y0, x1, y1] = s.box, f = g.createLinearGradient(x0, y0, x1, y1);
      f.addColorStop(0, '#f4f7f9'); f.addColorStop(0.35, '#b9c3cb'); f.addColorStop(0.6, '#e4e9ed'); f.addColorStop(1, '#98a4ae');
      g.fillStyle = f; g.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
      rim(g, s, 17, '#8e9aa4'); rim(g, s, 13, '#f7fafb'); rim(g, s, 5, '#aab5be');
      const bowl = (x: number, y: number, r: number, food: string, light: string, bits: string[]) => {
        disc(g, x + 5, y + 9, r + 4, 'rgba(40,50,60,.35)'); disc(g, x, y, r, '#dfe6eb', '#59646d', 5); disc(g, x, y, r * 0.84, food, '#8a959e', 3);
        g.beginPath(); g.arc(x, y, r * 0.66, 3.5, 5.2); g.strokeStyle = light; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.stroke();
        bits.forEach((c, i) => { const a = i * 2.4, d = r * 0.42 * Math.sqrt((i + 0.6) / bits.length) * 1.3; g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(a); g.fillStyle = c; g.fillRect(-r * 0.13, -r * 0.13, r * 0.26, r * 0.26); g.restore(); });
      };
      // Every bowl stands on a coordinate, so none slides over the coast.
      const on = (lng: number, lat: number, draw: () => void) => { g.save(); g.translate(...s.spot(lng, lat)); draw(); g.restore(); };
      const flat = (r: number, fill: string, line: string, spots: string) => { disc(g, 3, 6, r + 2, 'rgba(40,50,60,.35)'); disc(g, 0, 0, r, fill, line, 5); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * 0.8 * Math.sqrt((i + 0.4) / 9); oval(g, Math.cos(a) * d, Math.sin(a) * d, r * (0.1 + (i % 3) * 0.05), r * 0.09, a, spots); } };
      on(76.6, 34, () => flat(56, '#ffd98a', '#a8742a', '#d99a45'));
      on(75.3, 27.5, () => flat(74, '#e8b26a', '#8a4d17', '#a8662a'));
      on(80.2, 26.9, () => bowl(0, 0, 40, '#fdfcf6', '#ffffff', ['#4fae35', '#e23b27', '#4fae35']));
      on(72.7, 23.3, () => bowl(0, 0, 58, '#d2401c', '#ff9a5c', ['#ffb469', '#8f1c12', '#ffb469', '#4fae35']));
      on(77.4, 23.4, () => bowl(0, 0, 60, '#f2b01e', '#ffe28a', ['#4fae35', '#b8321c', '#4fae35']));
      on(81.9, 23.5, () => bowl(0, 0, 54, '#3c7d2a', '#8ed05c', ['#fff7e0', '#fff7e0', '#fff7e0', '#fff7e0']));
      on(85.8, 24, () => bowl(0, 0, 42, '#7a3512', '#c97a3f', ['#f0c48a', '#5a220a', '#f0c48a']));
      on(77.9, 19.6, () => {
        oval(g, 0, 0, 92, 52, 0, '#fffdf6', '#b9b39c', 4);
        for (let i = 0; i < 230; i++) { const a = rnd(`ia${i}`, 0, TAU), d = Math.sqrt(rnd(`ib${i}`)); oval(g, Math.cos(a) * d * 82, Math.sin(a) * d * 44, 9, 3.4, rnd(`ic${i}`, 0, 3), i % 5 ? '#ffffff' : '#ffe08a', '#d9d4be', 1); }
      });
      on(82.7, 19.9, () => bowl(0, 0, 40, '#f59a1c', '#ffd489', ['#ffe9b8', '#b8321c']));
      on(75.7, 15.8, () => bowl(0, 0, 44, '#b5251a', '#ff7f63', ['#ffb469', '#4fae35', '#ffb469']));
      on(78.8, 15.7, () => bowl(0, 0, 36, '#7a3512', '#c97a3f', ['#f0c48a']));
      on(77.4, 12.5, () => bowl(0, 0, 42, '#4fae35', '#b6ec8a', ['#fff7e0', '#e23b27']));
      on(74.3, 19.9, () => { disc(g, 0, 0, 25, '#ffe34d', '#b38a00', 4); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(20 * Math.cos(i * 1.047), 20 * Math.sin(i * 1.047)); g.strokeStyle = '#fff6b8'; g.lineWidth = 4; g.stroke(); } });
      on(77.5, 9.9, () => { g.rotate(1.7); g.scale(0.72, 0.72); g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(0, -30, 52, -4); g.quadraticCurveTo(0, 14, -46, 12); g.closePath(); g.fillStyle = '#e21f1f'; g.fill(); g.strokeStyle = '#7d0f0f'; g.lineWidth = 4; g.stroke(); oval(g, -52, 6, 13, 7, 0, '#3f9a2d', '#1f5a16', 3); });
      for (const [x, y] of [[92.6, 26.1], [94.2, 27.1], [93.8, 24.6]]) on(x, y, () => { disc(g, 0, 0, 18, '#ff9f2e', '#9a4f08', 4); disc(g, -5, -6, 6, '#ffd08a'); });
    },
  },
  turkey: {
    side: '#5b230a',
    below: (g) => {
      // Garnish, wing tips and legs reach over the border; the roast itself keeps the exact shape of the country.
      const leg = (x: number, y: number, turn: number, k: number) => {
        g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k);
        g.beginPath(); g.moveTo(-20, 0); g.lineTo(-17, -178); g.lineTo(17, -178); g.lineTo(20, 0); g.closePath(); g.fillStyle = '#fff3dc'; g.fill(); g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
        for (const d of [-1, 1]) disc(g, d * 17, -188, 23, '#fff3dc', INK, 9);
        g.fillStyle = '#fff3dc'; g.fillRect(-14, -186, 28, 34);
        g.beginPath(); g.moveTo(-24, -122); g.bezierCurveTo(-74, -92, -118, 20, -78, 110); g.bezierCurveTo(-40, 160, 50, 160, 84, 108); g.bezierCurveTo(118, 20, 74, -92, 24, -122); g.closePath();
        const f = g.createLinearGradient(-100, 0, 110, 0); f.addColorStop(0, '#f0a04a'); f.addColorStop(0.5, '#c4601d'); f.addColorStop(1, '#8a3a0f'); g.fillStyle = f; g.fill(); g.stroke();
        oval(g, -42, -8, 13, 48, 0.3, 'rgba(255,232,190,.75)');
        g.restore();
      };
      leg(-395, -95, -0.62, 0.95); leg(425, -110, 0.6, 0.95);
    },
    skin: (g, s) => {
      const [x0, y0, x1, y1] = s.box, f = g.createRadialGradient(-80, -90, 40, 0, 0, 560);
      f.addColorStop(0, '#f7ac55'); f.addColorStop(0.45, '#d0701f'); f.addColorStop(1, '#8a3a0f');
      g.fillStyle = f; g.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
      rim(g, s, 34, 'rgba(105,42,8,.35)'); rim(g, s, 16, 'rgba(90,34,6,.45)');
      scatter(s, 'crisp', 110, 24).forEach(([x, y], i) => oval(g, x, y, rnd(`ca${i}`, 3, 11), rnd(`cb${i}`, 2, 6), rnd(`cc${i}`, 0, 3), i % 3 ? 'rgba(110,45,8,.5)' : 'rgba(255,214,140,.6)'));
      scatter(s, 'herb', 30, 60, 14).forEach(([x, y], i) => oval(g, x, y, 9, 3.5, rnd(`hc${i}`, 0, 3), '#3f7a24'));
      g.lineCap = 'round'; g.strokeStyle = 'rgba(255,240,210,.8)'; g.lineWidth = 17;
      for (const [x, y, w] of [[-330, -70, 80], [40, -118, 130], [330, -60, 60]]) { g.beginPath(); g.moveTo(x - w / 2, y + 12); g.quadraticCurveTo(x, y - 16, x + w / 2, y + 6); g.stroke(); }
    },
  },
};

type Dish = {canvas: HTMLCanvasElement; origin: LngLat; /** Units per degree. */ k: number; span: [number, number]};
const kitchen = new Map<string, Dish>();
const cook = (area: string, food: FoodName, geo: MultiPolygon): Dish => {
  const id = `${area}/${food}`, old = kitchen.get(id);
  if (old) return old;
  const polys = groupParts(geo)[0], [w, s, e, n] = boxOf(polys.map((p) => p[0])), spanX = e - w, spanY = mercY(n) - mercY(s), k = 1000 / Math.max(spanX, spanY);
  const mx = (w + e) / 2, my = (mercY(n) + mercY(s)) / 2, path = new Path2D(), dots = new Path2D();
  for (const p of polys) { const b = boxOf([p[0]]), to = Math.max(b[2] - b[0], b[3] - b[1]) * k < 22 ? dots : path; for (const r of p) { r.forEach(([x, y], i) => to[i ? 'lineTo' : 'moveTo']((x - mx) * k, (my - mercY(y)) * k)); to.closePath(); } }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.round((1000 + PAD * 2) * K);
  const g = canvas.getContext('2d')!, probe = document.createElement('canvas').getContext('2d')!;
  g.scale(K, K); g.translate(500 + PAD, 500 + PAD);
  const hit = (x: number, y: number) => probe.isPointInPath(path, x, y, 'evenodd');
  const box: Shape['box'] = [(-spanX * k) / 2, (-spanY * k) / 2, (spanX * k) / 2, (spanY * k) / 2];
  const shape: Shape = {path, box, spot: (x, y) => [(x - mx) * k, (my - mercY(y)) * k], inside: (x, y, room = 0) => hit(x, y) && (!room || [0, 1, 2, 3, 4, 5].every((i) => hit(x + room * Math.cos(i * 1.047), y + room * Math.sin(i * 1.047))))};
  const paint = PAINT[food];
  // Thick like a slice: the side goes down in steps, the outline holds everything together.
  g.lineJoin = 'round';
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.shadowOffsetY = 34; g.fillStyle = INK; g.translate(0, 20); g.fill(path, 'evenodd'); g.restore();
  if (paint.below) { g.save(); paint.below(g, shape); g.restore(); }
  for (let d = 20; d >= 0; d -= 2) { g.save(); g.translate(0, d); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(path); g.restore(); }
  for (let d = 20; d >= 2; d -= 2) { g.save(); g.translate(0, d); g.fillStyle = paint.side; g.fill(path, 'evenodd'); g.restore(); }
  // Islets are too small for a thick side: only coloured.
  g.fillStyle = paint.side; g.fill(dots, 'evenodd');
  g.save(); g.clip(path, 'evenodd'); paint.skin(g, shape); g.restore();
  g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke(path);
  const dish: Dish = {canvas, origin: [mx, my], k, span: [spanX * k, spanY * k]};
  kitchen.set(id, dish);
  return dish;
};

/** Latitude of a Mercator height, the inverse of mercY. */
const latOf = (y: number) => { let [a, b] = [-85, 85]; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (mercY(m) < y) a = m; else b = m; } return (a + b) / 2; };

export const FoodLand: React.FC<{el: Of<'foodLand'>; c: Ctx; end?: number}> = ({el, c, end}) => {
  const ref = useRef<HTMLCanvasElement>(null), geo = useAreas()[el.area], project = useProject();
  const {frame, fps, from} = c;
  useLayoutEffect(() => {
    const g = ref.current!.getContext('2d')!, d = cook(el.area, el.food, geo);
    g.clearRect(0, 0, W, H);
    // One frame is drawn more than once, and a clip would stay from the time before.
    g.save();
    const lat = latOf(d.origin[1]), o = project([d.origin[0], lat]), x = project([d.origin[0] + 1, lat]);
    const px = Math.hypot(x.x - o.x, x.y - o.y) / d.k, turn = Math.atan2(x.y - o.y, x.x - o.x), t = (frame - from) / fps, half = 500 + PAD;
    const show = () => g.drawImage(d.canvas, -half, -half, half * 2, half * 2);
    g.globalAlpha = end === undefined ? 1 : leaving(frame, end, fps, 0.35);
    g.translate(o.x, o.y); g.rotate(turn); g.scale(px, px);
    const enter = el.enter ?? 'melt';
    if (enter === 'melt') {
      // The dish flows down from the north, its front drips.
      const p = ramp(frame, from, 0.75 * fps, 'soft'), room = el.food === 'turkey' ? PAD : 60, y = -d.span[1] / 2 - room + (d.span[1] + room * 2 + 170) * p - 85;
      if (p < 1) { g.beginPath(); g.moveTo(-half, -half); g.lineTo(half, -half); for (let i = 0; i <= 60; i++) { const a = half - (i / 60) * half * 2; g.lineTo(a, y + 46 * Math.sin(a * 0.021 + 1) + 26 * Math.sin(a * 0.053) + 10 * Math.sin(t * 9 + a * 0.02)); } g.closePath(); g.clip(); }
    } else if (enter === 'roll') {
      // Lifts off, rolls once around itself and lands.
      const p = ramp(frame, from, 1.05 * fps, 'glide'), up = Math.sin(Math.PI * p);
      g.translate(0, -120 * up); g.rotate((p - 1) * TAU); g.scale(1 - 0.36 * up, 1 - 0.36 * up);
      g.globalAlpha *= ramp(frame, from, 0.2 * fps, 'soft');
    } else {
      const p = pop(frame, from, 1e9, fps); g.scale(p.scale, p.scale); g.globalAlpha *= p.opacity;
    }
    show();
    if (el.shine !== undefined) {
      const p = (t - el.shine) / 0.9;
      if (p > 0 && p < 1) {
        const m = shineOf(d), k = m.getContext('2d')!;
        k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'copy'; k.drawImage(d.canvas, 0, 0, m.width, m.height); k.globalCompositeOperation = 'source-in';
        const at = m.width * (-0.2 + 1.4 * ramp(p, 0, 1, 'soft')), f = k.createLinearGradient(at - 110, 0, at + 110, 60);
        f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(0.5, 'rgba(255,255,255,.85)'); f.addColorStop(1, 'rgba(255,255,255,0)');
        k.fillStyle = f; k.fillRect(0, 0, m.width, m.height);
        g.drawImage(m, -half, -half, half * 2, half * 2);
      }
    }
    g.restore();
  });
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: W, height: H}} />;
};
const shines = new WeakMap<Dish, HTMLCanvasElement>();
const shineOf = (d: Dish) => { let m = shines.get(d); if (!m) { m = document.createElement('canvas'); m.width = m.height = 900; shines.set(d, m); } return m; };

/** Eyes, brows and a mouth on a country or a dish. */
export const Face: React.FC<{el: Of<'face'>; c: Ctx; k: number; tilt: number; end?: number}> = ({el, c, k, tilt, end}) => {
  const q = c.at(el.center), t = (c.frame - c.from) / c.fps, p = pop(c.frame, c.from, end ?? 1e9, c.fps), mood = el.then && t >= el.then.after ? el.then.mood : el.mood, w = (el.width / 300) * k;
  if (!q.visible) return null;
  const shiver = mood === 'scared' ? 1 : mood === 'sweat' ? 0.45 : 0;
  const x = Math.sin(t * 47) * 5 * shiver, y = mood === 'shout' ? 0 : Math.sin(t * 4.4) * 4, blink = t % 1.9 > 1.78 && mood !== 'shout' ? 0.12 : 1;
  const open = 0.55 + 0.45 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + 1)), eye = {happy: [30, 36], smug: [30, 30], ouch: [31, 37], sweat: [30, 36], scared: [37, 46], shout: [36, 42]}[mood];
  const look = {happy: [Math.sin(t * 2) * 7, 3], smug: [15, 2], ouch: [-15, 4], sweat: [Math.sin(t * 3) * 6, 9], scared: [Math.sin(t * 6) * 11, 0], shout: [0, 2]}[mood];
  const brow = {happy: '', smug: 'M-84-52Q-55-66 -20-46M20-62Q54-78 84-58', ouch: 'M-82-70L-24-48M82-70L24-48', sweat: 'M-84-46L-28-68M84-46L28-68', scared: 'M-92-62L-30-84M92-62L30-84', shout: 'M-92-88L-22-54M92-88L22-54'}[mood];
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: p.opacity}}>
    <g transform={`translate(${q.x + x * w} ${q.y + y * w}) rotate(${tilt + Math.sin(t * 2.6) * 2.5}) scale(${p.scale * w})`} strokeLinecap="round" strokeLinejoin="round">
      {mood === 'sweat' || mood === 'shout' || mood === 'happy' ? [-1, 1].map((d) => <ellipse key={d} cx={d * 98} cy={26} rx={25} ry={16} fill="#ff4b3a" opacity={mood === 'happy' ? 0.45 : 0.75 * ramp(t, 0, 0.8, 'soft')} />) : null}
      {[-50, 50].map((e) => <g key={e} transform={`translate(${e} -14) scale(1 ${blink})`}>
        <ellipse rx={eye[0]} ry={eye[1]} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={look[0]} cy={look[1]} r={mood === 'scared' ? 10 : 15} fill={INK} /><circle cx={look[0] - 5} cy={look[1] - 6} r={4.5} fill="#fff" />
        {mood === 'smug' ? <path d="M-33-4Q0-12 33-4L33-36H-33Z" fill={INK} opacity={0.9} /> : null}
      </g>)}
      {brow ? <path d={brow} fill="none" stroke={INK} strokeWidth={12} /> : null}
      <g transform="translate(0 58)">
        {mood === 'happy' ? <path d="M-34-6Q0 6 34-6Q26 34 0 34T-34-6Z" fill="#7d1710" stroke={INK} strokeWidth={6} /> : null}
        {mood === 'smug' ? <path d="M-26 2Q8 18 34-10" fill="none" stroke={INK} strokeWidth={9} /> : null}
        {mood === 'ouch' ? <ellipse rx={15} ry={19} fill="#7d1710" stroke={INK} strokeWidth={6} /> : null}
        {mood === 'sweat' ? <><path d="M-28 4Q0-16 28 4Q22 24 0 24T-28 4Z" fill="#7d1710" stroke={INK} strokeWidth={6} /><path d="M-13 14Q0 6 13 14L11 38Q0 50 -11 38Z" fill="#ff7d86" stroke={INK} strokeWidth={5} /></> : null}
        {mood === 'scared' ? <path d="M-38 6L-26-6L-13 6L0-6L13 6L26-6L38 6" fill="none" stroke={INK} strokeWidth={9} /> : null}
        {mood === 'shout' ? <g transform={`translate(0 ${24 * open}) scale(1 ${open})`}><ellipse rx={50} ry={48} fill="#7d1710" stroke={INK} strokeWidth={7} /><path d="M-38-26Q0-44 38-26L34-12H-34Z" fill="#fff" /><ellipse cy={28} rx={27} ry={15} fill="#ff7d86" /></g> : null}
      </g>
      {mood === 'sweat' || mood === 'scared' ? [[-128, -46, 0], [128, -30, 0.45], [-92, -104, 0.7], [100, -98, 0.25]].slice(0, el.drops ?? 4).map(([dx, dy, late], i) => {
        const u = (((t - 0.25 - late) * 0.95) % 1 + 1) % 1, on = t < 0.25 + late ? 0 : Math.min(1, u * 6) * (1 - ramp(u, 0.72, 0.28, 'soft'));
        return <path key={i} d="M0-24C12-6 17 2 17 11A17 17 0 0 1 -17 11C-17 2 -12-6 0-24Z" fill="#6fd0ff" stroke="#17618c" strokeWidth={5} opacity={on} transform={`translate(${dx} ${dy + 88 * u * u}) scale(${0.7 + 0.5 * u})`} />;
      }) : null}
      {mood === 'shout' ? [-1, 1].flatMap((d) => [-1, 0, 1].map((n) => { const u = 0.5 + 0.5 * Math.sin(t * 15 + n); return <path key={`${d}${n}`} d={`M${d * (142 + 8 * u)} ${n * 44 + 24}L${d * (182 + 20 * u)} ${n * 66 + 24}`} stroke="#fff" strokeWidth={11} opacity={0.9} />; })) : null}
    </g>
  </svg>;
};

/** A long loaf that grows out of one place and pokes another. */
export const Poke: React.FC<{el: Of<'poke'>; c: Ctx; end?: number}> = ({el, c, end}) => {
  const a = c.at(el.from), b = c.at(el.to), t = (c.frame - c.from) / c.fps, start = el.jab ?? 0.7;
  const grow = ramp(t, 0, 0.55, 'soft'), beat = 0.52, n = t < start ? 0 : (t - start) / beat, u = n % 1;
  // Slow back, quick forward.
  const push = n <= 0 ? 0.88 : u < 0.5 ? 1 - 0.16 * ramp(u, 0, 0.5, 'soft') : 0.84 + 0.16 * ramp(u, 0.5, 0.3, 'soft');
  const L = Math.hypot(b.x - a.x, b.y - a.y), turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, len = L * push * grow, h = L * 0.17, hit = n > 0 && u > 0.78 ? (u - 0.78) / 0.22 : n >= 1 && u < 0.25 ? 1 - u * 2 : 0;
  if (grow < 0.02) return null;
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: end === undefined ? 1 : leaving(c.frame, end, c.fps)}}>
    <defs><linearGradient id="loaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6bd6c" /><stop offset=".55" stopColor="#d98a36" /><stop offset="1" stopColor="#a85a1a" /></linearGradient></defs>
    <g transform={`translate(${a.x} ${a.y}) rotate(${turn})`} strokeLinecap="round">
      <g style={{filter: 'drop-shadow(0 12px 10px rgba(0,0,0,.45))'}}><rect x={-h * 0.6} y={-h / 2} width={len + h * 0.6} height={h} rx={h / 2} fill="url(#loaf)" stroke={INK} strokeWidth={7} /></g>
      {Array.from({length: 6}, (_, i) => { const x = L * push * (0.1 + i * 0.15); return x < len - h * 0.5 ? <g key={i} transform={`translate(${x} 0) rotate(-32)`}><ellipse rx={h * 0.5} ry={h * 0.17} fill="#a85c1c" /><ellipse cy={3} rx={h * 0.45} ry={h * 0.11} fill="#ffe3ae" /></g> : null; })}
    </g>
    {hit > 0 ? <g transform={`translate(${b.x} ${b.y}) rotate(${turn})`} opacity={hit}>{[-60, -30, 0, 30, 60].map((r) => <path key={r} d={`M${26 + 14 * hit} 0H${52 + 34 * hit}`} transform={`rotate(${r})`} stroke="#FFE100" strokeWidth={11} strokeLinecap="round" />)}</g> : null}
  </svg>;
};

/** Hot steam: rises from a place, or drifts along `path` to another one. */
export const Steam: React.FC<{el: Of<'steam'>; c: Ctx; k: number; end?: number}> = ({el, c, k, end}) => {
  const t = (c.frame - c.from) / c.fps, size = (el.size ?? 60) * Math.min(el.path ? 2.4 : 9, k), out = end === undefined ? 1 : leaving(c.frame, end, c.fps, 0.5);
  if (el.path) {
    const [a, m, b] = el.path.map(c.at), n = 84, front = ramp(t, 0, el.duration ?? 1.8, 'soft');
    return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: out}}>
      <defs><radialGradient id="puff"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".5" stopColor="#fff3ea" stopOpacity=".6" /><stop offset="1" stopColor="#ffd9c4" stopOpacity="0" /></radialGradient>
        <radialGradient id="puffHot"><stop offset="0" stopColor="#ff8a4a" stopOpacity=".85" /><stop offset="1" stopColor="#ff5a2a" stopOpacity="0" /></radialGradient></defs>
      {Array.from({length: n}, (_, i) => {
        const u = ((i / n + t * 0.16) % 1), on = Math.min(1, Math.max(0, (front * 1.12 - u) * 9)) * Math.min(1, u * 14) * Math.min(1, (1 - u) * 12);
        if (on <= 0) return null;
        const x = (1 - u) ** 2 * a.x + 2 * u * (1 - u) * m.x + u * u * b.x, y = (1 - u) ** 2 * a.y + 2 * u * (1 - u) * m.y + u * u * b.y, r = size * (0.75 + 0.6 * random(`pr${i}`));
        return <circle key={i} cx={x + Math.sin(t * 2.2 + i * 1.7) * size * 0.4} cy={y + Math.cos(t * 1.9 + i * 2.3) * size * 0.4} r={r} fill={i % 3 ? 'url(#puff)' : 'url(#puffHot)'} opacity={on * 0.85} />;
      })}
    </svg>;
  }
  const q = c.at(el.center!);
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: out * ramp(t, 0, 0.6, 'soft')}}>
    <g transform={`translate(${q.x} ${q.y}) scale(${k})`} fill="none" strokeLinecap="round" style={{filter: 'blur(5px)'}}>
      {Array.from({length: el.count ?? 5}, (_, i, n = el.count ?? 5) => {
        const u = (t * 0.62 + random(`sp${i}`)) % 1, w = el.spread ?? 320, x = n > 1 ? (i / (n - 1) - 0.5) * w : 0, s = el.size ?? 60, sway = Math.sin(t * 3 + i * 2) * 14;
        return <path key={i} d={`M${x} 0C${x - s * 0.7 + sway} ${-s * 0.8} ${x + s * 0.7} ${-s * 1.4} ${x + sway} ${-s * 2.3}S${x + s * 0.4} ${-s * 3.2} ${x + sway * 1.5} ${-s * 3.8}`} stroke="#fff" strokeWidth={s * 0.3} opacity={0.85 * Math.sin(Math.PI * u)} transform={`translate(0 ${-s * 1.7 * u})`} />;
      })}
    </g>
  </svg>;
};
