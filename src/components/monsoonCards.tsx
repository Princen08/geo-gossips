import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';
import {Sheet, T, Y, mix} from './greenlandCards.tsx';

/** Full 1920x1080 explainers of the monsoon film. marks: the words on which their steps begin. Everything is a pure function of the frame. */
const pic = (name: string) => staticFile(`stickers/library/${name}.png`);
const Pic: React.FC<{name: string; x: number; y: number; h: number; o?: number; flip?: boolean}> = ({name, x, y, h, o = 1, flip}) =>
  <Img src={pic(name)} style={{position: 'absolute', left: x - 500, top: y - h, width: 1000, height: h, objectFit: 'contain', objectPosition: '50% 100%', opacity: o, transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 6px 9px rgba(5,20,35,.45))'}} />;
const Over: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>{children}</svg>;
const Rain: React.FC<{t: number; x0: number; x1: number; y0: number; y1: number; n?: number; o: number; seed?: string}> = ({t, x0, x1, y0, y1, n = 60, o, seed = 'r'}) =>
  <g opacity={o}>{Array.from({length: n}, (_, i) => { const x = mix(x0, x1, random(`${seed}x${i}`)), h = y1 - y0, y = y0 + ((random(`${seed}y${i}`) * h + t * (820 + random(`${seed}v${i}`) * 420)) % h), fade = Math.min(1, (y - y0) / 60, (y1 - y) / 40); return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 32} stroke="#cfeeff" strokeWidth={4} strokeLinecap="round" opacity={0.75 * Math.max(0, fade)} />; })}</g>;
const Cloud: React.FC<{x: number; y: number; k: number; dark?: number; o?: number}> = ({x, y, k, dark = 0, o = 1}) => {
  const c = Math.round(mix(250, 138, dark)), fill = `rgb(${c},${c + 2},${Math.min(255, c + 12)})`;
  return <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o} fill={fill}><ellipse cx={0} cy={18} rx={125} ry={42} /><circle cx={-58} cy={-4} r={50} /><circle cx={8} cy={-34} r={66} /><circle cx={70} cy={-2} r={46} /></g>;
};
/** A stream of air: short bright dashes run along the path for ever. */
const Air: React.FC<{d: string; t: number; o: number; color?: string; w?: number; speed?: number}> = ({d, t, o, color = C.cyan, w = 9, speed = 300}) =>
  <g opacity={o} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round"><path d={d} strokeWidth={w} opacity={0.22} /><path d={d} strokeWidth={w} strokeDasharray="70 90" strokeDashoffset={-t * speed} style={{filter: `drop-shadow(0 0 9px ${color})`}} /></g>;

/** A person of natural proportions, so heights can be read off the body: waist at 60%. */
const Person: React.FC<{x: number; y: number; h: number; shirt: string; legs: string; long?: boolean; o: number}> = ({x, y, h, shirt, legs, long, o}) => <g transform={`translate(${x} ${y}) scale(${h / 100})`} opacity={o} stroke="#33261b" strokeWidth={0.9} strokeLinejoin="round" strokeLinecap="round">
  {long ? <path d="M-9.5 -90Q-10 -101 0 -101Q10 -101 9.5 -90L10.5 -72H-10.5Z" fill="#2b1c14" /> : null}
  <path d="M-8 -52H8L7.4 -2H1.2L0 -44L-1.2 -2H-7.4Z" fill={legs} /><path d="M-8.4 -2.6H-0.8V0H-10.4ZM8.4 -2.6H0.8V0H10.4Z" fill="#33261b" />
  <path d="M-11.5 -79L-15.6 -47" stroke="#c98a5b" strokeWidth={5} /><path d="M11.5 -79L15.6 -47" stroke="#c98a5b" strokeWidth={5} /><path d="M-11.8 -79L-13.8 -64" stroke={shirt} strokeWidth={6} /><path d="M11.8 -79L13.8 -64" stroke={shirt} strokeWidth={6} />
  <rect x={-2.8} y={-87} width={5.6} height={6} fill="#c98a5b" stroke="none" /><path d={long ? 'M-12 -81Q0 -86 12 -81L9 -62L12.5 -32H-12.5L-9 -62Z' : 'M-12.5 -81Q0 -86 12.5 -81L10 -49H-10Z'} fill={shirt} />
  <ellipse cx={0} cy={-92} rx={6.3} ry={7.4} fill="#d79a69" /><path d="M-6.6 -92.5Q-7.4 -100.5 0 -100.5Q7.4 -100.5 6.6 -92.5Q4.4 -97 0 -96.6Q-4.4 -97 -6.6 -92.5Z" fill="#2b1c14" /><g stroke="none" fill="#33261b"><circle cx={-2.4} cy={-91.6} r={0.8} /><circle cx={2.4} cy={-91.6} r={0.8} /></g>
