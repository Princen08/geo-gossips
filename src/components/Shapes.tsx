import React from 'react';
import type {MultiPolygon, Position} from 'geojson';
import {Img, staticFile} from 'remotion';
import {useAreas, useProject} from '../core/MapStage.tsx';
import {boxOf, clipHalf, mercY} from '../core/geo.ts';
import {leaving, ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

/**
 * A country turns into the thing its outline looks like. The outline is always the real one; only paint, faces and movement are added.
 * Everything is drawn in map degrees (x = longitude, y = minus Mercator latitude) and placed by one matrix, so it stays glued to the ground. Needs pitch 0.
 */
type El = Extract<Element, {type: 'shape'}>;
type V = [number, number];
const m = (lng: number, lat: number): V => [lng, -mercY(lat)];
const M = (...p: [number, number][]) => p.map(([a, b], i) => `${i ? 'L' : 'M'}${m(a, b).map((n) => n.toFixed(3)).join(' ')}`).join('');

const cache = new WeakMap<object, Map<string, string>>();
/** Outline of the parts whose box centre passes the test. Points closer than `step` degrees are skipped. */
const outline = (g: MultiPolygon, key: string, keep: (c: V, size: number) => boolean = () => true, step = 0.02) => {
  let own = cache.get(g);
  if (!own) cache.set(g, (own = new Map()));
  let d = own.get(key);
  if (d === undefined) {
    d = '';
    for (const [ring] of g.coordinates) {
      const b = boxOf([ring]);
      if (!keep([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], (b[2] - b[0]) * (b[3] - b[1]))) continue;
      let last: Position | undefined, n = 0;
      for (const p of ring) {
        if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < step) continue;
        d += `${n++ ? 'L' : 'M'}${m(p[0], p[1]).map((x) => x.toFixed(3)).join(' ')}`;
        last = p;
      }
      d += 'Z';
    }
    own.set(key, d);
  }
  return d;
};
const halves = new WeakMap<object, [MultiPolygon, MultiPolygon]>();
const cutAt = (g: MultiPolygon, lng: number) => {
  if (!halves.has(g)) halves.set(g, [clipHalf(g, 0, lng, false), clipHalf(g, 0, lng, true)]);
  return halves.get(g)!;
};

const INK = '#2b1608';
/** A thick, softly lit cut-out in the look of the picture library: dark outline, light from the top left. */
const Body: React.FC<{d: string; id: string; fill: string; u: number; line?: string; lift?: number; /** Strength of the light and dark inside the edge. Narrow shapes need less. */ shade?: number; children?: React.ReactNode}> = ({d, id, fill, u, line = INK, lift = 1, shade = 1, children}) => (
  <g>
    <path d={d} transform={`translate(${8 / u * lift} ${13 / u * lift})`} fill="#000" opacity={0.42} filter="url(#sh-soft)" />
    <path d={d} fill={fill} stroke={line} strokeWidth={9 / u} strokeLinejoin="round" />
    <clipPath id={id}><path d={d} /></clipPath>
    <g clipPath={`url(#${id})`}>
      {children}
      <path d={d} transform={`translate(${-10 / u} ${-14 / u})`} fill="none" stroke="#1a0600" strokeOpacity={0.5 * shade} strokeWidth={20 / u} filter="url(#sh-soft)" />
      <path d={d} transform={`translate(${14 / u} ${18 / u})`} fill="none" stroke="#fff" strokeOpacity={0.42 * shade} strokeWidth={10 / u} filter="url(#sh-soft)" />
    </g>
  </g>
);
/** Where the piece was: open water with bright new coasts, or bare dark ground. */
const Gap: React.FC<{d: string; id: string; u: number; on: number; land?: boolean}> = ({d, id, u, on, land}) => (on <= 0 ? null : (
  <g opacity={on}>
    <clipPath id={id}><path d={d} /></clipPath>
    <path d={d} fill={land ? '#17201a' : '#0b4560'} />
    <g clipPath={`url(#${id})`} fill="none" stroke={land ? '#000' : '#3fb0be'}>{[[46, 0.18], [22, 0.28]].map(([w, o]) => <path key={w} d={d} strokeWidth={w / u} strokeOpacity={o} />)}</g>
  </g>
));
const Eye: React.FC<{at: V; r: number; look?: V; iris?: string; slit?: boolean; lid?: number; tall?: number}> = ({at: [x, y], r, look = [0, 0], iris = '#1a1210', slit, lid = 0, tall = 1.12}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={r} ry={r * tall} fill="#fff" stroke={INK} strokeWidth={r * 0.17} />
    <g transform={`translate(${look[0] * r * 0.42} ${look[1] * r * 0.45})`}>
      {slit ? <><circle r={r * 0.74} fill={iris} /><ellipse rx={r * 0.2} ry={r * 0.66} fill="#140d0a" /></> : <circle r={r * 0.54} fill={iris} />}
      <circle cx={-r * 0.2} cy={-r * 0.24} r={r * 0.17} fill="#fff" />
    </g>
    {lid > 0 ? <path d={`M${-r * 1.1} ${-r * tall * 1.1}H${r * 1.1}V${-r * tall * (1 - 1.1 * lid)}Q0 ${-r * tall * (0.75 - 1.1 * lid)} ${-r * 1.1} ${-r * tall * (1 - 1.1 * lid)}Z`} fill={INK} opacity={0.9} /> : null}
  </g>
);
/** Brow: a thick stroke. tilt in degrees, positive drops its right end. */
const Brow: React.FC<{at: V; w: number; tilt: number}> = ({at: [x, y], w, tilt}) => <path d={`M${-w / 2} 0Q0 ${-w * 0.2} ${w / 2} 0`} transform={`translate(${x} ${y}) rotate(${tilt})`} fill="none" stroke={INK} strokeWidth={w * 0.2} strokeLinecap="round" />;
const turn = (deg: number, [x, y]: V) => `rotate(${deg} ${x} ${y})`;
const bump = (t: number) => (t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t));
/** 0 → 1 with a little overshoot, for something that swells into being. */
const swell = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 0.09 * Math.sin(t * Math.PI * 2) * (1 - t) - (1 - t) ** 3);

