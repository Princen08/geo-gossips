import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';
import {Sheet, T, Y} from './greenlandCards.tsx';

/** Full 1920x1080 explainers of the Amazon dust film. All schematic unless a line says to scale. marks: the words on which their steps begin. */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const P = '#FF9F2E', INK = '#22130a';
const Pic: React.FC<{name: string; x: number; y: number; w: number; o?: number; rot?: number; flip?: boolean}> = ({name, x, y, w, o = 1, rot = 0, flip}) =>
  <Img src={staticFile(`stickers/library/${name}.png`)} style={{position: 'absolute', left: x - w / 2, top: y - w, width: w, height: w, objectFit: 'contain', objectPosition: 'bottom', opacity: o, transform: `rotate(${rot}deg)${flip ? ' scaleX(-1)' : ''}`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.4))'}} />;
const Leaf: React.FC<{x: number; y: number; r: number; k?: number; o?: number; fill?: string}> = ({x, y, r, k = 1, o = 1, fill = '#5cc24f'}) =>
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} opacity={o}><path d="M0 -34C26 -18 26 18 0 36C-26 18 -26 -18 0 -34Z" fill={fill} stroke={INK} strokeWidth={4} /><path d="M0 -28V44" stroke={INK} strokeWidth={3} /></g>;
const Dot: React.FC<{x: number; y: number; o?: number; r?: number}> = ({x, y, o = 1, r = 24}) => <g transform={`translate(${x} ${y})`} opacity={o}><circle r={r} fill={P} stroke={INK} strokeWidth={4} /><text y={r * 0.42} style={{font: `800 ${r * 1.25}px "Libre Franklin"`, textAnchor: 'middle', fill: INK}}>P</text></g>;
const Roots: React.FC<{x: number; y: number; k?: number}> = ({x, y, k = 1}) => <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" stroke="#a8764a" strokeWidth={12} strokeLinecap="round"><path d="M0 -10C-10 60 -80 70 -150 150M0 -10C0 70 -20 120 -40 210M0 -10C10 70 40 110 60 190M0 -10C20 50 100 70 170 130M-70 80C-110 80 -150 70 -210 80M90 70C140 60 180 60 230 50" /></g>;

/** A leaf falls, rots, and the roots take its phosphorus back. marks: [leaf falls, it rots, roots take it]. */
const ForestCycleCard: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, G = 700, fall = ramp(frame, marks[0], 62 * s, 'glide'), rot = ramp(frame, marks[1], 40 * s, 'glide'), take = ramp(frame, marks[2], 80 * s, 'glide');
  return <><Sheet>
    <rect width={1920} height={G} fill="#1f6d74" /><rect y={G} width={1920} height={400} fill="url(#gc-rock)" />
    <Roots x={700} y={G + 8} k={1.35} />
    {[0, 1, 2].map((i) => { const f = ramp(frame, marks[0] + i * 9 * s, 62 * s, 'glide'), x = mix(840 + i * 60, 1080 + i * 130, f) + Math.sin(f * 9 + i) * 40 * (1 - f); return <Leaf key={i} x={x} y={mix(330 + i * 30, G - 14, f)} r={mix(20, 80 + i * 14, f) + Math.sin(f * 8) * 30 * (1 - f)} o={f > 0 ? 1 - rot * 0.85 : 0} fill={rot > 0.3 ? '#9a7a3c' : '#5cc24f'} k={1.2 - rot * 0.35} />; })}
    {[0, 1, 2, 3, 4].map((i) => { const x0 = 1060 + i * 75, y0 = G + 60 + (i % 2) * 46, k = Math.min(1, Math.max(0, take * 1.5 - i * 0.12)), e = k * k * (3 - 2 * k); return <Dot key={i} x={mix(x0, 706, e)} y={mix(y0, G + 60 - (k > 0.85 ? (k - 0.85) * 900 : 0), e) + Math.sin(e * Math.PI) * 90} o={rot * (1 - Math.max(0, k - 0.8) * 5)} />; })}
    <T x={960} y={118} size={84} k={ramp(frame, 8 * s, 22 * s)}>The forest <Y>recycles</Y></T>
    <T x={1500} y={430} size={60} k={fall * (1 - rot)}>Leaf falls</T><T x={1500} y={430} size={60} k={rot * (1 - Math.min(1, take * 3))}>Leaf rots</T><T x={1480} y={430} size={60} k={Math.min(1, take * 2)}>Roots take <tspan fill={P}>phosphorus</tspan></T>
  </Sheet><Pic name="jungle-tree" x={700} y={G + 16} w={560} /></>;
};

