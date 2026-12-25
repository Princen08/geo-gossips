import React from 'react';
import {Img, OffthreadVideo, random, staticFile} from 'remotion';
import {leaving, pop, ramp} from '../core/motion.ts';
import {C, FONT, H, MAP_FONT, SAFE, W, textShadow} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';

export type Ctx = {frame: number; fps: number; from: number; to: number; at: (c: LngLat) => {x: number; y: number; visible: boolean}};
type Of<T extends Element['type']> = Extract<Element, {type: T}>;

const Layer: React.FC<{opacity?: number; children: React.ReactNode}> = ({opacity, children}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity, overflow: 'visible'}}>{children}</svg>
);
const leave = ({frame, fps, to}: Ctx) => leaving(frame, to, fps);

/** Vector icons, 100x100, centred on 0,0. */
export const ICONS: Record<string, React.ReactNode> = {
  warning: <><path d="M0-42L46 38H-46Z" fill={C.yellow} stroke="#fff" strokeWidth={7} strokeLinejoin="round" /><path d="M0-14V12M0 25V26" stroke="#111" strokeWidth={9} strokeLinecap="round" /></>,
  ban: <><circle r={40} fill="#fff" /><circle r={36} fill="none" stroke={C.danger} strokeWidth={13} /><path d="M-25-25L25 25" stroke={C.danger} strokeWidth={13} /></>,
  hazard: <><path d="M0 48C-12 24-34 10-34-14A34 34 0 1 1 34-14C34 10 12 24 0 48Z" fill={C.danger} stroke="#fff" strokeWidth={7} /><path d="M0-30V-10M0 3V4" stroke="#fff" strokeWidth={10} strokeLinecap="round" /></>,
  plane: <path d="M0-46C7-46 8-30 8-18L44 8V18L8 8V28L20 38V45L0 39L-20 45V38L-8 28V8L-44 18V8L-8-18C-8-30-7-46 0-46Z" fill="#fff" stroke="#0A0E14" strokeWidth={4} />,
  ship: <><path d="M-42 8H42L28 36H-28Z" fill="#fff" /><path d="M-22 4V-14H22V4M-6-18V-36H8V-18" fill="#fff" stroke="#0A0E14" strokeWidth={3} /></>,
  question: <text y={34} textAnchor="middle" style={{font: `900 104px ${MAP_FONT}`}} fill={C.yellowHot}>?</text>,
  stop: <><path d="M-18-44H18L44-18V18L18 44H-18L-44 18V-18Z" fill={C.danger} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
    <path d="M-15-12V8M-5-22V4M5-22V4M15-14V8" stroke="#fff" strokeWidth={8} strokeLinecap="round" /><path d="M-19 4H19V10Q17 28 0 28Q-12 28-24 10Z" fill="#fff" /></>,
  cross: <><circle r={42} fill={C.danger} stroke="#fff" strokeWidth={5} /><path d="M-16-16L16 16M16-16L-16 16" stroke="#fff" strokeWidth={10} strokeLinecap="round" /></>,
  depth: <><path d="M-44-22Q-33-32-22-22T0-22T22-22T44-22" fill="none" stroke="#7fd4ff" strokeWidth={8} strokeLinecap="round" /><path d="M0-6V34M-15 20L0 37L15 20" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></>,
  wind: <path d="M-42-14H14A13 13 0 1 0 2-28M-42 4H30A14 14 0 1 1 17 20M-42 22H-4A11 11 0 1 1-14 34" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />,
  quake: <path d="M-46 0H-28L-18-20L-6 34L6-38L16 18L24 0H46" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />,
  money: <text y={36} textAnchor="middle" style={{font: `900 104px ${MAP_FONT}`}} fill="#fff">$</text>,
  swords: <>{[1, -1].map((d) => <g key={d} transform={`scale(${d} 1) rotate(45)`}><path d="M-6 18V-40L0-50L6-40V18Z" fill="#fff" stroke="#0A0E14" strokeWidth={3} /><path d="M-18 18H18" stroke="#d9dee3" strokeWidth={8} strokeLinecap="round" /><path d="M0 22V40" stroke="#8a6a48" strokeWidth={9} strokeLinecap="round" /></g>)}</>,
  house: <path d="M0-42L44-4H32V38H9V12H-9V38H-32V-4H-44Z" fill="#fff" stroke="#0A0E14" strokeWidth={3} strokeLinejoin="round" />,
  person: <><circle cy={-26} r={15} fill="#fff" /><path d="M-24 40V10A24 20 0 0 1 24 10V40Z" fill="#fff" /></>,
};