</g>;

/** 87 cm of rain beside a person of 1.65 m, to scale (330 px = 1 m). marks: [water rises, line at the waist]. */
export const WaistWater: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, rise = ramp(frame, marks[0], 130 * s, 'glide'), G = 860, y = G - 287 * rise, end = ramp(frame, marks[1], 24 * s);
  const wave = Array.from({length: 49}, (_, i) => `${i * 40},${y + Math.sin(i * 0.7 + t * 3.6) * 7 * Math.min(1, rise * 6)}`).join(' ');
  return <><Sheet><rect y={G} width={1920} height={220} fill="url(#gc-rock)" /><Rain t={t} x0={0} x1={1920} y0={-30} y1={G} n={130} o={0.8} /></Sheet>
    <Over><Person x={640} y={G} h={545} shirt="#e8793a" legs="#3c4c66" o={ramp(frame, 4 * s, 24 * s)} /><Person x={1000} y={G} h={520} shirt="#d9455f" legs="#7a2b4a" long o={ramp(frame, 12 * s, 24 * s)} /></Over>
    <Over><polygon points={`0,1080 ${wave} 1920,1080`} fill="#1f86b4" opacity={rise > 0 ? 0.66 : 0} /><polyline points={wave} fill="none" stroke="#fff" strokeOpacity={rise > 0 ? 0.85 : 0} strokeWidth={5} />
      <path d={`M1330 ${G}V${y}M1308 ${G}H1352M1308 ${y}H1352`} stroke={C.yellowHot} strokeWidth={7} opacity={ramp(frame, marks[0], 20 * s)} />
      <T x={1385} y={mix(G, y, 0.5) + 42} size={120} k={ramp(frame, marks[0], 24 * s)} anchor="start" fill={C.yellowHot}>{Math.round(87 * rise)} cm</T>
      <T x={960} y={130} size={86} k={ramp(frame, 8 * s, 22 * s)}>Four months of <Y>rain</Y></T><T x={960} y={985} size={62} k={end}>The average over <Y>all of India</Y></T></Over></>;
};

