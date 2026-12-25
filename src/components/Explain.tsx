import React, {useMemo} from 'react';
import {Img, random, staticFile} from 'remotion';
import {bearing, distanceKm, greatCircle, offset, slice} from '../core/geo.ts';
import {leaving, pop, ramp} from '../core/motion.ts';
import {C, H, MAP_FONT, SAFE, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import {Letters, halo, mapText} from './Lettering.tsx';
import {ICONS, type Ctx} from './Techniques.tsx';

/** Explainers that stand on real coordinates. k: size against the resting camera, tilt: turn of the map in degrees. */
type Of<T extends Element['type']> = Extract<Element, {type: T}>;
type OnMap = {k: number; tilt: number};

const Layer: React.FC<{opacity?: number; children: React.ReactNode}> = ({opacity, children}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity, overflow: 'visible'}}>{children}</svg>
);
const leave = ({frame, fps, to}: Ctx) => leaving(frame, to, fps);
const path = (pts: {x: number; y: number}[]) => `M${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`;
const Art: React.FC<{src?: string; icon?: keyof typeof ICONS; flip?: boolean}> = ({src, icon, flip}) => src
  ? <Img src={staticFile(`stickers/${src}`)} style={{width: '100%', height: '100%', objectFit: 'contain', transform: flip ? 'scaleX(-1)' : undefined}} />
  : <svg viewBox="-52 -52 104 104" style={{width: '100%', height: '100%', overflow: 'visible'}}>{ICONS[icon ?? 'person']}</svg>;

/** The distance line grows to the neighbour, then the empty disc sweeps round from it. */
export const Reach: React.FC<{el: Of<'reach'>; c: Ctx; end?: number} & OnMap> = ({el, c, k, end}) => {
  const s = c.fps / 60, color = el.color ?? C.cyan, km = el.to ? distanceKm(el.center, el.to) : el.km ?? 1000, start = el.to ? bearing(el.center, el.to) : 0;
  const line = ramp(c.frame, c.from, 30 * s, 'glide'), sweep = ramp(c.frame, c.from + 34 * s, 62 * s, 'glide');
  const o = c.at(el.center), n = Math.max(2, Math.ceil(96 * sweep));
  const rim = Array.from({length: n + 1}, (_, i) => c.at(offset(el.center, km, start + (i / n) * sweep * 2 * Math.PI))).filter((p) => p.visible);
  if (!o.visible) return null;
  const tip = c.at(offset(el.center, km * line, start)), full = c.at(offset(el.center, km, start));
  let angle = (Math.atan2(full.y - o.y, full.x - o.x) * 180) / Math.PI;
  if (angle > 90) angle -= 180; else if (angle < -90) angle += 180;
  const size = 62 * Math.min(1.5, k), rest = angle * (Math.PI / 180), mid = {x: (o.x + full.x) / 2 - Math.sin(rest) * size, y: (o.y + full.y) / 2 + Math.cos(rest) * size};
  return <>
    <Layer opacity={leave(c)}>
      <defs><pattern id="reach" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width={16} height={16} fill={color} opacity={0.13} /><rect width={5} height={16} fill="#fff" opacity={0.2} /></pattern></defs>
      {sweep > 0 ? <path d={`${path([...rim, ...(sweep < 1 ? [o] : [])])}Z`} fill="url(#reach)" stroke="#fff" strokeWidth={4} strokeOpacity={0.75} strokeLinejoin="round" /> : null}
      <line x1={o.x} y1={o.y} x2={tip.x} y2={tip.y} stroke={color} strokeWidth={9} strokeLinecap="round" style={{filter: `drop-shadow(0 0 10px ${color})`}} />
      <circle cx={o.x} cy={o.y} r={11} fill="#fff" style={{filter: `drop-shadow(0 0 12px ${color})`}} />
      {el.to && line > 0.95 ? <circle cx={full.x} cy={full.y} r={11} fill="#fff" style={{filter: `drop-shadow(0 0 12px ${C.danger}) drop-shadow(0 0 20px ${C.danger})`}} /> : null}
    </Layer>
    <div style={{position: 'absolute', left: mid.x, top: mid.y, ...mapText(size), color: C.yellowHot, transform: `translate(-50%,-50%) rotate(${angle}deg)`}}>
      <Letters text={el.text ?? `${Math.round(km).toLocaleString('en-US')} km`} frame={c.frame} from={c.from + 12 * s} s={s} to={end} />
    </div>
  </>;
};

