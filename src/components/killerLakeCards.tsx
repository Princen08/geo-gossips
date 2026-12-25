import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C, MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';

/** Full 1920x1080 explainers of the killer lake film (Lake Nyos). marks: the words on which their steps begin. */
type P = CardProps;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const T: React.FC<{x: number; y: number; size: number; k?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x, y, size, k = 1, fill = '#fff', anchor = 'middle', children}) =>
  <text x={x} y={y + (1 - k) * 26} opacity={k} style={{font: `800 ${size}px ${MAP_FONT}`, fill, textAnchor: anchor, letterSpacing: -size * 0.02, filter: 'drop-shadow(0 4px 9px rgba(0,0,0,.7))'}}>{children}</text>;
const Y: React.FC<{children: React.ReactNode}> = ({children}) => <tspan fill={C.yellowHot}>{children}</tspan>;
const Small: React.FC<{children: React.ReactNode; k?: number}> = ({children, k = 1}) => <T x={1840} y={1052} size={28} anchor="end" fill="#d3dfe8" k={k}>{children}</T>;
const Sheet: React.FC<{children: React.ReactNode; night?: boolean}> = ({children, night}) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{display: 'block', position: 'absolute', inset: 0}}>
    <defs>
      <radialGradient id="kl-back" cx="50%" cy="38%" r="80%"><stop offset="0" stopColor={night ? '#14304f' : '#1d4f86'} /><stop offset="1" stopColor={night ? '#050d18' : '#0a1f3a'} /></radialGradient>
      <linearGradient id="kl-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3aa6d8" /><stop offset=".35" stopColor="#1b6fa6" /><stop offset="1" stopColor="#0a2c4e" /></linearGradient>
      <linearGradient id="kl-rust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b5583a" /><stop offset="1" stopColor="#5a2a22" /></linearGradient>
      <linearGradient id="kl-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7d6450" /><stop offset="1" stopColor="#33261f" /></linearGradient>
      <linearGradient id="kl-gas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef6f8" stopOpacity="0" /><stop offset=".22" stopColor="#e6f1f4" stopOpacity=".62" /><stop offset="1" stopColor="#dbe9ee" stopOpacity=".8" /></linearGradient>
      <radialGradient id="kl-glow"><stop offset="0" stopColor="#ffd36b" stopOpacity=".95" /><stop offset=".35" stopColor="#ff9f2e" stopOpacity=".4" /><stop offset="1" stopColor="#ff8a1e" stopOpacity="0" /></radialGradient>
      <radialGradient id="kl-magma"><stop offset="0" stopColor="#ffd15c" /><stop offset=".45" stopColor="#ff6a1f" /><stop offset="1" stopColor="#a3200e" /></radialGradient>
      <linearGradient id="kl-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".25" stopColor="#cfe8f3" stopOpacity=".18" /><stop offset=".8" stopColor="#cfe8f3" stopOpacity=".12" /><stop offset="1" stopColor="#fff" stopOpacity=".4" /></linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#kl-back)" />
    {children}
  </svg>
);
const Pic: React.FC<{src: string; x: number; y: number; w: number; k?: number; flip?: boolean; turn?: number; grey?: number; /** 0-1: sunk to the ground. */ down?: number}> = ({src, x, y, w, k = 1, flip, turn = 0, grey = 0, down = 0}) =>
  <Img src={staticFile(`stickers/library/${src}.png`)} style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translateY(-100%) translateY(${(1 - k) * 34}px) rotate(${turn}deg) scale(${flip ? -1 : 1}, ${1 - down * 0.52})`, transformOrigin: '50% 100%', opacity: k, filter: `grayscale(${grey}) brightness(${1 - grey * 0.35}) drop-shadow(0 6px 8px rgba(0,0,0,.45))`}} />;
const Arrow: React.FC<{d: string; k: number; color?: string; w?: number; head: [number, number, number]}> = ({d, k, color = '#fff', w = 11, head: [x, y, r]}) => <g opacity={Math.min(1, k * 3)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
  <path d={d} pathLength={1} strokeDasharray={`${k} 2`} /><path d="M-30 -26L4 0L-30 26" transform={`translate(${x} ${y}) rotate(${r})`} opacity={ramp(k, 0.8, 0.2)} />
</g>;

/* The lake in cross-section: 2.5 px = 1 m of depth, so 208 m are 520 px. Width is not to scale. */
const TOP = 330, FLOOR = 850, M = 2.5;
const BASIN = `M330 ${TOP}C400 ${TOP + 260} 430 ${FLOOR} 600 ${FLOOR}H1320C1490 ${FLOOR} 1520 ${TOP + 260} 1590 ${TOP}Z`;
const LAND = `M0 1080V250Q110 150 220 230Q290 280 330 ${TOP}C400 ${TOP + 260} 430 ${FLOOR} 600 ${FLOOR}H1320C1490 ${FLOOR} 1520 ${TOP + 260} 1590 ${TOP}Q1640 270 1730 245Q1830 220 1920 290V1080Z`;
/** Drops of gas spread over a part of the lake, floating a little. n: how many are visible (fractions fade in). */
const Dots: React.FC<{n: number; max?: number; seed: string; y0?: number; frame: number; s: number}> = ({n, max = 220, seed, y0 = 620, frame, s}) => <g fill="#dff6ff">{Array.from({length: max}, (_, i) => {
  const y = mix(y0, FLOOR - 16, random(`${seed}y${i}`) ** 0.75), half = 480 - Math.max(0, y - 700) * 0.55;
  return <circle key={i} cx={960 + (random(`${seed}x${i}`) * 2 - 1) * half + Math.sin(frame / (46 * s) + i) * 4} cy={y + Math.cos(frame / (52 * s) + i * 2) * 3} r={3 + random(`${seed}r${i}`) * 3} opacity={0.85 * Math.max(0, Math.min(1, n - i))} />;
})}</g>;
/** Bubbles that climb and grow. k: 0-1 how violent. */
const Bubbles: React.FC<{k: number; frame: number; s: number; x?: number; half?: number; from?: number; to?: number; max?: number; big?: number}> = ({k, frame, s, x = 960, half = 330, from = FLOOR - 20, to = TOP, max = 120, big = 15}) => <g fill="#f2fbff" stroke="#fff" strokeOpacity={0.8} strokeWidth={1.5}>{Array.from({length: max}, (_, i) => {
  const speed = 130 + random(`bs${i}`) * 90, q = (frame / (speed * s) + random(`bp${i}`)) % 1, y = mix(from, to, q), w = half * (0.35 + 0.65 * q);
  return <circle key={i} cx={x + (random(`bx${i}`) * 2 - 1) * w} cy={y} r={2 + big * q * (0.35 + 0.65 * random(`br${i}`))} fillOpacity={0.5} opacity={Math.max(0, Math.min(1, k * max - i)) * Math.min(1, q * 8) * Math.min(1, (1 - q) * 8)} />;
})}</g>;
const Lake: React.FC<{children?: React.ReactNode; rust?: number; level?: number}> = ({children, rust = 0, level = 0}) => <>
  <path d={LAND} fill="url(#kl-rock)" /><path d={`M0 250Q110 150 220 230Q290 280 330 ${TOP}M1590 ${TOP}Q1640 270 1730 245Q1830 220 1920 290`} fill="none" stroke="#4d8b45" strokeWidth={16} strokeLinecap="round" />
  <clipPath id="kl-basin"><path d={BASIN} /></clipPath>
  <g clipPath="url(#kl-basin)"><rect x={300} y={TOP + level} width={1320} height={560} fill="url(#kl-water)" /><rect x={300} y={TOP + level} width={1320} height={560} fill="url(#kl-rust)" opacity={rust} />{children}</g>
</>;

/** A small copy of the lake in a window of its own. */
const Window: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => <><clipPath id={id}><rect y={190} width={1920} height={800} rx={44} /></clipPath><g clipPath={`url(#${id})`}><rect y={190} width={1920} height={800} fill="#2b6aa3" />{children}</g><rect y={190} width={1920} height={800} rx={44} fill="none" stroke="#fff" strokeWidth={9} /></>;

/** marks: [the depth, the tower]. Tower 72.5 m, lake 208 m, to scale. */
export const NyosDepth: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, d = ramp(frame, marks[0], 60 * s, 'glide'), h = 72.5 * M;
  const minar = (y: number, o: number, key: number) => <g key={key} transform={`translate(1120 ${y})`} opacity={o}>
    <path d={`M-27 0L-10 ${-h + 14}H10L27 0Z`} fill="#c96f45" stroke="#3a1d10" strokeWidth={3} />{[0.33, 0.55, 0.72, 0.87].map((q) => <rect key={q} x={-mix(33, 13, q)} y={-h * q - 5} width={mix(66, 26, q)} height={9} fill="#eccba4" stroke="#3a1d10" strokeWidth={2} />)}<path d={`M-10 ${-h + 14}Q0 ${-h - 6} 10 ${-h + 14}Z`} fill="#eccba4" stroke="#3a1d10" strokeWidth={2} />{[-16, 0, 16].map((x) => <line key={x} x1={x} x2={x * 0.4} y1={-6} y2={-h + 20} stroke="#7d3c20" strokeWidth={2} opacity={0.6} />)}</g>;
  return <Sheet><Lake>
    {[0, 1, 2].map((i) => minar(FLOOR - i * h, ramp(frame, marks[1] + i * 16 * s, 24 * s) * (i ? 0.62 : 1), i))}</Lake>
    <g stroke={C.yellowHot} strokeWidth={8} strokeLinecap="round"><path d={`M760 ${TOP}V${mix(TOP, FLOOR, d)}`} opacity={Math.min(1, d * 9)} /><path d={`M738 ${TOP}H782M738 ${mix(TOP, FLOOR, d)}H782`} opacity={Math.min(1, d * 9)} /></g>
    <T x={725} y={620} size={120} anchor="end" k={ramp(frame, marks[0], 24 * s)}><Y>{Math.round(208 * d)} m</Y></T>
    <T x={960} y={150} size={86} k={ramp(frame, marks[1], 24 * s)}>About <Y>3 ×</Y> Qutub Minar</T><Small>Heights to scale, width not</Small>
  </Sheet>;
};