/** Land heats faster than the sea: hot air rises, moist air rushes in. Schematic. marks: [land glows, air rises, sea air comes in]. */
export const LandSea: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, hot = ramp(frame, marks[0], 60 * s, 'glide'), up = ramp(frame, marks[1], 40 * s, 'glide'), wind = ramp(frame, marks[2], 40 * s, 'glide'), G = 760;
  const wave = Array.from({length: 27}, (_, i) => `${i * 40},${G + 22 + Math.sin(i * 0.8 + t * 2.4) * 6}`).join(' ');
  return <><Sheet>
    <polygon points={`0,1080 ${wave} 1040,1080`} fill="url(#gc-sea)" /><path d={`M930 1080Q960 ${G + 20} 1060 ${G}L1920 ${G - 24}V1080Z`} fill="url(#gc-rock)" /><path d={`M930 1080Q960 ${G + 20} 1060 ${G}L1920 ${G - 24}V1080Z`} fill="#ff4a12" opacity={0.62 * hot} />
    <circle cx={1500} cy={250} r={82 + 5 * Math.sin(t * 2)} fill="#ffd23e" /><circle cx={1500} cy={250} r={132} fill="#ffd23e" opacity={0.2} />
    {[1190, 1390, 1590, 1770].map((x, i) => { const y = G - 60 - ((t * 120 + i * 71) % 250); return <path key={x} d={`M${x} ${y + 110}q26 -28 0 -56t0 -56`} fill="none" stroke="#ff9a4a" strokeWidth={10} strokeLinecap="round" opacity={hot * (1 - up) * Math.min(1, (G - 60 - y) / 70, (y - 445) / 60 + 0.3)} />; })}
    {[1210, 1430, 1650].map((x) => <Air key={x} d={`M${x} ${G - 50}C${x} ${G - 200} ${x + 30} 480 ${x - 30} 340`} t={t} o={up} color="#ff8a3a" w={12} />)}
    {[0, 1, 2, 3].map((i) => <Air key={i} d={`M-40 ${520 + i * 56}C420 ${490 + i * 56} 760 ${545 + i * 44} 1240 ${560 + i * 40}`} t={t + i * 0.13} o={wind} w={11} speed={430} />)}
    <Cloud x={mix(120, 640, wind)} y={430} k={0.95} o={wind} /><Cloud x={mix(-160, 300, wind)} y={380} k={0.75} o={wind} />
    <T x={430} y={905} size={66} k={ramp(frame, marks[0], 24 * s)}>Sea: <tspan fill={C.cyan}>warms slowly</tspan></T><T x={1440} y={905} size={66} k={ramp(frame, marks[0] - 20 * s, 24 * s)}>Land: <Y>burning hot</Y></T>
    <T x={960} y={130} size={86} k={ramp(frame, 8 * s, 22 * s) * (1 - ramp(frame, marks[2] - 14 * s, 14 * s))}>Why does the wind <Y>turn?</Y></T><T x={960} y={130} size={86} k={wind}>Moist sea air <Y>rushes in</Y></T>
  </Sheet></>;
};

/** Air crosses the Western Ghats. Schematic, heights exaggerated. marks: [climbs, rains, dry side]. */
export const RainShadow: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, up = ramp(frame, marks[0], 40 * s, 'glide'), wet = ramp(frame, marks[1], 36 * s, 'glide'), dry = ramp(frame, marks[2], 44 * s, 'glide');
  const ridge = 'M430 1080V806Q620 800 700 640Q760 470 850 452Q900 440 960 520Q1050 610 1230 640L1920 672V1080Z';
  return <><Sheet>
    <rect y={800} width={520} height={280} fill="url(#gc-sea)" /><defs><linearGradient id="mo-ridge" gradientUnits="userSpaceOnUse" x1={430} x2={1500}><stop offset="0" stopColor="#2f8f3e" /><stop offset=".38" stopColor="#3f9446" /><stop offset=".56" stopColor="#a78a4c" /><stop offset="1" stopColor="#c39355" /></linearGradient></defs>
    <path d={ridge} fill="#7a8350" /><path d={ridge} fill="url(#mo-ridge)" opacity={0.25 + 0.35 * wet + 0.4 * dry} /><path d={ridge} fill="none" stroke="#33261b" strokeWidth={6} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <Air key={i} d={`M-40 ${700 - i * 58}C300 ${690 - i * 58} 540 ${690 - i * 54} 640 ${540 - i * 50}Q740 ${370 - i * 38} 860 ${352 - i * 38}`} t={t + i * 0.17} o={up} w={11} speed={380} />)}
    {[0, 1].map((i) => <Air key={i} d={`M880 ${345 - i * 44}C1010 ${372 - i * 40} 1070 ${500 - i * 50} 1260 ${540 - i * 50}S1600 ${570 - i * 50} 1960 ${575 - i * 50}`} t={t + i * 0.2} o={dry} color="#ffb765" w={9} speed={340} />)}
    <Rain t={t} x0={560} x1={850} y0={300} y1={640} n={70} o={wet} />
    <Cloud x={mix(330, 690, up)} y={mix(430, 250, up)} k={1.25} dark={0.25 + 0.6 * wet} o={up} /><Cloud x={mix(120, 520, up)} y={mix(470, 330, up)} k={0.9} dark={0.2 + 0.5 * wet} o={up} />
    <T x={960} y={120} size={86} k={ramp(frame, 8 * s, 22 * s)}>The <Y>Western Ghats</Y></T><T x={560} y={925} size={62} k={wet}>Wet side</T><T x={1480} y={925} size={62} k={dry}><Y>Rain shadow</Y></T>
    <T x={1890} y={1050} size={26} fill="#c9d8e4" anchor="end" k={0.85}>Schematic, not to scale</T>
  </Sheet><Pic name="dead-tree" x={1450} y={668} h={190} o={dry} /><Pic name="jungle-tree" x={655} y={760} h={170} o={wet} /></>;
};

