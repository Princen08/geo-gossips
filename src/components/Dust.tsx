import React, {useMemo} from 'react';
import {random} from 'remotion';
import {bearing, distanceKm, greatCircle, offset} from '../core/geo.ts';
import {leaving, ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** A river of dust or smoke: soft clouds and grains drift along a real course, widen and thin out. Fixed to the globe. */
export const Dust: React.FC<{el: Extract<Element, {type: 'dust'}>; c: Ctx; id: string}> = ({el, c, id}) => {
  const line = useMemo(() => {
    const pts = greatCircle(el.points), cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + distanceKm(pts[i - 1], pts[i]));
    return {pts, cum};
  }, [el.points]);
  const total = line.cum.at(-1)!, km = el.km ?? 420, color = el.color ?? '#e9c48a', left = el.left ?? 0.45;
  const t = (c.frame - c.from) / c.fps, front = (el.grow ?? 1.8) <= 0 ? 1.2 : 1.2 * ramp(c.frame, c.from, (el.grow ?? 1.8) * c.fps, 'glide');
  const spot = (u: number, side: number): LngLat => {
    const d = Math.min(0.9999, Math.max(0, u)) * total;
    let i = 1;
    while (i < line.cum.length - 1 && line.cum[i] < d) i++;
    const [a, b] = [line.pts[i - 1], line.pts[i]], brg = bearing(a, b);
    return offset(offset(a, d - line.cum[i - 1], brg), side * km * (0.35 + 0.65 * u), brg + Math.PI / 2);
  };
  const mid = spot(Math.min(0.5, front / 2), 0), o = c.at(mid), e = c.at(offset(mid, km, 0)), px = Math.min(420, Math.hypot(e.x - o.x, e.y - o.y));
  const gid = `dust-${id.replace(/\W/g, '')}`;
  const bit = (kind: string, i: number, n: number, speed: number) => {
    const u = (i / n + random(`${kind}u${i}`) / n + t * speed) % 1;
    const side = (random(`${kind}a${i}`) + random(`${kind}b${i}`) + random(`${kind}c${i}`) - 1.5) / 1.1 + Math.sin(u * 9 + i) * 0.08;
    const q = c.at(spot(u, side));
    const a = smooth(0, 0.06, u) * (1 - smooth(0.9, 1, u)) * (1 - smooth(front - 0.2, front, u)) * (1 - (1 - left) * u);
    return q.visible && a > 0.01 && q.x > -400 && q.x < W + 400 && q.y > -400 && q.y < H + 400 ? {q, a, r: random(`${kind}r${i}`)} : null;
  };
  // The outline of the globe, found from a point in sight: no cloud may hang beside the planet.
  const base = [mid, spot(0.75, 0), spot(0.25, 0), spot(1, 0), spot(0, 0)].find((p) => c.at(p).visible);
  const rim = base && Array.from({length: 60}, (_, i) => {
    const way = (i / 60) * Math.PI * 2; let lo = 0, hi = 15000;
    if (c.at(offset(base, hi, way)).visible) return null;
    for (let n = 0; n < 13; n++) { const m = (lo + hi) / 2; if (c.at(offset(base, m, way)).visible) lo = m; else hi = m; }
    return c.at(offset(base, lo, way));
  });
  const cut = rim && rim.every(Boolean) ? rim.map((q) => `${q!.x.toFixed(1)},${q!.y.toFixed(1)}`).join(' ') : null;
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: leaving(c.frame, c.to, c.fps, 0.5), overflow: 'visible'}}>
    <defs><radialGradient id={gid}><stop offset="0" stopColor={color} stopOpacity={0.62} /><stop offset="0.45" stopColor={color} stopOpacity={0.3} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient>{cut ? <clipPath id={`${gid}c`}><polygon points={cut} /></clipPath> : null}</defs>
    <g clipPath={cut ? `url(#${gid}c)` : undefined}>
    {Array.from({length: 120}, (_, i) => { const b = bit('p', i, 120, 0.035); return b ? <circle key={i} cx={b.q.x} cy={b.q.y} r={Math.max(14, px * (0.42 + b.r * 0.5))} fill={`url(#${gid})`} opacity={b.a * 0.85} /> : null; })}
    {Array.from({length: 170}, (_, i) => { const b = bit('g', i, 170, 0.075); return b ? <circle key={i} cx={b.q.x} cy={b.q.y} r={1.8 + b.r * 2.6} fill={el.grain ?? '#fff3d6'} opacity={b.a * 0.95} /> : null; })}
    </g>
  </svg>;
};
