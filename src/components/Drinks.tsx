import type {Position} from 'geojson';
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {Img, random, staticFile} from 'remotion';
import {boxOf, groupParts, mercY, pointsInside} from '../core/geo.ts';
import {useAreas, useMapCanvas, useProject} from '../core/MapStage.tsx';
import {leaving, pop, ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import {BODY, BOX, DrinkArt, type DrinkKind} from './DrinkArt.tsx';
import type {Ctx} from './Techniques.tsx';

type Of<T extends Element['type']> = Extract<Element, {type: T}>;
type P = [number, number];
const N = 480, INK = '#3a2214';
/** Width by height of the flag files, so a flag covers a shape without being stretched. */
const RATIO: Record<string, number> = {in: 1.5, gb: 2, de: 5 / 3, fr: 1.5, ru: 1.5, br: 10 / 7, it: 1.5};
const LIQUID: Record<DrinkKind, {deep: string; light: string; rim: string}> = {
  kulhad: {deep: '#b0662c', light: '#e6ab6c', rim: '#f6dcb4'}, teacup: {deep: '#a4531f', light: '#df9450', rim: '#f3d0a2'}, beer: {deep: '#f0a010', light: '#ffd75e', rim: '#fff4d2'},
  wine: {deep: '#7a1030', light: '#c8385c', rim: '#f0a9ba'}, vodka: {deep: '#b9def0', light: '#f4fcff', rim: '#ffffff'}, coffee: {deep: '#40200d', light: '#94602f', rim: '#d9ab74'}, espresso: {deep: '#35180a', light: '#a5652c', rim: '#e0a65c'},
};

/** `n` points at equal distances along a closed line, starting at its first point. */
const even = (line: P[], n: number): P[] => {
  const pts = [...line, line[0]], cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  let i = 1;
  return Array.from({length: n}, (_, k) => {
    const d = (cum[cum.length - 1] * k) / n;
    while (cum[i] < d) i++;
    const t = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t] as P;
  });
};
const turning = (r: P[]) => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
const unit = (r: P[]) => { const [w, n, e, s] = boxOf([r]), k = Math.max(e - w, s - n); return r.map(([x, y]) => [(x - (w + e) / 2) / k, (y - (n + s) / 2) / k] as P); };
const line = (r: P[]) => `M${r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

/** The outline of a country, and the outline of a drink ordered so that every point has a short way to go. */
const useOutlines = (ring: Position[] | null, kind: DrinkKind) => useMemo(() => {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', BODY[kind].d);
  const long = path.getTotalLength();
  let cup = Array.from({length: N}, (_, i) => { const p = path.getPointAtLength((long * i) / N); return [p.x, p.y] as P; });
  if (!ring) return {land: null, cup};
  // Even steps on the map picture, not in degrees.
  const flat = even(ring.slice(0, -1).map(([x, y]) => [x, -mercY(y)] as P), N);
  if (turning(flat) * turning(cup) < 0) cup = [...cup].reverse();
  const a = unit(flat), b = unit(cup);
  let best = Infinity, shift = 0;
  for (let s = 0; s < N; s += 4) {
    let sum = 0;
    for (let i = 0; i < N; i += 6) { const q = b[(i + s) % N]; sum += (a[i][0] - q[0]) ** 2 + (a[i][1] - q[1]) ** 2; }
    if (sum < best) [best, shift] = [sum, s];
  }
  const rad = Math.PI / 180;
  return {land: flat.map(([x, y]) => [x, (2 * Math.atan(Math.exp(-y * rad)) - Math.PI / 2) / rad] as LngLat), cup: cup.map((_, i) => cup[(i + shift) % N])};
}, [ring, kind]);

/** Simulated steam (scripts/fx/steam.py). x, y: where it leaves the cup. */
const Steam: React.FC<{x: number; y: number; width: number; t: number; seed?: number; turn?: number; opacity?: number; tall?: number; flip?: boolean}> = ({x, y, width, t, seed = 0, turn = 0, opacity = 1, tall = 1.5, flip}) => (
  <Img src={staticFile(`fx/steam/${String((Math.floor(Math.max(0, t) * 42) + seed) % 120).padStart(4, '0')}.webp`)}
    style={{position: 'absolute', left: x - width / 2, top: y - width * tall, width, height: width * tall, opacity, transformOrigin: '50% 100%', transform: `rotate(${turn}deg) scaleX(${flip ? -1 : 1})`}} />
);

/**
 * A country turns into its drink: a copy of its land in its flag lifts off, its outline bends into the cup, and the cup comes alive.
 * Without `area` the finished drink pops up.
 */
export const Drink: React.FC<{el: Of<'drink'>; c: Ctx; id: string; k: number; cues: Record<string, number>}> = ({el, c: {frame, fps, from, to, at}, id, k, cues}) => {
  const areas = useAreas(), kind = el.kind;
  const ring = useMemo(() => (el.area ? groupParts(areas[el.area])[0][0][0] : null), [areas, el.area]);
  const {land, cup} = useOutlines(ring, kind);
  const c0 = at(el.center), t = (frame - from) / fps, scale = (el.height / BOX.h) * k;
  const mid = {x: c0.x + (el.dx ?? 0) * k, y: c0.y + (el.dy ?? 0) * k};
  const place = ([x, y]: P): P => [mid.x + (x - BOX.w / 2) * scale, mid.y + (y - BOX.h / 2) * scale];
  const flag = staticFile(`flags/${el.iso2.toLowerCase()}.svg`), out = leaving(frame, to, fps);
  const turn = land ? ramp(frame, from, 0.95 * fps, 'glide') : 1, p = pop(frame, from, to, fps);

  const seen = (cue: string, seconds: number, ease: 'glide' | 'out' | 'soft' = 'out') => ramp(frame, cues[cue], seconds * fps, ease);
  // One sip: up, tilted to the mouth, and gently back.
  const sip = Math.sin(Math.PI * seen('sip', 1.3, 'glide')), act = seen('act', 0.65);
  const since = (frame - cues.act) / fps, slosh = kind === 'teacup' && since > 0 ? Math.sin(since * 5.2) * Math.exp(-since * 1.5) : 0;
  const shiver = seen('shiver', 1.4, 'soft'), n = t * 60;
  const wobble = (late: number) => ({x: 13 * shiver * Math.sin((n - late) * 1.93), y: 8 * shiver * Math.sin((n - late) * 2.57 + 1), r: 4.4 * shiver * Math.sin((n - late) * 1.61 + 2)});
  // Lands with a soft squash once it is a cup, then breathes.
  const landed = t - (land ? 0.86 : 0.1), squash = landed > 0 ? 0.075 * Math.sin(landed * 15) * Math.exp(-landed * 5.5) : 0;
  const alive = Math.min(1, Math.max(0, landed)) * (1 - shiver), size = (land ? 0.8 + 0.2 * out : p.scale) * scale;
  const pose = (late: number) => {
    const w = wobble(late), tilt = -15 * sip - 13 * slosh + 1.3 * Math.sin(t * 2.1) * alive + w.r;
    return `translate(${mid.x + w.x * scale * 1.6} ${mid.y + (w.y - 34 * sip) * scale * 1.6}) scale(${size * (1 - squash)} ${size * (1 + squash)}) translate(0 ${BOX.foot - BOX.h / 2}) rotate(${tilt}) translate(${-BOX.w / 2} ${-BOX.foot})`;
  };
  const face = kind === 'teacup' ? Math.max(sip, 0) : kind === 'espresso' ? shiver : act;
  const art = (key: string, late = 0) => <g transform={pose(late)}><DrinkArt kind={kind} id={`${id}${key}`} t={t} act={face} flag={flag} /></g>;

  const shape = land && turn < 1 ? line(land.map((g, i) => {
    const a = at(g), b = place(cup[i]);
    return [a.x + (b[0] - a.x) * turn, a.y + (b[1] - a.y) * turn - Math.sin(Math.PI * turn) * 70 * k] as P;
  })) : null;
  const show = land ? ramp(frame, from + 0.42 * fps, 0.45 * fps, 'soft') : 1;
  const box = shape ? boxOf([shape.slice(1, -1).split('L').map((q) => q.split(' ').map(Number))]) : null;
  // The flag covers the whole shape, uncut in its proportions.
  const ratio = RATIO[el.iso2.toLowerCase()] ?? 1.5, fh = box ? Math.max(box[3] - box[1], (box[2] - box[0]) / ratio) + 6 : 0;
  const mouth = BODY[kind].mouth, hot = mouth && el.steam !== false ? ramp(frame, from + (land ? 0.9 : 0.35) * fps, 0.8 * fps, 'soft') * out * (el.steam ?? 1) : 0;
  const [mx, my] = mouth ? place([mouth[0], mouth[1]]) : [0, 0];

  // Tea over the rim and into the sea.
  let spill: React.ReactNode = null;
  if (el.spill && since > 0) {
    const goal = at(el.spill), [sx, sy] = place([62, 236]), fall = 0.55, stain = ramp(frame, cues.act + fall * 0.8 * fps, 1.5 * fps), f = Math.min(1, since / fall), ends = ramp(frame, cues.act + 0.75 * fps, 0.5 * fps, 'soft');
    const arc = (u: number): P => [sx + (goal.x - sx) * u ** 0.6, sy + (goal.y - sy) * u * u - 90 * k * Math.sin(Math.PI * u) * (1 - u)];
    const head = f, tail = ends, steps = Array.from({length: 25}, (_, i) => tail + ((head - tail) * i) / 24);
    const wide = (u: number, i: number) => (9 + 13 * Math.min(1, u) + 3 * Math.sin(u * 13 - t * 24)) * k * Math.min(1, (i + 1) / (2 + 9 * ends)) * (head < 1 ? Math.min(1, Math.sqrt((25 - i) / 5)) : 1);
    const side = (sign: number) => steps.map((u, i) => { const [x, y] = arc(u), [x2, y2] = arc(u + 0.01), l = Math.hypot(x2 - x, y2 - y) || 1; return [x - ((y2 - y) / l) * wide(u, i) * sign, y + ((x2 - x) / l) * wide(u, i) * sign] as P; });
    spill = <g opacity={out}>
      <radialGradient id={`${id}-st`}><stop offset="0" stopColor="#b8662b" stopOpacity="0.95" /><stop offset="0.55" stopColor="#a4531f" stopOpacity="0.7" /><stop offset="1" stopColor="#a4531f" stopOpacity="0" /></radialGradient>
      {stain > 0 ? <ellipse cx={goal.x} cy={goal.y} rx={150 * k * stain} ry={96 * k * stain} fill={`url(#${id}-st)`} /> : null}
      {[0, 1, 2].map((i) => { const u = ((since - fall * 0.8) / 1.5 - i * 0.3); return u > 0 && u < 1 ? <ellipse key={i} cx={goal.x} cy={goal.y} rx={(30 + 175 * u) * k} ry={(18 + 112 * u) * k} fill="none" stroke="#fff" strokeWidth={5 * (1 - u) + 1} opacity={0.75 * (1 - u)} /> : null; })}
      {/* Splash where it hits the water */}
      {Array.from({length: 11}, (_, i) => { const u = (since - fall - random(`sd${i}`) * 0.55) / 0.62; if (u <= 0 || u >= 1) return null;
        const a = (-155 + 130 * random(`sa${i}`)) * (Math.PI / 180), v = (105 + 90 * random(`sv${i}`)) * k, x = goal.x + Math.cos(a) * v * u, y = goal.y + Math.sin(a) * v * 1.25 * u + 190 * k * u * u;
        const face = Math.atan2(Math.sin(a) * v * 1.25 + 380 * k * u, Math.cos(a) * v), r = (7 + 6 * random(`sr${i}`)) * k * (1 - 0.4 * u);
        return <path key={`d${i}`} d={`M${-r * 2.6} 0Q${-r * 0.4} ${-r} ${r * 0.3} ${-r}A${r} ${r} 0 0 1 ${r * 0.3} ${r}Q${-r * 0.4} ${r} ${-r * 2.6} 0Z`} transform={`translate(${x} ${y}) rotate(${(face * 180) / Math.PI})`} fill="#c87534" stroke={INK} strokeWidth={2.5 * k} />; })}
      {head > tail + 0.02 ? <><path d={line([...side(1), ...side(-1).reverse()])} fill="#b8662b" stroke={INK} strokeWidth={3.5 * k} strokeLinejoin="round" /><path d={`M${steps.slice(3, -3).map((u) => arc(u).join(' ')).join('L')}`} fill="none" stroke="#f0bb80" strokeWidth={6 * k} strokeLinecap="round" /></> : null}
    </g>;
  }

  return <>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs><filter id={`${id}-sh`} x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy={16 * k} stdDeviation={14 * k} floodColor="#000" floodOpacity="0.5" /></filter></defs>
      {/* Shadow on the ground */}
      <radialGradient id={`${id}-gr`}><stop offset="0" stopColor="#000" stopOpacity="0.55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      <ellipse cx={mid.x} cy={mid.y + (BOX.foot - BOX.h / 2) * scale} rx={190 * size} ry={46 * size} fill={`url(#${id}-gr)`} opacity={show * out} />
      {shape && box ? <g opacity={ramp(frame, from, 0.12 * fps, 'soft')}>
        <clipPath id={`${id}-m`}><path d={shape} /></clipPath>
        <g filter={`url(#${id}-sh)`}><path d={shape} fill="#777" /></g>
        <g clipPath={`url(#${id}-m)`}><image href={flag} x={(box[0] + box[2] - fh * ratio) / 2} y={(box[1] + box[3] - fh) / 2} width={fh * ratio} height={fh} preserveAspectRatio="none" />{show > 0 ? <g opacity={show}>{art('a')}</g> : null}</g>
        <path d={shape} fill="none" stroke={turn > 0.5 ? INK : '#fff'} strokeWidth={(4 + 5 * turn) * Math.max(0.5, scale)} strokeLinejoin="round" />
      </g> : null}
      {shiver > 0.05 ? [4, 2].map((late) => <g key={late} opacity={0.3 * shiver * out}>{art(`g${late}`, late)}</g>) : null}
      {!shape ? <g opacity={land ? out : p.opacity}>{art('z')}</g> : null}
      {shiver > 0.05 ? <g stroke="#fff" strokeLinecap="round" fill="none" opacity={shiver * out} strokeWidth={9 * scale}>{[-1, 1].flatMap((s) => [0, 1, 2].map((i) => {
        const [x, y] = place([200 + s * (212 + i * 34 + 8 * Math.sin(n * 0.9 + i)), 330]), h = (74 - i * 18) * scale;
        return <path key={`${s}${i}`} d={`M${x} ${y - h}Q${x + s * 26 * scale} ${y} ${x} ${y + h}`} opacity={1 - i * 0.26} />;
      }))}</g> : null}
      {spill}
    </svg>
    {hot > 0 ? <Steam x={mx + wobble(3).x * scale} y={my - 34 * sip * scale + 14 * scale} width={mouth![2] * scale * 1.5} t={t} seed={id.length * 17 + kind.length * 11} opacity={hot * (1 - 0.35 * sip)} /> : null}
  </>;
};