/** One year of rain in Mawsynram, 11.9 m, beside four floors of 3 m. To scale (52 px = 1 m). marks: [water climbs, the building]. */
export const FourFloors: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, G = 880, m = 52, rise = ramp(frame, marks[0], 150 * s, 'glide'), y = G - 11.87 * m * rise, b = ramp(frame, marks[1], 40 * s, 'glide');
  return <><Sheet>
    <rect y={G} width={1920} height={200} fill="url(#gc-rock)" /><Rain t={t} x0={420} x1={760} y0={165} y1={mix(G, 262, rise) + 30} n={60} o={0.9} />
    <rect x={430} y={y} width={320} height={G - y} fill="url(#gc-sea)" /><path d={`M430 ${G - 12.6 * m}V${G}H750V${G - 12.6 * m}`} fill="rgba(255,255,255,.06)" stroke="#dff2fb" strokeWidth={8} strokeLinejoin="round" />
    {Array.from({length: 12}, (_, i) => <line key={i} x1={750} x2={(i + 1) % 3 ? 722 : 700} y1={G - (i + 1) * m} y2={G - (i + 1) * m} stroke="#dff2fb" strokeWidth={5} />)}
    <g opacity={b} transform={`translate(0 ${(1 - b) * 60})`}><rect x={1130} y={G - 12 * m} width={400} height={12 * m} fill="#e9d9bd" stroke="#33261b" strokeWidth={6} /><rect x={1112} y={G - 12 * m - 20} width={436} height={24} fill="#b5482f" stroke="#33261b" strokeWidth={5} />
      {[0, 1, 2, 3].map((f) => <g key={f}>{f ? <line x1={1130} x2={1530} y1={G - f * 3 * m} y2={G - f * 3 * m} stroke="#33261b" strokeWidth={5} /> : null}{[1172, 1290, 1408].map((x, i) => f === 0 && i === 1 ? <rect key={x} x={x} y={G - 2.2 * m} width={80} height={2.2 * m} fill="#6b4630" stroke="#33261b" strokeWidth={4} /> : <rect key={x} x={x} y={G - f * 3 * m - 2.3 * m} width={80} height={1.4 * m} fill="#9fd0e6" stroke="#33261b" strokeWidth={4} />)}</g>)}</g>
    <path d={`M800 ${y}H1112`} stroke={C.yellowHot} strokeWidth={6} strokeDasharray="20 14" opacity={b} />
    <T x={590} y={G - 200} size={96} k={ramp(frame, marks[0] + 60 * s, 24 * s)} fill={C.yellowHot}>{(11.87 * rise).toFixed(1)} m</T>
    <T x={960} y={120} size={86} k={ramp(frame, 8 * s, 22 * s)}>Mawsynram: rain in <Y>one year</Y></T><T x={1330} y={975} size={62} k={b}>4 floors</T><T x={590} y={975} size={62} k={ramp(frame, marks[0], 24 * s)}>Rain</T>
  </Sheet></>;
};

