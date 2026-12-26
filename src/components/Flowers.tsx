import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {Img, cancelRender, continueRender, delayRender, random, staticFile} from 'remotion';
import type {MultiPolygon} from 'geojson';
import {useMapCanvas} from '../core/MapStage.tsx';
import {boxOf, centroid, groupParts, pointsInside} from '../core/geo.ts';
import {leaving, pop, ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, LngLat, Mood} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

type Of<T extends Element['type']> = Extract<Element, {type: T}>;
type Size = {k: number; tilt: number};
const TAU = Math.PI * 2;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Pictures drawn on a canvas have to be decoded before the frame is taken. */
const usePictures = (files: string[]) => {
  const [handle] = useState(() => delayRender(`pictures ${files.join(', ')}`));
  const [ready, set] = useState<HTMLImageElement[] | null>(null);
  useLayoutEffect(() => {
    Promise.all(files.map(async (f) => { const i = new Image(); i.src = staticFile(f); await i.decode(); return i; })).then(set).catch(cancelRender);
  }, []);
  // The frame is released only after the canvas has been drawn with them: effects of this commit run before this one's.
  return {pictures: ready, done: () => { if (ready) continueRender(handle); }};
};

/** Canvas over the whole picture, as sharp as the map below it. */
const useCanvas = (draw: (g: CanvasRenderingContext2D, density: number) => void, done: () => void) => {
  const canvas = useRef<HTMLCanvasElement>(null), map = useMapCanvas(), density = map ? map.width / W : 1;
  // No dependency list: the map moves without React knowing.
  useLayoutEffect(() => {
    const g = canvas.current!.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    g.scale(density, density);
    draw(g, density);
    done();
  });
  return <canvas ref={canvas} width={Math.round(W * density)} height={Math.round(H * density)} style={{position: 'absolute', inset: 0, width: W, height: H}} />;
};

/** How far the flower reaches from its middle in 180 directions, as a share of its width. */
const outlines = new Map<string, number[]>();
const outlineOf = (img: HTMLImageElement) => {
  const old = outlines.get(img.src);
  if (old) return old;
  const w = 240, h = Math.round((w * img.naturalHeight) / img.naturalWidth), c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true})!;
  g.drawImage(img, 0, 0, w, h);
  const a = g.getImageData(0, 0, w, h).data, raw = Array.from({length: 180}, (_, i) => {
    const t = (i / 180) * TAU;
    for (let r = Math.hypot(w, h) / 2; r > 0; r--) {
      const x = Math.round(w / 2 + Math.cos(t) * r), y = Math.round(h / 2 + Math.sin(t) * r);
      if (x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 120) return r / w;
    }
    return 0.05;
  });
  const soft = raw.map((_, i) => [-1, 0, 0, 1].reduce((s, d) => s + raw[(i + d + 180) % 180], 0) / 4);
  outlines.set(img.src, soft);
  return soft;
};
const reach = (o: number[], angle: number) => { const f = ((angle / TAU) * 180 + 360) % 180, i = Math.floor(f); return mix(o[i], o[(i + 1) % 180], f - i); };

/** Turning red into yellow leaves it brown: such copies are made lighter. */
const tint = (deg: number) => `hue-rotate(${deg}deg)${deg > 25 && deg < 100 ? ' brightness(1.5) saturate(1.25)' : ''}`;