/** marks: [lamps found out, oil left, something choked the fire] */
export const LampClue: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, out = ramp(frame, marks[0], 46 * s, 'glide'), oil = ramp(frame, marks[1], 26 * s), f = Math.sin(frame / (5 * s)) * 5 + Math.sin(frame / (3.1 * s)) * 3, a = 1 - out, gas = ramp(frame, marks[2], 90 * s, 'glide');
  return <Sheet night>
    <rect y={850} width={1920} height={230} fill="#3a2518" /><rect y={850} width={1920} height={10} fill="#6d4a30" />
    <circle cx={960} cy={420} r={560} fill="url(#kl-glow)" opacity={a * (0.85 + f * 0.012)} />
    <g transform="translate(960 850)" stroke="#20130b" strokeWidth={6}>
      <path d="M-120 0H120L92 -34H-92Z" fill="#b98a3d" /><path d="M-40 -34Q-150 -60 -150 -140Q-150 -222 -60 -238H60Q150 -222 150 -140Q150 -60 40 -34Z" fill="#cfe6ee" fillOpacity={0.35} />
      <path d="M-40 -40Q-141 -66 -144 -140Q-144 -150 -142 -160H142Q144 -150 144 -140Q141 -66 40 -40Z" fill="#e2a72c" stroke="none" /><path d="M-142 -160H142" stroke="#ffe08a" strokeWidth={5} />
      <path d="M-62 -238H62L48 -290H-48Z" fill="#b98a3d" /><path d="M-52 -290Q-120 -400 -62 -500Q-44 -560 -44 -640H44Q44 -560 62 -500Q120 -400 52 -290Z" fill="url(#kl-glass)" stroke="#dcebf2" strokeOpacity={0.8} strokeWidth={5} />
      <rect x={-13} y={-318} width={26} height={30} fill="#efe6d2" strokeWidth={3} />
    </g>
    <g opacity={a}><path d={`M960 ${360 + out * 120 + f}Q${1010 + f} 460 995 512Q980 545 960 545Q940 545 925 512Q${910 - f} 460 960 ${360 + out * 120 + f}Z`} fill="#ffb52e" /><path d={`M960 ${430 + out * 70}Q985 490 976 518Q968 538 960 538Q952 538 944 518Q935 490 960 ${430 + out * 70}Z`} fill="#fff3c4" /></g>
    {[0, 1, 2].map((i) => { const q = Math.min(1, Math.max(0, (frame - marks[0] - (26 + i * 22) * s) / (170 * s))); return <path key={i} d={`M960 ${520 - q * 300}q${26 + i * 7} -40 0 -80t0 -80`} fill="none" stroke="#c9d3da" strokeWidth={9 - i} strokeLinecap="round" opacity={0.55 * Math.sin(q * Math.PI)} />; })}
    <rect y={mix(850, 480, gas)} width={1920} height={mix(0, 370, gas)} fill="url(#kl-gas)" opacity={0.6 * gas} />
    <T x={960} y={140} size={86} k={ramp(frame, 6 * s, 22 * s)}><Y>Clue 1:</Y> the lamp</T>
    <Arrow d="M1330 700Q1230 660 1130 716" k={oil} color={C.yellowHot} head={[1130, 716, 152]} /><T x={1350} y={722} size={74} anchor="start" k={oil}>Oil <Y>still inside</Y></T>
    <T x={570} y={560} size={74} anchor="end" k={ramp(frame, marks[2], 24 * s)}>No <Y>air</Y> to burn</T>
  </Sheet>;
};