const parts = (area: {coordinates: Position[][][]}) => area.coordinates.filter((p) => { const b = boxOf([p[0]]); return (b[2] - b[0]) * (b[3] - b[1]) > 0.02; });

/** The land itself fills up with the drink, up to its exact borders. The ground stays visible through it. */
export const Pour: React.FC<{el: Of<'pour'>; c: Ctx; id: string; k: number; foam: number}> = ({el, c: {frame, fps, from, to, at}, id, k, foam}) => {
  const area = useAreas()[el.area], t = (frame - from) / fps, out = leaving(frame, to, fps), col = LIQUID[el.kind];
  const polygons = useMemo(() => parts(area), [area]);
  const froth = useMemo(() => {
    const rim = even(groupParts(area)[0][0][0].slice(0, -1) as P[], 44).map((p, i) => ({p: p as LngLat, r: 25 + 24 * random(`rim${i}`), late: 0.5 * random(`rl${i}`)}));
    const inner = pointsInside(area, 46, 'foam').map((p, i) => ({p, r: 30 + 30 * random(`in${i}`), late: 0.25 + 1.5 * random(`il${i}`)}));
    return [...inner, ...rim];
  }, [area]);
  const rings = polygons.flatMap((p) => p.map((r) => r.map((g) => { const q = at(g as LngLat); return [q.x, q.y] as P; })));
  const d = rings.map(line).join(''), [x0, y0, x1, y1] = boxOf(rings), left = Math.max(-40, x0), right = Math.min(W + 40, x1), top = Math.max(-60, y0), bottom = Math.min(H + 60, y1);
  const full = ramp(frame, from, 1.15 * fps, 'glide'), y = bottom + 40 - (bottom - top + 90) * full;
  const wave = (lift: number, phase: number) => `M${left - 20} ${bottom + 60}` + Array.from({length: 41}, (_, i) => { const x = left - 20 + ((right - left + 40) * i) / 40; return `L${x.toFixed(1)} ${(y + lift + 15 * Math.sin(x / 58 + t * 7 + phase) + 7 * Math.sin(x / 23 - t * 5)).toFixed(1)}`; }).join('') + `L${right + 20} ${bottom + 60}Z`;
  const f = frame > foam ? froth.map(({p, r, late}, i) => {
    const q = at(p), g = ramp(frame, foam + late * fps, 0.7 * fps);
    return [q.x + 4 * Math.sin(t * 2.3 + i), q.y - 16 * k * g + 5 * Math.sin(t * 3.4 + i * 1.7), r * k * g * (1 + 0.13 * Math.sin(t * 5 + i * 2.1))] as [number, number, number];
  }).filter((q) => q[2] > 1).sort((a, b) => a[1] - b[1]) : [];
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: out}}>
    <defs><clipPath id={`${id}-l`}><path d={d} clipRule="evenodd" /></clipPath></defs>
    <g clipPath={`url(#${id}-l)`}>
      <path d={wave(-10, 1.4)} fill={col.light} opacity={0.75} />
      <path d={wave(8, 0)} fill={col.deep} opacity={0.72} />
      {/* Slow currents of light on the surface */}
      <g fill="none" stroke={col.light} strokeLinecap="round" opacity={0.42 * full} strokeWidth={9 * k}>{Array.from({length: 9}, (_, i) => {
        const yy = top + ((bottom - top) * (i + 0.5)) / 9, a = left + (right - left) * random(`${id}a${i}`) * 0.6 + 26 * Math.sin(t * 0.8 + i), l = (right - left) * (0.2 + 0.2 * random(`${id}b${i}`));
        return <path key={i} d={`M${a} ${yy}q${l * 0.25} ${-20 * k} ${l * 0.5} 0t${l * 0.5} 0`} />;
      })}</g>
      {el.kind === 'beer' ? Array.from({length: 46}, (_, i) => { const u = (t * (0.22 + 0.2 * random(`v${i}`)) + random(`s${i}`)) % 1; return <circle key={i} cx={left + (right - left) * random(`x${i}`) + 6 * Math.sin(t * 3 + i)} cy={bottom - (bottom - top) * u} r={(4 + 7 * random(`r${i}`)) * k} fill="#fff8dc" stroke="#fff" strokeOpacity={0.6} strokeWidth={2} opacity={0.72 * full} />; }) : null}
      <path d={d} fill="none" stroke={col.rim} strokeOpacity={0.55 * full} strokeWidth={20 * k} />
    </g>
    <path d={d} fill="none" stroke="#fff" strokeOpacity={0.9 * full} strokeWidth={3} strokeLinejoin="round" />
    {f.length ? <g style={{filter: `drop-shadow(0 ${8 * k}px ${9 * k}px rgba(0,0,0,.4))`}}>
      {f.map(([x, yy, r], i) => <circle key={i} cx={x} cy={yy} r={r + 4.5 * k} fill="#8a5a17" />)}
      {f.map(([x, yy, r], i) => <circle key={i} cx={x} cy={yy} r={r} fill="#efdcae" />)}
      {f.map(([x, yy, r], i) => <circle key={i} cx={x - r * 0.1} cy={yy - r * 0.14} r={r * 0.85} fill="#fffaf0" />)}
      {f.map(([x, yy, r], i) => (i % 3 ? null : <path key={i} d={`M${x - r * 0.55} ${yy - r * 0.25}A${r * 0.6} ${r * 0.6} 0 0 1 ${x - r * 0.05} ${yy - r * 0.68}`} fill="none" stroke="#e7cf97" strokeWidth={4 * k} strokeLinecap="round" />))}
    </g> : null}
  </svg>;
};

