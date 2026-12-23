import React, {useMemo} from 'react';
import {Img, random, staticFile} from 'remotion';
import {pointsInside} from '../core/geo.ts';
import {pop, ramp} from '../core/motion.ts';
import {C, H, SAFE, W} from '../core/theme.ts';
import type {MultiPolygon} from 'geojson';
import type {Element} from '../core/types.ts';
import {noiseTexture} from './Atmosphere.tsx';
import {ICONS, type Ctx} from './Techniques.tsx';

type Of<T extends Element['type']> = Extract<Element, {type: T}>;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Order in which members are marked: scattered over the grid, the same in every render worker. */
const scattered = (n: number, seed: string) => Array.from({length: n}, (_, i) => i).sort((a, b) => random(`${seed}${a}`) - random(`${seed}${b}`));

/** One disc per thing. A share of them turns red, then flies into the country and stays there; the others leave. */
export const Crowd: React.FC<{el: Of<'crowd'>; c: Ctx; id: string; area?: MultiPolygon; cues: {mark: number; fly: number}}> = ({el, c, id, area, cues}) => {
  const s = c.fps / 60, n = el.count, marked = Math.min(el.marked ?? n, n);
  const cols = el.cols ?? Math.min(6, Math.max(2, Math.ceil(Math.sqrt(n * 0.9)))), rows = Math.ceil(n / cols);
  const top = el.y ?? 480, cell = Math.min(866 / cols, (SAFE.bottom - 40 - top) / rows), size = cell * 0.84;
  const rank = useMemo(() => { const r: number[] = []; scattered(n, id).forEach((m, k) => { r[m] = k; }); return r; }, [n, id]);
  const homes = useMemo(() => (area ? pointsInside(area, marked, id) : []), [area, marked, id]);
  // 'past': the whole crowd starts in front of the lens and shrinks into its grid.
  const near = el.enter === 'past' ? 1 - ramp(c.frame, c.from, 42 * s, 'out') : 0;
  const all = 1 + near * 7, gone = 1 - ramp(c.frame, c.to - 10 * s, 10 * s, 'linear');
  return <div style={{position: 'absolute', inset: 0, opacity: gone * (el.enter === 'past' ? ramp(c.frame, c.from, 5 * s, 'linear') : 1), transform: near ? `scale(${all})` : undefined, transformOrigin: `${SAFE.cx + cell * 0.5}px ${top + cell * rows * 0.45}px`, filter: near > 0.04 ? `blur(${near * 5}px)` : undefined}}>
    {Array.from({length: n}, (_, i) => {
      const k = rank[i], hit = k < marked, row = Math.floor(i / cols), inRow = row === rows - 1 ? n - cols * (rows - 1) : cols;
      const x0 = SAFE.cx + ((i % cols) - (inRow - 1) / 2) * cell, y0 = top + (row + 0.5) * cell;
      const p = el.enter === 'past' ? {scale: 1, opacity: 1} : pop(c.frame, c.from + i * Math.min(3, 40 / n) * s, c.to + c.fps, c.fps);
      const red = hit ? ramp(c.frame, cues.mark + k * Math.min(2, 24 / marked) * s, 10 * s) : 0;
      const away = ramp(c.frame, cues.fly + (hit ? k * Math.min(2, 24 / marked) : 0) * s, (hit ? 46 : 14) * s, 'glide');
      const home = hit && homes[k] ? c.at(homes[k]) : null;
      if (!hit && away === 1) return null;
      const x = home ? mix(x0, home.x, away) : x0, y = home ? mix(y0, home.y, away) - Math.sin(Math.PI * away) * 90 : y0;
      const small = home ? mix(1, Math.min(1, (el.landed ?? 74) / size), away) : 1 - away;
      const src = el.srcs?.length ? el.srcs[i % el.srcs.length] : null;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: size, height: size, opacity: p.opacity * (hit || home ? 1 : 1 - away) * (home && !home.visible ? 1 - away : 1), transform: `translate(-50%,-50%) scale(${p.scale * small * (1 + 0.12 * Math.sin(Math.PI * red))})`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle, color-mix(in srgb, #ffc9c4 ${red * 100}%, rgba(214,226,232,.62)) 20%, color-mix(in srgb, ${C.danger} ${red * 100}%, rgba(214,226,232,.62)) 72%)`, border: '3px solid rgba(255,255,255,.75)', boxShadow: red ? `0 0 ${size * 0.3 * red}px ${C.danger}` : '0 6px 14px rgba(0,0,0,.35)'}} />
        {src ? <Img src={staticFile(`stickers/${src}`)} style={{position: 'absolute', inset: '9%', width: '82%', height: '82%', objectFit: 'contain'}} />
          : <svg viewBox="-60 -60 120 120" style={{position: 'absolute', inset: '9%', width: '82%', height: '82%'}}>{ICONS[el.icon ?? 'person']}</svg>}
      </div>;
    })}
  </div>;
};

/** A height told in known objects: copies stacked beside a measuring line. A part of a copy is cut off, so 1.9 looks like 1.9. */
export const Stack: React.FC<{el: Of<'stack'>; c: Ctx; label: React.ReactNode}> = ({el, c, label}) => {
  const s = c.fps / 60, base = el.y ?? 1240, full = Math.min(el.height ?? 800, base - SAFE.top), x = el.x ?? 380, one = full / el.count, n = Math.ceil(el.count - 1e-6);
  const line = ramp(c.frame, c.from, 26 * s), gone = 1 - ramp(c.frame, c.to - 10 * s, 10 * s, 'linear'), step = Math.min(14, 60 / n);
  return <div style={{position: 'absolute', inset: 0, opacity: gone}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}} stroke="#fff" strokeWidth={6} fill="#fff">
      <line x1={x + 190} x2={x + 190} y1={base} y2={base - full * line} /><circle cx={x + 190} cy={base} r={8} /><circle cx={x + 190} cy={base - full * line} r={8} />
      <line x1={x - 220} x2={x + 230} y1={base} y2={base} opacity={0.6} strokeWidth={4} />
    </svg>
    {Array.from({length: n}, (_, i) => {
      const part = Math.min(1, el.count - i), k = ramp(c.frame, c.from + (20 + i * step) * s, 16 * s);
      const art: React.CSSProperties = {position: 'absolute', left: 0, bottom: 0, width: '100%', height: one, objectFit: 'contain', objectPosition: '50% 100%'};
      return <div key={i} style={{position: 'absolute', left: x - 190, width: 360, top: base - one * (i + part), height: one * part, overflow: 'hidden', opacity: k, transform: `translateY(${-(1 - k) * 130}px)`}}>
        {el.src ? <Img src={staticFile(`stickers/${el.src}`)} style={art} /> : <svg viewBox="-24 -41 48 81" preserveAspectRatio="xMidYMax meet" style={art}>{ICONS.person}</svg>}
      </div>;
    })}
    <div style={{position: 'absolute', left: x + 222, top: base - full * 0.55}}>{label}</div>
  </div>;
};