export const Shape: React.FC<{el: El; c: Ctx; marks: number[]; end?: number}> = ({el, c, marks, end}) => {
  const project = useProject(), area = useAreas()[el.area];
  const {frame, fps} = c;
  const box = boxOf(area.coordinates.slice().sort((a, b) => b[0].length - a[0].length)[0]), o: LngLat = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
  const a = project(o), b = project([o[0] + 1, o[1]]), u = Math.hypot(b.x - a.x, b.y - a.y), [ox, oy] = m(...o);
  if (!a.visible || u < 0.01) return null;
  const out = end === undefined ? 1 : leaving(frame, end, fps, 0.35);
  /** Seconds since a mark, and 0-1 progress from `after` seconds past it. */
  const since = (i: number) => (frame - (marks[i] ?? 1e9)) / fps;
  const go = (i: number, after: number, seconds: number, ease: Parameters<typeof ramp>[3] = 'glide') => ramp(frame, (marks[i] ?? 1e9) + after * fps, seconds * fps, ease);
  const t = (frame - c.from) / fps;
  const parts = {area, u, since, go, t, el, left: end === undefined ? 99 : (end - frame) / fps};
  const Drawing = LOOKS[el.as];
  const toScreen = (p: V): V => { const cos = (b.x - a.x), sin = (b.y - a.y), dx = p[0] - ox, dy = p[1] - oy; return [a.x + dx * cos - dy * sin, a.y + dx * sin + dy * cos]; };
  return <div style={{position: 'absolute', inset: 0, opacity: out}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs><filter id="sh-soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation={7 / u} /></filter></defs>
      <g transform={`matrix(${b.x - a.x} ${b.y - a.y} ${-(b.y - a.y)} ${b.x - a.x} ${a.x} ${a.y}) translate(${-ox} ${-oy})`}><Drawing {...parts} /></g>
    </svg>
    {el.as === 'burning' ? <Flames mouth={toScreen(MOUTH)} on={go(0, 0, 0.3, 'soft')} t={since(0)} u={u} /> : null}
  </div>;
};

type Part = {area: MultiPolygon; u: number; since: (i: number) => number; go: (i: number, after: number, seconds: number, ease?: Parameters<typeof ramp>[3]) => number; t: number; el: El; /** Seconds until it goes. */ left: number};

/** Italy: a leather boot that kicks Sicily into a goal at Gibraltar. marks: [leather, ball, hit, goal] */
const Boot: React.FC<Part> = ({area, u, since, go, t}) => {
  const boot = outline(area, 'boot', (_, size) => size > 50), ball = outline(area, 'ball', (q, size) => size > 5 && size < 50 && q[1] < 38.5);
  const on = go(0, 0, 0.4, 'soft'), pole = m(9.6, 45.4);
  const hit = since(2), wind = go(2, -0.85, 0.6), swing = go(2, -0.22, 0.4, 'soft'), back = go(2, 0.45, 0.8);
  const angle = -17 * wind + 31 * swing - 14 * back;
  const lifted = Math.min(1, go(2, -0.85, 0.25, 'soft')) * (1 - go(2, 1.0, 0.25, 'soft'));
  // The ball
  const round = go(1, 0, 0.4, 'soft'), from = m(14.1, 37.55), into = m(-7.1, 36.55);
  const flight = Math.max(0, Math.min(1, hit / Math.max(0.1, since(2) - since(3)))), k = 1 - (1 - flight) ** 1.25;
  const settle = Math.max(0, since(3)), x = from[0] + (into[0] - from[0]) * k, y = from[1] + (into[1] - from[1]) * k - 7.5 * 4 * k * (1 - k) - 0.35 * Math.abs(Math.sin(settle * 7)) * Math.exp(-settle * 3.5) ;
  const spin = -620 * k - 30 * (1 - Math.exp(-settle * 3));
  const net = settle > 0 ? 0.9 * Math.exp(-settle * 4) * Math.cos(settle * 16) : 0;
  const goal = swell(Math.min(1, Math.max(0, since(1) - 0.75) / 0.55)), [gx, gy] = m(-5.6, 35.3);
  const spine = (q: number): V => [11.75 + 3.3 * q, -(mercY(43.45) + (mercY(40.95) - mercY(43.45)) * q)];
  const n: V = [0.62, -0.52];
  return <>
    <defs>
      <linearGradient id="sh-leather" gradientUnits="userSpaceOnUse" x1={8} y1={-52} x2={17} y2={-43}><stop offset="0" stopColor="#c67a3a" /><stop offset="0.5" stopColor="#9a5423" /><stop offset="1" stopColor="#7a3d18" /></linearGradient>
    </defs>
    <Gap d={boot} id="sh-g1" u={u} on={lifted} />
    <Gap d={ball} id="sh-g2" u={u} on={hit > 0 ? 1 : 0} />
    {goal > 0 ? <g transform={`translate(${gx} ${gy}) scale(${goal})`}>
      {/* Net: from the crossbar down and back */}
      <g stroke="#fff" strokeWidth={2.4 / u} opacity={0.8} fill="none">
        {Array.from({length: 8}, (_, i) => { const q = i / 7; return <path key={i} d={`M0 ${-4.6 * q}Q${-1.9 - net} ${-4.4 * q} ${-3.9 + 2.2 * q} ${-4.3 * q}`} />; })}
        {Array.from({length: 7}, (_, i) => { const q = i / 6; return <path key={i} d={`M${-3.9 * q - net * bump(q)} 0L${-1.7 * q - net * bump(q)} -4.6`} />; })}
      </g>
      {[[15, INK], [9, '#fff']].map(([w, col]) => <path key={col} d="M-3.9 0H0V-4.6H-1.7L-3.9 0" fill="none" stroke={col as string} strokeWidth={(w as number) / u} strokeLinejoin="round" strokeLinecap="round" />)}
    </g> : null}
    {round > 0 ? <g opacity={round} transform={`translate(${x} ${y}) rotate(${spin}) scale(${1 + 0.35 * round + 0.85 * bump(Math.min(1, k * 1.05)) - 0.1 * k}) translate(${-from[0]} ${-from[1]})`}>
      <Body d={ball} id="sh-ball" fill="#ffffff" u={u} shade={0.22} lift={1 + 2 * bump(k)}>
        {[[0, 0], [1.25, -0.35], [-1.25, 0.3], [0.65, 0.95], [-0.55, -0.95], [-2.3, -0.2]].map(([px, py], i) => <g key={i} transform={`translate(${from[0] + px} ${from[1] + py}) rotate(${i * 31})`}>
          {[0, 1, 2, 3, 4].map((s) => <line key={s} x2={0.8 * Math.sin(s * 1.2566)} y2={-0.8 * Math.cos(s * 1.2566)} stroke="#26211f" strokeWidth={3 / u} />)}
          <path d={[0, 1, 2, 3, 4].map((s) => `${s ? 'L' : 'M'}${0.36 * Math.sin(s * 1.2566)} ${-0.36 * Math.cos(s * 1.2566)}`).join('') + 'Z'} fill="#26211f" />
        </g>)}
      </Body>
    </g> : null}
    {on > 0 ? <g opacity={on} transform={turn(angle + 0.8 * Math.sin(t * 5) * (1 - wind), pole)}>
      <Body d={boot} id="sh-boot" fill="url(#sh-leather)" u={u} lift={1 + lifted}>
        {/* Cuff, toe cap, heel, sole */}
        <path d={M([6, 48], [15, 48], [14.6, 44.9], [11.2, 44.1], [7.4, 43.4], [6, 43.4]) + 'Z'} fill="#d9a066" />
        <path d={M([14.6, 44.9], [11.2, 44.1], [7.4, 43.4])} fill="none" stroke="#5a2c10" strokeWidth={7 / u} />
        <path d={M([14.4, 45.25], [11.1, 44.45], [7.4, 43.8])} fill="none" stroke="#fff1d6" strokeWidth={4 / u} strokeDasharray={`${11 / u} ${9 / u}`} />
        <path d={M([15.2, 39.95], [16.9, 39.95], [17.6, 38], [15, 37.5]) + 'Z'} fill="#b96f33" />
        <path d={M([15.2, 39.95], [16.9, 39.95])} stroke="#fff1d6" strokeWidth={4 / u} strokeDasharray={`${10 / u} ${8 / u}`} />
        <path d={M([17.3, 41.4], [19, 40.4], [18.6, 39.4], [17.3, 40.2]) + 'Z'} fill="#3a1f10" />
        <path d={M([18.4, 39.75], [17.1, 40.45], [16.55, 39.75], [17.15, 39], [16.55, 38.4], [16.05, 37.9], [15.6, 37.9])} fill="none" stroke="#2a150a" strokeWidth={20 / u} strokeLinejoin="round" />
        {/* Laces */}
        {[0, 0.2, 0.4, 0.6, 0.8].map((q) => { const p1 = spine(q), p2 = spine(q + 0.2); return <g key={q} stroke="#fff3da" strokeWidth={8 / u} strokeLinecap="round">
          <line x1={p1[0] - n[0]} y1={p1[1] - n[1]} x2={p2[0] + n[0]} y2={p2[1] + n[1]} /><line x1={p1[0] + n[0]} y1={p1[1] + n[1]} x2={p2[0] - n[0]} y2={p2[1] - n[1]} /></g>; })}
      </Body>
    </g> : null}
    {hit > -0.02 && hit < 0.4 ? <Burst at={m(15.4, 38)} t={hit / 0.4} r={2.6} /> : null}
  </>;
};
const Burst: React.FC<{at: V; t: number; r: number}> = ({at: [x, y], t, r}) => {
  const k = Math.max(0, Math.min(1, t)), s = r * (0.35 + 0.75 * (1 - (1 - k) ** 3)), star = (q: number, n = 11) => Array.from({length: n * 2}, (_, i) => { const w = (i / n) * Math.PI, z = s * q * (i % 2 ? 0.52 : 1 + 0.18 * Math.sin(i * 2.7)); return `${i ? 'L' : 'M'}${z * Math.cos(w)} ${z * Math.sin(w)}`; }).join('') + 'Z';
  return <g transform={`translate(${x} ${y})`} opacity={1 - k ** 3}><path d={star(1)} fill="#ff8a1f" stroke={INK} strokeWidth={r * 0.05} strokeLinejoin="round" /><path d={star(0.66)} fill="#ffe14a" /><path d={star(0.34)} fill="#fff" /></g>;
};

/** Chile: a red chili with a green stem at its northern end. marks: [red] */
const Chili: React.FC<Part> = ({area, u, since, go}) => {
  const d = outline(area, 'chl', (q) => q[0] > -80, 0.04), on = go(0, 0, 0.35, 'soft'), t = since(0), grow = swell(Math.min(1, Math.max(0, t) / 0.6));
  const pole = m(-70, -36), stem = m(-69.75, -17.75), shake = 1.6 * Math.sin(t * 13) * Math.exp(-Math.max(0, t) * 1.6);
  if (on <= 0) return null;
  return <g opacity={on} transform={turn(shake, pole)}>
    <defs><linearGradient id="sh-chili" gradientUnits="userSpaceOnUse" x1={-76} y1={0} x2={-67} y2={0}><stop offset="0" stopColor="#ff5a36" /><stop offset="0.5" stopColor="#e3151a" /><stop offset="1" stopColor="#8d0510" /></linearGradient></defs>
    <Body d={d} id="sh-chl" fill="url(#sh-chili)" u={u} shade={0.35} line="#7a0410">
      <path d={M([-70.0, -20.5], [-70.35, -26], [-71.1, -31], [-72.3, -38], [-73, -43])} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={9 / u} strokeLinecap="round" strokeLinejoin="round" />
    </Body>
    <g transform={`translate(${stem[0]} ${stem[1]}) scale(${grow})`} strokeLinejoin="round" strokeLinecap="round">
      <path d="M0.1 -0.6Q0.3 -2.6 2.6 -3.6" fill="none" stroke="#12330f" strokeWidth={1.35} /><path d="M0.1 -0.6Q0.3 -2.6 2.6 -3.6" fill="none" stroke="#4fae3c" strokeWidth={0.85} />
      <path d="M-1.2 0.9Q-1.5 -1 0.1 -1.1Q1.7 -1 1.6 0.7L1 1.7L0.55 0.8L0.05 2L-0.5 0.9L-0.95 1.8Z" fill="#3f9a30" stroke="#12330f" strokeWidth={0.28} />
    </g>
  </g>;
};

const MOUTH = m(-62.3, -33.6);
/** Argentina: a face on its flag that turns red. marks: [mouth burns, face appears] */
const Burning: React.FC<Part> = ({area, u, since, go}) => {
  const d = outline(area, 'arg', undefined, 0.04), hot = go(0, -0.1, 0.5, 'soft'), t = since(0), face = swell(Math.min(1, Math.max(0, since(1)) / 0.4));
  const [mx, my] = MOUTH, open = 0.45 + 0.75 * hot, w = hot * 0.12 * Math.sin(t * 40);
  if (face <= 0) return null;
  return <>
    <defs><radialGradient id="sh-hot" gradientUnits="userSpaceOnUse" cx={mx} cy={my} r={26}><stop offset="0" stopColor="#ff2a12" stopOpacity={0.92} /><stop offset="0.45" stopColor="#ff3b1a" stopOpacity={0.6} /><stop offset="1" stopColor="#ff5a2a" stopOpacity={0} /></radialGradient></defs>
    <path d={d} fill="url(#sh-hot)" opacity={hot} />
    <path d={d} fill="none" stroke={INK} strokeWidth={6 / u} opacity={Math.min(1, face)} strokeLinejoin="round" />
    <g transform={`translate(${mx - 1.4 + w} ${my - 4}) scale(${face}) translate(${-mx + 1.4} ${-my + 4})`}>
      <Eye at={[mx - 3.9, my - 5.6]} r={1.55 + 0.35 * hot} look={[-0.6 * (1 - hot), 0.2 - 0.3 * hot]} /><Eye at={[mx + 0.4, my - 5.6]} r={1.55 + 0.35 * hot} look={[-0.6 * (1 - hot), 0.2 - 0.3 * hot]} />
      <Brow at={[mx - 4.1, my - 8.3 - 0.5 * hot]} w={3} tilt={-16 * hot} /><Brow at={[mx + 0.6, my - 8.3 - 0.5 * hot]} w={3} tilt={16 * hot} />
      <ellipse cx={mx - 1.2} cy={my} rx={2.1} ry={1.7 * open} fill="#3a0808" stroke={INK} strokeWidth={0.32} /><ellipse cx={mx - 1.2} cy={my + 0.75 * open} rx={1.2} ry={0.65 * open} fill="#ff6a6a" />
      {hot > 0 ? [0, 1, 2].map((i) => { const q = ((t * 1.5 + i * 0.33) % 1 + 1) % 1; return <path key={i} transform={`translate(${mx + [-7.2, 3.6, -5.8][i] + [-1, 1.4, -0.8][i] * q} ${my - 7 + i * 0.7 + 4 * q * q}) scale(${0.8 * hot})`} opacity={1 - q ** 3} d="M0 -1Q0.8 0.2 0.55 0.75A0.62 0.62 0 1 1 -0.55 0.75Q-0.8 0.2 0 -1Z" fill="#7fe3ff" stroke="#0d4a66" strokeWidth={0.14} />; }) : null}
    </g>
  </>;
};
/** Simulated fire out of the mouth, towards the Atlantic. */
const Flames: React.FC<{mouth: V; on: number; t: number; u: number}> = ({mouth: [x, y], on, t, u}) => {
  if (on <= 0) return null;
  const n = Math.max(0, Math.floor(t * 60) + 62), shot = n < 240 ? n : 120 + ((n - 240) % 120), w = 30 * u, h = w * 1.5;
  return <Img src={staticFile(`fx/fire/${String(shot).padStart(4, '0')}.webp`)} style={{position: 'absolute', left: x - w / 2 - 1.2 * u, top: y - h, width: w, height: h, opacity: on, transformOrigin: '50% 100%', transform: `rotate(74deg) scale(${0.35 + 0.65 * on})`,
    maskImage: 'linear-gradient(0deg, transparent 0.6%, #000 4%)', WebkitMaskImage: 'linear-gradient(0deg, transparent 0.6%, #000 4%)'}} />;
};

/** Croatia: a wooden boomerang that flies a loop and comes back round Bosnia. marks: [throw] */
const Boomerang: React.FC<Part> = ({area, u, since, go}) => {
  const d = outline(area, 'hrv', undefined, 0.008), on = go(0, -0.15, 0.25, 'soft'), p = go(0, 0, 1.05, 'glide'), [cx, cy] = m(16.2, 44.5);
  if (on <= 0) return null;
  const w = p * Math.PI * 2, x = 1.5 * Math.sin(w), y = -2.1 * (1 - Math.cos(w)) / 2 * 1.3, t = since(0), wob = 3 * Math.sin((t - 1.05) * 15) * Math.exp(-Math.max(0, t - 1.05) * 5) * (t > 1.05 ? 1 : 0);
  const band = (a: [number, number], b: [number, number], col: string, width: number) => <path d={M(a, b)} stroke={col} strokeWidth={width / u} />;
  return <>
    <Gap d={d} id="sh-g3" u={u} on={Math.min(1, p * 8) * (1 - go(0, 0.98, 0.15, 'soft'))} />
    <g opacity={on} transform={`translate(${x} ${y}) ${turn(-720 * p + wob, [cx, cy])} translate(${cx} ${cy}) scale(${1 - 0.28 * bump(p)}) translate(${-cx} ${-cy})`}>
      <defs><linearGradient id="sh-wood" gradientUnits="userSpaceOnUse" x1={13.5} y1={-52} x2={18.5} y2={-48}><stop offset="0" stopColor="#f0b766" /><stop offset="0.5" stopColor="#c97f33" /><stop offset="1" stopColor="#9c5620" /></linearGradient></defs>
      <Body d={d} id="sh-hrv" fill="url(#sh-wood)" u={u} lift={1 + 2 * bump(p)}>
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={M([13.4, 45.6 - i * 0.17], [15.2, 45.7 - i * 0.18], [17, 45.75 - i * 0.16], [19.4, 45.5 - i * 0.14])} fill="none" stroke="#7a4216" strokeOpacity={0.35} strokeWidth={4 / u} />)}
        {band([18.05, 46.5], [18.05, 44.5], '#d8261c', 26)}{band([18.33, 46.5], [18.33, 44.5], '#fff3da', 16)}{band([18.58, 46.5], [18.58, 44.5], '#d8261c', 26)}
        {band([15.4, 43.75], [17.0, 44.15], '#d8261c', 24)}{band([15.6, 43.57], [17.2, 43.97], '#fff3da', 15)}{band([15.8, 43.38], [17.4, 43.78], '#d8261c', 24)}
        {[[15.15, 45.15], [15.55, 45.42], [14.95, 44.8]].map(([a, b], i) => { const [q, r] = m(a, b); return <g key={i}><circle cx={q} cy={r} r={0.15} fill="#fff3da" /><circle cx={q} cy={r} r={0.075} fill="#d8261c" /></g>; })}
      </Body>
    </g>
  </>;
};