/** Three plots, three nutrients, one result. marks: [nutrients are poured, only one grows, its name]. */
const PlotTestCard: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, G = 660, grow = ramp(frame, marks[1], 90 * s, 'glide'), won = ramp(frame, marks[2], 26 * s);
  const plots: [string, string, string][] = [['N', 'Nitrogen', '#8fc7ff'], ['P', 'Phosphorus', P], ['K', 'K, Ca, Mg', '#d9b8ff']];
  return <><Sheet>
    <rect width={1920} height={G} fill="#1f6d74" /><rect y={G} width={1920} height={420} fill="url(#gc-rock)" />
    {plots.map(([a, name, color], i) => { const x = 380 + i * 580, k = ramp(frame, marks[0] + i * 12 * s, 40 * s, 'glide'), on = i === 1 ? grow : 0; return <g key={a} opacity={i === 1 ? 1 : 1 - 0.45 * won}>
      <Roots x={x} y={G + 6} k={0.72 + on * 0.62} />
      {Array.from({length: 14}, (_, n) => <circle key={n} cx={x - 170 + random(`n${i}${n}`) * 340} cy={mix(G - 330 - n * 12, G + 6, k)} r={9} fill={color} stroke={INK} strokeWidth={2} opacity={k > 0 ? 1 : 0} />)}
      <T x={x} y={960} size={58} k={k} fill={color}>{name}</T></g>; })}
    <T x={960} y={118} size={84} k={ramp(frame, 8 * s, 22 * s) * (1 - ramp(frame, marks[2] - 12 * s, 12 * s))}>One forest, <Y>three</Y> tests</T>
    <T x={960} y={118} size={84} k={won}>Only <tspan fill={P}>phosphorus</tspan> worked</T>
    <T x={1890} y={1050} size={26} fill="#c9d8e4" anchor="end">Cunha et al. 2022, Nature. Drawing not to scale</T>
  </Sheet>
    {[0, 1, 2].map((i) => <Pic key={i} name="jungle-tree" x={380 + i * 580} y={G + 10} w={330} o={i === 1 ? 1 : 1 - 0.45 * won} />)}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{[[-110, -260, -40], [100, -280, 40], [-60, -330, -15], [55, -345, 20], [140, -200, 70], [-145, -190, -70]].map(([x, y, r], i) => <Leaf key={i} x={960 + x} y={G + y} r={r} k={1.35 * Math.min(1, Math.max(0, grow * 2 - i * 0.16))} o={grow > 0 ? 1 : 0} />)}</svg>
  </>;
};