/** Steam from one place rolls over everything around it. angles: where each plume goes, 0 = north. */
export const Vapour: React.FC<{el: Of<'vapour'>; c: Ctx; k: number}> = ({el, c: {frame, fps, from, to, at}, k}) => {
  const q = at(el.center), t = (frame - from) / fps, out = leaving(frame, to, fps, 0.5), y = q.y + (el.dy ?? 0) * k, haze = ramp(frame, from, 2.6 * fps, 'soft');
  return <div style={{position: 'absolute', inset: 0, opacity: out}}>
    <div style={{position: 'absolute', left: q.x - 760 * haze, top: y - 900 * haze, width: 1520 * haze, height: 1300 * haze, background: 'radial-gradient(closest-side, rgba(255,250,240,.42), rgba(255,250,240,.2) 55%, rgba(255,250,240,0))'}} />
    {el.angles.map((a, i) => {
      const g = ramp(frame, from + i * 0.11 * fps, 1.9 * fps, 'soft');
      return g > 0 ? <Steam key={i} x={q.x} y={y} width={el.width * k * (0.25 + 0.75 * g)} t={t} seed={i * 37} flip={i % 2 === 1} turn={a + 4 * Math.sin(t * 0.9 + i)} opacity={0.95 * Math.min(1, g * 2.4)} /> : null;
    })}
  </div>;
};