export const Quake: React.FC<{el: Of<'quake'>; c: Ctx}> = ({el, c}) => {
  const km = el.km ?? 200, color = el.color ?? '#ff1f3d', t = (c.frame - c.from) / c.fps;
  return <Layer opacity={leave(c)}>{el.points.map((p, i) => {
    const q = c.at(p), edge = c.at(offset(p, km, Math.PI / 2)), r = Math.hypot(edge.x - q.x, edge.y - q.y);
    if (!q.visible) return null;
    return <g key={i} fill="none" stroke={color} style={{filter: `drop-shadow(0 0 10px ${color})`}}>
      {[0, 1, 2].map((n) => {
        // Each epicentre starts a little later; a new ring leaves it every 0.55 s.
        const age = t - i * 0.28 - n * 0.55, u = age < 0 ? -1 : (age % 1.65) / 1.65;
        return u < 0 ? null : <circle key={n} cx={q.x} cy={q.y} r={r * (1 - (1 - u) ** 2)} strokeWidth={14 * (1 - u) + 3} opacity={(1 - u) ** 0.7} />;
      })}
      <circle cx={q.x} cy={q.y} r={t > i * 0.28 ? 8 : 0} fill={color} stroke="none" />
    </g>;
  })}</Layer>;
};

export const Flows: React.FC<{el: Of<'flows'>; c: Ctx}> = ({el, c}) => {
  const v = c.at(el.via), s = c.fps / 60, t = (c.frame - c.from) / c.fps, color = el.color ?? '#fff';
  if (!v.visible) return null;
  return <Layer opacity={leave(c)}><g fill="none" stroke={color} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 6px rgba(255,255,255,.55))'}}>{el.points.map((p, i) => {
    const q = c.at(p);
    if (!q.visible) return null;
    const [dx, dy] = [v.x - q.x, v.y - q.y], bend = (random(`flow${i}`) * 0.3 + 0.12) * (i % 2 ? 1 : -1);
    const d = `M${q.x} ${q.y}C${q.x + dx * 0.3 - dy * bend} ${q.y + dy * 0.3 + dx * bend} ${q.x + dx * 0.72 - dy * bend * 0.8} ${q.y + dy * 0.72 + dx * bend * 0.8} ${v.x} ${v.y}`;
    const grow = ramp(c.frame, c.from + i * 3 * s, 54 * s, 'glide'), run = (t * 0.55 + random(`run${i}`)) % 1;
    return <g key={i}>
      <path d={d} pathLength={1} strokeWidth={3} opacity={0.6} strokeDasharray={`${grow} 2`} />
      {grow === 1 ? <path d={d} pathLength={1} strokeWidth={7} strokeDasharray="0.12 3" strokeDashoffset={-run * 1.12 + 0.12} /> : null}
    </g>;
  })}<circle cx={v.x} cy={v.y} r={12 * ramp(c.frame, c.from + 40 * s, 14 * s)} fill={color} /></g></Layer>;
};

export const Light: React.FC<{el: Of<'light'>; c: Ctx} & OnMap> = ({el, c, k}) => {
  const q = c.at(el.center), r = (el.radius ?? 300) * k;
  // While the place is still behind the globe there is no light yet, but it is already dark: otherwise the night would switch on in one frame.
  return <div style={{position: 'absolute', inset: 0, opacity: (el.strength ?? 0.62) * ramp(c.frame, c.from, c.fps * 0.4) * leave(c), background: !q.visible ? '#04090f' : `radial-gradient(circle at ${q.x}px ${q.y}px, transparent ${r * 0.55}px, #04090f ${r * 1.25}px)`}} />;
};