const HILL = 'M0 1080V430Q220 330 430 380Q620 430 760 640Q880 830 1080 850H1920V1080Z';
/** marks: [dead below, grazing above] */
export const CowClue: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, gas = ramp(frame, marks[0] - 40 * s, 90 * s, 'glide'), low = ramp(frame, marks[0], 40 * s, 'glide'), up = ramp(frame, marks[1], 26 * s);
  return <><Sheet><path d={HILL} fill="url(#kl-rock)" /><path d="M0 430Q220 330 430 380Q620 430 760 640Q880 830 1080 850H1920" fill="none" stroke="#4d8b45" strokeWidth={22} /></Sheet>
    {[1240, 1480, 1720].map((x, i) => <Pic key={x} src="cow" x={x} y={862 + low * 6} w={215} k={ramp(frame, (4 + i * 6) * s, 22 * s)} flip={i === 1} turn={low * (i === 1 ? -7 : 7)} down={low} grey={low} />)}
    {[150, 340].map((x, i) => <Pic key={x} src="cow" x={x + Math.sin(frame / (70 * s) + i) * 9} y={(i ? 372 : 404)} w={205} k={ramp(frame, (4 + i * 6) * s, 22 * s)} flip={i === 0} turn={Math.sin(frame / (34 * s) + i * 2) * 1.6} />)}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <clipPath id="kl-valley"><path d="M430 380Q620 430 760 640Q880 830 1080 850H1920V300H430Z" /></clipPath>
      <g clipPath="url(#kl-valley)"><rect x={mix(1920, 600, gas)} y={610} width={1400} height={250} fill="url(#kl-gas)" opacity={gas} /></g>
      <T x={960} y={140} size={86} k={ramp(frame, 6 * s, 22 * s)}><Y>Clue 2:</Y> the cows</T>
      <T x={1480} y={560} size={80} k={ramp(frame, marks[0], 24 * s)}>Below: <tspan fill={C.danger}>dead</tspan></T><T x={560} y={300} size={80} anchor="start" k={up}>Above: <tspan fill={C.green}>grazing</tspan></T>
    </svg></>;
};

/** marks: [the only two-storey house, the others, upstairs, all survived]. The house is a drawing, not the real building. */
export const ClinicClue: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, gas = ramp(frame, marks[1] - 10 * s, 120 * s, 'glide'), warm = ramp(frame, marks[2], 40 * s, 'glide'), G = 880;
  const mother = (x: number, i: number) => { const k = ramp(frame, marks[2] + i * 10 * s, 24 * s), b = Math.sin(frame / (44 * s) + i) * 2.5; return <g key={x} transform={`translate(${x} ${548 + (1 - k) * 20}) rotate(${b})`} opacity={k}><circle cy={-104} r={22} fill="#6b3f26" /><path d="M-25 -116Q0 -142 25 -116Q14 -108 -25 -108Z" fill={['#e24f3d', '#f0b429', '#2f9e8f'][i]} /><path d="M-34 0Q-40 -78 0 -82Q40 -78 34 0Z" fill={['#e24f3d', '#f0b429', '#2f9e8f'][i]} /><ellipse cx={8} cy={-42} rx={27} ry={14} fill="#fff7e8" stroke="#c9b79a" strokeWidth={2} transform="rotate(-14 8 -42)" /><circle cx={28} cy={-52} r={9} fill="#7a4a2e" /></g>; };
  return <><Sheet night>
    <rect y={G} width={1920} height={200} fill="#2d3b26" />
    <g transform={`translate(960 ${G})`} stroke="#22160d" strokeWidth={6} opacity={ramp(frame, marks[0] - 20 * s, 30 * s)}>
      <rect x={-330} y={-640} width={660} height={640} fill="#d8c3a0" /><path d="M-370 -640L0 -770L370 -640Z" fill="#a14a33" /><rect x={-346} y={-318} width={692} height={20} fill="#8c7355" />
      <rect x={-280} y={-570} width={560} height={236} fill="#1f2a38" /><rect x={-280} y={-570} width={560} height={236} fill="#ffcf73" opacity={warm} stroke="none" />
      <rect x={-280} y={-240} width={130} height={130} fill="#16202c" /><rect x={150} y={-240} width={130} height={130} fill="#16202c" /><rect x={-60} y={-230} width={120} height={230} fill="#5c3b26" />
      <g strokeWidth={0} fill={C.danger}><rect x={-11} y={-728} width={22} height={66} /><rect x={-33} y={-706} width={66} height={22} /></g>
    </g>
    {[780, 960, 1140].map(mother)}
  </Sheet>
  {[230, 480, 1440, 1690].map((x, i) => <Pic key={x} src="hut" x={x} y={G + 22} w={230} k={ramp(frame, (4 + i * 5) * s, 24 * s)} flip={i % 2 === 1} grey={gas * 0.6} />)}
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <g opacity={gas}><rect y={mix(G, 574, gas)} width={1920} height={mix(0, G - 574, gas)} fill="url(#kl-gas)" /></g>
    <T x={960} y={76} size={64} k={ramp(frame, 6 * s, 22 * s)}><Y>Clue 3:</Y> two floors</T>
    <T x={90} y={520} size={62} anchor="start" k={ramp(frame, marks[1] + 30 * s, 24 * s)}>Ground: <tspan fill={C.danger}>deadly</tspan></T>
    <T x={1335} y={330} size={62} anchor="start" k={ramp(frame, marks[2] + 10 * s, 24 * s)}>Mothers, babies</T><T x={1335} y={416} size={82} anchor="start" k={ramp(frame, marks[3], 24 * s)}><tspan fill={C.green}>All alive</tspan></T>
    <Small>Drawing, not the real building</Small>
  </svg></>;
};

/** marks: [puts out fire, hugs the ground, spares the high, heavier than air] */
export const ThreeClues: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, k = (i: number) => ramp(frame, marks[i], 26 * s), last = ramp(frame, marks[3], 34 * s, 'glide');
  const cell = (i: number, title: React.ReactNode, art: React.ReactNode) => <g transform={`translate(${400 + i * 560} ${mix(500, 420, last) + (1 - k(i)) * 30})`} opacity={k(i)}><circle r={165} fill="#0c2747" stroke="#fff" strokeOpacity={0.35} strokeWidth={4} />{art}<T x={0} y={250} size={60}>{title}</T></g>;
  return <Sheet>
    {cell(0, 'Kills fire', <><path d="M0 -105Q70 -10 52 45Q34 92 0 92Q-34 92 -52 45Q-70 -10 0 -105Z" fill="#ffb52e" /><path d="M0 -20Q30 25 20 55Q12 78 0 78Q-12 78 -20 55Q-30 25 0 -20Z" fill="#fff3c4" /><path d="M-95 -95L95 95" stroke={C.danger} strokeWidth={20} strokeLinecap="round" /></>)}
    {cell(1, 'Hugs the ground', <><path d="M-125 70H125" stroke="#6fae63" strokeWidth={18} strokeLinecap="round" />{[0, 1, 2].map((i) => <path key={i} d={`M-110 ${40 - i * 34}q28 -26 55 0t55 0t55 0t55 0`} fill="none" stroke="#e6f1f4" strokeWidth={15} strokeLinecap="round" opacity={1 - i * 0.28} transform={`translate(${Math.sin(frame / (24 * s) + i) * 8} 0)`} />)}</>)}
    {cell(2, 'Spares the high', <><path d="M-120 85L0 -75L120 85Z" fill="#7d6450" /><path d="M-60 5L0 -75L60 5Z" fill="#6fae63" /><rect x={-125} y={35} width={250} height={55} fill="#e6f1f4" opacity={0.7} /><circle cy={-100} r={16} fill={C.green} /></>)}
    <T x={960} y={890} size={118} k={last}>Heavier <Y>than air</Y></T>
  </Sheet>;
};