/** SWARM_HOOK: identical threats circle a place, straight arrows point inwards. */
export const Swarm: React.FC<{el: Of<'swarm'>; c: Ctx}> = ({el, c}) => {
  const q = c.at(el.center), n = el.count ?? 7, r = el.radius ?? 330, s = c.fps / 60;
  if (!q.visible) return null;
  return <Layer opacity={leave(c)}>{Array.from({length: n}, (_, i) => {
    const p = pop(c.frame, c.from + i * 3 * s, c.to, c.fps);
    const a = (i / n) * 2 * Math.PI + ((c.frame - c.from) / c.fps) * 0.35;
    const [x, y] = [Math.cos(a), Math.sin(a) * 0.86];
    const arrow = ramp(c.frame, c.from + (18 + i * 2) * s, 24 * s), r0 = r - 62, r1 = r0 - 88 * arrow;
    return <g key={i}>
      <line x1={q.x + x * r0} y1={q.y + y * r0} x2={q.x + x * r1} y2={q.y + y * r1} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      {arrow > 0.05 ? <path d="M15 0L-8-11V11Z" fill="#fff" transform={`translate(${q.x + x * r1} ${q.y + y * r1}) rotate(${(Math.atan2(-y, -x) * 180) / Math.PI})`} /> : null}
      <g transform={`translate(${q.x + x * r} ${q.y + y * r}) scale(${p.scale * 0.92})`} style={{filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.45))'}}>{ICONS[el.icon ?? 'warning']}</g>
    </g>;
  })}</Layer>;
};

/** HAZARD_PINS_FLOW: icons dropped on real coordinates. */
export const Icons: React.FC<{el: Of<'icons'>; c: Ctx}> = ({el, c}) => (
  <Layer>{el.points.map((g, i) => {
    const q = c.at(g), start = c.from + (i * 5 * c.fps) / 60, p = pop(c.frame, start, c.to, c.fps);
    const drop = 1 - ramp(c.frame, start, c.fps / 5);
    return q.visible ? <g key={i} opacity={p.opacity} transform={`translate(${q.x} ${q.y - 44 - drop * 60}) scale(${p.scale * (el.size ?? 1)})`}
      style={{filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.45))'}}>{ICONS[el.icon]}</g> : null;
  })}</Layer>
);

/** LASER_STARBURST: a beam joins two places, then a flash. */
export const Laser: React.FC<{el: Of<'laser'>; c: Ctx}> = ({el, c}) => {
  const a = c.at(el.from), b = c.at(el.to), s = c.fps / 60, k = ramp(c.frame, c.from, 20 * s), color = el.color ?? '#FF2BD6';
  const [x, y] = [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k];
  const burst = ramp(c.frame, c.from + 20 * s, 22 * s);
  return <Layer opacity={leave(c)}>
    <line x1={a.x} y1={a.y} x2={x} y2={y} stroke={color} strokeWidth={16} strokeLinecap="round" opacity={0.75} style={{filter: `drop-shadow(0 0 16px ${color}) drop-shadow(0 0 34px ${color})`}} />
    <line x1={a.x} y1={a.y} x2={x} y2={y} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    {burst > 0 && burst < 1 ? <g transform={`translate(${b.x} ${b.y})`} opacity={1 - burst}>
      <circle r={30 + 190 * burst} fill="#fff" opacity={0.55} />
      {Array.from({length: 16}, (_, i) => <line key={i} x1={70 + 160 * burst} x2={130 + 330 * burst} stroke="#fff" strokeWidth={6} strokeDasharray="16 12" transform={`rotate(${i * 22.5})`} />)}
    </g> : null}
  </Layer>;
};