/** Walker's see-saw of air pressure. marks: [Pacific up, Indian Ocean down, the other way round]. */
export const SeeSaw: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, a = 11 * ramp(frame, marks[0], 70 * s, 'glide') - 22 * ramp(frame, marks[2], 80 * s, 'glide'), r = (a * Math.PI) / 180, end = (d: number) => ({x: 960 + Math.cos(r) * d, y: 600 + Math.sin(r) * d}), L = end(-600), R = end(600);
  const Ball: React.FC<{p: {x: number; y: number}; name: string; hi: number}> = ({p, name, hi}) => <g transform={`translate(${p.x} ${p.y - 118})`}><circle r={104} fill="url(#gc-sea)" stroke="#fff" strokeWidth={6} /><path d={hi >= 0 ? 'M0 -52V44M-38 8L0 48L38 8' : 'M0 52V-44M-38 -8L0 -48L38 -8'} fill="none" stroke={hi >= 0 ? C.yellowHot : C.cyan} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, Math.abs(hi) / 5)} /><T x={0} y={-140} size={62}>{name}</T></g>;
  return <Sheet>
    <path d="M960 610L860 850H1060Z" fill="#c98d4f" stroke="#33261b" strokeWidth={7} strokeLinejoin="round" /><rect y={850} width={1920} height={230} fill="url(#gc-rock)" />
    <g transform={`rotate(${a} 960 600)`}><rect x={270} y={584} width={1380} height={32} rx={8} fill="#e8c48a" stroke="#33261b" strokeWidth={6} /></g><circle cx={960} cy={600} r={24} fill="#33261b" />
    <Ball p={L} name="Indian Ocean" hi={-a} /><Ball p={R} name="Pacific" hi={a} />
    <T x={960} y={120} size={86} k={ramp(frame, 8 * s, 22 * s)}>The <Y>see-saw</Y> of air pressure</T><T x={960} y={975} size={58} k={ramp(frame, marks[0], 24 * s)}>Down = high pressure, up = low pressure</T>
  </Sheet>;
};

