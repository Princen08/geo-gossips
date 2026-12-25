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
    // Thin out towards the rim of the globe, so no cloud hangs beside the planet.
    let rim = q.visible ? 1 : 0;
    if (kind === 'p' && rim) { const at = spot(u, side); rim = [350, 700, 1050, 1400].filter((d) => c.at(offset(at, d, Math.PI / 2)).visible && c.at(offset(at, d, -Math.PI / 2)).visible).length / 4; }
    const a = rim * smooth(0, 0.06, u) * (1 - smooth(0.9, 1, u)) * (1 - smooth(front - 0.2, front, u)) * (1 - (1 - left) * u);
    return q.visible && a > 0.01 && q.x > -400 && q.x < W + 400 && q.y > -400 && q.y < H + 400 ? {q, a, r: random(`${kind}r${i}`)} : null;
  };
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: leaving(c.frame, c.to, c.fps, 0.5), overflow: 'visible'}}>
    <defs><radialGradient id={gid}><stop offset="0" stopColor={color} stopOpacity={0.62} /><stop offset="0.45" stopColor={color} stopOpacity={0.3} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
    {Array.from({length: 120}, (_, i) => { const b = bit('p', i, 120, 0.035); return b ? <circle key={i} cx={b.q.x} cy={b.q.y} r={Math.max(14, px * (0.42 + b.r * 0.5))} fill={`url(#${gid})`} opacity={b.a * 0.85} /> : null; })}
    {Array.from({length: 170}, (_, i) => { const b = bit('g', i, 170, 0.075); return b ? <circle key={i} cx={b.q.x} cy={b.q.y} r={1.8 + b.r * 2.6} fill={el.grain ?? '#fff3d6'} opacity={b.a * 0.95} /> : null; })}
  </svg>;
};