/** The cut-out in another colour. Its leaves stay green. */
const coloured = new Map<string, HTMLCanvasElement>();
const recolour = (img: HTMLImageElement, deg: number) => {
  const key = `${img.src}|${deg}`, old = coloured.get(key);
  if (old) return old;
  const c = document.createElement('canvas'), w = (c.width = img.naturalWidth), h = (c.height = img.naturalHeight), g = c.getContext('2d', {willReadFrequently: true})!;
  g.drawImage(img, 0, 0);
  if (deg) {
    const plain = g.getImageData(0, 0, w, h).data;
    g.clearRect(0, 0, w, h); g.filter = tint(deg); g.drawImage(img, 0, 0);
    const now = g.getImageData(0, 0, w, h);
    for (let i = 0; i < plain.length; i += 4) if (plain[i + 1] > plain[i]) for (let j = 0; j < 4; j++) now.data[i + j] = plain[i + j];
    g.putImageData(now, 0, 0);
  }
  coloured.set(key, c);
  return c;
};
const urls = new Map<string, string>();
const recolouredUrl = (img: HTMLImageElement, deg: number) => { const key = `${img.src}|${deg}`; if (!urls.has(key)) urls.set(key, recolour(img, deg).toDataURL()); return urls.get(key)!; };

/** The land seen as a field of the flower: many overlapping copies, turned at random, the same in every render worker. */
const carpets = new Map<string, HTMLCanvasElement>();
const carpet = (img: HTMLImageElement, hues: number[] = [0]) => {
  const key = `${img.src}|${hues}`, old = carpets.get(key);
  if (old) return old;
  const n = 1200, c = document.createElement('canvas'), cells = 9, step = n / cells;
  c.width = c.height = n;
  const g = c.getContext('2d')!, w = step * 1.75, h = (w * img.naturalHeight) / img.naturalWidth;
  g.fillStyle = '#4a2433'; g.fillRect(0, 0, n, n);
  // Twice: the first layer closes the gaps, the second lies on top, a little brighter.
  for (const layer of [0, 1]) for (let y = -1; y <= cells; y++) for (let x = -1; x <= cells; x++) {
    const r = (s: string) => random(`carpet${s}${layer},${x},${y}`);
    g.save();
    g.translate((x + 0.5 + layer * 0.5 + (r('x') - 0.5) * 0.5) * step, (y + 0.5 + layer * 0.5 + (r('y') - 0.5) * 0.5) * step);
    // Rows of one colour, like a real field, when there are several.
    g.filter = `brightness(${layer ? 1.04 : 0.8})`;
    g.rotate((r('t') - 0.5) * (hues.length > 1 ? 0.5 : 2.4)); const k = 0.8 + 0.4 * r('s');
    g.drawImage(recolour(img, hues[(y + cells) % hues.length]), (-w * k) / 2, (-h * k) / 2, w * k, h * k);
    g.restore();
  }
  carpets.set(key, c);
  return c;
};