/** Cut along the equator, India to South America. warm: 0 = normal year, 1 = El Nino. sink: air comes down over India. */
const Walker: React.FC<{t: number; warm: number; air: number; sink: number; children?: React.ReactNode}> = ({t, warm, air, sink, children}) => {
  const S = 720, cx = mix(690, 1230, warm), left = mix(500, 830, warm), right = mix(980, 1640, warm);
  const cell = (dir: 1 | -1) => { const w = dir * 330, x = cx + dir * 55; return `M${x} ${S - 40}V400Q${x} 300 ${x + w * 0.4} 300H${x + w * 0.6}Q${x + w} 300 ${x + w} 400V${S - 120}Q${x + w} ${S - 48} ${x + w * 0.62} ${S - 48}H${x + dir * 60}`; };
  return <Sheet>
    <defs><linearGradient id="mo-warm" x1="0" x2="1"><stop offset="0" stopColor="#ff5a1f" stopOpacity={0} /><stop offset=".25" stopColor="#ff5a1f" /><stop offset=".75" stopColor="#ff5a1f" /><stop offset="1" stopColor="#ff5a1f" stopOpacity={0} /></linearGradient></defs>
    <rect y={S} width={1920} height={360} fill="url(#gc-sea)" /><path d={`M${left} ${S}H${right}Q${(left + right) / 2} ${S + 230} ${left} ${S}Z`} fill="url(#mo-warm)" opacity={0.95} />
    <path d={`M-20 1080V${S - 30}Q90 ${S - 70} 210 ${S - 34}Q290 ${S - 8} 330 1080Z`} fill="url(#gc-rock)" /><path d={`M470 1080Q490 ${S - 26} 545 ${S - 28}Q600 ${S - 26} 610 1080Z`} fill="url(#gc-rock)" /><path d={`M1740 1080Q1765 ${S - 60} 1840 ${S - 110}L1940 ${S - 70}V1080Z`} fill="url(#gc-rock)" />
    <Air d={cell(1)} t={t} o={air * 0.95} w={11} /><Air d={cell(-1)} t={t} o={air * (1 - warm * 0.15)} w={11} color={warm > 0.5 ? '#ffb765' : C.cyan} />
    {[-1, 0, 1].map((i) => <Cloud key={i} x={cx + i * 150 + Math.sin(t * 0.8 + i) * 10} y={318 - (i === 0 ? 34 : 0)} k={i === 0 ? 1.15 : 0.9} dark={0.35} o={air} />)}<Rain t={t} x0={cx - 170} x1={cx + 170} y0={360} y1={S} n={46} o={air * 0.8} />
    {[0, 1, 2].map((i) => <Air key={i} d={`M${90 + i * 75} 250C${90 + i * 75} 400 ${84 + i * 75} 520 ${90 + i * 75} ${S - 90}`} t={t + i * 0.2} o={sink} color="#ffb765" w={13} />)}
    <T x={150} y={870} size={52}>India</T><T x={580} y={870} size={52}>Indonesia</T><T x={1210} y={930} size={52}>Pacific Ocean</T><T x={1745} y={870} size={46}>S. America</T><T x={1890} y={1050} size={26} fill="#c9d8e4" anchor="end" k={0.85}>Schematic, not to scale</T>{children}
  </Sheet>;
};
/** marks: [warm water, air rises] */
export const WalkerNormal: React.FC<CardProps> = ({frame, fps, marks}) => { const s = fps / 60; return <Walker t={frame / fps} warm={0} air={ramp(frame, marks[1], 40 * s, 'glide')} sink={0}><T x={960} y={120} size={86} k={ramp(frame, 8 * s, 22 * s)}>A <Y>normal</Y> year</T><T x={740} y={1010} size={52} k={ramp(frame, marks[0], 24 * s)} fill="#ffb08a">Warm water</T></Walker>; };
/** marks: [warm water moves, clouds move with it] */
export const WalkerNino: React.FC<CardProps> = ({frame, fps, marks}) => { const s = fps / 60; return <Walker t={frame / fps} warm={ramp(frame, marks[0], 130 * s, 'glide')} air={1} sink={0}><T x={960} y={120} size={86} k={ramp(frame, 8 * s, 22 * s)}><tspan fill="#ff6a3a">El Niño</tspan> year</T><T x={1210} y={1010} size={58} k={ramp(frame, marks[1], 24 * s)}>Heat and clouds <Y>move east</Y></T></Walker>; };
/** marks: [air sinks, few clouds] */
export const WalkerIndia: React.FC<CardProps> = ({frame, fps, marks}) => { const s = fps / 60; return <Walker t={frame / fps} warm={1} air={1} sink={ramp(frame, marks[0], 40 * s, 'glide')}><T x={960} y={120} size={86} k={ramp(frame, marks[0], 22 * s)}>Over India, air <Y>sinks</Y></T><T x={300} y={1010} size={58} k={ramp(frame, marks[1], 24 * s)}><Y>Fewer clouds</Y></T></Walker>; };

/** 16 El Nino years, 7 of them hurt the monsoon. Order is not by year. marks: [16 suns, 7 turn red]. */
export const Sixteen: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, red = ramp(frame, marks[1], 80 * s, 'glide') * 7;
  return <Sheet>{Array.from({length: 16}, (_, i) => { const k = ramp(frame, marks[0] + i * 4 * s, 22 * s), on = Math.max(0, Math.min(1, red - i)), x = 435 + (i % 8) * 150, y = 420 + Math.floor(i / 8) * 190; return <g key={i} transform={`translate(${x} ${y}) scale(${k * (1 + 0.1 * on)})`}><circle r={58} fill="#5a7896" /><circle r={58} fill={C.danger} opacity={on} /><path d="M0 -36C10 -18 24 -4 24 12A24 24 0 0 1 -24 12C-24 -4 -10 -18 0 -36Z" transform="scale(.9)" fill="#dff2fb" opacity={1 - on * 0.15} />{on > 0.5 ? <path d="M-34 -34L34 34" stroke="#fff" strokeWidth={9} strokeLinecap="round" /> : null}</g>; })}
    <T x={960} y={150} size={86} k={ramp(frame, marks[0], 22 * s)}><Y>16</Y> El Niño years</T><T x={960} y={860} size={78} k={ramp(frame, marks[1], 22 * s)}><tspan fill="#ff5a50">7</tspan> of them hurt the monsoon</T><T x={960} y={960} size={32} fill="#c9d8e4">Since 1950, counted before 2026. Ministry of Earth Sciences</T></Sheet>;
};