/** Sleeping eyes on several places; on `open` they all snap wide awake. */
export const Eyes: React.FC<{el: Of<'eyes'>; c: Ctx; k: number; open: number}> = ({el, c: {frame, fps, from, to, at}, k, open}) => {
  const t = (frame - from) / fps, s = (el.size ?? 1) * k;
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{el.points.map((g, i) => {
    const q = at(g), p = pop(frame, from + i * 0.045 * fps, to, fps), w = ramp(frame, open + i * 0.05 * fps, 0.28 * fps), jump = Math.sin(Math.PI * Math.min(1, w)) * 16, look = 5 * Math.sin(t * 6 + i);
    if (!q.visible) return null;
    return <g key={i} transform={`translate(${q.x} ${q.y - jump}) scale(${s * p.scale})`} opacity={p.opacity} strokeLinecap="round">
      {[-25, 25].map((x) => <g key={x}>
        <ellipse cx={x} rx={23} ry={4 + 23 * w} fill="#fff" stroke={INK} strokeWidth={6} opacity={w > 0.02 ? 1 : 0} /><circle cx={x + look * w} r={10 * w} fill={INK} /><circle cx={x + 3 + look * w} cy={-3} r={3 * w} fill="#fff" />
        {w < 0.98 ? <path d={`M${x - 18} -3Q${x} 14 ${x + 18} -3`} fill="none" stroke="#fff" strokeWidth={8} opacity={1 - w} /> : null}
      </g>)}
      {/* Zzz until the coffee works */}
      {w < 1 ? ['z', 'z'].map((z, j) => { const u = (t * 0.55 + j * 0.5 + i * 0.2) % 1; return <text key={j} x={44 + 26 * u} y={-18 - 56 * u} fontSize={26 + 14 * u} fontFamily="Libre Franklin" fontWeight={900} fill="#fff" opacity={(1 - w) * Math.sin(Math.PI * u)}>{z}</text>; }) : null}
    </g>;
  })}</svg>;
};