/** marks: [in your breath, the name] */
export const BreathReveal: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, on = ramp(frame, marks[0] - 20 * s, 40 * s, 'glide'), name = ramp(frame, marks[1], 40 * s, 'glide');
  return <Sheet night>
    <g transform={`translate(${mix(0, -120, name)} 0)`}>
      <path d="M190 1080Q200 900 330 850Q390 826 392 770Q250 720 250 520Q250 300 460 290Q640 286 672 450Q676 486 660 512Q696 566 716 604Q722 626 684 636Q692 664 684 684Q692 704 676 724Q684 790 610 794Q566 796 556 806Q556 850 640 880Q740 920 760 1080Z" fill="#0a1b30" stroke="#5fa8d8" strokeWidth={6} />
      {Array.from({length: 90}, (_, i) => { const q = (frame / ((150 + random(`v${i}`) * 80) * s) + random(`p${i}`)) % 1; return <circle key={i} cx={708 + q * mix(560, 300, name)} cy={690 + (random(`y${i}`) - 0.5) * (30 + q * 330) + q * q * 120} r={4 + q * 11} fill="#e8f6fb" opacity={on * 0.7 * Math.sin(q * Math.PI)} />; })}
    </g>
    <T x={1250} y={300} size={92} k={on * (1 - name)}>In your <Y>breath</Y></T>
    <T x={1290} y={520} size={330} k={name}><Y>CO</Y><tspan fill={C.yellowHot} fontSize={190} dy={50}>2</tspan></T><T x={1290} y={690} size={90} k={ramp(frame, marks[1] + 26 * s, 24 * s)}>Carbon dioxide</T>
  </Sheet>;
};

const Bottle: React.FC<{x: number; y: number; k?: number; open?: number; frame: number; s: number; scale?: number; cap?: string}> = ({x, y, k = 1, open = 0, frame, s, scale = 1, cap = C.danger}) => <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={k}>
  <path d="M-34 -560H34V-500Q36 -430 88 -370Q104 -346 104 -310V-24Q104 0 78 0H-78Q-104 0 -104 -24V-310Q-104 -346 -88 -370Q-36 -430 -34 -500Z" fill="#cfe8f3" fillOpacity={0.22} stroke="#e8f6fb" strokeWidth={6} />
  <path d="M-30 -470Q-40 -420 -84 -364Q-98 -342 -98 -308V-26Q-98 -6 -78 -6H78Q98 -6 98 -26V-308Q98 -342 84 -364Q40 -420 30 -470Z" fill="#c4622d" opacity={0.86} />
  {Array.from({length: 34}, (_, i) => { const q = (frame / ((90 + random(`z${i}`) * 70) * s) + random(`q${i}`)) % 1, yy = -20 - q * 430, half = yy < -370 ? 30 : 84; return <circle key={i} cx={(random(`w${i}`) * 2 - 1) * half} cy={yy} r={3 + q * 6} fill="#fff" opacity={open * 0.8 * Math.sin(q * Math.PI)} />; })}
  <rect x={-104} y={-250} width={208} height={120} fill="#f5efe6" /><text x={0} y={-168} textAnchor="middle" style={{font: `800 58px ${MAP_FONT}`, fill: '#c4622d'}}>SODA</text>
  <g transform={`translate(${open * 90} ${-open * 90}) rotate(${open * 40} 0 -580)`} opacity={1 - open * 0.4}><rect x={-44} y={-604} width={88} height={50} rx={9} fill={cap} stroke="#3d0d0a" strokeWidth={5} /></g>
</g>;
/** marks: [soda bottle, ten percent]. The bar is to scale: normal air has about 0.04 percent. */
export const Percent: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, bar = ramp(frame, marks[1] - 30 * s, 40 * s, 'glide'), k = ramp(frame, marks[1], 60 * s, 'glide'), W = 1050;
  return <Sheet>
    <g transform={`translate(${mix(960, 360, bar)} 0)`}><Bottle x={0} y={900} k={ramp(frame, marks[0] - 10 * s, 26 * s)} open={ramp(frame, marks[0] + 24 * s, 34 * s, 'glide')} frame={frame} s={s} /></g>
    <T x={960} y={150} size={86} k={ramp(frame, marks[0], 22 * s) * (1 - bar)}>The <Y>fizz</Y> in soda</T>
    <g opacity={bar}><T x={700} y={330} size={58} anchor="start">Normal air</T><rect x={700} y={360} width={W} height={92} fill="#35506d" /><rect x={700} y={360} width={W * 0.004} height={92} fill={C.green} /><T x={1750} y={330} size={66} anchor="end"><tspan fill={C.green}>0.04%</tspan></T></g>
    <g opacity={ramp(frame, marks[1], 20 * s)}><T x={700} y={610} size={58} anchor="start">Can kill</T><rect x={700} y={640} width={W} height={92} fill="#35506d" /><rect x={700} y={640} width={W * k} height={92} fill={C.danger} /><T x={1750} y={610} size={96} anchor="end"><tspan fill={C.danger}>{Math.max(1, Math.round(10 * k))}%+</tspan></T></g>
  </Sheet>;
};

/** marks: [1.5 times, does not rise, flows down] */
export const Heavier: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, tip = ramp(frame, marks[0], 60 * s, 'glide') * 11, flow = ramp(frame, marks[1], 40 * s, 'glide'), run = ramp(frame, marks[1] + 10 * s, 120 * s, 'glide');
  const box = (x: number, fill: string, t: React.ReactNode, h: number) => <g transform={`translate(${x} 0) rotate(${-tip})`}><path d="M0 0L-95 190H95Z" fill="none" stroke="#c9d8e4" strokeWidth={5} /><rect x={-85} y={190 - 0} width={170} height={150} fill={fill} stroke="#fff" strokeWidth={5} /><T x={0} y={285} size={58}>{t}</T><rect x={-120} y={340} width={240} height={14} fill="#c9d8e4" opacity={h} /></g>;
  return <Sheet>
    <g opacity={1 - flow}><path d="M960 300V850M800 850H1120" stroke="#c9d8e4" strokeWidth={18} strokeLinecap="round" /><g transform={`translate(960 300) rotate(${tip})`}><path d="M-400 0H400" stroke="#fff" strokeWidth={16} strokeLinecap="round" />{box(-400, '#3f8fc0', 'Air', 1)}{box(400, '#8e9aa3', <>CO<tspan fontSize={36} dy={12}>2</tspan></>, 1)}</g><circle cx={960} cy={300} r={20} fill={C.yellowHot} />
      <T x={960} y={150} size={92} k={ramp(frame, marks[0], 24 * s)}><Y>1.5 ×</Y> heavier</T></g>
    <g opacity={flow}><path d="M0 1080V360H330Q470 366 560 520Q720 780 1000 800H1920V1080Z" fill="url(#kl-rock)" /><path d="M0 360H330Q470 366 560 520Q720 780 1000 800H1920" fill="none" stroke="#4d8b45" strokeWidth={18} />
      <path d="M0 310H330Q500 316 605 490Q750 720 1010 738H1920" fill="none" stroke="#e6f1f4" strokeWidth={84} strokeOpacity={0.6} pathLength={1} strokeDasharray={`${run} 2`} strokeLinecap="round" />
      {Array.from({length: 26}, (_, i) => { const q = ((frame / (260 * s) + i / 26) % 1), x = q * 1920, y = x < 330 ? 318 : x < 1010 ? 318 + 425 * (0.5 - 0.5 * Math.cos(((x - 330) / 680) * Math.PI)) : 743; return <circle key={i} cx={x} cy={y - 8 + Math.sin(i * 3) * 24} r={9} fill="#fff" opacity={q < run ? 0.75 : 0} />; })}
      {[1250, 1480, 1710].map((x) => <path key={x} transform={`translate(${x} 800)`} d="M-62 0V-62H62V0ZM-84 -56L0 -122L84 -56Z" fill="#d8b98a" stroke="#22160d" strokeWidth={5} />)}
      <T x={1130} y={330} size={92} k={ramp(frame, marks[2], 24 * s)}>Flows down <Y>like water</Y></T></g>
  </Sheet>;
};