/** Sri Lanka: a crying teardrop. marks: [drop] */
const Tear: React.FC<Part> = ({area, u, since, go}) => {
  const d = outline(area, 'lka', undefined, 0.012), on = go(0, -0.1, 0.35, 'soft'), t = since(0), pole = m(80.1, 9.9), swing = (4 + 7 * Math.exp(-Math.max(0, t) * 1.2)) * Math.sin(t * 3.2);
  if (on <= 0) return null;
  const [x, y] = m(80.72, 7.45);
  return <>
    <Gap d={d} id="sh-g4" u={u} on={on} />
    {[0, 0.5].map((shift) => { const q = ((t * 0.75 + shift) % 1 + 1) % 1; return t > 0.4 ? <path key={shift} transform={`translate(${80.62} ${m(0, 5.8)[1] + 0.15 + 2.6 * q * q}) scale(${0.32 * Math.min(1, q * 5)})`} opacity={1 - q ** 4} d="M0 -1.4Q1 0.1 0.72 0.75A0.8 0.8 0 1 1 -0.72 0.75Q-1 0.1 0 -1.4Z" fill="#5cc9f5" stroke="#0a4a78" strokeWidth={0.14} /> : null; })}
    <g opacity={on} transform={turn(swing, pole)}>
      <defs><linearGradient id="sh-tear" gradientUnits="userSpaceOnUse" x1={80} y1={-9.9} x2={81.2} y2={-5.9}><stop offset="0" stopColor="#d9f6ff" /><stop offset="0.45" stopColor="#5cc9f5" /><stop offset="1" stopColor="#1273c4" /></linearGradient></defs>
      <Body d={d} id="sh-lka" fill="url(#sh-tear)" u={u} line="#0a3a63">
        <path d={M([80.12, 8.7], [80.0, 7.9], [80.03, 7.2])} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={0.13} strokeLinecap="round" strokeLinejoin="round" />
      </Body>
      <Eye at={[x - 0.36, y]} r={0.24} look={[-0.3, -0.7]} iris="#12324d" /><Eye at={[x + 0.36, y]} r={0.24} look={[-0.3, -0.7]} iris="#12324d" />
      <Brow at={[x - 0.42, y - 0.42]} w={0.42} tilt={-22} /><Brow at={[x + 0.42, y - 0.42]} w={0.42} tilt={22} />
      <path d={`M${x - 0.24} ${y + 0.66 + 0.03 * Math.sin(t * 18)}Q${x} ${y + 0.4} ${x + 0.24} ${y + 0.66 + 0.03 * Math.sin(t * 18)}`} fill="none" stroke="#0a2a45" strokeWidth={0.09} strokeLinecap="round" />
    </g>
  </>;
};

