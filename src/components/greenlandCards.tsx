import React from 'react';
import {Img, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C, MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';

/** Full 1920x1080 explainers of the Greenland film. marks: the words on which their steps begin. */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const T: React.FC<{x: number; y: number; size: number; k?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x, y, size, k = 1, fill = '#fff', anchor = 'middle', children}) =>
  <text x={x} y={y + (1 - k) * 26} opacity={k} style={{font: `800 ${size}px ${MAP_FONT}`, fill, textAnchor: anchor, letterSpacing: -size * 0.02, filter: 'drop-shadow(0 4px 9px rgba(0,0,0,.7))'}}>{children}</text>;
export const Y: React.FC<{children: React.ReactNode}> = ({children}) => <tspan fill={C.yellowHot}>{children}</tspan>;
export const Sheet: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{display: 'block'}}>
    <defs>
      <radialGradient id="gc-back" cx="50%" cy="38%" r="80%"><stop offset="0" stopColor="#1d4f86" /><stop offset="1" stopColor="#0a1f3a" /></radialGradient>
      <linearGradient id="gc-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3fbff" /><stop offset=".25" stopColor="#bfe3f2" /><stop offset="1" stopColor="#3f8fb8" /></linearGradient>
      <linearGradient id="gc-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7d6450" /><stop offset="1" stopColor="#3b2d24" /></linearGradient>
      <linearGradient id="gc-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#37a7cc" /><stop offset="1" stopColor="#0c3f63" /></linearGradient>
      <linearGradient id="gc-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e8eef2" /><stop offset=".5" stopColor="#9fb0bc" /><stop offset="1" stopColor="#5f707c" /></linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#gc-back)" />
    {children}
  </svg>
);

/** Seats of a big bowl; people fill them one by one until about half are taken. marks: [people sit down, half stays empty]. */
export const Stadium: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, fill = ramp(frame, marks[0], 150 * s, 'glide'), half = ramp(frame, marks[1], 24 * s);
  const seats: {x: number; y: number; a: number; r: number}[] = [];
  for (let ring = 0; ring < 9; ring++) { const n = 92 + ring * 11; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; seats.push({x: 960 + Math.cos(a) * (390 + ring * 40), y: 500 + Math.sin(a) * (185 + ring * 23), a: a / (Math.PI * 2), r: 5.4 + ring * 0.55}); } }
  return <Sheet>
    <ellipse cx={960} cy={500} rx={760} ry={398} fill="#0b1c30" /><ellipse cx={960} cy={500} rx={352} ry={160} fill="#3f8f43" /><ellipse cx={960} cy={500} rx={352} ry={160} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={5} />
    <rect x={925} y={478} width={70} height={44} rx={3} fill="#d9bf86" />
    {seats.map((q, i) => { const on = q.a < 0.48 * fill; return <circle key={i} cx={q.x} cy={q.y} r={q.r} fill={on ? C.yellow : '#5a7896'} opacity={on ? 1 : 0.55} />; })}
    <T x={960} y={108} size={86} k={ramp(frame, 8 * s, 22 * s)}>All of Greenland in <Y>one stadium</Y></T>
    <T x={80} y={905} size={58} k={half} anchor="start" fill="#cfe0ee">Empty seats</T><T x={1840} y={905} size={58} k={ramp(frame, marks[0] + 60 * s, 22 * s)} anchor="end"><Y>57,000</Y> people</T>
  </Sheet>;
};