/** A cube of 1 km and a tower of 828 m, to scale. marks: [one cubic kilometre, the tower] */
export const GasCube: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, k = ramp(frame, marks[0], 80 * s, 'glide'), a = 640, x0 = 560, y0 = 900, d = 190, t = ramp(frame, marks[1], 40 * s), p = {fill: '#dcebf0', stroke: '#fff', strokeWidth: 6, strokeLinejoin: 'round'} as const, h = a * k;
  return <><Sheet><ellipse cx={980} cy={905} rx={700} ry={46} fill="#071526" opacity={0.6} />
    <g opacity={Math.min(1, k * 4)}><path d={`M${x0 + d} ${y0 - d * 0.55}V${y0 - d * 0.55 - h}H${x0 + a + d}V${y0 - d * 0.55}Z`} {...p} fillOpacity={0.1} strokeOpacity={0.4} /></g></Sheet>
    <Img src={staticFile('stickers/library/burj-khalifa.png')} style={{position: 'absolute', left: x0 + d / 2 + a / 2 - 200, top: y0 - 45 - a * 0.828 + (1 - t) * 60, width: 400, height: a * 0.828, objectFit: 'contain', opacity: t}} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <g opacity={Math.min(1, k * 4)}><path d={`M${x0} ${y0 - h}H${x0 + a}V${y0}H${x0}Z`} {...p} fillOpacity={0.22} /><path d={`M${x0} ${y0 - h}L${x0 + d} ${y0 - h - d * 0.55}H${x0 + a + d}L${x0 + a} ${y0 - h}Z`} {...p} fillOpacity={0.34} /><path d={`M${x0 + a} ${y0 - h}L${x0 + a + d} ${y0 - h - d * 0.55}V${y0 - d * 0.55}L${x0 + a} ${y0}Z`} {...p} fillOpacity={0.16} /></g>
      <T x={x0 - 40} y={620} size={92} anchor="end" k={ramp(frame, marks[0] + 40 * s, 24 * s)}><Y>1 km</Y></T><T x={x0 + a / 2} y={985} size={92} k={ramp(frame, marks[0] + 52 * s, 24 * s)}><Y>1 km</Y></T>
      <T x={1430} y={520} size={62} anchor="start" k={t}>Burj Khalifa</T><T x={1430} y={600} size={76} anchor="start" k={t}><Y>828 m</Y></T><T x={90} y={150} size={70} anchor="start" k={ramp(frame, 6 * s, 22 * s)}>Gas in one night</T></svg></>;
};

/** marks: [magma, gas seeps, groundwater, lake floor] */
export const GasSource: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, seep = ramp(frame, marks[1], 80 * s, 'glide'), dive = 1 - ramp(frame, marks[2], 100 * s, 'glide'), fill = Math.max(0, frame - marks[3]) / (2.2 * s);
  return <Sheet><g transform={`translate(0 ${mix(0, -330, dive)})`}>
    <rect y={1000} width={1920} height={800} fill="#33261f" />
    <g opacity={ramp(frame, marks[0] - 30 * s, 40 * s, 'soft')}><ellipse cx={960} cy={1300} rx={520 + Math.sin(frame / (40 * s)) * 10} ry={92} fill="url(#kl-magma)" /></g>
    <Lake><Dots n={fill} seed="src" frame={frame} s={s} y0={680} /></Lake>
    <path d="M960 1220Q930 1100 970 1000T955 860" fill="none" stroke="#1d1410" strokeWidth={44} strokeLinecap="round" /><path d="M960 1220Q930 1100 970 1000T955 860" fill="none" stroke="#2f86b8" strokeWidth={26} strokeLinecap="round" opacity={ramp(frame, marks[2], 30 * s)} />
    {Array.from({length: 26}, (_, i) => { const q = (frame / (230 * s) + i / 26) % 1, y = mix(1215, 868, q); return <circle key={i} cx={953 + Math.sin(y / 38) * 15 + (random(`g${i}`) - 0.5) * 16} cy={y} r={5 + random(`gr${i}`) * 4} fill="#e8f6fb" opacity={q < seep ? 0.9 : 0} />; })}
    <T x={960} y={1322} size={66} k={ramp(frame, marks[0], 24 * s)}>Magma, <Y>far below</Y></T></g>
    <T x={1290} y={mix(960, 640, dive)} size={64} anchor="start" k={ramp(frame, marks[1], 24 * s)}>Gas <Y>seeps up</Y></T>
    <T x={960} y={150} size={82} k={ramp(frame, marks[3], 24 * s)}>Into the <Y>deep water</Y></T><Small>Schematic, not to scale</Small>
  </Sheet>;
};

/** marks: [the bottle, the cap, the lake, fifteen litres] */
export const SodaLake: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, side = ramp(frame, marks[2] - 30 * s, 50 * s, 'glide'), cap = ramp(frame, marks[1], 30 * s), press = Math.sin(frame / (14 * s)) * 9, last = ramp(frame, marks[3] - 30 * s, 40 * s, 'glide');
  const down = (x: number, y: number, k: number) => <path key={x} d={`M${x} ${y + press}v90m-28 -34l28 36l28 -36`} fill="none" stroke={C.yellowHot} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={k} />;
  return <Sheet>
    <g opacity={side} transform={`translate(${mix(700, 500, side)} 190) scale(.68)`}><Window id="kl-w1"><Lake><rect x={300} y={660} width={1320} height={200} fill="#dff6ff" opacity={0.16} /><Dots n={side * 220} seed="soda" frame={frame} s={s} y0={665} /></Lake></Window>{[780, 960, 1140].map((x) => down(x, 420, side * (1 - last)))}
      <T x={960} y={600} size={78} k={ramp(frame, marks[2] + 10 * s, 24 * s) * (1 - last)}><Y>200 m</Y> of water</T></g>
    <Bottle x={mix(960, 250, side)} y={900} k={ramp(frame, marks[0] - 14 * s, 26 * s)} frame={frame} s={s} />
    <g transform={`translate(${mix(960, 250, side)} 0)`}>{down(0, 170, cap)}</g>
    <T x={960} y={128} size={82} k={ramp(frame, marks[1], 24 * s) * (1 - side)}>The cap <Y>holds the gas</Y></T>
    <T x={1190} y={128} size={82} k={ramp(frame, marks[2] + 20 * s, 24 * s) * (1 - last)}>The water <Y>is the cap</Y></T>
    <T x={1190} y={128} size={82} k={last}>1 litre of water: <Y>15 litres</Y> of gas</T><T x={1190} y={210} size={46} k={ramp(frame, marks[3] + 14 * s, 24 * s)} fill="#d3dfe8">up to, at 200 m depth</T>
  </Sheet>;
};