/** A die that tumbles and comes to rest on the dry side. marks: [starts to roll, lands]. */
export const Dice: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, roll = ramp(frame, marks[0], Math.max(30 * s, marks[1] - marks[0]), 'glide'), land = ramp(frame, marks[1], 24 * s), a = roll * 720 - 720, x = mix(240, 960, roll), y = 640 - Math.abs(Math.sin(roll * Math.PI * 3)) * 230 * (1 - roll);
  return <><Sheet><rect y={790} width={1920} height={290} fill="#0a1c33" /><ellipse cx={x} cy={800} rx={150} ry={20} fill="#000" opacity={0.35} />
    <g transform={`translate(${x} ${y}) rotate(${a})`}><rect x={-150} y={-150} width={300} height={300} rx={46} fill="#f6f1e4" stroke="#33261b" strokeWidth={8} /><g opacity={1 - land}>{[[-70, -70], [70, 70], [0, 0], [70, -70], [-70, 70]].map(([p, q]) => <circle key={`${p}${q}`} cx={p} cy={q} r={24} fill="#1f86b4" />)}</g></g>
    <T x={960} y={150} size={86} k={ramp(frame, marks[0], 22 * s) * (1 - land)}>A <Y>dice roll</Y>, not a verdict</T><T x={960} y={150} size={96} k={land}><Y>2026</Y>: against India</T></Sheet>
    <Pic name="sun" x={960} y={750} h={220} o={land} /></>;
};

/** Rain of 2026 month by month against the average. marks: [June, July, August]. */
export const Months: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, G = 850, P = 5.4, rows: [string, number][] = [['June', 65], ['July', 101], ['August', 84]];
  return <Sheet><line x1={300} x2={1620} y1={G - 100 * P} y2={G - 100 * P} stroke="#fff" strokeWidth={5} strokeDasharray="20 14" /><T x={1650} y={G - 100 * P + 14} size={44} anchor="start">average</T><line x1={300} x2={1620} y1={G} y2={G} stroke="#fff" strokeWidth={6} />
    {rows.map(([name, v], i) => { const k = ramp(frame, marks[i], 60 * s, 'glide'), x = 400 + i * 420, bad = v < 95; return <g key={name}><rect x={x} y={G - 100 * P} width={280} height={100 * P} fill="#35506d" opacity={0.6} /><rect x={x} y={G - v * P * k} width={280} height={v * P * k} fill={bad ? C.danger : '#1f9fd0'} /><T x={x + 140} y={G + 78} size={60}>{name}</T><T x={x + 140} y={G - v * P + 100} size={88} k={ramp(frame, marks[i] + 20 * s, 24 * s)}>{v}%</T></g>; })}
    <T x={960} y={150} size={86} k={ramp(frame, 8 * s, 22 * s)}>Rain in <Y>2026</Y></T><T x={960} y={1010} size={32} fill="#c9d8e4">Share of the average, all India. Source: IMD</T></Sheet>;
};