/** Rounds the corners of a course with way-points; it still passes through every point. */
const smooth = (p: LngLat[]): LngLat[] => p.length < 3 ? p : p.slice(0, -1).flatMap((b, i): LngLat[] => {
  const a = p[i - 1] ?? b, d = p[i + 1], e = p[i + 2] ?? d;
  return Array.from({length: 12}, (_, k) => { const t = k / 12; return [0, 1].map((x) => 0.5 * (2 * b[x] + (d[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * d[x] - e[x]) * t * t + (3 * b[x] - a[x] - 3 * d[x] + e[x]) * t ** 3)) as LngLat; });
}).concat([p.at(-1)!]);

export const Travel: React.FC<{el: Of<'travel'>; c: Ctx; go?: number} & OnMap> = ({el, c, k, go}) => {
  const line = useMemo(() => greatCircle(smooth(el.points)), [el.points]), s = c.fps / 60, done = ramp(c.frame, go ?? c.from + 8 * s, (el.duration ?? 2) * c.fps, 'glide');
  const past = slice(line, 0, Math.max(1e-4, done)), tip = c.at(past.at(-1) as LngLat), color = el.color ?? C.cyan, p = pop(c.frame, c.from, c.to, c.fps);
  const seen = past.map((x) => c.at(x as LngLat)).filter((x) => x.visible), w = (el.width ?? 190) * Math.min(1.6, k), t = (c.frame - c.from) / c.fps, moving = done > 0 && done < 1 ? 1 : 0.35;
  if (!tip.visible) return null;
  return <>
    <Layer opacity={leave(c)}>{seen.length > 1 ? <path d={path(seen)} fill="none" stroke={color} strokeWidth={7} strokeDasharray="20 15" style={{filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.6))'}} /> : null}</Layer>
    <div style={{position: 'absolute', left: tip.x, top: tip.y, width: w, height: w, opacity: p.opacity, transformOrigin: '50% 100%', filter: 'drop-shadow(0 10px 12px rgba(0,0,0,.45))',
      transform: `translate(-50%,-82%) scale(${p.scale}) rotate(${Math.sin(t * 5) * 4 * moving}deg)`}}>{el.text ? <div style={{...mapText(w), fontWeight: 900, color: C.yellowHot, textAlign: 'center'}}>{el.text}</div> : <Art src={el.src} icon={el.icon ?? 'ship'} flip={el.flip} />}</div>
  </>;
};

export const Network: React.FC<{el: Of<'network'>; c: Ctx; link: number} & OnMap> = ({el, c, k, link}) => {
  const q = c.at(el.center), s = c.fps / 60, n = el.names.length, r = (el.radius ?? 320) * k, color = el.color ?? '#fff', t = (c.frame - link) / c.fps;
  if (!q.visible) return null;
  const spots = el.names.map((_, i) => {
    const a = ((i + 0.5) / n) * 2 * Math.PI - Math.PI / 2, out = ramp(c.frame, c.from + i * 4 * s, 26 * s);
    return {x: q.x + Math.cos(a) * r * 0.92 * out, y: q.y + Math.sin(a) * r * out, out};
  });
  const pairs = spots.flatMap((a, i) => spots.slice(i + 1).map((b, j) => ({a, b, id: i * n + j})));
  return <>
    {c.frame > link ? <Layer opacity={leave(c)}><g stroke={color} strokeWidth={5} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${color}) drop-shadow(0 0 22px ${color})`}}>{pairs.map(({a, b, id}) => {
      const g = ramp(c.frame, link + random(`net${id}`) * 26 * s, 20 * s, 'glide');
      return g ? <line key={id} x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * g} y2={a.y + (b.y - a.y) * g} opacity={0.62 + 0.3 * Math.sin(t * 5 + id * 2)} /> : null;
    })}</g></Layer> : null}
    {spots.map((p, i) => <div key={i} style={{position: 'absolute', left: p.x, top: p.y, ...mapText(56 * Math.min(1.3, k)), fontWeight: 800, opacity: Math.min(1, p.out * 4) * leave(c),
      transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * p.out + Math.sin(Math.PI * p.out) * 0.5})`, ...(c.frame > link ? {textShadow: '0 0 8px #000, 0 0 18px #000, 0 0 30px rgba(0,0,0,.9)'} : {})}}>
      {el.names[i]}<div style={{height: 4, background: color, transform: `scaleX(${ramp(c.frame, c.from + (i * 4 + 22) * s, 14 * s)})`, transformOrigin: '0 0'}} />
    </div>)}
  </>;
};