const LEVEL = 860, PX = 0.225;
/** Cut through the ice sheet. Heights to scale (3 km of ice, towers of 828 m, bed 300 m below the sea), width not. marks: [tower 1 appears, the ground sinks, the sea level line]. */
export const IceTowers: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, sink = ramp(frame, marks[1], 70 * s, 'glide'), gone = 1 - ramp(frame, marks[1] - 20 * s, 24 * s), bed = sink * 300 * PX, sea = ramp(frame, marks[2], 40 * s, 'glide');
  const xs = Array.from({length: 61}, (_, i) => 170 + i * 26.33), u = (x: number) => Math.abs(x - 960) / 790;
  const top = (x: number) => LEVEL - 3050 * PX * Math.sqrt(Math.max(0, 1 - u(x) ** 2.4)), low = (x: number) => LEVEL + bed * Math.max(0, 1 - u(x) ** 2) + Math.sin(x / 47) * 4;
  const bottom = xs.map((x) => `${x},${low(x)}`).join(' ');
  // One tower large enough to recognise, then it shrinks to its true height beside the ice.
  const small = ramp(frame, marks[0] + 58 * s, 44 * s, 'glide'), big = 3.3 - 2.3 * small;
  return <><Sheet>
    <rect y={LEVEL} width={1920} height={400} fill="url(#gc-sea)" />
    <polygon points={`60,1080 90,${LEVEL + 40} 170,${low(170)} ${bottom} 1750,${low(1750)} 1830,${LEVEL + 40} 1860,1080`} fill="url(#gc-rock)" />
    <polygon points={`${xs.map((x) => `${x},${top(x)}`).join(' ')} ${xs.slice().reverse().map((x) => `${x},${low(x)}`).join(' ')}`} fill="url(#gc-ice)" />
    {[0.25, 0.5, 0.75].map((k) => <polyline key={k} points={xs.map((x) => `${x},${mix(top(x), low(x), k)}`).join(' ')} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={3} />)}
    <g opacity={gone * ramp(frame, marks[0] + 200 * s, 24 * s)}><path d={`M1064 ${LEVEL}V${LEVEL - 2484 * PX}M1050 ${LEVEL}H1078M1050 ${LEVEL - 2484 * PX}H1078`} stroke={C.yellowHot} strokeWidth={6} fill="none" /></g>
    <T x={1100} y={LEVEL - 200} size={62} k={gone * ramp(frame, marks[0] + 210 * s, 24 * s)} anchor="start" fill="#0d2a40"><tspan style={{filter: 'none'}}>3 × Burj Khalifa</tspan></T>
    <T x={1090} y={LEVEL - 330} size={62} k={(1 - small) * gone * ramp(frame, marks[0] + 12 * s, 20 * s)} anchor="start" fill="#0d2a40"><tspan style={{filter: 'none'}}>Burj Khalifa: 828 m</tspan></T>
    <T x={960} y={118} size={86} k={gone * ramp(frame, 8 * s, 22 * s)}>Ice over <Y>3 km</Y> thick</T>
    <T x={960} y={118} size={86} k={sink}>The ground is <Y>pressed down</Y></T>
    {[-300, 0, 300].map((d) => <path key={d} d={`M${960 + d} ${300 + sink * 40}v150m-34 -40l34 42l34 -42`} fill="none" stroke={C.danger} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={sink * (0.7 + 0.3 * Math.sin(frame / (9 * s)))} />)}
    <line x1={90} x2={90 + 1740 * sea} y1={LEVEL} y2={LEVEL} stroke={C.cyan} strokeWidth={6} strokeDasharray="22 14" />
    <T x={960} y={LEVEL + 128} size={60} k={sea}>Below <tspan fill={C.cyan}>sea level</tspan></T>
    <T x={1890} y={1050} size={26} fill="#c9d8e4" anchor="end" k={0.85 * small}>Heights to scale, width not</T>
  </Sheet>
    {[0, 1, 2].map((i) => { const k = ramp(frame, marks[0] + (i ? 45 + i * 62 : 0) * s, 30 * s), h = 828 * PX * (i ? 1 : big); return <Img key={i} src={staticFile('stickers/library/burj-khalifa.png')} style={{position: 'absolute', left: 960 - 200, width: 400, height: h, objectFit: 'contain', top: LEVEL - i * 828 * PX - h - (1 - k) * 150, opacity: k * gone, filter: 'drop-shadow(0 3px 5px rgba(8,30,50,.45))'}} />; })}
  </>;
};