/** Australia: a dog in the west, a cat in the east, cut along the real border of Western Australia (129° E). marks: [dog, cat, they part, the big clash] */
const DogCat: React.FC<Part> = ({area, u, since, go}) => {
  const [w, e] = cutAt(area, 129), dog = outline(w, 'dog', undefined, 0.05), cat = outline(e, 'cat', undefined, 0.05), all = outline(area, 'aus', undefined, 0.05);
  const isDog = go(0, -0.1, 0.35, 'soft'), isCat = go(1, -0.1, 0.35, 'soft'), rage = go(2, 0, 0.4, 'soft'), t = since(3);
  // They meet every 0.6 s, once exactly on the word.
  const beat = Math.abs(Math.sin((t / 0.6) * Math.PI)), apart = rage * (0.35 + 1.9 * beat), last = ((t % 0.6) + 0.6) % 0.6, k = go(2, 0.1, 0.3, 'soft');
  const dogGo = `translate(${-apart} ${-0.8 * rage * beat}) ${turn(-6 * rage * beat, m(121, -30))}`, catGo = `translate(${apart} ${-1.1 * rage * beat}) ${turn(7 * rage * beat, m(141, -30))}`;
  const [dx, dy] = m(120.6, -23.4), [cx, cy] = m(139.8, -21.3), open = rage * (0.5 + 0.5 * beat);
  return <>
    <defs>
      <linearGradient id="sh-dog" gradientUnits="userSpaceOnUse" x1={114} y1={12} x2={129} y2={38}><stop offset="0" stopColor="#e39a4c" /><stop offset="1" stopColor="#a85e23" /></linearGradient>
      <linearGradient id="sh-cat" gradientUnits="userSpaceOnUse" x1={130} y1={12} x2={152} y2={42}><stop offset="0" stopColor="#aab6cf" /><stop offset="1" stopColor="#5f6d8c" /></linearGradient>
    </defs>
    <Gap d={all} id="sh-g5" u={u} on={rage} />
    {isDog > 0 ? <g opacity={isDog} transform={dogGo}>
      <Body d={dog} id="sh-dogc" fill="url(#sh-dog)" u={u}>
        <path d={M([122.6, -13], [129.5, -13], [129.5, -21], [126.2, -20.6], [124, -17.6]) + 'Z'} fill="#7d431a" />
        <path d={M([112, -25], [117.5, -25.8], [119.5, -29], [114, -31]) + 'Z'} fill="#f6d3a0" opacity={0.85} />
        <path d={M([113, -31.4], [121, -30.6], [130, -29.6])} fill="none" stroke="#d8261c" strokeWidth={1.5} />
      </Body>
      <circle cx={m(123, -30.3)[0]} cy={m(123, -30.3)[1] + 1.2} r={0.95} fill="#ffd23c" stroke={INK} strokeWidth={0.25} />
      <ellipse cx={m(114.7, -23)[0]} cy={m(114.7, -23)[1]} rx={1.35} ry={1.05} fill="#1c1210" /><ellipse cx={114.3} cy={m(114.7, -23)[1] - 0.35} rx={0.35} ry={0.22} fill="#fff" opacity={0.8} />
      <path d={`M114.6 ${m(0, -25.6)[1]}Q117 ${m(0, -25.6)[1] + 1.6 + open} 120.4 ${m(0, -26.4)[1]}Q117.4 ${m(0, -25.6)[1] + 1.8 + 4.4 * open} 114.6 ${m(0, -25.6)[1]}Z`} fill="#4a0d0d" stroke={INK} strokeWidth={0.38} strokeLinejoin="round" />
      {open > 0.1 ? <path d={`M115.6 ${m(0, -25.6)[1] + 0.8}l0.5 ${1.5 * open + 0.3}l0.6 ${-1.2 * open}ZM118.4 ${m(0, -25.6)[1] + 1.2}l0.45 ${1.5 * open + 0.2}l0.6 ${-1.4 * open}Z`} fill="#fff" /> : <path d={`M116.2 ${m(0, -25.6)[1] + 1.1}q-0.2 2.8 1 2.8t1 -2.4Z`} fill="#ff7d8a" stroke={INK} strokeWidth={0.25} />}
      <Eye at={[dx, dy]} r={1.45} look={[-0.6 + 1.3 * rage, 0]} /><Brow at={[dx, dy - 2.3 + 0.7 * rage]} w={3.1} tilt={-8 + 34 * rage} />
    </g> : null}
    {isCat > 0 ? <g opacity={isCat} transform={catGo}>
      <Body d={cat} id="sh-catc" fill="url(#sh-cat)" u={u}>
        <path d={M([132.6, -15.4], [134.6, -11.6], [136.4, -15.6]) + 'Z' + M([141.6, -16.4], [142.6, -11.2], [144.4, -16]) + 'Z'} fill="#f3a5b0" />
        {[-2, 0, 2].map((q) => <path key={q} d={`M${cx + q} ${m(0, -17.4)[1]}V${m(0, -19.4)[1] + (q ? 0 : 0.7)}`} stroke="#39435c" strokeWidth={0.75} strokeLinecap="round" />)}
        {[[-26.5, 153.5], [-29.5, 153.5]].map(([a, x], i) => <path key={i} d={M([x, a], [x - 4, a - 0.7])} stroke="#39435c" strokeWidth={0.8} strokeLinecap="round" />)}
        <ellipse cx={cx} cy={cy + 5.2} rx={4.4} ry={3} fill="#e8edf7" opacity={0.9} />
      </Body>
      <Eye at={[cx - 3.6, cy]} r={1.75} iris="#b7d83a" slit look={[-0.5 * rage, 0]} /><Eye at={[cx + 3.6, cy]} r={1.75} iris="#b7d83a" slit look={[-0.5 * rage, 0]} />
      <Brow at={[cx - 3.5, cy - 2.5 + 0.7 * rage]} w={3.4} tilt={28 * rage} /><Brow at={[cx + 3.5, cy - 2.5 + 0.7 * rage]} w={3.4} tilt={-28 * rage} />
      <path d={`M${cx - 0.9} ${cy + 3}h1.8l-0.9 1.1Z`} fill="#f07f92" stroke={INK} strokeWidth={0.28} strokeLinejoin="round" />
      <path d={`M${cx - 2} ${cy + 5}Q${cx - 1} ${cy + 5.9} ${cx} ${cy + 4.4}Q${cx + 1} ${cy + 5.9} ${cx + 2} ${cy + 5}${open > 0.05 ? `Q${cx} ${cy + 5.4 + 4.4 * open} ${cx - 2} ${cy + 5}Z` : ''}`} fill={open > 0.05 ? '#4a0d0d' : 'none'} stroke={INK} strokeWidth={0.38} strokeLinejoin="round" strokeLinecap="round" />
      {open > 0.1 ? <path d={`M${cx - 1.2} ${cy + 5.3}l0.35 ${1.5 * open}l0.4 ${-1.5 * open}ZM${cx + 0.45} ${cy + 5.3}l0.4 ${1.5 * open}l0.35 ${-1.5 * open}Z`} fill="#fff" /> : null}
      {[-1, 1].map((q) => [-0.9, 0, 0.9].map((r) => <line key={`${q}${r}`} x1={cx + q * 2.6} y1={cy + 4.2 + r * 0.5} x2={cx + q * 7.2} y2={cy + 4 + r * 1.7} stroke="#fff" strokeWidth={0.24} strokeLinecap="round" />))}
    </g> : null}
    {k > 0 && last < 0.3 && since(2) > 0.35 ? <Burst at={m(129, -24)} t={last / 0.3} r={Math.abs(t) < 0.35 ? 6.5 : 4.2} /> : null}
  </>;
};