/** Back row first, so the pile overlaps like a group of people. */
const pile = (n: number) => {
  const cols = Math.min(n, Math.max(3, Math.ceil(Math.sqrt(n * 1.8)))), rows = Math.ceil(n / cols);
  return Array.from({length: n}, (_, i) => { const row = Math.floor(i / cols), inRow = row === rows - 1 ? n - cols * (rows - 1) : cols; return {x: (i % cols) - (inRow - 1) / 2 + (row % 2 ? 0.25 : -0.25) * (rows > 1 ? 1 : 0), y: row - (rows - 1)}; });
};
export const Gather: React.FC<{el: Of<'gather'>; c: Ctx; end?: number} & OnMap> = ({el, c, k, end}) => {
  const q = c.at(el.center), s = c.fps / 60, n = Math.min(12, el.count), size = (el.size ?? 130) * Math.min(2, k), step = Math.min(8, 60 / n), out = leave(c);
  if (!q.visible) return null;
  const landed = Array.from({length: n}, (_, i) => c.from + (i * step + 14) * s), value = el.total === undefined ? null : Math.round(el.total * ramp(c.frame, landed[0], landed[n - 1] - landed[0] + 14 * s, 'out'));
  return <>
    {pile(n).map((p, i) => {
      const fall = ramp(c.frame, landed[i] - 14 * s, 14 * s, 'linear') ** 2, hit = c.frame - landed[i], squash = hit > 0 && hit < 12 * s ? Math.sin((hit / (12 * s)) * Math.PI) * 0.16 : 0;
      return fall ? <div key={i} style={{position: 'absolute', left: q.x + p.x * size * 0.62, top: q.y + p.y * size * 0.42 - (1 - fall) * 620, width: size, height: size, opacity: out * Math.min(1, fall * 5), transformOrigin: '50% 100%',
        transform: `translate(-50%,-90%) scale(${1 + squash},${1 - squash})`, filter: `drop-shadow(0 0 2px rgba(0,0,0,.9)) drop-shadow(0 4px 5px rgba(0,0,0,.45))${fall < 1 ? ` blur(${(1 - fall) * 2}px)` : ''}`}}><Art src={el.src} icon={el.icon} /></div> : null;
    })}
    {value !== null ? <div style={{position: 'absolute', left: q.x, top: q.y + size * 0.28, transform: 'translate(-50%,0) rotate(-3deg)', textAlign: 'center', opacity: out * ramp(c.frame, landed[0], 8 * s)}}>
      <div style={{...mapText(118 * Math.min(1.3, k)), fontWeight: 900, color: C.yellowHot, fontVariantNumeric: 'tabular-nums'}}>{value.toLocaleString('en-US')}</div>
      {el.sub ? <div style={mapText(52)}><Letters text={el.sub} frame={c.frame} from={landed[0]} s={s} to={end} /></div> : null}
    </div> : null}
  </>;
};