/** 100 fields, 45 without irrigation. marks: [45 turn dry]. */
export const DryFields: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, n = 45 * ramp(frame, marks[0], 100 * s, 'glide');
  return <Sheet>{Array.from({length: 100}, (_, i) => { const x = 860 + (i % 10) * 96, y = 262 + Math.floor(i / 10) * 62, on = Math.max(0, Math.min(1, n - i)); return <g key={i} transform={`translate(${x} ${y})`} opacity={ramp(frame, i * 0.3 * s, 16 * s)}><rect width={86} height={52} rx={4} fill="#3fa244" /><rect width={86} height={52} rx={4} fill="#c08a4a" opacity={on} />{[13, 26, 39].map((d) => <line key={d} x1={6} x2={80} y1={d} y2={d} stroke={on > 0.5 ? '#7d5426' : '#9be08a'} strokeWidth={4} />)}</g>; })}
    <T x={450} y={560} size={230} k={ramp(frame, marks[0], 20 * s)} fill={C.yellowHot}>{Math.round(n)}%</T><T x={450} y={660} size={56} k={ramp(frame, marks[0], 20 * s)}>of farmland:</T><T x={450} y={730} size={56} k={ramp(frame, marks[0], 20 * s)}>no irrigation</T><T x={960} y={150} size={86} k={ramp(frame, 8 * s, 22 * s)}>Waiting for <Y>rain</Y></T><T x={450} y={870} size={28} fill="#c9d8e4">Net sown area, 2021-22</T></Sheet>;
};
/** 100 workers, 46 in farming. marks: [they light up]. */
export const FarmWorkers: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, n = 46 * ramp(frame, marks[0], 80 * s, 'glide');
  return <><Sheet>{Array.from({length: 100}, (_, i) => { const x = 800 + (i % 20) * 52, y = 300 + Math.floor(i / 20) * 122, on = (i % 20) * 5 + Math.floor(i / 20) < n; return <g key={i} transform={`translate(${x} ${y}) scale(${on ? 1.08 : 1})`} fill={on ? C.yellow : '#6d87a1'} opacity={(on ? 1 : 0.6) * ramp(frame, i * 0.25 * s, 14 * s)}><circle cy={-34} r={14} /><path d="M-19 -16Q0 -26 19 -16V24H9V58H-9V24H-19Z" /></g>; })}
    <T x={960} y={140} size={86} k={ramp(frame, 8 * s, 22 * s)}>Who works in <Y>farming?</Y></T><T x={400} y={860} size={150} k={ramp(frame, marks[0], 20 * s)} fill={C.yellowHot}>{Math.round(n)}%</T><T x={1290} y={940} size={32} fill="#c9d8e4">Economic Survey 2024-25</T></Sheet><Pic name="farmer" x={400} y={690} h={430} o={ramp(frame, 10 * s, 24 * s)} /></>;
};

/** 869 mm over all India in 122 days against 944 mm on Mumbai in one. To scale. marks: [season, one day]. */
export const OneDay: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, G = 840, P = 0.6, a = ramp(frame, marks[0], 80 * s, 'glide'), b = ramp(frame, marks[1], 60 * s, 'glide');
  const tube = (x: number, v: number, k: number, fill: string) => <g><rect x={x} y={G - v * P * k} width={300} height={v * P * k} fill={fill} /><path d={`M${x} ${G - 1000 * P}V${G}H${x + 300}V${G - 1000 * P}`} fill="none" stroke="#dff2fb" strokeWidth={8} strokeLinejoin="round" /></g>;
  return <Sheet><rect y={G} width={1920} height={240} fill="url(#gc-rock)" /><Rain t={t} x0={1140} x1={1420} y0={190} y1={G - 944 * P * b} n={80} o={b} seed="m" />{tube(500, 869, a, 'url(#gc-sea)')}{tube(1130, 944, b, C.danger)}
    <T x={650} y={G - 200} size={70} k={ramp(frame, marks[0] + 24 * s, 22 * s)}>{Math.round(869 * a)} mm</T><T x={1280} y={G - 200} size={70} k={ramp(frame, marks[1] + 16 * s, 22 * s)}>{Math.round(944 * b)} mm</T>
    <T x={650} y={930} size={58}>India, <Y>4 months</Y></T><T x={1280} y={930} size={58} k={ramp(frame, marks[1], 22 * s)}>Mumbai, <Y>1 day</Y></T><T x={960} y={130} size={86} k={ramp(frame, 8 * s, 22 * s)}>A <Y>season</Y> in a day</T></Sheet>;
};