/** China: a rooster that crows. The head is the north-east, the tail Xinjiang. marks: [rooster, crow] */
const Rooster: React.FC<Part> = ({area, u, since, go, t}) => {
  const d = outline(area, 'chn', (_, size) => size > 50, 0.07), on = go(0, -0.1, 0.4, 'soft'), grow = swell(Math.min(1, Math.max(0, since(0)) / 0.7));
  if (on <= 0) return null;
  const crow = since(1), up = go(1, -0.4, 0.45) * (1 - go(1, 1.2, 0.6)), call = go(1, 0, 0.12, 'soft') * (1 - go(1, 1.35, 0.4, 'soft')), pole = m(107, 22);
  const angle = -9 * up + 0.7 * Math.sin(t * 3) + 0.8 * call * Math.sin(crow * 38), gape = call * (0.75 + 0.25 * Math.sin(crow * 38));
  const [ex, ey] = m(126.4, 47.2), [bx, by] = m(133.6, 47.9), [wx, wy] = m(131, 44.6), [cx, cy] = m(123.2, 52.2);
  const plume = (tip: V, bend: V, from: V, col: string) => <g key={col} fill="none" strokeLinecap="round"><path d={`M${from[0]} ${from[1]}Q${bend[0]} ${bend[1]} ${tip[0]} ${tip[1]}`} stroke={INK} strokeWidth={4.1} /><path d={`M${from[0]} ${from[1]}Q${bend[0]} ${bend[1]} ${tip[0]} ${tip[1]}`} stroke={col} strokeWidth={3.1} /></g>;
  const leg = (x: number, lat: number) => { const y = m(0, lat)[1]; return ['#4a2a05', '#f7a823'].map((col, i) => <path key={col} d={`M${x} ${y - 1}V${y + 6.4}M${x - 2.4} ${y + 7.9}L${x} ${y + 6.4}L${x + 3} ${y + 7.7}M${x} ${y + 6.4}L${x + 0.4} ${y + 8.3}`} fill="none" stroke={col} strokeWidth={i ? 0.95 : 1.7} strokeLinecap="round" strokeLinejoin="round" />); };
  return <g opacity={on}>
    <Gap d={d} id="sh-g6" u={u} on={up * 0.5} land />
    {/* The call spreads from the beak in rings */}
    {call > 0 || (crow > 0 && crow < 3) ? [0, 1, 2, 3, 4].map((i) => { const q = (crow - i * 0.28) / 1.7; return q > 0 && q < 1 ? <circle key={i} cx={bx + 3} cy={by - 3} r={3 + 58 * q} fill="none" stroke="#ffd60a" strokeWidth={(9 - 5 * q) / u} opacity={(1 - q) * 0.75} /> : null; }) : null}
    <g transform={turn(angle, pole)}>
      <g transform={`translate(${m(84, 42)[0]} ${m(84, 42)[1]}) scale(${grow}) ${`rotate(${2.5 * Math.sin(t * 2.6)})`} translate(${-m(84, 42)[0]} ${-m(84, 42)[1]})`}>
        {plume([70, -46], [70, -55], m(83, 40), '#0f6e63')}{plume([69, -60], [74, -66], m(84, 42), '#c8321c')}{plume([72, -72], [81, -75], m(87, 43.5), '#1c8f7c')}{plume([80, -78], [90, -78], m(90, 44.5), '#e8a02a')}
      </g>
      <g transform={`translate(0 0)`}>{leg(102.5, 23)}{leg(114, 23.2)}</g>
      {/* Comb */}
      <g transform={`translate(${cx} ${cy}) rotate(12) scale(${grow})`}><path d="M-5.6 2.6Q-7.6 -2.6 -3.9 -2.2Q-3.6 -6.6 -0.2 -3.9Q1.6 -7.6 3.4 -3.2Q7 -4.6 5.6 0.4Q5.6 2.8 3.4 3.4Z" fill="#e6231a" stroke={INK} strokeWidth={0.8} strokeLinejoin="round" /></g>
      {/* Beak: two halves that open */}
      <g transform={`translate(${bx} ${by}) scale(${grow})`} stroke={INK} strokeWidth={0.7} strokeLinejoin="round">
        <path d="M-1.6 0.3L5 1.3L-1 3.4Z" fill="#e08a12" transform={`rotate(${30 * gape})`} />
        {gape > 0.05 ? <path d={`M-1 0.4L3 ${-1.2 * gape}L3 ${2.6 * gape + 0.8}Z`} fill="#7d0f16" stroke="none" /> : null}
        <path d="M-1.8 -2.6Q3.4 -2.2 6.2 1.2L-1.4 1.1Z" fill="#ffb52b" transform={`rotate(${-22 * gape})`} />
      </g>
      <g transform={`translate(${wx} ${wy}) rotate(${5 * Math.sin(t * 4) + 10 * gape}) scale(${grow})`}><path d="M-1.4 -0.6Q-3 4.2 -0.6 4.9Q1 5 1 2.6Q2.6 5.6 3.7 3.4Q4.4 1.4 1.6 -0.8Z" fill="#e6231a" stroke={INK} strokeWidth={0.6} strokeLinejoin="round" /></g>
      <defs>
        <linearGradient id="sh-cock" gradientUnits="userSpaceOnUse" x1={74} y1={-38} x2={131} y2={-52}><stop offset="0" stopColor="#0f6e63" /><stop offset="0.2" stopColor="#7c2a17" /><stop offset="0.5" stopColor="#c43a1c" /><stop offset="0.74" stopColor="#ef9a26" /><stop offset="1" stopColor="#ffc94a" /></linearGradient>
        <pattern id="sh-plumage" width={4.4} height={3.4} patternUnits="userSpaceOnUse"><path d="M0 0Q2.2 3.4 4.4 0M-2.2 1.7Q0 5.1 2.2 1.7Q4.4 5.1 6.6 1.7" fill="none" stroke="#3a0d04" strokeOpacity={0.38} strokeWidth={0.34} /></pattern>
      </defs>
      <Body d={d} id="sh-chn" fill="url(#sh-cock)" u={u}>
        <rect x={72} y={-66} width={66} height={50} fill="url(#sh-plumage)" />
        <path d="M90 -37.5Q98 -48.5 113.5 -42.5Q113 -33 103.5 -29.5Q101.5 -32.5 99 -29.8Q96.5 -33.5 94 -31.6Q92.5 -35.5 90 -37.5Z" fill="#8f2413" stroke={INK} strokeOpacity={0.7} strokeWidth={0.7} strokeLinejoin="round" />
        {[[109.5, 36.4, 95.5, 35], [109, 34, 98.5, 32], [107, 31.6, 102, 29.8]].map((q, i) => <path key={i} d={M([q[0], q[1]], [q[2], q[3]])} stroke="#ef9a26" strokeWidth={0.9} strokeLinecap="round" />)}
      </Body>
      <Eye at={[ex, ey]} r={1.75} look={[0.45, -0.5 * up]} lid={0.55 * (1 - go(1, -0.9, 0.25, 'soft')) * go(1, -2.2, 0.4, 'soft')} />
      <Brow at={[ex, ey - 2.7]} w={3.6} tilt={16 * up} />
    </g>
  </g>;
};