/** Loss and supply on a scale. marks: [the loss lands, the supply lands, level]. */
const BalanceCard: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, a = ramp(frame, marks[0], 50 * s, 'glide'), b = ramp(frame, marks[1], 50 * s, 'glide'), tilt = (-9 * a + 9 * b) * (Math.PI / 180), L = 520, cx = 960, cy = 350;
  const end = (d: number) => ({x: cx + d * L * Math.cos(tilt), y: cy + d * L * Math.sin(tilt)});
  const pan = (d: number, k: number, color: string, big: string, small: string) => { const q = end(d); return <g key={d}>
    <path d={`M${q.x} ${q.y}L${q.x - 170} ${q.y + 330}M${q.x} ${q.y}L${q.x + 170} ${q.y + 330}`} stroke="#cfdde8" strokeWidth={5} /><path d={`M${q.x - 200} ${q.y + 330}H${q.x + 200}Q${q.x + 160} ${q.y + 400} ${q.x} ${q.y + 400}Q${q.x - 160} ${q.y + 400} ${q.x - 200} ${q.y + 330}Z`} fill="url(#gc-steel)" stroke={INK} strokeWidth={5} />
    <g transform={`translate(${q.x} ${q.y + 330 - (1 - k) * 260})`} opacity={k}><path d="M-140 0Q-120 -120 -30 -150Q50 -170 100 -80Q130 -30 145 0Z" fill={color} stroke={INK} strokeWidth={5} /></g>
    <T x={q.x} y={q.y + 490} size={66} k={k}>{big}</T><T x={q.x} y={q.y + 555} size={44} k={k} fill="#cfe0ee">{small}</T></g>; };
  return <Sheet>
    <path d={`M${cx} ${cy}V880M${cx - 170} 890H${cx + 170}`} stroke="url(#gc-steel)" strokeWidth={26} strokeLinecap="round" /><path d={`M${end(-1).x} ${end(-1).y}L${end(1).x} ${end(1).y}`} stroke="#dfe8ee" strokeWidth={18} strokeLinecap="round" /><circle cx={cx} cy={cy} r={26} fill={C.yellow} stroke={INK} strokeWidth={5} />
    {pan(-1, a, '#4aa8d8', 'Washed out', 'by rain and floods')}{pan(1, b, P, 'Dust brings in', 'about 22,000 t a year')}
    <T x={960} y={118} size={84} k={ramp(frame, 8 * s, 22 * s) * (1 - ramp(frame, marks[2] - 12 * s, 12 * s))}>The forest's <tspan fill={P}>phosphorus</tspan></T><T x={960} y={118} size={84} k={ramp(frame, marks[2], 24 * s)}>Out and in: <Y>about equal</Y></T>
  </Sheet>;
};

