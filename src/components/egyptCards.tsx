import React from 'react';
import {Img, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';
import {Sheet, T, Y, mix} from './greenlandCards.tsx';

/** Full 1920x1080 explainers of the Egypt film. marks: the words on which their steps begin. */
const SAND = '#d8a860', GREEN = '#4fae3f', INK = '#33261b', BLACK_EARTH = '#2b211a';
const Defs = () => <defs>
  <linearGradient id="eg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#17406e" /><stop offset="1" stopColor="#e6b777" /></linearGradient>
  <linearGradient id="eg-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2b974" /><stop offset="1" stopColor="#8a5f33" /></linearGradient>
  <linearGradient id="eg-rock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d9a468" /><stop offset="1" stopColor="#9a6335" /></linearGradient>
</defs>;
const Person: React.FC<{x: number; y: number; s?: number; fill: string; o?: number}> = ({x, y, s = 1, fill, o = 1}) =>
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity={o}><circle cy={-34} r={14} /><path d="M-19 -16Q0 -26 19 -16V24H9V58H-9V24H-19Z" /></g>;
/** Part a..a+len of a progress that runs 0 to 1. */
const part = (v: number, a: number, len: number) => { const t = Math.max(0, Math.min(1, (v - a) / len)); return t * t * (3 - 2 * t); };
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

/** 100 squares of land, 100 people: 95 people crowd onto 5 squares. marks: [95 people, 5 of the land]. */
export const NinetyFive: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, cell = 66, X = 630, Y0 = 200, land = ramp(frame, marks[1], 40 * s);
  return <Sheet><Defs />
    {Array.from({length: 100}, (_, i) => { const c = i % 10, r = Math.floor(i / 10), strip = c === 5 && r < 5; return <rect key={i} x={X + c * cell} y={Y0 + r * cell} width={cell - 5} height={cell - 5} rx={5} fill={strip && land > 0 ? GREEN : SAND} opacity={ramp(frame, (c + r) * 1.2 * s, 16 * s) * (strip ? 1 : 1 - 0.35 * land)} />; })}
    {Array.from({length: 100}, (_, i) => {
      const few = i >= 95, k = ramp(frame, marks[0] + (i % 24) * 1.1 * s, 62 * s, 'glide'), a = {x: X + 30 + (i % 10) * cell, y: Y0 + 30 + Math.floor(i / 10) * cell};
      const b = few ? a : {x: X + 5 * cell + 9 + (i % 4) * 14.5, y: Y0 + 9 + Math.floor(i / 4) * 13.6};
      return <Person key={i} x={mix(a.x, b.x, few ? 0 : k)} y={mix(a.y, b.y, few ? 0 : k)} s={few ? 0.42 : mix(0.42, 0.15, k)} fill={few ? '#fff' : C.yellowHot} o={ramp(frame, 8 * s + i * 0.2 * s, 14 * s)} />;
    })}
    <T x={570} y={480} size={190} k={ramp(frame, marks[0], 22 * s)} anchor="end" fill={C.yellowHot}>95%</T><T x={570} y={560} size={58} k={ramp(frame, marks[0] + 6 * s, 22 * s)} anchor="end">of the people</T>
    <T x={1350} y={480} size={190} k={land} anchor="start" fill="#8fe36f">5%</T><T x={1350} y={560} size={58} k={land} anchor="start">of the land</T>
  </Sheet>;
};