/** 7.4 m of water beside a person and a house of two floors, all to scale (60 px = 1 m). marks: [the water rises, centuries]. */
export const SeaRise: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, rise = ramp(frame, marks[0] - 30 * s, 110 * s, 'glide'), G = 820, m = 60, y = G - 7.4 * m * rise, wave = Array.from({length: 49}, (_, i) => `${i * 40},${y + Math.sin(i * 0.7 + frame / (16 * s)) * 6 * Math.min(1, rise * 8)}`).join(' ');
  return <Sheet>
    <rect y={G} width={1920} height={260} fill="url(#gc-rock)" />
    <g transform={`translate(980 ${G})`}><rect x={-250} y={-6 * m} width={500} height={6 * m} fill="#e9d9bd" stroke="#33261b" strokeWidth={5} /><path d={`M-290 ${-6 * m}L0 ${-8.6 * m}L290 ${-6 * m}Z`} fill="#b5482f" stroke="#33261b" strokeWidth={5} /><rect x={-42} y={-2.1 * m} width={84} height={2.1 * m} fill="#6b4630" stroke="#33261b" strokeWidth={4} />
      {[[-170, -2.3], [170, -2.3], [-170, -5.2], [0, -5.2], [170, -5.2]].map(([x, h], i) => <rect key={i} x={x - 42} y={h * m} width={84} height={76} fill="#9fd0e6" stroke="#33261b" strokeWidth={4} />)}</g>
    <g transform={`translate(560 ${G})`} fill="#ffcf4d" stroke="#33261b" strokeWidth={4}><circle cy={-1.52 * m} r={13} /><path d="M-15 -76Q0 -84 15 -76L13 -38H-13Z" /><path d="M-11 -38H-1V0H-11ZM1 -38H11V0H1Z" /></g>
    <polygon points={`0,1080 ${wave} 1920,1080`} fill="url(#gc-sea)" opacity={rise > 0 ? 0.72 : 0} /><polyline points={wave} fill="none" stroke="#fff" strokeOpacity={rise > 0 ? 0.85 : 0} strokeWidth={5} />
    <g opacity={ramp(frame, marks[0], 20 * s)}><path d={`M1440 ${G}V${y}M1420 ${G}H1460M1420 ${y}H1460`} stroke={C.yellowHot} strokeWidth={7} /></g>
    <T x={1490} y={mix(G, y, 0.5) + 30} size={120} k={ramp(frame, marks[0], 24 * s)} anchor="start" fill={C.yellowHot}>{(7.4 * rise).toFixed(1)} m</T>
    <T x={960} y={118} size={86} k={ramp(frame, 8 * s, 22 * s)}>If <Y>all of it</Y> melts</T>
    <T x={960} y={965} size={66} k={ramp(frame, marks[1], 24 * s)}>This would take <Y>centuries</Y></T>
  </Sheet>;
};