/** marks: [other lakes turn over, Nyos in layers, gas builds up] */
export const TwoLakes: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, a = ramp(frame, marks[0], 70 * s, 'glide'), b = ramp(frame, marks[1] - 30 * s, 40 * s, 'glide'), turn = (frame / (4.2 * s)) % 360;
  return <Sheet>
    <g transform="translate(70 230) scale(.45)" opacity={ramp(frame, 4 * s, 26 * s) * (1 - 0.45 * b)}><Window id="kl-w2"><Lake><g transform={`translate(960 590) scale(1.7 1)`} opacity={a}><g transform={`rotate(${turn})`} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round"><path d="M-150 0A150 150 0 0 1 120 -90" /><path d="M150 0A150 150 0 0 1 -120 90" /><path d="M96 -128L122 -88L78 -72" /><path d="M-96 128L-122 88L-78 72" /></g></g></Lake></Window></g>
    <g transform="translate(986 230) scale(.45)" opacity={b}><Window id="kl-w3"><Lake>{[0, 1, 2].map((i) => <rect key={i} x={300} y={TOP + 175 * i} width={1320} height={175} fill={['#5fc4ee', '#1b6fa6', '#071d38'][i]} opacity={0.55} />)}{[1, 2].map((i) => <path key={i} d={`M300 ${TOP + 175 * i}H1620`} stroke="#fff" strokeWidth={6} strokeDasharray="26 18" opacity={0.75} />)}<Dots n={Math.max(0, frame - marks[2]) / (0.9 * s)} seed="two" frame={frame} s={s} y0={690} /></Lake></Window></g>
    <T x={502} y={250} size={66} k={ramp(frame, marks[0], 24 * s)}>Many lakes <Y>mix</Y></T><T x={1418} y={250} size={66} k={ramp(frame, marks[1], 24 * s)}>Nyos stays <Y>in layers</Y></T><T x={1418} y={790} size={66} k={ramp(frame, marks[2], 24 * s)}>Gas <tspan fill={C.danger}>builds up</tspan></T><Small>Schematic</Small>
  </Sheet>;
};

/** marks: [something shakes it, water rises, bubbles, more water, the whole lake] */
export const ChainReaction: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, jolt = frame > marks[0] ? Math.sin((frame - marks[0]) / (3 * s)) * 9 * Math.exp(-(frame - marks[0]) / (26 * s)) : 0, lift = ramp(frame, marks[1], 80 * s, 'glide'), b = ramp(frame, marks[2], 60 * s, 'glide'), c = ramp(frame, marks[3], 100 * s, 'glide'), all = ramp(frame, marks[4], 90 * s, 'glide');
  const jet = 215 * all + Math.sin(frame / (6 * s)) * 8 * all;
  return <Sheet night><g transform={`translate(${jolt} 0)`}>
    {all > 0 ? <g opacity={all}><path d={`M${960 - 210 * all} ${TOP + 30}Q${900 - 40 * all} ${TOP - jet * 0.6} ${960 - 190 * all} ${TOP - jet}Q960 ${TOP - jet - 60} ${960 + 190 * all} ${TOP - jet}Q${1020 + 40 * all} ${TOP - jet * 0.6} ${960 + 210 * all} ${TOP + 30}Z`} fill="#eaf5f8" opacity={0.82} />{Array.from({length: 46}, (_, i) => { const q = (frame / ((70 + random(`j${i}`) * 50) * s) + random(`k${i}`)) % 1, side = random(`l${i}`) * 2 - 1; return <circle key={i} cx={960 + side * (110 + q * 250)} cy={TOP - jet * 1.1 * Math.sin(q * Math.PI * 0.9) - 10} r={7 + random(`m${i}`) * 26 * (0.4 + q)} fill="#f4fafb" opacity={0.6 * Math.sin(q * Math.PI)} />; })}</g> : null}
    <Lake rust={0.55 * all} level={0}><rect x={300} y={660} width={1320} height={200} fill="#dff6ff" opacity={0.14} /><Dots n={220 * (1 - 0.7 * all)} seed="ch" frame={frame} s={s} y0={670} />
      <path d={`M${960 - 130} ${FLOOR}Q${960 - 90 - 60 * c} ${mix(760, 520, lift)} 960 ${mix(790, 480, lift)}Q${960 + 90 + 60 * c} ${mix(760, 520, lift)} ${960 + 130} ${FLOOR}Z`} fill="#071d38" opacity={0.65 * lift * (1 - all)} />
      <Bubbles k={0.22 * b + 0.38 * c + 0.4 * all} frame={frame} s={s} half={120 + 130 * c + 260 * all} from={mix(560, FLOOR - 10, c)} max={190} big={13 + 13 * all} /></Lake></g>
    <Arrow d={`M740 800V${mix(790, 520, lift)}`} k={lift * (1 - c)} color={C.yellowHot} head={[740, mix(790, 520, lift), -90]} />
    <T x={mix(960, 420, all)} y={150} size={82} k={ramp(frame, marks[2], 24 * s) * (1 - ramp(frame, marks[4] - 20 * s, 20 * s))}>Less pressure, <Y>more bubbles</Y></T>
    <T x={90} y={150} size={76} anchor="start" k={ramp(frame, marks[4] + 10 * s, 24 * s)}>The lake <Y>erupts</Y></T><Small>Schematic</Small>
  </Sheet>;
};

/** marks: [25 metres, eight floors]. 22 px = 1 m. */
export const ShoreWave: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, k = ramp(frame, marks[0] - 20 * s, 90 * s, 'glide'), h = ramp(frame, marks[1], 34 * s), G = 880, m = 25, y = G - 25 * m * k, w = (x: number) => Math.sin(x / 90 + frame / (13 * s)) * 9;
  return <Sheet night>
    <path d={`M0 1080V${G + w(0) - 60 * k}Q400 ${G + w(300) - 90 * k} 760 ${mix(G, y + 210, k)}Q1000 ${mix(G, y + 30, k)} ${mix(1090, 1560, k)} ${y + w(90)}L1560 1080Z`} fill="url(#kl-water)" opacity={0.93} /><path d={`M0 ${G + w(0) - 60 * k}Q400 ${G + w(300) - 90 * k} 760 ${mix(G, y + 210, k)}Q1000 ${mix(G, y + 30, k)} ${mix(1090, 1560, k)} ${y + w(90)}`} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    <path d={`M700 1080V${G}L1100 ${G - 30}Q1240 ${G - 420} 1500 200L1920 90V1080Z`} fill="url(#kl-rock)" /><path d={`M1100 ${G - 30}Q1240 ${G - 420} 1500 200L1920 90`} fill="none" stroke="#4d8b45" strokeWidth={16} />
    <g transform={`translate(400 ${G + (1 - h) * 40})`} opacity={h}><rect x={-140} y={-25 * m} width={280} height={25 * m + 40} fill="#d9c7a5" stroke="#22160d" strokeWidth={5} />{Array.from({length: 24}, (_, i) => <rect key={i} x={-108 + (i % 3) * 82} y={-25 * m + 18 + Math.floor(i / 3) * 78} width={52} height={44} fill="#2b4a66" stroke="#22160d" strokeWidth={3} />)}</g>
    <g stroke={C.yellowHot} strokeWidth={8} strokeLinecap="round" opacity={Math.min(1, k * 5)}><path d={`M660 ${G}V${y}M636 ${G}H684M636 ${y}H684`} /></g>
    <T x={705} y={800} size={130} anchor="start" k={ramp(frame, marks[0], 24 * s)}><Y>{Math.round(25 * k)} m</Y></T><T x={400} y={170} size={70} k={h}><Y>8</Y> floors</T><Small>Heights to scale</Small>
  </Sheet>;
};