/** Side view of the lake: diatoms live, die, sink, and pile up white. marks: [fish, diatoms, they die, the layer grows]. */
const DiatomLakeCard: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, G = 830, W0 = 230, show = ramp(frame, marks[1], 30 * s), die = ramp(frame, marks[2], 40 * s, 'glide'), pile = ramp(frame, marks[3] - 20 * s, 120 * s, 'glide');
  const D = ({x, y, r, k, dead}: {x: number; y: number; r: number; k: number; dead: number}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><ellipse rx={36} ry={15} fill={dead > 0.5 ? '#f4f1e6' : '#a9e06a'} fillOpacity={0.9} stroke="#fff" strokeWidth={4} /><path d="M-24 -9V9M-12 -13V13M0 -14V14M12 -13V13M24 -9V9" stroke={dead > 0.5 ? '#b9b39d' : '#3f7d2c'} strokeWidth={2.5} /></g>;
  return <><Sheet>
    <rect width={1920} height={W0} fill="#8cc9e0" /><rect y={W0} width={1920} height={G - W0 + 10} fill="url(#gc-sea)" /><rect y={G} width={1920} height={260} fill="url(#gc-rock)" />
    <polyline points={Array.from({length: 49}, (_, i) => `${i * 40},${W0 + Math.sin(i * 0.8 + t * 2.4) * 6}`).join(' ')} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} />
    <path d={`M0 ${G + 4}V${G - 130 * pile}Q480 ${G - 150 * pile} 960 ${G - 128 * pile}T1920 ${G - 135 * pile}V${G + 4}Z`} fill="#f4f1e6" opacity={pile > 0 ? 1 : 0} />
    {[0.33, 0.66].map((k) => <path key={k} d={`M0 ${G - 130 * pile * k}Q480 ${G - 150 * pile * k} 960 ${G - 128 * pile * k}T1920 ${G - 135 * pile * k}`} fill="none" stroke="#cfc8b2" strokeWidth={4} opacity={pile} />)}
    {Array.from({length: 34}, (_, i) => { const x = 60 + random(`dx${i}`) * 1800, y0 = 300 + random(`dy${i}`) * 400, sink = Math.min(1, die * 1.4 * (0.6 + random(`dz${i}`) * 0.6)), y = mix(y0, G - 20 - 100 * pile, sink * sink); return <g key={i} opacity={show * (1 - Math.max(0, pile - 0.6) * 2.5)}><D x={x + Math.sin(t * 1.3 + i) * 16} y={y + Math.sin(t * 1.7 + i * 2) * 7 * (1 - sink)} r={random(`dr${i}`) * 180 + t * 8} k={0.7 + random(`dk${i}`) * 0.8} dead={sink} /></g>; })}
    <T x={960} y={128} size={84} k={ramp(frame, 8 * s, 22 * s) * (1 - ramp(frame, marks[1] - 12 * s, 12 * s))}>A lake full of <Y>life</Y></T><T x={960} y={128} size={84} k={show * (1 - ramp(frame, marks[3] - 24 * s, 12 * s))}><Y>Diatoms</Y>: algae in glass shells</T><T x={960} y={128} size={84} k={ramp(frame, marks[3] - 10 * s, 24 * s)}>Shells pile up for <Y>millennia</Y></T>
    <T x={1890} y={1050} size={26} fill="#e6eef4" anchor="end">Diatoms drawn hugely enlarged</T>
  </Sheet>{[0, 1, 2].map((i) => <Pic key={i} name="fish" x={((260 + i * 620 + t * 55) % 2200) - 100} y={560 + i * 70 + Math.sin(t * 1.6 + i) * 14} w={210 - i * 24} o={ramp(frame, marks[0], 24 * s) * (1 - die)} />)}</>;
};

/** Water squeezed in a hose, then wind squeezed between two highlands. marks: [the finger presses, the wind]. */
const WindPipeCard: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, press = ramp(frame, marks[0], 34 * s, 'glide'), sw = ramp(frame, marks[1], 40 * s, 'glide'), gap = mix(mix(150, 62, press), 88, sw), cy = 560;
  const half = (x: number) => gap + (190 - gap) * Math.min(1, ((x - 1020) / 520) ** 2), rock = sw;
  const xs = Array.from({length: 49}, (_, i) => i * 40), edge = (d: number) => xs.map((x) => `${x},${cy + d * half(x)}`).join(' ');
  const color = sw > 0.5 ? '#ffe6b0' : '#9fe3ff';
  return <Sheet>
    <polygon points={`0,${cy - 190} ${edge(-1)} 1920,${cy + 190} ${xs.slice().reverse().map((x) => `${x},${cy + half(x)}`).join(' ')}`} fill={sw > 0.5 ? '#c89a5c' : '#2f9fc4'} opacity={0.55} />
    {[-1, 1].map((d) => <g key={d}><polygon points={`${edge(d)} 1920,${cy + d * 262} 0,${cy + d * 262}`} fill="#3f8f43" stroke={INK} strokeWidth={6} opacity={1 - rock} /><polygon points={`${edge(d)} 1920,${cy + d * 330} 1500,${cy + d * 350} 1240,${cy + d * 400} 1020,${cy + d * 350} 800,${cy + d * 410} 480,${cy + d * 340} 0,${cy + d * 330}`} fill="url(#gc-rock)" stroke={INK} strokeWidth={6} opacity={rock} /></g>)}
    {Array.from({length: 46}, (_, i) => { const lane = random(`l${i}`) * 1.7 - 0.85; let x = -80, k = (random(`o${i}`) + t * 0.42) % 1; const goal = k; let acc = 0; const step = 25; const inv = Array.from({length: 82}, (_, n) => half(-80 + n * step)), sum = inv.reduce((a, b) => a + b, 0); for (let n = 0; n < 82; n++) { acc += inv[n] / sum; if (acc >= goal) { x = -80 + n * step + step * (1 - (acc - goal) / (inv[n] / sum)); break; } }
      const v = 190 / half(x); return <line key={i} x1={x} x2={x - 34 * v} y1={cy + lane * half(x)} y2={cy + lane * half(x - 34 * v)} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={0.9} />; })}
    <T x={960} y={118} size={84} k={ramp(frame, 8 * s, 22 * s) * (1 - ramp(frame, marks[1] - 12 * s, 12 * s))}>Squeeze it, it runs <Y>faster</Y></T><T x={960} y={118} size={84} k={sw}>Wind does <Y>the same</Y></T>
    <T x={1020} y={250} size={56} k={sw}>Tibesti</T><T x={1020} y={930} size={56} k={sw}>Ennedi</T>
  </Sheet>;
};

