import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Img, continueRender, delayRender, staticFile} from 'remotion';
import {groupParts} from '../core/geo.ts';
import {useAreas, useMapCanvas, useProject} from '../core/MapStage.tsx';
import {EASE, leaving, ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

type P = [number, number];
type El = Extract<Element, {type: 'monument'}>;
type Asset = {img: HTMLImageElement; /** Outer shape with its gaps closed, 0-1 of the picture. */ outline: P[]};
const POINTS = 280;

/** `n` points at equal steps along a closed line. */
const even = (ring: P[], n: number): P[] => {
  const cum = [0];
  for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  let k = 0;
  return Array.from({length: n}, (_, i) => {
    const d = (cum[ring.length] * i) / n;
    while (cum[k + 1] < d) k++;
    const a = ring[k], b = ring[(k + 1) % ring.length], t = (d - cum[k]) / (cum[k + 1] - cum[k] || 1);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
};
const signed = (r: P[]) => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
const box = (r: P[]) => { const x = r.map((p) => p[0]), y = r.map((p) => p[1]), l = Math.min(...x), t = Math.min(...y); return {l, t, w: Math.max(...x) - l || 1, h: Math.max(...y) - t || 1}; };
/** Starts `ring` where it fits `other` best, so no point has to cross the shape while one turns into the other. */
const fitted = (ring: P[], other: P[]) => {
  const norm = (r: P[]) => { const b = box(r); return r.map(([x, y]) => [(x - b.l) / b.w, (y - b.t) / b.h]); }, a = norm(ring), o = norm(other), n = ring.length;
  let best = Infinity, shift = 0;
  for (let s = 0; s < n; s += 2) { let d = 0; for (let i = 0; i < n; i += 4) d += (a[(i + s) % n][0] - o[i][0]) ** 2 + (a[(i + s) % n][1] - o[i][1]) ** 2; if (d < best) { best = d; shift = s; } }
  return ring.map((_, i) => ring[(i + shift) % n]);
};

/** The outline of a cut-out. Arches and gaps between towers are closed first, or the change of shape would be a tangle. */
const trace = (img: HTMLImageElement): P[] => {
  const k = 170 / Math.max(img.naturalWidth, img.naturalHeight), r = 13, pad = r + 2, w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k), W2 = w + pad * 2, H2 = h + pad * 2;
  const c = document.createElement('canvas');
  c.width = W2; c.height = H2;
  const g = c.getContext('2d')!;
  g.drawImage(img, pad, pad, w, h);
  const px = g.getImageData(0, 0, W2, H2).data;
  let mask = Uint8Array.from({length: W2 * H2}, (_, i) => Number(px[i * 4 + 3] > 90));
  const sweep = (m: Uint8Array, want: number, dx: number, dy: number) => m.map((v, i) => {
    if (v === want) return v;
    const x = i % W2, y = (i / W2) | 0;
    for (let d = -r; d <= r; d++) { const a = x + d * dx, b = y + d * dy; if (a >= 0 && b >= 0 && a < W2 && b < H2 && m[b * W2 + a] === want) return want; }
    return v;
  });
  mask = sweep(sweep(sweep(sweep(mask, 1, 1, 0), 1, 0, 1), 0, 1, 0), 0, 0, 1);
  // Walk round the shape, always keeping it on the right (Moore neighbours).
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < W2 && y < H2 && mask[y * W2 + x] === 1;
  const start = mask.indexOf(1), dirs: P[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], out: P[] = [];
  let x = start % W2, y = (start / W2) | 0, d = 0;
  for (let i = 0; i < 6000; i++) {
    out.push([(x - pad) / w, (y - pad) / h]);
    let turn = 0;
    for (; turn < 8; turn++) { const [a, b] = dirs[(d + 6 + turn) % 8]; if (on(x + a, y + b)) { d = (d + 6 + turn) % 8; x += a; y += b; break; } }
    if (turn === 8 || (out.length > 2 && y * W2 + x === start)) break;
  }
  const ring = even(out, POINTS);
  return signed(ring) < 0 ? ring.reverse() : ring;
};
const assets = new Map<string, Promise<Asset>>();
const load = (src: string) => {
  if (!assets.has(src)) assets.set(src, (async () => { const img = new Image(); img.src = staticFile(`stickers/${src}`); await img.decode(); return {img, outline: trace(img)}; })());
  return assets.get(src)!;
};

/** Slow start, hard landing, one small bounce. */
const falling = (t: number) => (t < 0.74 ? (t / 0.74) ** 2.5 : 1 - 0.07 * Math.sin((Math.PI * (t - 0.74)) / 0.26));
/** Every act adds its difference to the one before, so overlapping acts never jump. */
export const poseOf = (el: El, frame: number, fps: number, cues: Record<string, number>) => {
  const pose = {lean: el.lean ?? 0, bend: 0, grow: 1, hug: 0}, last = {...pose};
  (el.acts ?? []).forEach((a, i) => {
    const len = (a.seconds ?? (a.fall ? 1 : 0.9)) * fps, t = Math.min(1, Math.max(0, (frame - cues[`act${i}`]) / len)), p = a.fall ? falling(t) : EASE.glide(t);
    for (const k of ['lean', 'bend', 'grow', 'hug'] as const) if (a[k] !== undefined) { pose[k] += (a[k]! - last[k]) * p; last[k] = a[k]!; }
  });
  return pose;
};

/**
 * A country turns into its monument. The real ground inside its border, with everything coloured on it, changes its outline step by step into that of the cut-out.
 * Afterwards the monument belongs to the map: it scales with the camera, on the flat sheet and on the globe.
 */
export const Monument: React.FC<{el: El; c: Ctx; end?: number; cues: Record<string, number>; restScale: number}> = ({el, c: {frame, fps, from, to}, end, cues, restScale}) => {
  const canvas = useRef<HTMLCanvasElement>(null), project = useProject(), area = useAreas()[el.area], map = useMapCanvas();
  const [asset, setAsset] = useState<Asset | null>(null), [handle] = useState(() => delayRender(`Monument ${el.src}`));
  useEffect(() => { load(el.src).then(setAsset); return () => continueRender(handle); }, [el.src, handle]);

  const s = fps / 60, base = project(el.base), pose = poseOf(el, frame, fps, cues);
  // Pixels per degree now, against those where the camera rests. Measured on the picture, so it is right on the globe too.
  const a = project([el.base[0] - 0.5, el.base[1]]), b = project([el.base[0] + 0.5, el.base[1]]), k = Math.hypot(b.x - a.x, b.y - a.y) / restScale;
  const ratio = asset ? asset.img.naturalWidth / asset.img.naturalHeight : 1, tall = el.height * k * pose.grow, wide = tall * ratio;
  const p = el.morph === 0 ? 1 : ramp(frame, from, (el.morph ?? 1) * fps, 'glide'), gone = end === undefined ? 1 : leaving(frame, to, fps, 0.3);
  const lean = (pose.lean * Math.PI) / 180, foot = wide * 0.42 * Math.max(-1, Math.min(1, pose.lean / 14));

  useLayoutEffect(() => {
    const g = canvas.current!.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    if (!asset || !map) return;
    if (!base.visible) return continueRender(handle);
    const {img, outline} = asset, density = map.width / W, iw = img.naturalWidth, ih = img.naturalHeight;
    const target = outline.map(([x, y]): P => [base.x + (x - 0.5) * wide, base.y - (1 - y) * tall]);
    g.scale(density, density);
    g.globalAlpha = gone;

    // Shade thrown over the ground as far as `shade.to`.
    if (el.shade) {
      const tip = project(el.shade.to), grow = ramp(frame, cues.shade, 1.1 * fps, 'glide');
      if (grow > 0) {
        g.save();
        g.filter = `blur(${7 * density}px)`;
        g.fillStyle = 'rgba(4,12,34,.62)';
        g.beginPath();
        outline.forEach(([x, y], i) => { const v = (1 - y) * grow, q: P = [base.x + (x - 0.5) * wide * 0.96 + (tip.x - base.x) * v, base.y - tall * 0.05 + (tip.y - base.y) * v]; if (i) g.lineTo(...q); else g.moveTo(...q); });
        g.fill();
        g.restore();
      }
    }
    // Light behind it, for a monument that shines.
    const shine = el.shine === undefined ? 0 : ramp(frame, cues.shine, 0.6 * fps, 'soft');
    if (shine > 0) {
      const r = Math.max(wide, tall) * (1.05 + 0.05 * Math.sin((frame - from) / (13 * s))), y = base.y - tall / 2, glow = g.createRadialGradient(base.x, y, 0, base.x, y, r);
      const strong = shine * (el.star ? 1 : 0.5);
      glow.addColorStop(0, `rgba(255,250,225,${0.85 * strong})`); glow.addColorStop(0.35, `rgba(255,240,190,${0.38 * strong})`); glow.addColorStop(1, 'rgba(255,236,170,0)');
      g.fillStyle = glow;
      g.fillRect(base.x - r, y - r, 2 * r, 2 * r);
    }
    // Contact with the ground.
    if (p > 0.5) {
      const soft = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      soft.addColorStop(0, `rgba(0,0,0,${0.5 * (p - 0.5) * 2})`); soft.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.translate(base.x + foot * 0.5, base.y - tall * 0.012); g.scale(wide * 0.6, Math.max(8, tall * 0.055)); g.fillStyle = soft; g.fillRect(-1, -1, 2, 2); g.restore();
    }

    if (p < 1) {
      const land = groupParts(area)[0].map((x) => x[0]).sort((x, y) => y.length - x.length), size = (r: LngLat[]) => { const q = box(r); return q.w * q.h; };
      const main = (land as LngLat[][]).reduce((x, y) => (size(y) > size(x) ? y : x));
      let ring = even(main.slice(0, -1).map((q): P => { const z = project(q); return [z.x, z.y]; }), POINTS);
      if (signed(ring) < 0) ring = ring.reverse();
      const own = box(ring), start = fitted(ring, target), now = start.map(([x, y], i): P => [x + (target[i][0] - x) * p, y + (target[i][1] - y) * p]), q = box(now);
      const path = new Path2D();
      now.forEach((z, i) => (i ? path.lineTo(...z) : path.moveTo(...z)));
      path.closePath();
      const ground = 1 - Math.min(1, Math.max(0, (p - 0.45) / 0.5)), pic = Math.min(1, Math.max(0, (p - 0.22) / 0.5));
      g.save();
      if (ground > 0) { g.globalAlpha = gone * ground; g.shadowColor = `rgba(0,0,0,${0.6 * Math.min(1, p * 4)})`; g.shadowBlur = 24 * density; g.shadowOffsetY = 10 * density * p; g.fillStyle = '#26301c'; g.fill(path); g.shadowColor = 'transparent'; }
      g.clip(path);
      if (ground > 0) g.drawImage(map, own.l * density, own.t * density, own.w * density, own.h * density, q.l, q.t, q.w, q.h);
      const t = box(target), sx = q.w / t.w, sy = q.h / t.h;
      g.globalAlpha = gone * pic;
      g.drawImage(img, q.l + (base.x - wide / 2 - t.l) * sx, q.t + (base.y - tall - t.t) * sy, wide * sx, tall * sy);
      g.restore();
      g.save(); g.globalAlpha = gone * Math.min(1, p * 6) * ground; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(path); g.restore();
    } else {
      g.save();
      // It tips over the edge of its foot, not over the middle.
      g.translate(base.x + foot, base.y); g.rotate(lean); g.translate(-foot, 0);
      if (pose.bend) {
        // Strips along a line that curves more and more towards the top.
        const n = Math.ceil(tall / 3), step = tall / n, total = (pose.bend * Math.PI) / 180;
        let x = 0, y = 0;
        for (let i = 0; i < n; i++) {
          const turn = total * ((i + 0.5) / n) ** 1.8;
          g.save(); g.translate(x, y); g.rotate(turn);
          g.drawImage(img, 0, ih * (1 - (i + 1) / n), iw, ih / n, -wide / 2, -step - 0.4, wide, step + 0.8);
          g.restore();
          x += Math.sin(turn) * step; y -= Math.cos(turn) * step;
        }
      } else if (pose.hug) {
        // The arms grow longer and close round what is in front of them. armY, body: shares of the picture.
        const armY = 0.235, body = 0.115, reach = wide * (0.5 - body) * (1 + 1.15 * pose.hug), n = 170, y0 = -tall * (1 - armY);
        for (const side of [-1, 1]) {
          const seg = reach / n, from = 0.5 + side * body;
          let x = side * body * wide, y = y0;
          for (let i = 0; i < n; i++) {
            const turn = pose.hug * 2.35 * ((i + 0.5) / n) ** 1.1, w0 = (0.5 - body) / n, u = side > 0 ? from + i * w0 : from - (i + 1) * w0;
            g.save(); g.translate(x, y); g.rotate(side * turn);
            g.drawImage(img, u * iw, 0, w0 * iw, ih * 0.52, side > 0 ? -0.5 : -seg - 0.5, -armY * tall, seg + 1, tall * 0.52);
            g.restore();
            x += side * Math.cos(turn) * seg; y += Math.sin(turn) * seg;
          }
        }
        g.drawImage(img, (0.5 - body) * iw, 0, body * 2 * iw, ih, -body * wide, -tall, body * 2 * wide, tall);
      } else g.drawImage(img, -wide / 2, -tall, wide, tall);
      g.restore();
    }

    if (shine > 0) for (const [i, [u, v, r]] of ([[0.5, 0.97, 1], [0.03, 0.9, 0.5], [0.97, 0.88, 0.55], [0.36, 0.6, 0.45], [0.7, 0.42, 0.4]] as const).entries()) {
      // Four-pointed glints that come and go in turn.
      const beat = i ? Math.max(0, Math.sin((frame - from) / (11 * s) + i * 1.9)) : 0.85 + 0.15 * Math.sin((frame - from) / (9 * s)), R = (el.star ?? Math.max(46, wide * 0.17)) * r * beat * shine;
      if (R < 2) continue;
      g.save(); g.translate(base.x + (u - 0.5) * wide, base.y - v * tall); g.rotate(0.12); g.shadowColor = '#ffe9a0'; g.shadowBlur = 22 * density; g.fillStyle = '#fff';
      g.beginPath();
      for (let j = 0; j < 8; j++) { const w = (j * Math.PI) / 4, d = j % 2 ? R * 0.11 : R; g[j ? 'lineTo' : 'moveTo'](Math.cos(w) * d, Math.sin(w) * d); }
      g.fill(); g.restore();
    }
    continueRender(handle);
  });

  // Simulated fire on a torch, 240 frames of which the last 120 repeat.
  let fire: React.ReactNode = null;
  if (el.fire && asset && p === 1 && base.visible) {
    const t = Math.floor(((frame - cues.fire) / fps) * 60), n = t + 26, shot = n < 240 ? n : 120 + ((n - 240) % 120), on = ramp(frame, cues.fire, 0.5 * fps, 'soft'), w = wide * el.fire.width;
    const x = (el.fire.x - 0.5) * wide - foot, y = -(1 - el.fire.y) * tall;
    if (t >= 0) fire = <Img src={staticFile(`fx/fire/${String(shot).padStart(4, '0')}.webp`)} style={{position: 'absolute', width: w, height: w * 1.5, left: base.x + foot + x * Math.cos(lean) - y * Math.sin(lean) - w / 2, top: base.y + x * Math.sin(lean) + y * Math.cos(lean) - w * 1.5,
      opacity: on * gone, transformOrigin: '50% 100%', transform: `scale(${0.4 + 0.6 * on})`, maskImage: 'linear-gradient(0deg, transparent 0.6%, #000 4%)', WebkitMaskImage: 'linear-gradient(0deg, transparent 0.6%, #000 4%)'}} />;
  }
  return <><canvas ref={canvas} width={map?.width ?? W} height={map?.height ?? H} style={{position: 'absolute', inset: 0, width: W, height: H}} />{fire}</>;
};

/** A brick wall with battlements and watchtowers that builds itself along real coordinates. */
export const Wall: React.FC<{el: Extract<Element, {type: 'wall'}>; c: Ctx; end?: number; restScale: number}> = ({el, c: {frame, fps, from, to}, end, restScale}) => {
  const project = useProject(), done = ramp(frame, from, (el.draw ?? 2.5) * fps, 'glide'), gone = end === undefined ? 1 : leaving(frame, to, fps);
  const a = project([el.points[0][0] - 0.5, el.points[0][1]]), b = project([el.points[0][0] + 0.5, el.points[0][1]]), k = Math.hypot(b.x - a.x, b.y - a.y) / restScale, h = (el.height ?? 34) * k;
  // A soft curve through the points, then equal steps on the picture.
  const pts = el.points.map((q): P => { const z = project(q); return [z.x, z.y]; }), curve: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 10; j++) {
    const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], t = j / 10;
    curve.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t ** 3)) as P);
  }
  curve.push(pts.at(-1)!);
  const cum = [0];
  for (let i = 1; i < curve.length; i++) cum.push(cum[i - 1] + Math.hypot(curve[i][0] - curve[i - 1][0], curve[i][1] - curve[i - 1][1]));
  const n = Math.max(2, Math.round(el.points.length * 14)), step = cum.at(-1)! / n;
  let m = 1;
  const at = Array.from({length: n + 1}, (_, i): P => { const d = i * step; while (m < curve.length - 1 && cum[m] < d) m++; const t = (d - cum[m - 1]) / (cum[m] - cum[m - 1] || 1); return [0, 1].map((x) => curve[m - 1][x] + (curve[m][x] - curve[m - 1][x]) * t) as P; });
  const every = 14, INK = '#3b2618', parts: {y: number; node: React.ReactNode}[] = [];
  for (let i = 0; i < n; i++) {
    // Each piece rises out of the ground as the front of the wall passes.
    const up = Math.min(1, Math.max(0, done * (n + 5) - i) / 5);
    if (!up) continue;
    const [p, q] = [at[i], at[i + 1]], hh = h * up, slope = Math.abs(q[0] - p[0]) / (step || 1), tone = slope > 0.6 ? '#d9b079' : '#bd9058', merlon = h * 0.34 * up;
    parts.push({y: Math.max(p[1], q[1]), node: <g key={i}>
      <path d={`M${p[0]} ${p[1]}L${q[0]} ${q[1]}V${q[1] - hh}L${p[0]} ${p[1] - hh}Z`} fill={tone} stroke={tone} strokeWidth={1.5} />
      <path d={`M${p[0]} ${p[1] - hh * 0.36}L${q[0]} ${q[1] - hh * 0.36}M${p[0]} ${p[1] - hh * 0.68}L${q[0]} ${q[1] - hh * 0.68}`} stroke="#8a6238" strokeWidth={1.6 * k} opacity={0.7} />
      <path d={`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`} stroke={INK} strokeWidth={4 * k} strokeLinecap="round" />
      <path d={`M${p[0]} ${p[1] - hh}L${q[0]} ${q[1] - hh}`} stroke={INK} strokeWidth={7 * k} strokeLinecap="round" /><path d={`M${p[0]} ${p[1] - hh}L${q[0]} ${q[1] - hh}`} stroke="#f0d6a6" strokeWidth={3.6 * k} strokeLinecap="round" />
      {i % 2 ? <rect x={(p[0] + q[0]) / 2 - h * 0.15} y={(p[1] + q[1]) / 2 - hh - merlon} width={h * 0.3} height={merlon} fill="#e6c48f" stroke={INK} strokeWidth={2.4 * k} /> : null}
    </g>});
    if (i % every === 0) {
      const w = h * 1.05, tH = h * 1.75 * up, x = p[0], y = p[1] + h * 0.12;
      parts.push({y: y + 1, node: <g key={`t${i}`} stroke={INK} strokeWidth={3 * k} strokeLinejoin="round">
        <rect x={x - w * 0.24} y={y - tH - h * 0.62 * up} width={w * 0.48} height={h * 0.6 * up} fill="#a03a28" />
        <path d={`M${x - w * 0.5} ${y - tH - h * 0.52 * up}L${x - w * 0.18} ${y - tH - h * 0.98 * up}H${x + w * 0.18}L${x + w * 0.5} ${y - tH - h * 0.52 * up}Z`} fill="#5f6d66" />
        <path d={`M${x - w * 0.46} ${y}L${x - w * 0.42} ${y - tH}H${x + w * 0.42}L${x + w * 0.46} ${y}Z`} fill="#dcb47c" />
        <rect x={x - w * 0.54} y={y - tH - h * 0.1} width={w * 1.08} height={h * 0.26 * up} fill="#f0d6a6" />
        <rect x={x - w * 0.11} y={y - tH * 0.68} width={w * 0.22} height={tH * 0.3} fill="#4c331f" />
      </g>});
    }
  }
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: gone, overflow: 'visible', filter: 'drop-shadow(0 7px 7px rgba(0,0,0,.5))'}}>{parts.sort((x, y) => x.y - y.y).map((x) => x.node)}</svg>;
};