export const Sum: React.FC<{el: Of<'sum'>; c: Ctx} & OnMap> = ({el, c, k}) => {
  const q = el.center ? c.at(el.center) : {x: SAFE.cx, y: el.y ?? 700, visible: true}, s = c.fps / 60, n = el.icons.length, color = el.color ?? C.green;
  if (!q.visible) return null;
  // The whole row fits the safe width, however many reasons there are.
  const short = el.result.length <= 2, unit = Math.min(190, 866 / (n * 1.12 + (short ? 1.7 : 0.2))), at = (i: number) => pop(c.frame, c.from + i * 12 * s, c.to, c.fps);
  const result = <div style={{opacity: at(n).opacity, transform: `scale(${at(n).scale})`, display: 'flex', alignItems: 'center', gap: unit * 0.16, whiteSpace: 'nowrap', font: `900 ${short ? unit * 0.98 : 104}px/1 ${MAP_FONT}`, color: '#fff'}}>
    <span style={{fontSize: short ? unit * 0.6 : 84}}>=</span><span style={{textShadow: halo(color)}}>{el.result}</span></div>;
  return <div style={{position: 'absolute', left: q.x, top: q.y, transform: `translate(-50%,-50%) scale(${el.center ? Math.min(3, k) : 1}) rotate(-6deg)`, display: 'flex', flexDirection: short ? 'row' : 'column', alignItems: 'center', gap: unit * 0.16}}>
    <div style={{display: 'flex', gap: unit * 0.12}}>{el.icons.map((icon, i) => <div key={i} style={{width: unit, height: unit, borderRadius: '50%', background: '#0d2942', border: `${unit * 0.07}px solid ${C.danger}`, boxShadow: `0 0 ${unit * 0.16}px ${C.danger}, 0 8px 16px rgba(0,0,0,.4)`,
      opacity: at(i).opacity, transform: `scale(${at(i).scale})`}}><svg viewBox="-68 -68 136 136" style={{width: '100%', height: '100%'}}>{ICONS[icon]}</svg></div>)}</div>
    {result}
  </div>;
};

export const Spec: React.FC<{el: Of<'spec'>; c: Ctx; end?: number}> = ({el, c, end}) => {
  const q = c.at(el.center), s = c.fps / 60, dir = el.side === 'left' ? -1 : 1, color = el.color ?? C.cyan, arm = ramp(c.frame, c.from, 12 * s), bar = ramp(c.frame, c.from + 9 * s, 18 * s);
  if (!q.visible) return null;
  const x = q.x + dir * 62, y = q.y - 84, glow = `0.02em 0.035em 0.03em rgba(0,0,0,.75), 0 0 0.35em ${color}, 0 0 0.9em ${color}`;
  return <>
    <Layer opacity={leave(c)}><g stroke="#fff" fill="#fff" style={{filter: `drop-shadow(0 0 7px ${color})`}}><line x1={q.x} y1={q.y} x2={q.x + (x - q.x) * arm} y2={q.y + (y - q.y) * arm} strokeWidth={4} strokeLinecap="round" /><circle cx={q.x} cy={q.y} r={8 * arm} /></g></Layer>
    <div style={{position: 'absolute', left: x, top: y, transform: dir < 0 ? 'translateX(-100%)' : undefined}}>
      <div style={{position: 'absolute', bottom: '100%', [dir < 0 ? 'right' : 'left']: 14, paddingBottom: 6}}><div style={{...mapText(46), textShadow: glow}}><Letters text={el.text} frame={c.frame} from={c.from + 14 * s} s={s} to={end} /></div></div>
      <div style={{height: 4, background: '#fff', boxShadow: `0 0 12px ${color}`, opacity: leave(c), transform: `scaleX(${bar})`, transformOrigin: dir < 0 ? '100% 0' : '0 0'}} />
      {/* Keeps the line as long as the name above it. */}
      <div style={{...mapText(46), height: 0, overflow: 'hidden', padding: '0 14px'}}>{el.text}</div>
      <div style={{padding: '10px 14px 0', textAlign: dir < 0 ? 'right' : 'left'}}>
        <div style={{...mapText(80), color: C.yellowHot}}><Letters text={el.value} frame={c.frame} from={c.from + 24 * s} s={s} to={end} /></div>
        {el.sub ? <div style={mapText(44)}><Letters text={el.sub} frame={c.frame} from={c.from + 34 * s} s={s} to={end} /></div> : null}
      </div>
    </div>
  </>;
};

