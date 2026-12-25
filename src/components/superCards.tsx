import React from 'react';
import {ramp} from '../core/motion.ts';
import {C, MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';

/** Explainers of the supercontinent film, 1920x1080. */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const T: React.FC<{x: number; y: number; size: number; k?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x, y, size, k = 1, fill = '#fff', anchor = 'middle', children}) =>
  <text x={x} y={y + (1 - k) * 26} opacity={k} style={{font: `800 ${size}px ${MAP_FONT}`, fill, textAnchor: anchor, letterSpacing: -size * 0.02, filter: 'drop-shadow(0 4px 9px rgba(0,0,0,.7))'}}>{children}</text>;
const Y: React.FC<{children: React.ReactNode}> = ({children}) => <tspan fill={C.yellowHot}>{children}</tspan>;
const Sheet: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{display: 'block'}}>
  <defs>
    <radialGradient id="sc-back" cx="50%" cy="38%" r="80%"><stop offset="0" stopColor="#1d4f86" /><stop offset="1" stopColor="#0a1f3a" /></radialGradient>
    <linearGradient id="sc-mantle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9582b" /><stop offset="1" stopColor="#7a1d16" /></linearGradient>
  </defs>
  <rect width={1920} height={1080} fill="url(#sc-back)" />{children}</svg>;

/** Two lanes: India then, the fastest continent now. Bars to scale. marks: [today's fastest, half]. */
export const Speed: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, a = ramp(frame, 4 * s, 80 * s, 'glide'), b = ramp(frame, marks[0], 70 * s, 'glide'), unit = 96;
  return <Sheet>
    <T x={960} y={150} size={86} k={ramp(frame, 4 * s, 22 * s)}>Distance in <Y>one year</Y></T>
    <T x={210} y={360} size={58} anchor="start">India, 80 million years ago</T><rect x={210} y={390} width={15 * unit * a} height={120} fill={C.focus} /><T x={230 + 15 * unit * a - 40} y={478} size={84} k={a} anchor="end">15 cm</T>
    <T x={210} y={660} size={58} anchor="start" k={ramp(frame, marks[0], 22 * s)}>Australia, today</T><rect x={210} y={690} width={7 * unit * b} height={120} fill={C.cyan} /><T x={250 + 7 * unit * b} y={778} size={84} k={b} anchor="start" fill={C.yellowHot}>7 cm</T>
  </Sheet>;
};

/** Side view of two continents meeting. Schematic. marks: [neither sinks, the ground rises, its name]. */
export const Fold: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, meet = ramp(frame, 0, 90 * s, 'glide'), up = ramp(frame, marks[1] - 20 * s, 130 * s, 'glide'), gap = 330 * (1 - meet), push = Math.sin(frame / (12 * s)) * 9;
  const peak = (x: number) => { const d = (x - 960) / 300; return Math.exp(-d * d) * 390 * up * (0.78 + 0.22 * Math.sin(x / 23) + 0.1 * Math.sin(x / 9)); };
  const slab = (from: number, to: number, shift: number) => { const xs = Array.from({length: 81}, (_, i) => mix(from, to, i / 80)); return [0, 64, 128, 192].map((d, i) => { const top = xs.map((x) => `${x + shift},${640 + d - peak(x + shift) * (1 - d / 330)}`), low = xs.slice().reverse().map((x) => `${x + shift},${640 + d + 66 - peak(x + shift) * (1 - (d + 64) / 330)}`); return <polygon key={d} points={[...top, ...low].join(' ')} fill={(shift <= 0 && to <= 960 ? ['#7f8a3a', '#b98d56', '#8f6a42', '#5d4229'] : ['#6f7f45', '#a98a6a', '#80644e', '#523d30'])[i]} stroke="#23160c" strokeWidth={3} />; }); };
  const snow = Array.from({length: 61}, (_, i) => 760 + i * 6.67);
  return <Sheet>
    <rect y={640} width={1920} height={440} fill="#103a5c" /><rect y={860} width={1920} height={220} fill="url(#sc-mantle)" />
    <path d="M640 860H1280L1130 740H790Z" fill="#5b432c" opacity={up} />
    <g>{slab(-420, 960, -gap)}</g><g>{slab(960, 2340, gap)}</g>
    <polygon points={[...snow.map((x) => `${x},${640 - peak(x)}`), ...snow.slice().reverse().map((x) => `${x},${640 - Math.min(peak(x), Math.max(215 + 22 * Math.sin(x / 11), peak(x) - 90))}`)].join(' ')} fill="#f5fafd" opacity={ramp(frame, marks[1] + 40 * s, 40 * s)} />
    {[[330, 1], [1590, -1]].map(([x, d]) => <path key={x} transform={`translate(${x + push * d} 745) scale(${d} 1)`} d="M-120 0H70M22 -44L74 0L22 44" fill="none" stroke={C.yellowHot} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />)}
    <T x={330} y={600} size={78}>India</T><T x={1590} y={600} size={78}>Asia</T>
    <T x={960} y={150} size={86} k={ramp(frame, marks[0] - 20 * s, 22 * s) * (1 - ramp(frame, marks[2] - 12 * s, 14 * s))}>Neither one <Y>sinks</Y></T>
    <T x={960} y={150} size={96} k={ramp(frame, marks[2], 22 * s)}>The <Y>Himalaya</Y></T><T x={1880} y={1050} size={26} fill="#fff" anchor="end">Schematic, not to scale</T>
  </Sheet>;
};