const Print: React.FC<{x: number; y: number; color: string; seed: string; k: number}> = ({x, y, color, seed, k}) => {
  // A whorl of ridges in an oval; each seed leans, stretches and breaks its ridges in its own way.
  const lean = (random(`${seed}l`) - 0.5) * 50, id = `fp-${seed}`;
  return <g transform={`translate(${x} ${y})`} opacity={Math.min(1, k * 3)}>
    <clipPath id={id}><ellipse rx={150} ry={196} /></clipPath>
    <g clipPath={`url(#${id})`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round">
      {Array.from({length: 13}, (_, i) => { const r = 10 + i * 19, sq = 0.62 + random(`${seed}s`) * 0.25, pts = Array.from({length: 73}, (_, n) => { const a = (n / 72) * Math.PI * 2 * Math.min(1, k * 1.6 - i * 0.045), w = 1 + 0.07 * Math.sin(a * 3 + i * 0.5 + random(`${seed}p`) * 6); return `${(Math.cos(a - 1.5) * r * sq * w).toFixed(1)},${(Math.sin(a - 1.5) * r * w + (seed === 'bod' ? r * 0.16 : -r * 0.12)).toFixed(1)}`; }).join(' ');
        return k * 1.6 - i * 0.045 > 0 ? <polyline key={i} points={pts} transform={`rotate(${lean})`} strokeDasharray={`${70 + random(`${seed}d${i}`) * 260} 17`} strokeDashoffset={random(`${seed}o${i}`) * 200} /> : null; })}
    </g></g>;
};
/** Dust caught in the Amazon is compared with dust from two places. marks: [each region has a print, dust is caught, compared]. */
const FingerprintCard: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, a = ramp(frame, marks[0], 80 * s, 'glide'), b = ramp(frame, marks[1], 80 * s, 'glide'), q = ramp(frame, marks[2], 26 * s), scan = Math.sin((frame - marks[2]) / (24 * s));
  return <Sheet>
    <Print x={380} y={500} color="#ffb35c" seed="west" k={a} /><Print x={1540} y={500} color="#ff7f6b" seed="bod" k={a} /><Print x={960} y={500} color="#7be08a" seed="caught" k={b} />
    <T x={380} y={790} size={56} k={a}>West of the Sahara</T><T x={1540} y={790} size={56} k={a}>Bodélé</T><T x={960} y={790} size={56} k={b}>Caught <Y>dust</Y></T>
    {[670, 1250].map((x) => <T key={x} x={x} y={540} size={130} k={q} fill={C.yellowHot}>?</T>)}
    <line x1={780} x2={1140} y1={500 + scan * 170} y2={500 + scan * 170} stroke={C.cyan} strokeWidth={7} opacity={q} style={{filter: `drop-shadow(0 0 12px ${C.cyan})`}} />
    <T x={960} y={128} size={84} k={ramp(frame, 8 * s, 22 * s)}>Dust has a <Y>fingerprint</Y></T>
    <T x={1890} y={1050} size={26} fill="#c9d8e4" anchor="end">Symbol for isotopes of strontium, neodymium and lead</T>
  </Sheet>;
};