/** HEX_VIDEO_LEAD / TRACKED_REALITY_REVEAL: real footage or a photo, in a frame or full screen. */
export const Footage: React.FC<{el: Of<'footage'>; c: Ctx}> = ({el, c}) => {
  const src = staticFile(`footage/${el.src}`), video = /\.(mp4|mov|webm)$/i.test(el.src);
  const fill: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover'};
  const media = video ? <OffthreadVideo muted src={src} style={fill} /> : <Img src={src} style={fill} />;
  if (el.shape === 'full') {
    const inn = ramp(c.frame, c.from, c.fps * 0.35, 'soft');
    return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: inn * leave(c)}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1.16 - 0.08 * ramp(c.frame, c.from, c.fps * 0.9) + ((c.frame - c.from) / c.fps) * 0.012})`}}>{media}</div>
    </div>;
  }
  const p = pop(c.frame, c.from, c.to, c.fps), w = el.width ?? 560, hex = el.shape !== 'card', h = hex ? w * 0.92 : w * 0.75;
  const clip = hex ? 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)' : 'inset(0 round 18px)';
  const q = el.center ? c.at(el.center) : {x: el.x ?? SAFE.cx, y: el.y ?? 720};
  const tied = el.center && (el.dx !== undefined || el.dy !== undefined), x = q.x + (tied ? el.dx ?? 0 : 0), y = q.y + (tied ? el.dy ?? -420 : 0), stem = ramp(c.frame, c.from, c.fps / 4);
  return <>{tied ? <Layer opacity={leave(c)}>
    <line x1={q.x} y1={q.y} x2={q.x + (x - q.x) * stem} y2={q.y + (y - q.y) * stem} stroke="#fff" strokeWidth={5} style={{filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.6))'}} /><circle cx={q.x} cy={q.y} r={11 * Math.min(1, stem * 2)} fill={C.yellowHot} stroke="#fff" strokeWidth={4} />
  </Layer> : null}<div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `translate(-50%,-50%) scale(${p.scale})`, opacity: p.opacity, filter: 'drop-shadow(0 10px 22px rgba(0,0,0,.5))'}}>
    <div style={{position: 'absolute', inset: 0, background: '#fff', clipPath: clip}} />
    <div style={{position: 'absolute', inset: 8, clipPath: clip, overflow: 'hidden'}}>{media}</div>
  </div></>;
};

/** A document on the table: slides in, the view glides from passage to passage, a marker swipes on the word. */
export const Page: React.FC<{el: Of<'page'>; c: Ctx; cues: {views: number[]; marks: number[]}}> = ({el, c, cues}) => {
  const s = c.fps / 60, views = el.views?.length ? el.views : [{x: 0.5, y: 0.3, zoom: 0.92}];
  let {x, y, zoom} = views[0];
  views.slice(1).forEach((v, i) => {
    const k = ramp(c.frame, cues.views[i + 1], 42 * s);
    x += (v.x - x) * k; y += (v.y - y) * k; zoom *= (v.zoom / zoom) ** k;
  });
  const inn = ramp(c.frame, c.from, 30 * s), t = (c.frame - c.from) / c.fps;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#1a4d86', opacity: ramp(c.frame, c.from, 20 * s, 'soft') * leave(c), perspective: 2600}}>
    <div style={{position: 'absolute', left: SAFE.cx, top: H * 0.4 + (1 - inn) * H * 0.68, width: Math.min(W, 1240), transformOrigin: `${x * 100}% ${y * 100}%`,
      transform: `translate(${-x * 100}%,${-y * 100}%) rotateX(16deg) rotateZ(${-3 + t * 0.35}deg) scale(${zoom * (1 + t * 0.008)})`, boxShadow: '0 30px 70px rgba(0,0,0,.5)'}}>
      <Img src={staticFile(`footage/${el.src}`)} style={{width: '100%', display: 'block'}} />
      {el.marks?.map(({box: [l, top, w, h]}, i) => <div key={i} style={{position: 'absolute', left: `${l * 100}%`, top: `${top * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`,
        background: '#FFC21A', mixBlendMode: 'multiply', transformOrigin: '0 50%', transform: `scaleX(${ramp(c.frame, cues.marks[i], 24 * s)})`, clipPath: 'polygon(0 8%, 99% 0, 100% 90%, 1% 100%)'}} />)}
    </div>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(transparent 58%, rgba(6,12,20,.72) 69%, rgba(6,12,20,.82)), radial-gradient(ellipse at 50% 36%, transparent 45%, rgba(0,0,0,.45))'}} />
  </div>;
};

/** FLAG_SKIT_BEAT: a flag with eyes and stick arms, for 2-3 s of comedy. */
export const FlagBuddy: React.FC<{el: Of<'flagBuddy'>; c: Ctx}> = ({el, c}) => {
  const p = pop(c.frame, c.from, c.to, c.fps), t = (c.frame - c.from) / c.fps, w = el.width ?? 300;
  const q = el.center ? c.at(el.center) : {x: el.x ?? SAFE.cx, y: el.y ?? 800};
  const mood = el.mood ?? 'happy', dance = mood === 'dancing', cry = mood === 'crying', step = t * 8.5;
  const wave = Math.sin(t * 9) * (dance ? 26 : 16), blink = t % 1.7 > 1.6 ? 0.1 : 1;
  const mouth = {happy: 'M-22 0Q0 24 22 0', dancing: 'M-26 -4Q0 34 26 -4Z', angry: 'M-22 14Q0 -8 22 14', crying: 'M-24 18Q0 -12 24 18Q0 6 -24 18Z', shocked: 'M-10 6A10 13 0 1 0 10 6A10 13 0 1 0 -10 6'}[mood];
  // A dancer hops twice per swing and leans from side to side; a crying flag sobs.
  const move = dance ? `translate(${Math.sin(step / 2) * 26}px,${-22 * Math.sin(step / 2) ** 2 * 1.6}px) rotate(${Math.sin(step / 2) * 11}deg)` : cry ? `translateY(${Math.sin(t * 13) * 4}px) rotate(${Math.sin(t * 2.4) * 2}deg)` : `translateY(${Math.sin(t * 6) * 7}px) rotate(${Math.sin(t * 3) * 3}deg)`;
  const kick = dance ? Math.sin(step / 2) * 26 : 0;
  return <div style={{position: 'absolute', left: q.x, top: q.y, transform: `translate(-50%,-50%) scale(${p.scale}) ${move}`, opacity: p.opacity}}>
    <Img src={staticFile(`flags/${el.iso2.toLowerCase()}.svg`)} style={{width: w, display: 'block', outline: '5px solid #fff', boxShadow: '0 12px 26px rgba(0,0,0,.5)'}} />
    <svg viewBox="-150 -100 300 200" style={{position: 'absolute', left: 0, top: '50%', width: w, transform: 'translateY(-50%)', overflow: 'visible'}}>
      {([['#0A0E14', 17], ['#fff', 9]] as const).map(([color, width]) => <g key={color} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none">
        {dance ? <><path d={`M-150 10Q-196 ${-20 + wave} -190 ${-76 + wave}`} /><path d={`M150 10Q196 ${-20 - wave} 190 ${-76 - wave}`} /></>
          : cry ? <><path d="M-150 20Q-196 44 -178 78" /><path d="M150 20Q196 44 178 78" /></>
          : <><path d={`M-150 20Q-190 40 -196 ${10 - wave}`} /><path d={`M150 20Q190 ${mood === 'angry' ? 40 : 10} 204 ${-24 + wave}`} /></>}
        <path d={`M-50 104L${-50 + kick} 150M50 104L${50 + kick} 150`} />
      </g>)}
      {cry ? [-42, 42].map((x) => <g key={x} fill="#5cc8ff" stroke="#0A0E14" strokeWidth={3}>
        <path d={`M${x - 12} 6Q${x - 20} 60 ${x + (x < 0 ? -26 : 2)} 116H${x + (x < 0 ? -2 : 26)}Q${x + 20} 60 ${x + 12} 6Z`} />
        {[0, 1, 2].map((i) => { const k = (t * 1.5 + i / 3) % 1; return <ellipse key={i} cx={x + (x < 0 ? -14 - 46 * k : 14 + 46 * k)} cy={112 - 70 * k + 150 * k * k} rx={7} ry={10} opacity={Math.min(1, 6 * k, 4 * (1 - k))} />; })}
      </g>) : null}
      {[-42, 42].map((x) => <g key={x} transform={`translate(${x} -18) scale(1 ${blink})`}><ellipse rx={29} ry={34} fill="#fff" stroke="#0A0E14" strokeWidth={5} /><circle cx={cry ? 0 : Math.sin(t * 2) * 8} cy={cry ? 12 : 4} r={13} fill="#0A0E14" /></g>)}
      {mood === 'angry' ? <path d="M-74-66L-18-48M74-66L18-48" stroke="#0A0E14" strokeWidth={10} strokeLinecap="round" /> : null}
      {cry ? <path d="M-76-50L-20-70M76-50L20-70" stroke="#0A0E14" strokeWidth={10} strokeLinecap="round" /> : null}
      <path d={mouth} transform="translate(0 42)" fill={mood === 'shocked' || dance || cry ? '#0A0E14' : 'none'} stroke="#0A0E14" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      {dance ? [0, 1, 2, 3].map((i) => { const k = (t * 0.8 + i / 4) % 1, side = i % 2 ? 1 : -1; return <g key={i} opacity={Math.min(1, 5 * k, 3 * (1 - k))} transform={`translate(${side * (150 + 34 * Math.sin(k * 5 + i))} ${-60 - 130 * k}) rotate(${side * 14}) scale(1.15)`}>
        <path d="M-6 18V-26L20 -33V10" fill="none" stroke="#0A0E14" strokeWidth={13} strokeLinejoin="round" /><path d="M-6 18V-26L20 -33V10" fill="none" stroke="#FFF200" strokeWidth={7} strokeLinejoin="round" />
        <ellipse cx={-14} cy={19} rx={11} ry={8} fill="#FFF200" stroke="#0A0E14" strokeWidth={3} /><ellipse cx={12} cy={11} rx={11} ry={8} fill="#FFF200" stroke="#0A0E14" strokeWidth={3} /></g>; }) : null}
    </svg>
  </div>;
};

/** A place circled by hand: two loose ellipses, drawn one after the other. */
export const Ring: React.FC<{el: Of<'ring'>; c: Ctx; k: number; tilt: number}> = ({el, c, k, tilt}) => {
  const q = c.at(el.center), s = c.fps / 60, rx = (el.width / 2) * k, ry = (el.height / 2) * k;
  if (!q.visible) return null;
  return <Layer opacity={leave(c)}>{[[1, 1, 0, 0], [1.05, 0.93, -3, 14]].map(([a, b, turn, wait], i) => {
    const p = ramp(c.frame, c.from + wait * s, 30 * s, 'glide');
    return p > 0 ? <path key={i} pathLength={1} strokeDasharray={`${p * 0.97} 2`} fill="none" stroke={el.color ?? C.yellowHot} strokeWidth={i ? 6 : 9} strokeLinecap="round"
      d={`M${rx * a * 0.5} ${-ry * b * 0.87}A${rx * a} ${ry * b} 0 1 0 ${rx * a * 0.52} ${-ry * b * 0.854}`} transform={`translate(${q.x} ${q.y}) rotate(${(el.rotate ?? 0) + turn + tilt})`}
      style={{filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.5))'}} /> : null;
  })}</Layer>;
};

/** Blueprint table: the reference puts animals, objects and comparisons here, never a map. */
export const Board: React.FC<{c: Ctx}> = ({c}) => {
  const t = (c.frame - c.from) / c.fps, zoom = 1.06 + t * 0.012;
  const line = (gap: number, w: number, a: number) => `repeating-linear-gradient(0deg,rgba(255,255,255,${a}) 0 ${w}px,transparent ${w}px ${gap}px),repeating-linear-gradient(90deg,rgba(255,255,255,${a}) 0 ${w}px,transparent ${w}px ${gap}px)`;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: ramp(c.frame, c.from, c.fps / 3, 'soft') * leave(c)}}>
    <div style={{position: 'absolute', inset: -80, transform: `scale(${zoom}) rotate(${-1.5 + t * 0.4}deg)`, background: `${line(176, 3, 0.16)},${line(44, 1, 0.07)},radial-gradient(circle at 46% 42%,#1f6fb4,#0f5492 45%,#0b3563)`}} />
  </div>;
};

/** Speech bubble; the tail tip sits on the given point. */
export const Bubble: React.FC<{el: Of<'bubble'>; c: Ctx}> = ({el, c}) => {
  const q = el.center ? c.at(el.center) : {x: el.x ?? SAFE.cx, y: el.y ?? 700, visible: true}, p = pop(c.frame, c.from, c.to, c.fps);
  if (!q.visible) return null;
  const x = Math.min(SAFE.right - 230, Math.max(SAFE.left + 170, q.x + 60));
  return <>
    <Layer opacity={p.opacity}><path d={`M${x - 70} ${q.y - 110}L${q.x} ${q.y}L${x + 10} ${q.y - 110}Z`} fill="#f1efe9" transform={`translate(${q.x} ${q.y}) scale(${p.scale}) translate(${-q.x} ${-q.y})`} /></Layer>
    <div style={{position: 'absolute', left: x, top: q.y - 90, transform: `translate(-50%,-100%) scale(${p.scale}) rotate(-2deg)`, transformOrigin: '40% 130%', opacity: p.opacity, background: '#f1efe9', color: '#111',
      borderRadius: 70, padding: '34px 48px', font: `800 ${el.size ?? 68}px/1.08 ${MAP_FONT}`, textAlign: 'center', whiteSpace: 'pre', boxShadow: '0 12px 26px rgba(0,0,0,.4)'}}>{el.text}</div>
  </>;
};

/** WEATHER_TERRAIN_VFX: wind along a real path, falling snow or rain, or a storm vortex. */
export const Weather: React.FC<{el: Of<'weather'>; c: Ctx}> = ({el, c}) => {
  const t = (c.frame - c.from) / c.fps, on = ramp(c.frame, c.from, c.fps * 0.4) * leave(c);
  if (el.kind === 'wind') {
    const pts = (el.path ?? []).map(c.at);
    if (pts.length < 2 || pts.some((p) => !p.visible)) return null;
    const color = el.color ?? C.cyan;
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join('');
    const [a, b] = [pts[0], pts.at(-1)!], len = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
    return <Layer opacity={on}>{Array.from({length: 7}, (_, i) => {
      const o = (i - 3) * 26;
      return <path key={i} d={d} transform={`translate(${nx * o} ${ny * o})`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.85 - Math.abs(i - 3) * 0.12}
        strokeDasharray="70 130" strokeDashoffset={-(t * 330 + random(`w${i}`) * 200)} style={{filter: `drop-shadow(0 0 8px ${color})`}} />;
    })}</Layer>;
  }
  if (el.kind === 'storm') {
    const q = c.at(el.center ?? [0, 0]), r = el.radius ?? 260;
    if (!q.visible) return null;
    return <Layer opacity={on}><g transform={`translate(${q.x} ${q.y}) scale(1 .82) rotate(${(el.center?.[1] ?? 1) >= 0 ? -t * 95 : t * 95})`}>
      {Array.from({length: 4}, (_, arm) => Array.from({length: 26}, (_, i) => {
        const k = i / 25, dir = (el.center?.[1] ?? 1) >= 0 ? 1 : -1, a = arm * (Math.PI / 2) + dir * k * 3.4;
        return <circle key={`${arm}-${i}`} cx={Math.cos(a) * (26 + r * k)} cy={Math.sin(a) * (26 + r * k)} r={18 + 26 * Math.sin(Math.PI * (0.15 + k * 0.85))} fill="#fff" opacity={0.3 * (1 - k * 0.75)} />;
      }))}<circle r={18} fill="#16324a" /></g></Layer>;
  }
  const rain = el.kind === 'rain';
  return <Layer opacity={on}>{Array.from({length: rain ? 110 : 90}, (_, i) => {
    const x = random(`x${i}`) * W, v = (rain ? 1500 : 210) * (0.7 + random(`v${i}`) * 0.6), y = (random(`y${i}`) * H + t * v) % H;
    return rain ? <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 46} stroke="#bfe6ff" strokeWidth={3} opacity={0.5} />
      : <circle key={i} cx={x + Math.sin(t * 1.4 + i) * 26} cy={y} r={3 + random(`r${i}`) * 6} fill="#fff" opacity={0.8} />;
  })}</Layer>;
};