/** The map picture as it is now. drawImage on the map itself may hand out an older picture, and reads it back again for every ring. */
const snapshot = (map: HTMLCanvasElement) => {
  const gl = map.getContext('webgl2')!, w = map.width, h = map.height, bytes = new Uint8Array(w * h * 4), bound = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, bound);
  const copy = document.createElement('canvas'), c = copy.getContext('2d')!, picture = c.createImageData((copy.width = w), (copy.height = h));
  for (let y = 0; y < h; y++) picture.data.set(bytes.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); // WebGL counts rows from below
  c.putImageData(picture, 0, 0);
  return copy;
};

/** The ground and the sea shake in rings around a place: the finished map picture itself is bent, ring by ring. */
export const Tremor: React.FC<{el: Of<'tremor'>; c: Ctx; k: number}> = ({el, c: {frame, fps, from, to, at}, k}) => {
  const canvas = useRef<HTMLCanvasElement>(null), map = useMapCanvas(), q = at(el.center), t = (frame - from) / fps;
  const power = ramp(frame, from, 0.6 * fps, 'soft') * leaving(frame, to, fps, 0.4), front = 1500 * ramp(frame, from, 2.2 * fps), gap = 92 * k;
  // No dependency list: the map picture changes without React knowing.
  useLayoutEffect(() => {
    const g = canvas.current!.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    if (!map || power <= 0) return;
    const ground = snapshot(map);
    g.scale(map.width / W, map.width / W);
    const step = 11;
    for (let r = Math.min(front, 1500); r > 20; r -= step) {
      const a = power * (el.strength ?? 13) * Math.exp(-r / 1100) * Math.min(1, (front - r) / 160) * Math.sin((r / gap) * 2 * Math.PI - t * 15), s = 1 + a / Math.max(60, r);
      g.save();
      g.beginPath(); g.arc(q.x, q.y, r, 0, 2 * Math.PI); g.arc(q.x, q.y, Math.max(0, r - step - 1.5), 0, 2 * Math.PI, true); g.clip();
      g.translate(q.x, q.y); g.scale(s, s); g.translate(-q.x, -q.y);
      g.drawImage(ground, 0, 0, W, H);
      g.restore();
    }
  });
  return <>
    <canvas ref={canvas} width={map?.width ?? W} height={map?.height ?? H} style={{position: 'absolute', inset: 0, width: W, height: H}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{Array.from({length: 16}, (_, i) => {
      const r = (i + ((t * 15) / (2 * Math.PI)) % 1) * gap;
      return r > 30 && r < front ? <circle key={i} cx={q.x} cy={q.y} r={r} fill="none" stroke="#dff8ff" strokeWidth={5} opacity={0.5 * power * Math.exp(-r / 620) * Math.min(1, (front - r) / 160)} /> : null;
    })}</svg>
  </>;
};