/** Yearly rain to one scale: 1 px = 3.6 mm. marks: [Mumbai, Cairo, Aswan]. */
export const RainBars: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, G = 860, H = 620, items: [string, number, string][] = [['Mumbai', 2500, '2,500 mm'], ['Cairo', 25, '25 mm'], ['Aswan', 1, '1-2 mm']];
  return <Sheet>
    <T x={960} y={150} size={84} k={ramp(frame, 6 * s, 20 * s)}>Rain in <Y>one year</Y></T>
    <rect x={150} y={G} width={1620} height={6} fill="#fff" opacity={0.8} />
    {items.map(([name, mm, text], i) => {
      const x = [400, 1060, 1520][i], on = ramp(frame, marks[i] - 8 * s, 20 * s), h = Math.max(2.5, (mm / 2500) * 570) * ramp(frame, marks[i], (i ? 24 : 80) * s, 'glide');
      return <g key={name} opacity={on}>
        <rect x={x - 110} y={G - H} width={220} height={H} rx={14} fill="#fff" fillOpacity={0.07} stroke="#fff" strokeOpacity={0.55} strokeWidth={5} />
        <rect x={x - 105} y={G - h} width={210} height={h} fill={C.cyan} opacity={0.88} />
        {i === 0 ? Array.from({length: 22}, (_, d) => { const t = ((frame / (46 * s) + rnd(d)) % 1); return <line key={d} x1={x - 90 + rnd(d + 40) * 180} x2={x - 94 + rnd(d + 40) * 180} y1={G - H + 10 + t * (H - 10 - h) - 14} y2={G - H + 10 + t * (H - 10 - h)} stroke="#bff4ff" strokeWidth={4} strokeLinecap="round" opacity={0.75 * Math.sin(Math.PI * t)} />; }) : null}
        <T x={x} y={G + 78} size={58}>{name}</T><T x={i ? x : x + 135} y={i ? G - h - 34 : G - 300} size={i ? 66 : 76} anchor={i ? 'middle' : 'start'} fill={C.yellowHot} k={ramp(frame, marks[i] + 14 * s, 22 * s)}>{text}</T>
      </g>;
    })}
  </Sheet>;
};