/** ATTO tower beside the canopy, heights to scale (2 px = 1 m). marks: [its height, dust arrives]. */
const TowerCard: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, G = 900, m = 2.05, h = 325 * m * ramp(frame, marks[0] - 10 * s, 70 * s, 'glide'), d = ramp(frame, marks[1], 50 * s, 'glide'), n = Math.floor(h / 28);
  return <><Sheet>
    <rect width={1920} height={G} fill="#2c7f93" /><rect y={G} width={1920} height={200} fill="#23401f" />
    {Array.from({length: 90}, (_, i) => { const x = ((random(`tx${i}`) * 2100 + t * (60 + random(`tv${i}`) * 70)) % 2100) - 90; return <circle key={i} cx={2010 - x - 90} cy={150 + random(`ty${i}`) * 560} r={3 + random(`tr${i}`) * 6} fill="#f6d79a" opacity={d * 0.85} />; })}
    <g stroke="#e8eef2" strokeWidth={5}><path d={`M948 ${G}V${G - h}M972 ${G}V${G - h}`} />{Array.from({length: n}, (_, i) => <path key={i} d={`M948 ${G - i * 28}L972 ${G - (i + 1) * 28}M948 ${G - (i + 1) * 28}H972`} strokeWidth={3} />)}</g>
    {[0.5, 0.95].map((k) => <path key={k} d={`M960 ${G - h * k}L${960 - 300 * k} ${G}M960 ${G - h * k}L${960 + 300 * k} ${G}`} stroke="#ffffff88" strokeWidth={2.5} />)}
    <path d={`M1120 ${G}V${G - h}M1100 ${G - h}H1140M1100 ${G}H1140`} stroke={C.yellowHot} strokeWidth={7} /><T x={1160} y={G - h / 2 + 30} size={110} k={ramp(frame, marks[0], 24 * s)} anchor="start" fill={C.yellowHot}>{Math.round(h / m)} m</T>
    <T x={960} y={118} size={84} k={ramp(frame, 8 * s, 22 * s)}>The Amazon <Y>Tall Tower</Y></T>
    <T x={1890} y={1050} size={26} fill="#dfe9ee" anchor="end">ATTO, Brazil. Heights to scale</T>
  </Sheet>{Array.from({length: 27}, (_, i) => { const w = 78 + random(`w${i}`) * 16; return <Pic key={i} name="jungle-tree" x={30 + i * 72} y={G + 16 + (i % 2) * 12} w={w} />; })}</>;
};

/** Two estimates in million tonnes a year, bars to scale. marks: [the new one, the old one]. */
const EstimatesCard: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, px = 1400 / 50, X = 260, a = ramp(frame, marks[0], 50 * s, 'glide'), b = ramp(frame, marks[1], 60 * s, 'glide');
  return <Sheet>
    <T x={960} y={140} size={84} k={ramp(frame, 8 * s, 22 * s)}>Dust on the Amazon, <Y>per year</Y></T>
    <T x={X} y={300} size={54} k={a} anchor="start">Study of 2020</T><rect x={X} y={325} width={10 * px * a} height={110} fill={C.cyan} /><rect x={X} y={325} width={8 * px * a} height={110} fill="#00b5ca" /><T x={X + 10 * px + 30} y={405} size={74} k={a} anchor="start">8–10 <tspan fontSize={48}>million t</tspan></T>
    <T x={X} y={570} size={54} k={b} anchor="start">NASA team, 2015</T><rect x={X} y={595} width={28 * px * b} height={110} fill={P} /><path d={`M${X + 8 * px} 740H${X + mix(8, 48, b) * px}M${X + 8 * px} 722V758M${X + mix(8, 48, b) * px} 722V758`} stroke="#fff" strokeWidth={6} opacity={b} /><T x={X + 28 * px + 30} y={675} size={74} k={b} anchor="start">28 <tspan fontSize={48}>million t</tspan></T><T x={X + 28 * px} y={815} size={44} k={b} fill="#cfe0ee">possible range 8 to 48</T>
    <T x={1890} y={1050} size={26} fill="#c9d8e4" anchor="end">Prospero et al. 2020, Yu et al. 2015. Bars to scale</T>
  </Sheet>;
};