/** End view of a tunnel in flowing ice, schematic. marks: [the ice appears as the culprit, the tunnel narrows, closed]. */
export const TunnelSqueeze: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, k = ramp(frame, marks[1] - 10 * s, 120 * s, 'glide'), w = mix(430, 235, k), h = mix(470, 300, k), F = 800, press = ramp(frame, marks[0], 30 * s), beat = Math.sin(frame / (11 * s)) * 9;
  const arch = (a: number, b: number) => `M${960 - a} ${F}V${F - b * 0.5}Q${960 - a} ${F - b} 960 ${F - b}Q${960 + a} ${F - b} ${960 + a} ${F - b * 0.5}V${F}Z`;
  const arrow = (x: number, y: number, r: number) => <path key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${r}) translate(${beat} 0)`} d="M-120 0H0M-46 -42L4 0L-46 42" fill="none" stroke={C.danger} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" opacity={press} />;
  return <Sheet>
    <rect width={1920} height={1080} fill="url(#gc-ice)" />
    {Array.from({length: 9}, (_, i) => <path key={i} d={`M0 ${130 + i * 112}Q480 ${100 + i * 112 + k * 40} 960 ${130 + i * 112 + k * 62}T1920 ${130 + i * 112}`} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={5} />)}
    <path d={arch(w + 26, h + 26)} fill="#2c5f7d" /><path d={arch(w, h)} fill="#14222e" />
    <clipPath id="gc-tube"><path d={arch(w, h)} /></clipPath>
    <g clipPath="url(#gc-tube)"><ellipse cx={960} cy={F - h * 0.8} rx={w} ry={190} fill="#ffd98a" opacity={0.28} /><rect x={760} y={F - 214} width={400} height={214} fill="#8a5a3a" stroke="#22130a" strokeWidth={6} />{[820, 1020].map((x) => <rect key={x} x={x} y={F - 160} width={84} height={66} fill="#ffe09a" stroke="#22130a" strokeWidth={5} />)}<rect x={0} y={F - 12} width={1920} height={14} fill="#75675a" /></g>
    <path d={arch(w, h)} fill="none" stroke="#c4a27a" strokeWidth={12} />
    {arrow(960 - w - 70, 620, 0)}{arrow(960 + w + 70, 620, 180)}{arrow(960, F - h - 60, 90)}
    <g><T x={960} y={132} size={92} k={ramp(frame, marks[0], 22 * s)}>Ice <Y>moves</Y></T></g>
    <T x={960} y={905} size={74} k={ramp(frame, marks[2], 22 * s)}>Project <Y>cancelled</Y></T>
  </Sheet>;
};

const Poll: React.FC<CardProps & {n: number; color: string; line: React.ReactNode; foot: string}> = ({frame, fps, marks, n, color, line, foot}) => {
  const s = fps / 60, k = ramp(frame, marks[0], 70 * s, 'glide');
  return <Sheet>
    {Array.from({length: 100}, (_, i) => { const x = 800 + (i % 20) * 52, y = 300 + Math.floor(i / 20) * 122, order = (i % 20) * 5 + Math.floor(i / 20), on = order < n * k; return <g key={i} transform={`translate(${x} ${y}) scale(${on ? 1.08 : 1})`} fill={on ? color : '#6d87a1'} opacity={(on ? 1 : 0.6) * ramp(frame, i * 0.25 * s, 14 * s)}><circle cy={-34} r={14} /><path d="M-19 -16Q0 -26 19 -16V24H9V58H-9V24H-19Z" /></g>; })}
    <T x={400} y={560} size={250} k={ramp(frame, marks[0], 20 * s)} fill={color}>{Math.round(n * k)}%</T>
    <T x={960} y={140} size={86} k={ramp(frame, 8 * s, 22 * s)}>{line}</T>
    <T x={960} y={898} size={32} fill="#c9d8e4">{foot}</T>
  </Sheet>;
};
const SURVEY = 'Survey by Verian, January 2025, 497 people';
export const PollUsa: React.FC<CardProps> = (p) => <Poll {...p} n={85} color={C.danger} line={<>Join the USA? <tspan fill={C.danger}>No</tspan></>} foot={SURVEY} />;
export const PollFree: React.FC<CardProps> = (p) => <Poll {...p} n={56} color={C.green} line={<>Vote for <tspan fill={C.green}>independence</tspan></>} foot={SURVEY} />;

/** Three steps to independence under the law of 2009. marks: one word each. */
export const Steps: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, at = (i: number) => ramp(frame, marks[i], 26 * s);
  const steps: [string, string, string][] = [['1', 'Greenland', 'decides'], ['2', 'Talks with', 'Denmark'], ['3', "Denmark's", 'parliament agrees']];
  return <Sheet>
    <T x={960} y={170} size={86} k={ramp(frame, 8 * s, 22 * s)}>The <Y>2009</Y> law</T>
    {steps.map(([n, a, b], i) => { const x = 360 + i * 600, k = at(i); return <g key={n}><T x={x} y={500} size={210} k={k} fill={C.yellowHot}>{n}</T><T x={x} y={620} size={62} k={k}>{a}</T><T x={x} y={695} size={62} k={k}>{b}</T>
      {i ? <path d={`M${x - 385} 430H${x - 385 + 170 * k}M${x - 385 + 170 * k - 32} 402L${x - 385 + 170 * k} 430L${x - 385 + 170 * k - 32} 458`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={k} /> : null}</g>; })}
  </Sheet>;
};

/** Where the money comes from. marks: [half from Denmark, 90% fish]. */
export const Money: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, bar = (y: number, k: number, part: number, color: string) => <g><rect x={210} y={y} width={1500} height={118} fill="#35506d" /><rect x={210} y={y} width={1500 * part * k} height={118} fill={color} /><rect x={210} y={y} width={1500} height={118} fill="none" stroke="#fff" strokeWidth={5} /></g>;
  const a = ramp(frame, marks[0], 60 * s, 'glide'), b = ramp(frame, marks[1], 60 * s, 'glide');
  return <>
    <Sheet>
      <T x={210} y={230} size={58} k={ramp(frame, 8 * s, 22 * s)} anchor="start">Government income</T>{bar(270, a, 0.5, C.danger)}<T x={1710} y={230} size={76} k={ramp(frame, marks[0], 22 * s)} anchor="end">about <Y>half</Y>: Denmark</T>
      <g opacity={ramp(frame, marks[1] - 40 * s, 24 * s)}><T x={210} y={590} size={58} anchor="start">Exports</T>{bar(630, b, 0.9, C.cyan)}</g><T x={1710} y={590} size={76} k={ramp(frame, marks[1], 22 * s)} anchor="end"><Y>90%+</Y> fish and shrimp</T>
    </Sheet>
    {[0, 1, 2, 3, 4].map((i) => <Img key={i} src={staticFile('stickers/library/fish.png')} style={{position: 'absolute', left: 260 + i * 262, top: 640 + Math.sin(frame / (22 * s) + i) * 5, height: 98, opacity: ramp(frame, marks[1] + (10 + i * 9) * s, 16 * s)}} />)}
  </>;
};

type View = {x: number; y: number; zoom: number; text?: React.ReactNode; dy?: number};
/** One of the user's pictures with a camera that travels between its parts. views[0] is the start, the others begin on the marks. */
const Art: React.FC<CardProps & {src: string; views: View[]}> = ({frame, fps, marks, src, views}) => {
  const s = fps / 60, t = frame / fps;
  let cam = views[0];
  views.slice(1).forEach((v, i) => { const k = ramp(frame, marks[i], 66 * s, 'glide'); cam = {x: mix(cam.x, v.x, k), y: mix(cam.y, v.y, k), zoom: mix(cam.zoom, v.zoom, k)}; });
  const z = cam.zoom * (1.03 + t * 0.004), lim = (v: number, size: number) => Math.max(size - size * z, Math.min(0, size / 2 - v * size * z)), x = lim(cam.x, 1920), y = lim(cam.y, 1080);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#0a1f3a'}}>
    <Img src={staticFile(`footage/${src}`)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${x}px,${y}px) scale(${z})`}} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {views.map((v, i) => { if (!v.text) return null; const on = i ? marks[i - 1] + 26 * s : 14 * s, off = i < views.length - 1 ? marks[i] : 1e9; return <T key={i} x={960} y={150} size={92} k={ramp(frame, on, 22 * s) * (1 - ramp(frame, off, 14 * s))}>{v.text}</T>; })}
      <T x={40} y={1050} size={28} anchor="start" fill="#e4edf3">Illustration, not to scale</T>
    </svg>
  </div>;
};
export const CampTease: React.FC<CardProps> = (p) => <Art {...p} src="camp-century-art.jpg" views={[{x: 0.5, y: 0.5, zoom: 1.25, text: <>A city <Y>under the ice</Y></>}]} />;
/** marks: [rooms, hospital, reactor] */
export const CampArt: React.FC<CardProps> = (p) => <Art {...p} src="camp-century-art.jpg" views={[{x: 0.35, y: 0.5, zoom: 1.05, text: <>Tunnels <Y>in the ice</Y></>}, {x: 0.29, y: 0.6, zoom: 2.0, text: 'Bedrooms'}, {x: 0.45, y: 0.67, zoom: 2.1, text: 'Hospital'}, {x: 0.88, y: 0.7, zoom: 2.0, text: <>Nuclear <Y>reactor</Y></>}]} />;
/** marks: [nobody has seen it] */
export const CanyonArt: React.FC<CardProps> = (p) => <Art {...p} src="buried-canyon-art.jpg" views={[{x: 0.5, y: 0.4, zoom: 1.0}, {x: 0.5, y: 0.75, zoom: 1.55, text: <><Y>Nobody</Y> has ever seen it</>}]} />;