/**
 * A country leans over its `pole`. With `face` it bows by `degrees` and looks down; with a mark it stays in its flag, winds up and swings once on that word.
 */
const Lean: React.FC<Part> = ({area, u, go, t, el, left}) => {
  const d = outline(area, 'main', (_, size) => size > 50, 0.03), deg = el.degrees ?? 10, pole = m(...(el.pole ?? [0, 0]));
  if (!el.face) {
    const angle = deg * (-go(0, -0.45, 0.5) + 1.9 * go(0, 0.08, 0.34, 'soft') - 0.9 * go(0, 0.45, 0.6)), open = go(0, -0.45, 0.15, 'soft') * (1 - go(0, 1.05, 0.15, 'soft'));
    if (open <= 0) return null;
    return <>
      <Gap d={d} id="sh-g7" u={u} on={open} />
      {/* The same bands as the flag on the map: it covers the country's box, 7.8 degrees each */}
      <defs><linearGradient id="sh-ita" gradientUnits="userSpaceOnUse" x1={8.65} y1={0} x2={16.45} y2={0}><stop offset="0" stopColor="#008C45" /><stop offset="0" stopColor="#F4F9FF" /><stop offset="1" stopColor="#F4F9FF" /><stop offset="1" stopColor="#CD212A" /></linearGradient></defs>
      <g opacity={open} transform={turn(angle, pole)}><Body d={d} id="sh-lean" fill="url(#sh-ita)" u={u} shade={0.4} /></g>
    </>;
  }
  const still = 1 - Math.min(1, Math.max(0, 1 - left / 0.5)) ** 2, on = Math.min(1, t / 0.3), into = Math.min(1, t / 0.75), angle = (deg * into * into * (3 - 2 * into) + 0.9 * Math.sin(t * 3.4) * into) * still;
  const [x, y] = m(...el.face), blink = bump(((t % 1.9) - 1.5) / 0.22), grow = swell(Math.min(1, t / 0.45));
  return <>
    <Gap d={d} id="sh-g7" u={u} on={0.5 * on} land />
    <defs><linearGradient id="sh-bow" gradientUnits="userSpaceOnUse" x1={70} y1={-40} x2={90} y2={-10}><stop offset="0" stopColor="#ffb055" /><stop offset="0.5" stopColor="#ff7d1f" /><stop offset="1" stopColor="#d95200" /></linearGradient></defs>
    <g opacity={on} transform={turn(angle, pole)}>
      <Body d={d} id="sh-lean" fill="url(#sh-bow)" u={u} />
      <g transform={`translate(${x} ${y}) scale(${grow})`}>
        <Eye at={[-2.7, 0]} r={1.95} look={[0.5, 0.95]} lid={blink} /><Eye at={[2.7, 0]} r={1.95} look={[0.5, 0.95]} lid={blink} />
        <Brow at={[-2.9, -3.1]} w={3.4} tilt={-14} /><Brow at={[2.9, -3.1]} w={3.4} tilt={14} />
        <ellipse cx={0.4} cy={5} rx={1.6} ry={0.5 + 0.8 * Math.abs(Math.sin(t * 9)) * (t > 0.95 && t < 2.2 ? 1 : 0)} fill="#4a0d0d" stroke={INK} strokeWidth={0.32} />
      </g>
    </g>
  </>;
};

const LOOKS: Record<El['as'], React.FC<Part>> = {boot: Boot, chili: Chili, burning: Burning, boomerang: Boomerang, tear: Tear, dogcat: DogCat, rooster: Rooster, lean: Lean};