const PARTS = 12;
export const Bridge: React.FC<{el: Of<'bridge'>; c: Ctx; fall: number}> = ({el, c, fall}) => {
  const a = c.at(el.from), b = c.at(el.to), s = c.fps / 60, len = Math.hypot(b.x - a.x, b.y - a.y), angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, h = Math.max(5, Math.min(20, len * 0.05));
  if (!a.visible || !b.visible) return null;
  const grow = ramp(c.frame, c.from, 34 * s, 'glide'), part = len / PARTS, age = (c.frame - fall) / c.fps, ask = ramp(c.frame, c.from + 22 * s, 16 * s) * (1 - ramp(c.frame, fall, 10 * s));
  return <><Layer opacity={leave(c)}><g transform={`translate(${a.x} ${a.y}) rotate(${angle})`}>
    {Array.from({length: PARTS}, (_, i) => {
      // Built from both shores to the middle; breaks from the middle to the shores.
      const far = Math.abs(i - (PARTS - 1) / 2) / (PARTS / 2), here = ramp(grow, 0.9 - far * 0.9, 0.1, 'linear'), u = Math.max(0, age - far * 0.45), drop = Math.min(1, u / 0.8);
      const dx = (random(`dx${i}`) - 0.5) * 90 * drop, dy = (random(`dy${i}`) - 0.5) * 130 * drop, tower = i % 3 === 1;
      return here && drop < 1 ? <g key={i} opacity={here * (1 - drop ** 2)} transform={`translate(${(i + 0.5) * part + dx} ${dy}) rotate(${(random(`r${i}`) - 0.5) * 160 * drop}) scale(${1 - drop * 0.6})`} style={{filter: 'drop-shadow(3px 6px 3px rgba(0,0,0,.6))'}}>
        <rect x={-part / 2 - 0.5} y={-h} width={part + 1} height={h * 2} fill="#8d949b" /><rect x={-part / 2 - 0.5} y={-h * 0.62} width={part + 1} height={h * 1.24} fill="#53595f" /><path d={`M${-part / 2} 0H${part / 2}`} stroke="#f4e9b8" strokeWidth={Math.max(1.5, h * 0.12)} strokeDasharray={`${part * 0.2} ${part * 0.13}`} />
        {tower ? <path d={`M0 ${-h * 2.1}V${h * 2.1}`} stroke="#e8ebee" strokeWidth={h * 0.6} strokeLinecap="round" /> : null}
      </g> : null;
    })}
    {age > 0 ? Array.from({length: 16}, (_, i) => {
      const far = Math.abs(i - 7.5) / 8, u = (age - far * 0.45) / 1.5;
      return u > 0 && u < 1 ? <circle key={i} cx={((i + 0.5) / 16) * len + (random(`px${i}`) - 0.5) * 40} cy={(random(`py${i}`) - 0.5) * 60 * u} r={h * (1.4 + 4 * Math.sqrt(u))} fill="#dfe6ea" opacity={0.55 * (1 - u)} style={{filter: 'blur(9px)'}} /> : null;
    }) : null}
  </g></Layer>
    {el.question && ask ? <div style={{position: 'absolute', left: (a.x + b.x) / 2, top: (a.y + b.y) / 2 - 130, font: `900 190px/1 ${MAP_FONT}`, color: '#fff', textShadow: halo(C.cyan), opacity: leave(c), transform: `translate(-50%,-50%) scale(${ask}) rotate(${Math.sin(((c.frame - c.from) / c.fps) * 3) * 5}deg)`}}>?</div> : null}
  </>;
};

export const PhotoPin: React.FC<{el: Of<'footage'>; c: Ctx}> = ({el, c}) => {
  const q = el.center ? c.at(el.center) : {x: el.x ?? SAFE.cx, y: el.y ?? 800, visible: true}, p = pop(c.frame, c.from, c.to, c.fps), w = el.width ?? 300, drop = 1 - ramp(c.frame, c.from, c.fps / 5);
  if (!q.visible) return null;
  return <div style={{position: 'absolute', left: q.x, top: q.y - drop * 90, width: w, height: w * 1.2, opacity: p.opacity, transformOrigin: '50% 100%', transform: `translate(-50%,-100%) scale(${p.scale})`, filter: 'drop-shadow(0 12px 12px rgba(0,0,0,.5))'}}>
    <div style={{position: 'absolute', left: '50%', bottom: w * 0.035, width: w * 0.5, height: w * 0.5, background: '#fff', transform: 'translate(-50%,-21%) rotate(45deg)', transformOrigin: '50% 50%'}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: w, borderRadius: '50%', overflow: 'hidden', border: `${w * 0.035}px solid #fff`, boxSizing: 'border-box'}}><Img src={staticFile(`footage/${el.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>
  </div>;
};