/** One drawing for the whole rescue. stage 'pump': marks [pipe goes down, pump, bubbles, pushed up]. stage 'fountain': marks [pump off, 40 metres, emptied]. stage 'breath': [text]. */
const Pipe: React.FC<P & {stage: 'pump' | 'fountain' | 'breath'}> = ({frame, fps, marks, stage}) => {
  const s = fps / 60, pump = stage === 'pump', F = stage === 'fountain';
  const down = pump ? ramp(frame, marks[0] - 40 * s, 110 * s, 'glide') : 1, suck = pump ? ramp(frame, marks[1], 90 * s, 'glide') : 1, bub = pump ? ramp(frame, marks[2], 50 * s, 'glide') : 1, jet = pump ? 0.35 * ramp(frame, marks[3], 60 * s, 'glide') : F ? mix(0.35, 1, ramp(frame, marks[0], 110 * s, 'glide')) : 0.8 + 0.2 * Math.sin(frame / (70 * s));
  const off = F ? ramp(frame, marks[0], 24 * s) : 0, gas = F ? 220 - 130 * ramp(frame, marks[2], 200 * s, 'glide') : pump ? 220 : 60, end = mix(TOP, FLOOR - 28, down), up = 40 * M * 1.9 * jet;
  return <Sheet>
    <Lake><rect x={300} y={660} width={1320} height={200} fill="#dff6ff" opacity={0.14 * gas / 220} /><Dots n={gas} seed="pipe" frame={frame} s={s} y0={670} /></Lake>
    <rect x={942} y={TOP - 34} width={36} height={end - TOP + 34} fill="#0b2036" stroke="#ffb31a" strokeWidth={7} /><rect x={948} y={mix(end, TOP - 30, suck)} width={24} height={Math.max(0, end - mix(end, TOP - 30, suck))} fill="#5cc0ea" />
    <Bubbles k={bub} frame={frame} s={s} half={9} from={620} to={TOP - 24} max={34} big={7} />
    <g opacity={Math.min(1, jet * 4)}>{Array.from({length: 110}, (_, i) => { const q = (frame / ((78 + random(`f${i}`) * 26) * s) + random(`e${i}`)) % 1, side = random(`d${i}`) * 2 - 1, h = up * (0.72 + 0.28 * random(`h${i}`)); return <circle key={i} cx={960 + side * 150 * q * (0.5 + jet * 0.5)} cy={TOP - 40 - h * 4 * q * (1 - q)} r={3.5 + 5 * q + random(`c${i}`) * 4} fill="#f1faff" opacity={0.85 * Math.min(1, (1 - q) * 5)} />; })}<path d={`M952 ${TOP - 34}L957 ${TOP - 34 - up * 0.92}H963L968 ${TOP - 34}Z`} fill="#fff" opacity={0.75} /></g>
    <g stroke="#22160d" strokeWidth={5}><rect x={855} y={TOP - 22} width={210} height={24} rx={6} fill="#e0a13a" /><circle cx={880} cy={TOP + 8} r={16} fill="#c9413a" /><circle cx={1040} cy={TOP + 8} r={16} fill="#c9413a" /></g>
    <g opacity={pump ? ramp(frame, marks[1] - 10 * s, 24 * s) : F ? 1 : 0} transform={`translate(1130 ${TOP - 60})`}><rect x={-46} y={-34} width={92} height={68} rx={10} fill={off > 0.5 ? '#6d7780' : C.green} stroke="#22160d" strokeWidth={5} /><path d="M-46 0H-90V20" fill="none" stroke="#22160d" strokeWidth={10} /><T x={70} y={18} size={54} anchor="start">Pump <tspan fill={off > 0.5 ? C.danger : C.green}>{off > 0.5 ? 'off' : 'on'}</tspan></T></g>
    {pump ? <><T x={430} y={130} size={78} k={ramp(frame, marks[0], 24 * s)}>One <Y>pipe</Y></T><T x={1040} y={575} size={64} anchor="start" k={ramp(frame, marks[2], 24 * s)}>Bubbles <Y>lift the water</Y></T></> : null}
    {F ? <><T x={760} y={130} size={78} anchor="end" k={ramp(frame, marks[1], 24 * s)}>About <Y>40 m</Y> high</T><T x={1040} y={575} size={64} anchor="start" k={ramp(frame, marks[2], 24 * s)}>The gas <Y>empties itself</Y></T></> : null}
    {stage === 'breath' ? <T x={960} y={965} size={96} k={ramp(frame, marks[0], 30 * s)}>Breathing, <Y>slowly</Y></T> : null}
    <Small>Schematic. Depth to scale, fountain not</Small>
  </Sheet>;
};
export const PipePump: React.FC<P> = (p) => <Pipe {...p} stage="pump" />;
export const PipeFountain: React.FC<P> = (p) => <Pipe {...p} stage="fountain" />;
export const PipeBreath: React.FC<P> = (p) => <Pipe {...p} stage="breath" />;

/** One square against 2,000 squares of the same size. marks: [2000] */
export const TwoThousand: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, k = ramp(frame, marks[0] - 20 * s, 110 * s, 'glide'), c = 13.4;
  return <Sheet>
    <T x={300} y={620} size={66} k={ramp(frame, 8 * s, 22 * s)}>Lake Nyos</T><rect x={300 - 6} y={510} width={12} height={12} fill={C.yellowHot} opacity={ramp(frame, 8 * s, 22 * s)} /><circle cx={300} cy={516} r={34} fill="none" stroke="#fff" strokeWidth={5} opacity={ramp(frame, 14 * s, 22 * s)} />
    <g fill={C.cyan}>{Array.from({length: 2000}, (_, i) => { const x = i % 80, y = Math.floor(i / 80), o = Math.max(0, Math.min(1, k * 2090 - (x * 25 + (24 - y)))); return o ? <rect key={i} x={680 + x * c} y={400 + y * c} width={11} height={11} opacity={o * 0.9} /> : null; })}</g>
    <T x={1215} y={330} size={96} k={ramp(frame, marks[0], 24 * s)}>Lake Kivu: <Y>2,000 ×</Y></T><T x={1215} y={840} size={50} fill="#d3dfe8" k={ramp(frame, marks[0] + 40 * s, 24 * s)}>volume of water</T>
  </Sheet>;
};