/** Little swimmers painted on rock, in the manner of the Cave of Swimmers. A drawing, not a photo. marks: [the people swim]. */
export const SwimCave: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, z = 1.06 + (frame / fps) * 0.012, swim: [number, number, number, number][] = [[470, 430, -8, 1.5], [800, 520, 5, 1.75], [1180, 440, -4, 1.6], [1470, 570, 9, 1.45], [620, 690, 4, 1.35], [1050, 720, -7, 1.6]];
  return <Sheet><Defs />
    <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
      <rect x={-60} y={-60} width={2040} height={1200} fill="url(#eg-rock)" />
      {Array.from({length: 150}, (_, i) => <ellipse key={i} cx={rnd(i) * 1920} cy={rnd(i + 200) * 1080} rx={20 + rnd(i + 400) * 130} ry={6 + rnd(i + 600) * 32} transform={`rotate(${-14 + rnd(i + 800) * 22} ${rnd(i) * 1920} ${rnd(i + 200) * 1080})`} fill={i % 3 ? '#6e3f1e' : '#f3cf96'} opacity={0.05 + rnd(i + 900) * 0.07} />)}
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${150 + i * 480} -60 q${40 - i * 20} 300 ${-30 + i * 25} 560 t${50 - i * 30} 700`} fill="none" stroke="#5f3417" strokeOpacity={0.35} strokeWidth={4} />)}
      {swim.map(([x, y, r, k], i) => { const on = ramp(frame, marks[0] - 40 * s + i * 9 * s, 34 * s), w = Math.sin(frame / (20 * s) + i * 1.3) * on; return (
        <g key={i} transform={`translate(${x + w * 6} ${y + w * 7}) rotate(${r + w * 2}) scale(${k})`} opacity={on * 0.9} fill="none" stroke={i % 3 === 1 ? '#5a1f10' : '#7b2c14'} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={74} cy={-13} r={10} fill={i % 3 === 1 ? '#5a1f10' : '#7b2c14'} stroke="none" /><path d="M62 -6Q20 10 -24 2" strokeWidth={17} />
          <path d={`M56 -4Q86 ${10 + w * 7} 112 ${2 + w * 9}M50 0Q70 ${26 - w * 6} 98 ${30 - w * 8}`} strokeWidth={7} /><path d={`M-22 2Q-58 ${-8 + w * 9} -96 ${-2 + w * 5}M-22 4Q-56 ${16 - w * 9} -92 ${22 - w * 5}`} strokeWidth={9} />
        </g>); })}
    </g>
    <T x={960} y={170} size={92} k={ramp(frame, marks[0], 22 * s)}><Y>Swimmers</Y> in the Sahara?</T>
    <T x={40} y={1050} size={28} anchor="start" fill="#fff3df">Drawing, after the Cave of Swimmers</T>
  </Sheet>;
};

/** Side view of an early whale (Basilosaurus), its tiny hind leg enlarged. Schematic. marks: [the legs]. */
export const WhaleLegs: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, near = ramp(frame, marks[0] - 20 * s, 60 * s, 'glide'), z = mix(1, 2.4, near), cx = mix(960, 650, near), cy = mix(540, 520, near), bone = '#f4e7cb', k = ramp(frame, 4 * s, 60 * s, 'glide');
  const spine = (t: number) => ({x: 1420 - 1130 * t, y: 520 + Math.sin(t * 5.2 + 0.4) * 58});
  return <Sheet><Defs /><rect width={1920} height={1080} fill="url(#eg-sand)" />
    {Array.from({length: 26}, (_, i) => <path key={i} d={`M-40 ${40 + i * 44}q240 ${-20 + rnd(i) * 30} 520 0t520 0t520 0t520 0`} fill="none" stroke="#6b4522" strokeOpacity={0.16} strokeWidth={5} />)}
    <g transform={`translate(960 540) scale(${z}) translate(${-cx} ${-cy})`} stroke={INK} strokeWidth={3} strokeLinejoin="round">
      {Array.from({length: 46}, (_, i) => { const t = i / 45, p = spine(t), h = 34 * (1 - Math.abs(t - 0.45) * 0.9), on = part(k, t * 0.8, 0.2); return <g key={i} opacity={on}>{t < 0.4 && t > 0.03 ? <path d={`M${p.x} ${p.y + 10}q${-34} ${70 * Math.sin((t / 0.4) * 2.6 + 0.4)} ${-2} ${118 * Math.sin((t / 0.4) * 2.6 + 0.4)}`} fill="none" stroke={bone} strokeWidth={8} /> : null}<rect x={p.x - 11} y={p.y - h / 2} width={20} height={h} rx={5} fill={bone} /><path d={`M${p.x - 3} ${p.y - h / 2}v${-h * 0.6}`} stroke={bone} strokeWidth={7} /></g>; })}
      <g opacity={ramp(frame, 2 * s, 18 * s)}><path d="M1424 505q40 -52 120 -44l170 44q16 10 0 18l-160 6q-70 14 -130 0z" fill={bone} /><path d="M1450 560q90 26 250 0l10 -12l-250 -4z" fill={bone} /><circle cx={1520} cy={496} r={11} fill={INK} />{Array.from({length: 9}, (_, i) => <path key={i} d={`M${1590 + i * 13} 529l5 14l5 -14`} fill="#fff" strokeWidth={2} />)}</g>
      <g fill={bone} opacity={ramp(frame, 30 * s, 22 * s)}><path d="M1340 590l-46 74l18 8l48 -70zM1296 668l-52 44l10 12l58 -40z" /></g>
      <g transform="translate(634 500)" fill={near > 0.02 ? C.yellowHot : bone} opacity={ramp(frame, 40 * s, 22 * s)}><path d="M0 0l-14 34l9 4l15 -34zM-14 36l24 26l7 -6l-23 -26zM12 58l-20 12l3 6l20 -10zM14 64l-12 16l5 4l12 -16z" strokeWidth={2} /></g>
    </g>
    <T x={960} y={150} size={92} k={ramp(frame, marks[0] + 24 * s, 24 * s)}>A whale with <Y>legs</Y></T>
    <T x={960} y={890} size={62} k={1 - near}>About 40 million years old</T>
    <T x={40} y={1050} size={28} anchor="start" fill="#fff3df">Drawing, simplified</T>
  </Sheet>;
};

/** Cut through the valley: the river floods the fields, falls, leaves black earth, wheat grows. Schematic. marks: [water rises, water falls, wheat]. */
export const FloodCut: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, up = ramp(frame, marks[0] - 10 * s, 80 * s, 'glide'), down = ramp(frame, marks[1], 70 * s, 'glide');
  const level = mix(760, 640, up) + 120 * down, wave = Array.from({length: 49}, (_, i) => `${i * 40},${level + Math.sin(i * 0.8 + frame / (17 * s)) * 5}`).join(' ');
  const ground = 'M0 430L240 440Q330 470 380 640L760 668Q820 690 850 790H1070Q1100 690 1160 668L1540 640Q1590 470 1680 440L1920 430V1080H0Z', silt = 26 * down;
  const head = (b: number, k: number, t: React.ReactNode) => <T x={960} y={150} size={92} k={k * (1 - ramp(frame, b, 14 * s))}>{t}</T>;
  return <Sheet><Defs /><rect width={1920} height={1080} fill="url(#eg-sky)" />
    <circle cx={1560} cy={210} r={62} fill="#ffe9ae" /><polygon points={`0,1080 ${wave} 1920,1080`} fill={up > 0.3 && down < 0.7 ? '#8a7340' : '#2f8fae'} opacity={0.92} />
    <path d={ground} fill="url(#eg-sand)" stroke={INK} strokeWidth={5} />
    <g opacity={down}>{[[380, 640, 760, 668], [1160, 668, 1540, 640]].map(([a, b, c, d]) => <polygon key={a} points={`${a},${b} ${c},${d} ${c},${d - silt} ${a},${b - silt}`} fill={BLACK_EARTH} />)}</g>
    <polyline points={wave} fill="none" stroke="#fff" strokeOpacity={0.5 * up * (1 - down)} strokeWidth={4} />
    {head(marks[1], ramp(frame, marks[0], 22 * s), <>Flood, <Y>without rain</Y></>)}{head(marks[2], ramp(frame, marks[1] + 20 * s, 22 * s), <>It leaves <Y>black soil</Y></>)}<T x={960} y={150} size={92} k={ramp(frame, marks[2] + 10 * s, 22 * s)}>Free <Y>fertiliser</Y>, every year</T>
    <T x={210} y={390} size={52} k={ramp(frame, 10 * s, 20 * s)}>Desert</T><T x={1710} y={390} size={52} k={ramp(frame, 10 * s, 20 * s)}>Desert</T><T x={960} y={900} size={58} k={ramp(frame, 10 * s, 20 * s)}>Nile</T>
    <T x={40} y={1050} size={28} anchor="start" fill="#fff3df">Drawing, not to scale</T>
  </Sheet>;
};
/** The same cut with wheat pictures on top. */
export const Flood: React.FC<CardProps> = (p) => {
  const s = p.fps / 60, k0 = p.marks[2];
  return <><FloodCut {...p} />{[0, 1, 2, 3, 4, 5].map((i) => { const left = i < 3, x = left ? 395 + i * 118 : 1175 + (i - 3) * 118, k = ramp(p.frame, k0 + i * 7 * s, 44 * s, 'glide'), base = left ? 620 + i * 9 : 640 - (i - 3) * 9; return <Img key={i} src={staticFile('stickers/library/wheat.png')} style={{position: 'absolute', left: x, top: base - 170 * k + 14, height: 170 * k, opacity: Math.min(1, k * 3)}} />; })}</>;
};

/** Cut from the sea to the Qattara Depression. Heights to scale (1 m = 1.5 px), distance not. marks: [canal, water falls, electricity]. */
export const QattaraCut: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, SEA = 480, m = 1.5, dig = ramp(frame, marks[0], 60 * s, 'glide'), fall = ramp(frame, marks[1], 60 * s, 'glide'), power = ramp(frame, marks[2], 30 * s), low = SEA + 133 * m;
  return <Sheet><Defs /><rect width={1920} height={1080} fill="url(#eg-sky)" />
    <path d={`M0 ${SEA}H470V1080H0Z`} fill="url(#gc-sea)" />
    <path d={`M330 1080L470 ${SEA + 40}Q500 ${SEA - 10} 560 ${SEA - 40}L760 ${SEA - 200 * m * 0.55}Q900 ${SEA - 200 * m * 0.72} 1010 ${SEA - 200 * m * 0.5}L1080 ${SEA - 20}L1180 ${low - 30}Q1240 ${low} 1360 ${low}H1920V1080Z`} fill="url(#eg-sand)" stroke={INK} strokeWidth={5} />
    <path d={`M440 ${SEA + 12}H${440 + 655 * dig}`} stroke="#2aa7cf" strokeWidth={30 * Math.min(1, dig * 8)} strokeLinecap="butt" />
    <path d={`M1090 ${SEA + 12}Q1150 ${SEA + 30} 1200 ${low - 26}`} fill="none" stroke="#2aa7cf" strokeWidth={26} pathLength={1} strokeDasharray={`${fall} 2`} />
    <path d={`M1190 ${low - 50 * fall}H1920V${low + 14}H1330Q1230 ${low + 8} 1190 ${low - 50 * fall}`} fill="#2f8fae" opacity={fall * 0.85} />
    <g transform={`translate(1190 ${low - 96})`} opacity={power}><circle r={50} fill="#fff" stroke={INK} strokeWidth={6} /><path d="M6 -32L-20 6H-2L-8 32L20 -8H2Z" fill={C.yellowHot} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>
    <line x1={0} x2={1920} y1={SEA} y2={SEA} stroke="#fff" strokeWidth={4} strokeDasharray="18 14" opacity={0.7} />
    <path d={`M1450 ${SEA + 6}V${low - 6}M1432 ${SEA + 6}H1468M1432 ${low - 6}H1468`} stroke={C.yellowHot} strokeWidth={7} /><T x={1490} y={SEA + 118} size={86} anchor="start" fill={C.yellowHot} k={ramp(frame, 12 * s, 22 * s)}>-133 m</T>
    <T x={180} y={SEA + 120} size={54} k={ramp(frame, 8 * s, 20 * s)}>Sea</T><T x={1520} y={low + 110} size={54} k={ramp(frame, 8 * s, 20 * s)}>Qattara Depression</T>
    <T x={960} y={140} size={92} k={ramp(frame, marks[0], 22 * s)}>Sea water into the <Y>desert</Y>?</T>
    <T x={40} y={1050} size={28} anchor="start" fill="#fff3df">Depth to scale, hills and distance simplified</T>
  </Sheet>;
};

/** Abu Simbel cut into blocks and rebuilt 64 m higher while the lake rises. Drawing. marks: [cut into blocks, lifted, joined]. */
export const TempleLift: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, cut = ramp(frame, marks[0], 40 * s), up = ramp(frame, marks[1], 130 * s, 'glide'), OLD = 850, NEW = 480, water = mix(980, 700, ramp(frame, marks[1] + 20 * s, 150 * s, 'glide'));
  const cols = 9, rows = 5, W = 58, H = 46, stone = ['#e0b27a', '#d6a56b', '#e8bd87'];
  const statue = (x: number, i: number) => <g key={i} transform={`translate(${x} 0)`} fill="#c98f55" stroke={INK} strokeWidth={4} strokeLinejoin="round"><path d="M-34 0V-70H-26V-122Q-30 -132 -22 -150H22Q30 -132 26 -122V-70H34V0Z" /><path d="M-24 -150Q-30 -196 0 -200Q30 -196 24 -150Z" /><circle cy={-166} r={15} fill="#e0b27a" /><path d="M-9 -200L-5 -224H5L9 -200Z" /></g>;
  const temple = (o: number, y: number) => <g transform={`translate(960 ${y})`} opacity={o}><path d="M-272 0L-248 -262H248L272 0Z" fill="#d6a56b" stroke={INK} strokeWidth={5} /><rect x={-26} y={-104} width={52} height={104} fill="#3b2616" stroke={INK} strokeWidth={4} />{[-190, -90, 90, 190].map(statue)}</g>;
  const moving = cut > 0 && up < 1;
  return <Sheet><Defs /><rect width={1920} height={1080} fill="url(#eg-sky)" />
    <path d={`M0 ${NEW + 20}L620 ${NEW}H1300L1920 ${NEW + 20}V1080H0Z`} fill="#c08e52" opacity={0.6} /><path d={`M0 ${OLD}H1920V1080H0Z`} fill="url(#eg-sand)" />
    {temple(up > 0 ? 0 : 1, OLD)}
    {moving ? Array.from({length: cols * rows}, (_, i) => { const c = i % cols, r = Math.floor(i / cols), k = part(up, ((i * 7) % (cols * rows)) / (cols * rows) * 0.55 + r * 0.02, 0.4), x = 960 + (c - 4) * (W + 5 * cut) - W / 2, y = mix(OLD, NEW, k) - (r + 1) * (H + 5 * cut); return <rect key={i} x={x + Math.sin(k * Math.PI) * (c - 4) * 26} y={y - Math.sin(k * Math.PI) * 60} width={W} height={H} rx={3} fill={stone[i % 3]} stroke={INK} strokeWidth={4} opacity={up > 0 ? 1 : cut * 0.55} />; }) : null}
    {temple(part(up, 0.93, 0.07), NEW)}
    <rect y={water} width={1920} height={1080 - water} fill="url(#gc-sea)" opacity={0.72 * ramp(frame, marks[1], 40 * s)} />
    <g opacity={ramp(frame, marks[1] + 60 * s, 24 * s)}><path d={`M1420 ${OLD}V${NEW}M1398 ${OLD}H1442M1398 ${NEW}H1442`} stroke={C.yellowHot} strokeWidth={8} /></g><T x={1470} y={620} size={96} anchor="start" fill={C.yellowHot} k={ramp(frame, marks[1] + 60 * s, 24 * s)}>+64 m</T>
    <T x={960} y={130} size={92} k={ramp(frame, marks[0], 22 * s) * (1 - ramp(frame, marks[2], 14 * s))}>Cut into <Y>1,000+</Y> blocks</T><T x={960} y={130} size={92} k={ramp(frame, marks[2] + 16 * s, 22 * s)}>Rebuilt <Y>higher up</Y></T>
    <T x={40} y={1050} size={28} anchor="start" fill="#fff3df">Drawing of Abu Simbel, simplified</T>
  </Sheet>;
};

/** River cut with the dam: electricity on, black soil stuck behind the wall. Schematic. marks: [electricity, soil comes, stuck]. */
export const SiltDam: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, on = ramp(frame, marks[0], 30 * s), soil = ramp(frame, marks[1], 30 * s), stuck = ramp(frame, marks[2], 30 * s), pile = ramp(frame, marks[1], 200 * s, 'glide');
  return <Sheet><Defs /><rect width={1920} height={1080} fill="url(#eg-sky)" />
    <rect y={400} width={1010} height={680} fill="url(#gc-sea)" /><rect x={1100} y={740} width={820} height={340} fill="url(#gc-sea)" />
    <path d="M0 850L960 890H1920V1080H0Z" fill="url(#eg-sand)" stroke={INK} strokeWidth={5} />
    <path d={`M${mix(960, 80, pile)} ${mix(890, 858, pile)}Q700 ${890 - 150 * pile} 960 ${890 - 200 * pile}V890Z`} fill={BLACK_EARTH} />
    {Array.from({length: 46}, (_, i) => { const t = (frame / (190 * s) + rnd(i)) % 1; return <circle key={i} cx={t * 940} cy={mix(440 + rnd(i + 60) * 300, 800 - rnd(i + 60) * 90, t * t)} r={5 + rnd(i + 90) * 6} fill={BLACK_EARTH} opacity={soil * Math.min(1, (1 - t) * 5) * Math.min(1, t * 8)} />; })}
    <path d="M930 890L985 330H1075L1180 890Z" fill="#b9a98f" stroke={INK} strokeWidth={6} /><path d="M948 700H1144M966 520H1112" stroke={INK} strokeOpacity={0.35} strokeWidth={4} />
    <g transform="translate(1420 520)" opacity={on}><circle r={78} fill="#fff" stroke={INK} strokeWidth={7} /><path d="M10 -50L-32 10H-4L-12 50L32 -12H4Z" fill={C.yellowHot} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
    <T x={960} y={130} size={92} k={ramp(frame, marks[0], 22 * s) * (1 - ramp(frame, marks[1], 14 * s))}>Power, and <Y>no more floods</Y></T><T x={960} y={130} size={92} k={ramp(frame, marks[1] + 16 * s, 22 * s)}>But the soil is <tspan fill={C.danger}>stuck</tspan></T>
    <T x={430} y={330} size={56} k={ramp(frame, 10 * s, 20 * s)}>Lake Nasser</T><T x={1530} y={690} size={52} k={stuck}>Delta: no new soil</T>
    <T x={40} y={1050} size={28} anchor="start" fill="#fff3df">Drawing, not to scale</T>
  </Sheet>;
};

/** Water per person and year, areas to scale. marks: [1960s, today]. */
export const WaterShare: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, G = 800, box = (x: number, v: number, k: number, wide: number) => { const h = (v / 2000) * 520 * k; return <g><rect x={x - wide / 2} y={G - 540} width={wide} height={540} rx={10} fill="#fff" fillOpacity={0.06} stroke="#fff" strokeOpacity={0.5} strokeWidth={5} opacity={Math.min(1, k * 4)} /><rect x={x - wide / 2 + 5} y={G - h} width={wide - 10} height={h} fill={v < 600 ? C.danger : C.cyan} opacity={0.88} /></g>; };
  const a = ramp(frame, marks[0], 60 * s, 'glide'), b = ramp(frame, marks[1], 50 * s, 'glide'), line = ramp(frame, marks[1] + 30 * s, 40 * s, 'glide');
  // Until the first figure is spoken: one person and a drop that keeps shrinking.
  const on = ramp(frame, 12 * s, 24 * s) * (1 - ramp(frame, marks[0] - 16 * s, 16 * s)), t = Math.max(0, Math.min(1, (frame - 40 * s) / Math.max(1, marks[0] - 56 * s))), drop = mix(3.1, 1.35, t);
  const wave = (from: number, y: number) => `M${from} ${y}` + Array.from({length: 33}, (_, i) => `L${from + i * 10} ${y - 8 * (1 + Math.sin(i * 0.42 + frame / (11 * s))) * Math.sin((i / 32) * Math.PI)}`).join('') + `V${y}Z`;
  return <Sheet>
    <T x={960} y={150} size={84} k={ramp(frame, 8 * s, 22 * s)}>Water for <Y>one person</Y>, one year</T>
    <g opacity={on}><Person x={700} y={600} s={4.4} fill="#fff" />
      <g transform={`translate(1200 ${850 - 72 * drop})`}><path d="M0 -118C0 -118 72 -30 72 20A72 72 0 0 1 -72 20C-72 -30 0 -118 0 -118Z" transform={`scale(${drop + 0.03 * Math.sin(frame / (14 * s))})`} fill={C.cyan} opacity={0.9} /></g></g>
    {a > 0.98 && <path d={wave(460, G - 520)} fill={C.cyan} opacity={0.88} />}
    {box(620, 2000, a, 330)}{box(1300, 473, b, 330)}
    <T x={620} y={G + 86} size={62} k={ramp(frame, marks[0], 20 * s)}>1960s</T><T x={1300} y={G + 86} size={62} k={ramp(frame, marks[1], 20 * s)}>2026</T>
    <T x={620} y={560} size={70} k={ramp(frame, marks[0] + 20 * s, 22 * s)}>2,000 m³</T><T x={1300} y={600} size={88} fill={C.yellowHot} k={ramp(frame, marks[1] + 14 * s, 22 * s)}>473 m³</T>
    <line x1={1090} x2={1090 + 420 * line} y1={G - 130} y2={G - 130} stroke="#fff" strokeWidth={5} strokeDasharray="16 12" /><T x={1530} y={G - 128} size={42} anchor="start" k={line}>500 m³:</T><T x={1530} y={G - 82} size={36} anchor="start" k={line}>absolute scarcity</T>
  </Sheet>;
};

/** One dot = 30,000 people: 217 planned, one lives there. marks: [plan, living there]. */
export const EmptyCity: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, n = 217, cols = 31, one = ramp(frame, marks[1], 30 * s);
  return <Sheet>
    {Array.from({length: n}, (_, i) => { const c = i % cols, r = Math.floor(i / cols), me = i === 108, on = ramp(frame, marks[0] + (c * 1.6 + r) * s, 20 * s); return <Person key={i} x={330 + c * 42} y={330 + r * 76} s={me ? 0.62 + one * 0.3 : 0.62} fill={me && one > 0 ? C.yellowHot : '#6d87a1'} o={on * (me ? 1 : 0.75 - 0.35 * one)} />; })}
    <T x={960} y={170} size={92} k={ramp(frame, marks[0], 22 * s) * (1 - ramp(frame, marks[1], 14 * s))}>Planned: <Y>6.5 million</Y> people</T><T x={960} y={170} size={92} k={ramp(frame, marks[1] + 16 * s, 22 * s)}>Living there: about <Y>30,000</Y></T>
    <T x={960} y={905} size={32} fill="#c9d8e4">One figure = 30,000 people. Residents: figure of the city's developer, 2026</T>
  </Sheet>;
};