/** PUN_SWAP: a lookalike object turns into the country while one word changes. */
export const Swap: React.FC<{el: Of<'swap'>; c: Ctx}> = ({el, c}) => {
  const s = c.fps / 60, half = c.from + (el.hold ?? 0.9) * c.fps, k = ramp(c.frame, half, 24 * s, 'glide'), q = c.at(el.center), p = pop(c.frame, c.from, c.to + c.fps, c.fps);
  const word = k < 0.5 ? el.before : el.after;
  return <>
    <Img src={staticFile(`stickers/${el.src}`)} style={{position: 'absolute', left: q.x, top: q.y, width: el.width, opacity: p.opacity * (1 - k), transform: `translate(-50%,-50%) scale(${p.scale * (1 + k * 0.12)})`, filter: `blur(${k * 14}px) drop-shadow(0 8px 18px rgba(0,0,0,.45))`}} />
    <div style={{position: 'absolute', left: SAFE.left, width: 866, top: 320, textAlign: 'center', font: `900 120px ${MAP_FONT}`, color: '#fff', textShadow, opacity: leave(c), textTransform: 'uppercase'}}>
      {[...word].map((l, i) => {
        const changed = el.before[i] !== el.after[i];
        return <span key={i} style={{display: 'inline-block', color: changed ? C.yellow : undefined, transform: changed ? `scaleY(${Math.abs(1 - 2 * k)})` : undefined, whiteSpace: 'pre'}}>{l}</span>;
      })}
    </div>
  </>;
};