/** 23 grams for a hectare. marks: [the forest plot, 23 g, the cell]. */
const BatteryCard: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, a = ramp(frame, marks[0], 40 * s, 'glide'), g = ramp(frame, marks[1], 50 * s, 'glide'), b = ramp(frame, marks[2], 40 * s, 'glide'), q = (i: number, j: number) => ({x: 520 + (i - j) * 62, y: 330 + (i + j) * 33});
  return <><Sheet>
    <path d={`M520 300L${520 + 8 * 62} ${300 + 8 * 33}L520 ${300 + 16 * 33}L${520 - 8 * 62} ${300 + 8 * 33}Z`} fill="#3a6b2e" stroke="#fff" strokeWidth={6} opacity={a} />
    <T x={520} y={925} size={58} k={a}>1 hectare, <Y>one year</Y></T>
    <g transform={`translate(1400 ${mix(330, 560, b)})`} opacity={b}><rect x={-62} y={-190} width={124} height={330} rx={16} fill="#232b33" stroke={INK} strokeWidth={5} /><path d="M-62 -92V-174Q-62 -190 -46 -190H46Q62 -190 62 -174V-92Z" fill="#d79a3e" /><rect x={-22} y={-214} width={44} height={26} rx={5} fill="url(#gc-steel)" /><rect x={-50} y={-180} width={16} height={310} fill="#fff" opacity={0.25} /><T x={8} y={50} size={56}>AA</T></g>
    <T x={1400} y={300} size={150} k={g} fill={C.yellowHot}>{Math.round(23 * g)} g</T><T x={1400} y={830} size={58} k={g}>of <tspan fill={P}>phosphorus</tspan></T><T x={1400} y={910} size={46} k={b} fill="#cfe0ee">the weight of one AA cell</T>
    <T x={960} y={128} size={84} k={ramp(frame, 8 * s, 22 * s)}>How much is <Y>that?</Y></T>
    <T x={1890} y={1050} size={26} fill="#c9d8e4" anchor="end">Yu et al. 2015: 23 g, possible range 7 to 39</T>
  </Sheet>{Array.from({length: 49}, (_, n) => { const i = Math.floor(n / 7), j = n % 7, p = q(i + 0.6, j + 0.6); return {p, n}; }).sort((x, y) => x.p.y - y.p.y).map(({p, n}) => <Pic key={n} name="jungle-tree" x={p.x} y={p.y + 14} w={122} o={ramp(frame, marks[0] + n * 0.8 * s, 20 * s)} />)}</>;
};

/** A slow push in, so a drawing never stands still while the voice goes on. */
const alive = (Card: React.FC<CardProps>, by = 0.024): React.FC<CardProps> => (p) => {
  const t = p.frame / p.fps;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '88% 96%', transform: `scale(${1 + by * (1 - Math.exp(-t / 9))})`}}><Card {...p} /></div>;
};
export const ForestCycle = alive(ForestCycleCard);
export const PlotTest = alive(PlotTestCard);
export const Balance = alive(BalanceCard);
export const DiatomLake = alive(DiatomLakeCard);
export const WindPipe = alive(WindPipeCard);
export const Fingerprint = alive(FingerprintCard);
export const Tower = alive(TowerCard);
export const Estimates = alive(EstimatesCard);
export const Battery = alive(BatteryCard, 0.007);