let billows: string[] | null = null;
/** Smoke climbs from below, hides the picture completely on the cue, and thins out over the new scene. */
export const Smoke: React.FC<{el: Of<'smoke'>; c: Ctx; full: number}> = ({el, c, full}) => {
  billows ??= ['p', 'q'].map((seed, i) => noiseTexture(256, seed, (v) => { const g = Math.min(1, Math.max(0, (v - 0.25) / 0.6)); return i ? [226, 196, 168, g * g * g * 170] : [0, 0, 0, (1 - g) * 190]; }, 5, 4));
  const rise = ramp(c.frame, c.from, full - c.from, 'glide'), thin = ramp(c.frame, full + c.fps * 0.05, c.to - full - c.fps * 0.05, 'linear'), t = (c.frame - c.from) / c.fps;
  // The upper edge is a row of soft puffs. Fully risen, it lies far above the picture.
  const edge = H * 1.1 - rise * (H * 1.1 + 620), color = el.color ?? '#4a433f';
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: 1 - thin}}>
    <div style={{position: 'absolute', left: -200, width: W + 400, top: edge, height: H * 2.6, transform: `scale(${1 + thin * 0.5})`, transformOrigin: '50% 30%'}}>
      <div style={{position: 'absolute', inset: '340px 0 0', background: color}} />
      {Array.from({length: 16}, (_, i) => {
        const r = 170 + random(`r${i}`) * 230, x = (i / 15) * (W + 400), y = 330 + (random(`y${i}`) - 0.6) * 420 + Math.sin(t * 2 + i) * 26;
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: `radial-gradient(circle, ${color} 55%, transparent 72%)`}} />;
      })}
      {billows.map((src, i) => <div key={i} style={{position: 'absolute', inset: '150px 0 0', backgroundImage: `url(${src})`, backgroundSize: `${1300 - i * 350}px`, backgroundPosition: `${(i ? 1 : -1) * t * 90}px ${-t * 160}px`,
        maskImage: 'linear-gradient(transparent, #000 260px)'}} />)}
    </div>
  </div>;
};