/** 100 squares of land. marks: [8 to 16 stay green, the rest is too hot]. */
export const Habitable: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, k = ramp(frame, marks[0], 40 * s), hot = ramp(frame, 20 * s, 90 * s, 'glide');
  return <Sheet>
    <T x={960} y={140} size={82} k={ramp(frame, 4 * s, 22 * s)}>Land where <Y>mammals</Y> could live</T>
    {Array.from({length: 100}, (_, i) => { const x = 960 + (i % 20 - 9.5) * 78, y = 300 + Math.floor(i / 20) * 78, n = (i % 20) * 5 + Math.floor(i / 20), sure = n < 8, maybe = n < 16; const red = ramp(hot * 100, 100 - n, 12); return <g key={i}><rect x={x - 33} y={y - 33} width={66} height={66} fill={C.green} /><rect x={x - 33} y={y - 33} width={66} height={66} fill="#b8431f" opacity={sure ? 0 : maybe ? red * 0.0 : red} />{maybe && !sure ? <rect x={x - 33} y={y - 33} width={66} height={66} fill="#0a1f3a" opacity={0.45 * k} /> : null}</g>; })}
    <T x={960} y={820} size={150} k={k} fill={C.green}>8 to 16%</T><T x={960} y={905} size={48} k={ramp(frame, marks[1], 22 * s)}>The rest: too <tspan fill="#ff7a4d">hot</tspan> and <tspan fill="#ff7a4d">dry</tspan></T>
    <T x={1880} y={1050} size={26} anchor="end" fill="#c9d8e4">Model by Farnsworth et al. 2023. Depends on CO₂</T>
  </Sheet>;
};

/** Time line of supercontinents, evenly scaled. marks: [Rodinia, how long ago, joins and breaks, we are here]. */
export const Cycle: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, X = (m: number) => 1500 + m * 1.27, line = ramp(frame, 6 * s, 80 * s, 'glide'), now = ramp(frame, marks[3], 24 * s);
  const wave = (m: number) => 560 - 150 * (Math.exp(-(((m + 950) / 130) ** 2)) + Math.exp(-(((m + 260) / 90) ** 2)) + Math.exp(-(((m - 225) / 90) ** 2)));
  const pts = Array.from({length: 260}, (_, i) => mix(-1100, 300, i / 259)), shown = pts.filter((_, i) => i / 259 <= line);
  const mark = (m: number, name: string, sub: string, k: number) => <g key={name}><T x={X(m)} y={wave(m) - 52} size={62} k={k}><Y>{name}</Y></T><T x={X(m)} y={650} size={40} k={k}>{sub}</T><circle cx={X(m)} cy={wave(m)} r={17 * k} fill={C.yellowHot} /></g>;
  return <Sheet>
    <T x={960} y={150} size={86} k={ramp(frame, marks[2], 22 * s)}>Together, apart, <Y>together</Y></T>
    <polyline points={shown.map((m) => `${X(m)},${wave(m)}`).join(' ')} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    {mark(-950, 'Rodinia', 'about 1 billion years ago', ramp(frame, marks[0], 24 * s))}
    {mark(-260, 'Pangaea', '310 to 180 million years ago', ramp(frame, 10 * s, 24 * s))}
    <g opacity={ramp(frame, marks[2] + 30 * s, 24 * s)}><T x={X(225)} y={wave(225) - 52} size={62}>Next?</T></g>
    <g opacity={now}><path d={`M${X(0)} 800V${wave(0) + 40}M${X(0) - 24} ${wave(0) + 68}L${X(0)} ${wave(0) + 38}L${X(0) + 24} ${wave(0) + 68}`} fill="none" stroke={C.focus} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /><T x={X(0)} y={870} size={72} fill={C.focus}>We are here</T></g>
    <T x={1880} y={1050} size={26} anchor="end" fill="#c9d8e4">Schematic curve, dates approximate</T>
  </Sheet>;
};