/** Draws a picture so that it covers a box. */
const cover = (g: CanvasRenderingContext2D, img: HTMLCanvasElement, [x0, y0, x1, y1]: number[], grow = 1) => {
  const k = Math.max((x1 - x0) / img.width, (y1 - y0) / img.height) * grow, w = img.width * k, h = img.height * k;
  g.drawImage(img, (x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h);
};

/** The country is covered with petals, then its outline bends into the flower. */
export const Bloom: React.FC<{el: Of<'bloom'>; c: Ctx; area: MultiPolygon; cues: {open: number; strike: number; drift: number}; end?: number} & Size> = ({el, c: {frame, fps, from, to, at}, area, cues, end, k: grow, tilt}) => {
  const {pictures, done} = usePictures([`stickers/${el.src}`]);
  // The middle of the mainland itself, not of a box widened by islands: every point of the border bends along its own ray from here.
  const home = useMemo(() => centroid(groupParts(area)[0][0][0]), [area]);
  // Small islands cannot be seen at this size but would cost time in every frame.
  const groups = useMemo(() => { const all = groupParts(area), b = boxOf(all[0].map((p) => p[0])), small = (b[2] - b[0]) * (b[3] - b[1]) * 2e-5;
    return all.map((g) => g.filter((p) => { const q = boxOf([p[0]]); return (q[2] - q[0]) * (q[3] - q[1]) > small; }).map((p) => p[0] as LngLat[])).filter((g) => g.length); }, [area]);
  const t = (frame - from) / fps, out = end === undefined ? 1 : leaving(frame, to, fps, 0.4);
  const soak = ramp(frame, from, 0.55 * fps, 'soft'), flash = ramp(frame, from, 0.14 * fps, 'soft') * (1 - ramp(frame, from + 0.16 * fps, 0.6 * fps, 'glide'));
  const bend = !el.stay ? ramp(frame, cues.open, 0.85 * fps, 'glide') : 0;
  const show = !el.stay ? ramp(frame, cues.open + 0.3 * fps, 0.45 * fps, 'soft') : 0;

  const draw = (g: CanvasRenderingContext2D, density: number) => {
    if (!pictures) return;
    const flower = el.stay ? null : pictures[0], skin = carpet(pictures[0], el.hues), a = at(home), b = at(el.center ?? home), settled = ramp(frame, cues.drift, 1.3 * fps, 'glide');
    if (!a.visible) return;
    const x = mix(a.x, b.x, settled), y = mix(a.y, b.y, settled), w = (el.width ?? 520) * grow, h = flower ? (w * flower.naturalHeight) / flower.naturalWidth : w;
    const line = flower ? outlineOf(flower) : null;
    // Only the mainland bends into the flower; islands and far-off parts (Alaska, Guiana) keep their shape, each with its own piece of the photo.
    const parts = groups.map((rings, part) => {
    const shape = new Path2D(), box = [Infinity, Infinity, -Infinity, -Infinity];
    rings.forEach((r, ring) => {
      r.forEach((p, i) => {
        const q = at(p), dx = q.x - a.x, dy = q.y - a.y;
        let [px, py] = [q.x, q.y];
        if (line && bend > 0 && !part && !ring) {
          const angle = Math.atan2(dy, dx), d = reach(line, angle) * w * 0.97;
          px = mix(q.x, x + Math.cos(angle) * d, bend); py = mix(q.y, y + Math.sin(angle) * d, bend);
        }
        box[0] = Math.min(box[0], px); box[1] = Math.min(box[1], py); box[2] = Math.max(box[2], px); box[3] = Math.max(box[3], py);
        if (i) shape.lineTo(px, py); else shape.moveTo(px, py);
      });
      shape.closePath();
    });
    return {shape, box};
    });

    // Rings on the water under a floating flower.
    if (el.motion === 'float' && settled > 0.5) for (let i = 0; i < 3; i++) {
      const p = (t * 0.33 + i / 3) % 1, o = Math.sin(Math.PI * p) * ramp(frame, cues.open + 0.9 * fps, 0.8 * fps, 'soft') * out;
      g.strokeStyle = `rgba(214,244,250,${0.55 * o})`; g.lineWidth = 5 - 3 * p;
      g.beginPath(); g.ellipse(x, y + h * 0.36, w * (0.42 + 0.34 * p), w * (0.12 + 0.1 * p), 0, 0, TAU); g.stroke();
    }

    const cloth = soak * out * (1 - ramp(frame, cues.open + 0.45 * fps, 0.4 * fps, 'soft') * (el.stay ? 0 : 1));
    if (cloth > 0) for (const {shape, box} of parts) {
      g.save();
      g.globalAlpha = cloth;
      // Lifts off the ground as soon as it is a flower's skin.
      g.shadowColor = `rgba(0,0,0,${0.35 + 0.25 * bend})`; g.shadowBlur = (14 + 26 * bend) * density; g.shadowOffsetY = (4 + 16 * bend) * density;
      g.fillStyle = '#5b2740'; g.fill(shape);
      g.shadowColor = 'transparent';
      g.clip(shape);
      cover(g, skin, box, 1.12 - 0.1 * soak);
      if (flash > 0) { g.fillStyle = `rgba(255,255,255,${0.85 * flash})`; g.fillRect(0, 0, W, H); }
      g.restore();
      g.save(); g.globalAlpha = cloth * 0.85; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.stroke(shape); g.restore();
    }

    if (flower && show > 0) {
      const size = mix(0.72, 1, ramp(frame, cues.open + 0.3 * fps, 0.9 * fps, 'out')), life = ramp(frame, cues.open + 0.8 * fps, 0.8 * fps, 'soft');
      let [mx, my, turn, sx] = [0, 0, Math.sin(t * 1.5) * 1.6, 1];
      if (el.motion === 'float') { my = Math.sin(t * 2.1) * 11; mx = Math.sin(t * 1.1) * 9; turn = Math.sin(t * 1.5 + 0.6) * 2.6; }
      if (el.motion === 'strut') { turn = Math.sin(t * 3.1) * 8; mx = Math.sin(t * 3.1) * 22; my = -Math.abs(Math.cos(t * 3.1)) * 16; sx = 1 - 0.05 * Math.abs(Math.sin(t * 3.1)); }
      if (el.motion === 'jab' && el.to && frame >= cues.strike - 0.25 * fps) {
        // Tips over until its head points at the goal, then thrusts the tip there: once every 0.62 s, softly at both ends.
        const p = ((Math.max(0, frame - cues.strike) / fps) / 0.62) % 1, v = p < 0.4 ? Math.sin((p / 0.4) * (Math.PI / 2)) ** 2 : Math.cos(((p - 0.4) / 0.6) * (Math.PI / 2)) ** 2;
        const goal = at(el.to), on = ramp(frame, cues.strike - 0.25 * fps, 0.45 * fps, 'soft'), dx = goal.x - x, dy = goal.y - y, far = Math.hypot(dx, dy) || 1, push = Math.max(60, far - h * 0.48) * v * on;
        mx = (dx / far) * push; my = (dy / far) * push; turn = mix(turn, ((Math.atan2(dx, -dy) * 180) / Math.PI) * 0.9, on);
      }
      g.save();
      g.translate(x + mx * life, y + my * life);
      g.rotate(((tilt * 0.6 + turn * life) * Math.PI) / 180);
      g.scale(size * sx, size);
      if (el.glow) {
        const r = w * 0.78, light = g.createRadialGradient(0, 0, w * 0.18, 0, 0, r);
        light.addColorStop(0, el.glow); light.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = show * out * (0.62 + 0.12 * Math.sin(t * 3)); g.globalCompositeOperation = 'screen';
        g.fillStyle = light; g.fillRect(-r, -r, 2 * r, 2 * r); g.globalCompositeOperation = 'source-over';
      }
      g.globalAlpha = show * out;
      g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 34 * density; g.shadowOffsetY = 20 * density;
      g.imageSmoothingQuality = 'high';
      g.drawImage(flower, -w / 2, -h / 2, w, h);
      g.restore();
    }
  };
  return useCanvas(draw, done);
};

/** Petals cut out of a real photo of the blossom tumble through the air. */
export const Petals: React.FC<{el: Of<'petals'>; c: Ctx; id: string; area?: MultiPolygon; end?: number}> = ({el, c: {frame, fps, from, to, at}, id, area, end}) => {
  const {pictures, done} = usePictures([`stickers/${el.src}`]);
  const n = el.count ?? 60, starts = useMemo(() => (area ? pointsInside(area, Math.min(n, 26), id) : [el.center!]), [area, n, id]);
  const t = (frame - from) / fps, out = end === undefined ? 1 : leaving(frame, to, fps, 0.4);
  return useCanvas((g, density) => {
    if (!pictures) return;
    const img = carpet(pictures[0], el.hues), goal = at(el.to), side = img.width * 0.1;
    for (let i = 0; i < n; i++) {
      const r = (s: string) => random(`${id}${s}${i}`), life = 2 + r('l') * 1.5, begin = (i / n) * 1.5 + r('b') * 0.25, age = t - begin;
      if (age < 0) continue;
      const p = (age % (life + 0.2)) / life, a = at(starts[i % starts.length]);
      if (p > 1 || !a.visible) continue;
      // Gusts: the way bends up and down, and every petal has its own goal around the common one.
      const spread = 300, gx = goal.x + (r('x') - 0.5) * spread, gy = goal.y + (r('y') - 0.5) * spread * 1.5, e = p ** 1.25;
      const x = mix(a.x, gx, e) + Math.sin(p * 7 + r('w') * 6) * 34 * p, y = mix(a.y, gy, e) - Math.sin(Math.PI * p) * (60 + 150 * r('h')) + Math.cos(p * 9 + r('v') * 6) * 18 * p;
      const size = (el.size ?? 46) * (0.6 + 0.8 * r('s')) * (0.75 + 0.5 * p), spin = r('t') * TAU + age * (1.4 + 2.2 * r('q')), flat = Math.cos(age * (2.5 + 2 * r('f')) + r('g') * 6);
      g.save();
      g.globalAlpha = out * Math.min(1, p * 7) * Math.min(1, (1 - p) * 4);
      g.translate(x, y); g.rotate(spin); g.scale(size, size * (0.28 + 0.72 * Math.abs(flat)));
      // A cherry petal: narrow at the foot, a notch at the tip.
      const petal = new Path2D('M0 .5C-.2 .42 -.46 .06 -.36 -.26C-.3 -.44 -.12 -.52 0 -.38C.12 -.52 .3 -.44 .36 -.26C.46 .06 .2 .42 0 .5Z');
      g.shadowColor = 'rgba(0,0,0,.38)'; g.shadowBlur = 8 * density; g.shadowOffsetY = 6 * density;
      g.fillStyle = '#d9a0b0'; g.fill(petal);
      g.shadowColor = 'transparent';
      g.save(); g.clip(petal);
      g.drawImage(img, r('u') * (img.width - side), r('z') * (img.height - side), side, side, -0.6, -0.6, 1.2, 1.2);
      const shade = g.createLinearGradient(0, -0.5, 0, 0.5); shade.addColorStop(0, 'rgba(255,255,255,.3)'); shade.addColorStop(1, 'rgba(120,20,60,.28)');
      g.fillStyle = shade; g.fillRect(-0.6, -0.6, 1.2, 1.2);
      g.restore(); g.restore();
    }
  }, done);
};

/** Flowers grow out of the ground, the ones at the back first. */
export const Garden: React.FC<{el: Of<'garden'>; c: Ctx; id: string; area: MultiPolygon} & Size> = ({el, c: {frame, fps, from, to, at}, id, area, k}) => {
  const {pictures, done} = usePictures([`stickers/${el.src}`]);
  useLayoutEffect(done);
  const spots = useMemo(() => pointsInside(area, el.count, id).sort((a, b) => b[1] - a[1]), [area, el.count, id]);
  return <>{spots.map((p, i) => {
    const q = at(p), up = pop(frame, from + (i / el.count) * 0.9 * fps, to, fps), t = frame / fps, w = el.width * k * (0.8 + 0.4 * random(`${id}w${i}`));
    return q.visible && pictures ? <Img key={i} src={recolouredUrl(pictures[0], el.hues?.[i % el.hues.length] ?? 0)} style={{position: 'absolute', left: q.x, top: q.y, width: w, opacity: up.opacity, transformOrigin: '50% 100%',
      transform: `translate(-50%,-94%) scale(${up.scale}) rotate(${Math.sin(t * 2.2 + i * 1.7) * 4}deg)`, filter: 'drop-shadow(0 7px 7px rgba(0,0,0,.45))'}} /> : null;
  })}</>;
};

/** The simulated smoke (scripts/fx/fire.py) in sick green; the fire below it is masked away. */
export const Stink: React.FC<{el: Of<'stink'>; c: Ctx; id: string; end?: number}> = ({el, c: {frame, fps, from, to, at}, id, end}) => {
  const a = at(el.from), t = (frame - from) / fps, out = end === undefined ? 1 : leaving(frame, to, fps, 0.4);
  if (!a.visible) return null;
  return <>
    <svg width={0} height={0} style={{position: 'absolute'}}><filter id={`sick-${id}`} colorInterpolationFilters="sRGB"><feColorMatrix values=".55 0 0 0 .36  .55 0 0 0 .58  .2 0 0 0 .04  -2.2 0 2.2 1.5 0" /></filter></svg>
    {el.to.map((p, i) => {
      const b = at(p), far = Math.hypot(b.x - a.x, b.y - a.y), angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90, w = (el.width ?? 420) * (1 + 0.12 * i), h = Math.max(far * 1.5, w);
      const go = ramp(frame, from + i * 0.18 * fps, 1.3 * fps, 'soft');
      // Two plumes half a loop apart, so none of them jumps when it starts again.
      const n = 120 + ((Math.floor(t * 42) + i * 47) % 120);
      return <div key={i} style={{position: 'absolute', left: a.x - w / 2, top: a.y - h, width: w, height: h * 1.34, transformOrigin: `50% ${h}px`, transform: `rotate(${angle + Math.sin(t * 1.3 + i) * 4}deg)`, opacity: out * go * 0.95,
        maskImage: `linear-gradient(to top, transparent 28%, #000 42%, #000 ${40 + go * 44}%, transparent ${62 + go * 44}%)`}}>
        <Img src={staticFile(`fx/fire/${String(n).padStart(4, '0')}.webp`)} style={{width: '100%', height: '100%', filter: `url(#sick-${id})`}} />
      </div>;
    })}
  </>;
};

/** Eyes and mouth for flags and countries, 300 x 200, centred on 0,0. */
export const Face: React.FC<{mood: Mood; t: number}> = ({mood, t}) => {
  const ink = '#0A0E14', blink = mood !== 'shocked' && t % 1.7 > 1.6 ? 0.1 : 1, big = mood === 'shocked' ? 1.18 : 1;
  const mouth = {happy: 'M-22 0Q0 24 22 0', angry: 'M-22 14Q0 -8 22 14', shocked: 'M-17 10A17 22 0 1 0 17 10A17 22 0 1 0 -17 10', stink: 'M-26 14Q-13 0 0 12T26 8'}[mood];
  const peg = Math.min(1, Math.max(0, (t - 0.28) / 0.16)), snap = 1 + 0.5 * (1 - peg * peg * (3 - 2 * peg));
  return <>
    {mood === 'stink' ? [-1, 1].map((d) => <g key={d}><ellipse cx={d * 50} cy={-20} rx={36} ry={34} fill="#fff" stroke={ink} strokeWidth={5} /><path d={`M${d * 70}-38L${d * 34}-20L${d * 70}-2`} fill="none" stroke={ink} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></g>)
      : [-42, 42].map((x) => <g key={x} transform={`translate(${x} -18) scale(${big} ${big * blink})`}><ellipse rx={29} ry={34} fill="#fff" stroke={ink} strokeWidth={5} /><circle cx={mood === 'shocked' ? 0 : Math.sin(t * 2) * 8} cy={4} r={mood === 'shocked' ? 8 : 13} fill={ink} /></g>)}
    {mood === 'angry' ? <path d="M-74-66L-18-48M74-66L18-48" stroke={ink} strokeWidth={10} strokeLinecap="round" /> : null}
    {mood !== 'shocked' ? <path d={mouth} transform="translate(0 46)" fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" /> : null}
    <path d={mouth} transform="translate(0 46)" fill={mood === 'shocked' ? ink : 'none'} stroke={ink} strokeWidth={8} strokeLinecap="round" />
    {mood === 'stink' ? <>
      <ellipse cx={0} cy={14} rx={17} ry={14} fill="#f0b48f" stroke={ink} strokeWidth={5} />
      <g opacity={Math.min(1, peg * 4)} transform={`translate(0 ${-6 - 46 * (snap - 1)}) scale(${snap})`} stroke={ink} strokeWidth={5} strokeLinejoin="round">
        <path d="M-9 26L-17 6L-13 -46L-1 -46L-3 8Z" fill="#e2a85c" /><path d="M9 26L17 6L13 -46L1 -46L3 8Z" fill="#c98a3e" />
        <path d="M-18 -8H18" stroke="#aeb7bf" strokeWidth={9} strokeLinecap="round" />
      </g>
    </> : null}
  </>;
};

/** The piece of map itself, flag and terrain included, jumps and lands. Dark ground shows where it stood. */
export const Hop: React.FC<{el: Of<'hop'>; cues: {jump: number; ouch: number}; c: Ctx; area: MultiPolygon; end?: number} & Size> = ({el, cues, end, c: {frame, fps, from, to, at}, area, k: grow}) => {
  const map = useMapCanvas(), n = el.count ?? 2, each = 0.6, t = Math.max(0, (frame - cues.jump) / fps), i = Math.floor(t / each);
  // First jump highest. The landing squashes the piece a little.
  const p = frame >= cues.jump && i < n ? (t / each) % 1 : 1, up = i < n ? 4 * p * (1 - p) * (el.height ?? 150) * 0.68 ** i : 0, squash = i < n ? 1 - 0.07 * Math.max(0, 1 - Math.min(p, 1 - p) / 0.12) * ramp(frame, cues.jump, 0.1 * fps, 'soft') : 1;
  const main = useMemo(() => groupParts(area)[0].map((r) => r[0] as LngLat[]), [area]), foot = useMemo(() => { const b = boxOf(main); return [(b[0] + b[2]) / 2, b[1]] as LngLat; }, [main]);
  const f = at(foot), turn = Math.sin(t * 9) * 4 * Math.min(1, up / 40), face = el.face ? at(el.face) : null, w = (el.faceWidth ?? 260) * grow;
  const layer = useCanvas((g, density) => {
    if (!map || up <= 0.5) return;
    const shape = new Path2D();
    for (const r of main) { r.forEach((q, j) => { const {x, y} = at(q); if (j) shape.lineTo(x, y); else shape.moveTo(x, y); }); shape.closePath(); }
    const lift = Math.min(1, up / 30);
    g.save(); g.globalAlpha = lift; g.fillStyle = '#0b2f42'; g.fill(shape); g.restore();
    g.save();
    g.translate(f.x, f.y - up); g.rotate((turn * Math.PI) / 180); g.scale(2 - squash, squash); g.translate(-f.x, -f.y);
    g.shadowColor = `rgba(0,0,0,${0.6 * lift})`; g.shadowBlur = (16 + up * 0.2) * density; g.shadowOffsetY = up * 0.7 * density;
    g.fillStyle = '#fff'; g.fill(shape); g.shadowColor = 'transparent';
    g.save(); g.clip(shape); g.drawImage(map, 0, 0, W, H); g.restore();
    g.lineJoin = 'round'; g.lineWidth = 4 * lift; g.strokeStyle = '#fff'; g.stroke(shape);
    g.restore();
  }, () => {});
  const show = ramp(frame, from, 0.25 * fps, 'soft') * (end === undefined ? 1 : leaving(frame, to, fps));
  return <>{layer}{face && el.mood ? <svg viewBox="-150 -100 300 200" style={{position: 'absolute', left: face.x - w / 2, top: face.y - up - w / 3, width: w, overflow: 'visible', opacity: show, transform: `rotate(${turn}deg)`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.35))'}}><Face mood={frame >= cues.ouch ? el.mood : 'happy'} t={(frame - from) / fps} /></svg> : null}</>;
};