/** marks: [300 cubic km of CO2, 60 of methane, it burns]. Cubes with sides to scale. */
export const KivuGas: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, u = 62, base = 780, f = Math.sin(frame / (5 * s)) * 6, fire = ramp(frame, marks[2], 34 * s, 'glide');
  const cube = (x: number, v: number, k: number, color: string) => { const a = Math.cbrt(v) * u * (0.6 + 0.4 * k), d = a * 0.28; return <g opacity={k} stroke="#fff" strokeWidth={5} strokeLinejoin="round" fill={color}><path d={`M${x - a / 2} ${base - a}h${a}v${a}h${-a}Z`} fillOpacity={0.55} /><path d={`M${x - a / 2} ${base - a}l${d} ${-d * 0.6}h${a}l${-d} ${d * 0.6}Z`} fillOpacity={0.8} /><path d={`M${x + a / 2} ${base - a}l${d} ${-d * 0.6}v${a}l${-d} ${d * 0.6}Z`} fillOpacity={0.35} /></g>; };
  const a = ramp(frame, marks[0], 50 * s), b = ramp(frame, marks[1], 50 * s);
  return <Sheet>
    <T x={960} y={140} size={80} k={ramp(frame, 6 * s, 22 * s)}>Inside <Y>Lake Kivu</Y></T>
    {cube(330, 1, ramp(frame, 20 * s, 30 * s), '#e6f1f4')}<T x={330} y={862} size={50} k={ramp(frame, 20 * s, 24 * s)}>Nyos, 1986</T><T x={330} y={930} size={56} k={ramp(frame, 26 * s, 24 * s)}><Y>1 km³</Y></T>
    {cube(880, 300, a, '#b9cbd6')}<T x={880} y={862} size={50} k={a}>Carbon dioxide</T><T x={880} y={930} size={56} k={a}><Y>300 km³</Y></T>
    {cube(1500, 60, b, '#3fa9d6')}<g transform={`translate(1525 ${base - 240 - 8})`} opacity={fire}><path d={`M0 ${-190 + f}Q${66 + f} -90 46 -34Q30 6 0 6Q-30 6 -46 -34Q${-66 + f} -90 0 ${-190 + f}Z`} fill="#4aa8ff" /><path d="M0 -92Q26 -46 18 -20Q10 0 0 0Q-10 0 -18 -20Q-26 -46 0 -92Z" fill="#fff3c4" /></g><T x={1500} y={862} size={50} k={b}>Methane</T><T x={1500} y={930} size={56} k={b}><Y>60 km³</Y></T>
  </Sheet>;
};

/** marks: [below the limit, no immediate danger, keep watching]. A picture of the finding, no measured scale. */
export const GasLimit: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, k = ramp(frame, marks[0] - 60 * s, 80 * s, 'glide'), y = mix(840, 610, k), eye = ramp(frame, marks[2], 28 * s);
  return <Sheet>
    <rect x={560} y={250} width={300} height={600} rx={26} fill="#0c2747" stroke="#fff" strokeWidth={7} /><clipPath id="kl-tube"><rect x={566} y={256} width={288} height={588} rx={22} /></clipPath><g clipPath="url(#kl-tube)"><path d={`M560 ${y}q36 ${-14 * Math.sin(frame / (18 * s))} 75 0t75 0t75 0t75 0V860H560Z`} fill={C.green} opacity={0.75} /></g>
    <g opacity={ramp(frame, marks[0] - 20 * s, 26 * s)}><path d="M500 340H920" stroke={C.danger} strokeWidth={9} strokeDasharray="26 16" /><T x={950} y={360} size={62} anchor="start"><tspan fill={C.danger}>Danger line</tspan></T></g>
    <T x={950} y={640} size={62} anchor="start" k={ramp(frame, marks[0], 24 * s)}>Gas <Y>today</Y></T><T x={960} y={150} size={82} k={ramp(frame, marks[1], 24 * s)}>No <Y>immediate</Y> danger</T>
    <g opacity={eye} transform="translate(1500 520)"><path d="M-130 0Q0 -115 130 0Q0 115 -130 0Z" fill="#fff" stroke="#0a1f3a" strokeWidth={6} /><circle cx={Math.sin(frame / (40 * s)) * 26} r={46} fill="#1b6fa6" /><circle cx={Math.sin(frame / (40 * s)) * 26} r={20} fill="#071526" /></g><T x={1500} y={720} size={62} k={eye}>Keep <Y>watching</Y></T><Small>Not a measured scale</Small>
  </Sheet>;
};

/** 21 percent in 2025: one house in five is lit. marks: [a fifth, light in the homes] */
export const KivuPower: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, glow = ramp(frame, marks[1], 50 * s, 'glide');
  return <Sheet night>
    {Array.from({length: 20}, (_, i) => { const x = 330 + (i % 10) * 140, y = 520 + Math.floor(i / 10) * 220, on = i % 5 === 2 ? ramp(frame, marks[0] + Math.floor(i / 5) * 9 * s, 26 * s) : 0; return <g key={i} transform={`translate(${x} ${y})`} opacity={ramp(frame, (4 + i) * s, 22 * s)}>
      <circle cy={-40} r={150 + 40 * glow} fill="url(#kl-glow)" opacity={on * (0.6 + 0.4 * glow)} /><path d="M-46 0V-62H46V0Z" fill={on > 0.5 ? '#e9d3a6' : '#33465c'} /><path d="M-60 -58L0 -108L60 -58Z" fill={on > 0.5 ? '#b5482f' : '#26364a'} /><rect x={-17} y={-48} width={34} height={30} fill={on > 0.5 ? '#ffe27a' : '#101c2b'} /></g>; })}
    <T x={960} y={190} size={100} k={ramp(frame, marks[0], 24 * s)}><Y>1 in 5</Y> units of electricity</T><T x={960} y={276} size={52} fill="#d3dfe8" k={ramp(frame, marks[0] + 20 * s, 24 * s)}>Rwanda, 2025: 21% from the gas of Lake Kivu</T>
    <T x={960} y={890} size={82} k={ramp(frame, marks[1], 24 * s)}>Danger, turned into <Y>light</Y></T>
  </Sheet>;
};

/** marks: [as if asleep, the herd stands there, it falls]. The morning after, without a cause. */
export const FallenHerd: React.FC<P> = ({frame, fps, marks}) => {
  const s = fps / 60, slow = 1 + 0.00005 * frame / s, sleep = ramp(frame, marks[0], 26 * s);
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${slow})`}}><Sheet night><circle cx={1500} cy={690 - 60 * ramp(frame, 0, 600 * s, 'soft')} r={460} fill="url(#kl-glow)" opacity={0.4} /><path d="M0 800Q300 640 640 730T1290 690T1920 760V820H0Z" fill="#16241c" /><rect y={800} width={1920} height={280} fill="#26331f" /></Sheet>
    {[260, 620].map((x, i) => <Pic key={x} src="hut" x={x} y={850} w={300} k={ramp(frame, i * 9 * s, 22 * s)} flip={i === 1} />)}
    {[960, 1210, 1460, 1710].map((x, i) => { const d = ramp(frame, marks[2] - 20 * s + i * 7 * s, 26 * s, 'glide'); return <Pic key={x} src="cow" x={x} y={900 + (i % 2) * 50} w={225} k={ramp(frame, marks[1] + i * 7 * s, 22 * s)} flip={i % 2 === 1} turn={d * (i % 2 ? -7 : 7)} down={d} grey={d} />; })}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <T x={440} y={330} size={92} k={sleep}>As if <Y>asleep</Y></T><T x={1335} y={470} size={92} k={ramp(frame, marks[2] - 10 * s, 24 * s)}>Whole herds: <tspan fill={C.danger}>dead</tspan></T>
    </svg></div>;
};
