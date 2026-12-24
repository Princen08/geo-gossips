import React from 'react';
import {Img, OffthreadVideo, random, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';
import {Sheet, T, Y} from './greenlandCards.tsx';

/** Full 1920x1080 explainers of the film about India's journey. marks: the words on which their steps begin. Drawings, not to scale unless said. */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const pts = (n: number, f: (u: number) => [number, number]) => Array.from({length: n + 1}, (_, i) => f(i / n).map((v) => v.toFixed(1)).join(',')).join(' ');
const Note: React.FC<{k?: number; children: React.ReactNode}> = ({k = 1, children}) => <T x={1880} y={1050} size={26} fill="#d5e2ec" anchor="end" k={0.9 * k}>{children}</T>;
const Arrow: React.FC<{x: number; y: number; r: number; len?: number; color?: string; k: number; beat?: number; w?: number}> = ({x, y, r, len = 190, color = C.yellowHot, k, beat = 0, w = 18}) =>
  <path transform={`translate(${x} ${y}) rotate(${r}) translate(${beat} 0)`} d={`M0 0H${len * k}M${len * k - 44} -40L${len * k} 0L${len * k - 44} 40`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, k * 3)} style={{filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.45))'}} />;
const Defs: React.FC = () => <defs>
  <linearGradient id="ic-crust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c79a63" /><stop offset="1" stopColor="#7a5636" /></linearGradient>
  <linearGradient id="ic-asia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a98f63" /><stop offset="1" stopColor="#5d4a33" /></linearGradient>
  <linearGradient id="ic-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4d565e" /><stop offset="1" stopColor="#272d33" /></linearGradient>
  <linearGradient id="ic-mantle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f3a1c" /><stop offset="1" stopColor="#d8691f" /></linearGradient>
  <radialGradient id="ic-hot" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffe27a" /><stop offset=".45" stopColor="#ff8a2a" /><stop offset="1" stopColor="#ff5a1a" stopOpacity="0" /></radialGradient>
  <linearGradient id="ic-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#123a66" /><stop offset="1" stopColor="#8fc0db" /></linearGradient>
  <linearGradient id="ic-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f9fc4" /><stop offset="1" stopColor="#0c3f63" /></linearGradient>
  <linearGradient id="ic-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".34" stopColor="#dfe6ea" /><stop offset=".5" stopColor="#8d7a62" /><stop offset="1" stopColor="#6c5238" /></linearGradient>
</defs>;

/** Flow upon flow, two kilometres of lava beside Burj Khalifa at the same scale. marks: [the total thickness]. */
export const LavaLayers: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, G = 930, px = 0.345, n = 22, total = 2000 * px, h = total / n, colors = ['#4a403c', '#5a4b43', '#3b3431', '#51453e', '#443a36'];
  const wavy = (y: number, i: number) => pts(24, (u) => [1190 * u + 640, y + Math.sin(u * 9 + i * 1.7) * 5]);
  return <Sheet><Defs />
    <rect width={1920} height={1080} fill="url(#ic-sky)" /><rect y={G} width={1920} height={150} fill="#5f4730" />
    {Array.from({length: n}, (_, i) => {
      const k = ramp(frame, (6 + i * 6.5) * s, 26 * s, 'glide'), y = G - (i + 1) * h, hot = 1 - ramp(frame, (22 + i * 6.5) * s, 60 * s, 'soft');
      return <g key={i} opacity={k}>
        <clipPath id={`ll${i}`}><rect x={640} y={y - 30} width={1190 * k} height={h + 60} /></clipPath>
        <g clipPath={`url(#ll${i})`}><polygon points={`${wavy(y, i)} 1830,${y + h + 7} 640,${y + h + 7}`} fill={colors[i % 5]} /><polyline points={wavy(y, i)} fill="none" stroke="#a08c7f" strokeOpacity={0.55} strokeWidth={3} />
          <polygon points={`${wavy(y, i)} 1830,${y + h} 640,${y + h}`} fill="#ff6a1f" opacity={hot * 0.95} /></g>
      </g>;
    })}
    <T x={960} y={130} size={86} k={ramp(frame, 6 * s, 22 * s)}>Lava, <Y>layer on layer</Y></T>
    <g opacity={ramp(frame, marks[0] - 20 * s, 24 * s)}><path d={`M585 ${G}V${G - total}M558 ${G}H612M558 ${G - total}H612`} stroke={C.yellowHot} strokeWidth={8} fill="none" /></g>
    <T x={545} y={G - total / 2 - 130} size={84} k={ramp(frame, marks[0] - 14 * s, 24 * s)} anchor="end" fill={C.yellowHot}>about 2 km</T>
    <T x={330} y={G + 70} size={42} k={ramp(frame, 30 * s, 24 * s)}>Burj Khalifa, 828 m</T>
    <Note>Heights to scale</Note>
  </Sheet>;
};
export const LavaLayersFull: React.FC<CardProps> = (p) => { const s = p.fps / 60, k = ramp(p.frame, 24 * s, 30 * s); return <><LavaLayers {...p} />
  <Img src={staticFile('stickers/library/burj-khalifa.png')} style={{position: 'absolute', left: 230, width: 200, height: 828 * 0.345, objectFit: 'contain', objectPosition: '50% 100%', top: 930 - 828 * 0.345 + (1 - k) * 30, opacity: k}} /></>; };

/** 92 nests, 256 eggs, every one drawn (72 nests of three, 20 of two). marks: [nests, eggs, the end]. */
export const Nests: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, end = ramp(frame, marks[2] ?? 1e9, 70 * s, 'soft');
  return <Sheet>
    <rect width={1920} height={1080} fill="#b98f5e" />
    {Array.from({length: 260}, (_, i) => <circle key={i} cx={random(`a${i}`) * 1920} cy={random(`b${i}`) * 1080} r={2 + random(`c${i}`) * 5} fill={i % 2 ? '#a57a4a' : '#cfa877'} />)}
    {Array.from({length: 92}, (_, i) => {
      const col = i % 16, row = Math.floor(i / 16), x = 150 + col * 108 + (row % 2) * 26 + (random(`x${i}`) - 0.5) * 22 + (row === 5 ? 108 : 0), y = 280 + row * 116 + (random(`y${i}`) - 0.5) * 18, k = ramp(frame, marks[0] - 24 * s + i * 0.9 * s, 18 * s), eggs = i % 23 < 18 ? 3 : 2;
      return <g key={i} transform={`translate(${x} ${y}) scale(${k})`}><ellipse rx={48} ry={36} fill="#6e4d2c" /><ellipse cy={4} rx={38} ry={27} fill="#4a3219" />
        {Array.from({length: eggs}, (_, e) => { const q = ramp(frame, marks[1] - 10 * s + (i * 0.7 + e * 5) * s, 16 * s); return <ellipse key={e} cx={[-15, 15, 0][e]} cy={[4, 4, -9][e]} rx={13 * q} ry={15 * q} fill="#f3e6cb" stroke="#8d7450" strokeWidth={2.5} />; })}</g>;
    })}
    <rect width={1920} height={1080} fill="#120c08" opacity={0.18 + 0.62 * end} />
    <T x={560} y={150} size={104} k={ramp(frame, marks[0], 24 * s) * (1 - end)}><Y>92</Y> nests</T>
    <T x={1360} y={150} size={104} k={ramp(frame, marks[1], 24 * s) * (1 - end)}><Y>256</Y> eggs</T>
    <T x={960} y={560} size={130} k={ramp(frame, (marks[2] ?? 1e9) + 26 * s, 26 * s)}>Then they <tspan fill="#ff7a5c">vanished</tspan></T>
  </Sheet>;
};

/** Three speeds as growing bars, same scale. marks: [India then, hair, India today]. */
export const Speeds: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, rows: [string, string, number, string, string][] = [['India', '65 million years ago', 15, '#FF6B00', '15'], ['Your hair', 'grows', 15, '#c9a27c', 'about 15'], ['India', 'today', 5, C.cyan, '5']];
  return <Sheet>
    <T x={960} y={150} size={86} k={ramp(frame, 8 * s, 22 * s)}>In <Y>one year</Y></T>
    {rows.map(([a, b, cm, color, n], i) => { const on = marks[i], k = ramp(frame, on, 90 * s, 'glide'), y = 340 + i * 235, w = cm * 52 * k, seen = ramp(frame, on - 8 * s, 22 * s); return <g key={i} opacity={seen}>
      <T x={470} y={y + 4} size={70} anchor="end">{a}</T><T x={470} y={y + 62} size={40} anchor="end" fill="#c9d8e4">{b}</T>
      <rect x={520} y={y - 44} width={15 * 52} height={92} rx={8} fill="#17395e" />
      {i === 1 ? Array.from({length: 7}, (_, j) => <path key={j} d={`M520 ${y - 34 + j * 12}Q${520 + w * 0.4} ${y - 42 + j * 12 + Math.sin(frame / (20 * s) + j) * 5} ${520 + w} ${y - 34 + j * 12}`} stroke={j % 2 ? '#8a5e3c' : '#5b3b25'} strokeWidth={9} fill="none" strokeLinecap="round" opacity={k > 0.01 ? 1 : 0} />) : <rect x={520} y={y - 44} width={w} height={92} rx={8} fill={color} />}
      <T x={520 + w + 34} y={y + 26} size={78} anchor="start" fill={C.yellowHot} k={ramp(frame, on + 30 * s, 24 * s)}>{n} cm</T>
    </g>; })}
  </Sheet>;
};

/** Why so fast? Cut through the Earth, schematic. marks: [heat from below, the pull in front, nobody is sure]. */
export const Engine: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, hot = ramp(frame, marks[0], 50 * s, 'glide'), pull = ramp(frame, marks[1], 50 * s, 'glide'), ask = ramp(frame, marks[2], 26 * s), x = t * 9, beat = Math.sin(frame / (12 * s)) * 8;
  return <Sheet><Defs />
    <rect width={1920} height={1080} fill="url(#ic-sky)" /><rect y={470} width={1920} height={610} fill="url(#ic-mantle)" />
    <rect x={0} y={400} width={1920} height={90} fill="url(#ic-water)" />
    <g opacity={hot}><ellipse cx={430} cy={690 + beat * 0.6} rx={330} ry={170} fill="url(#ic-hot)" /><path d={`M370 1080Q400 860 ${340 + beat} 720H${520 - beat}Q460 860 490 1080Z`} fill="#ff9a35" opacity={0.75} /></g>
    {/* ocean floor sinking under Asia */}
    <path d={`M0 474H1240Q1420 480 1520 640T1640 ${900 + pull * 60}L1560 ${950 + pull * 60}Q1450 700 1380 620T1200 556H0Z`} fill="url(#ic-floor)" stroke="#aab4bc" strokeOpacity={0.5} strokeWidth={3} />
    <path d={`M${330 + x} 404H${860 + x}Q${890 + x} 430 ${910 + x} 480L${890 + x} 600H${300 + x}L${290 + x} 480Z`} fill="url(#ic-crust)" stroke="#2b1c10" strokeWidth={4} /><path d={`M${330 + x} 404H${860 + x}l14 16H${318 + x}Z`} fill="#5d9340" />
    <path d="M1390 474Q1420 400 1480 384H1920V640H1600Q1540 560 1390 474Z" fill="url(#ic-asia)" stroke="#2b1c10" strokeWidth={4} /><path d="M1430 424Q1460 388 1480 384H1920V402H1486Q1460 408 1430 424Z" fill="#5d9340" />
    <T x={600 + x} y={530} size={72}>India</T><T x={1740} y={510} size={72}>Asia</T><T x={1150} y={455} size={46} fill="#cdeefa">Sea</T>
    <Arrow x={470} y={860} r={-55} k={hot} beat={beat} len={200} /><Arrow x={330} y={330} r={0} k={hot} beat={beat} len={230} color="#ff9a35" />
    <T x={600} y={1010} size={66} k={hot} anchor="start"><Y>Heat</Y> pushes</T>
    <Arrow x={1500} y={700} r={68} k={pull} beat={beat} len={190} color={C.cyan} /><T x={1420} y={800} size={66} k={pull} anchor="end">Sinking floor <tspan fill={C.cyan}>pulls</tspan></T>
    <T x={960} y={150} size={92} k={ramp(frame, 8 * s, 22 * s) * (1 - ask)}>Why so <Y>fast?</Y></T><T x={960} y={150} size={92} k={ask}>Nobody knows <Y>for sure</Y></T>
    <Note>Drawing, not to scale</Note>
  </Sheet>;
};

/** The crash in a cut. marks: [sea floor sinks, continents are light, folding starts, the sea floor rises]. */
export const Crash: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, near = ramp(frame, marks[0] - 30 * s, Math.max(60 * s, marks[2] - marks[0]), 'glide'), fold = ramp(frame, marks[2], Math.max(80 * s, marks[3] - marks[2] + 130 * s), 'glide'), up = ramp(frame, marks[3], 70 * s, 'glide'), beat = Math.sin(frame / (12 * s)) * 8;
  const L = 560, front = mix(500, 930, near) + fold * 40, asia = 1180 - fold * 60, sea = 1 - ramp(near, 0.62, 0.38, 'soft');
  // Heights of the ground: flat land, then the crumpled zone grows between the two continents.
  const height = (x: number) => { const edge = Math.min(1, Math.max(0, (x - front + 170) / 260)), rise = edge * edge * (3 - 2 * edge), u = (x - 1040) / 330, m = Math.exp(-u * u * 1.6), jag = 0.72 + 0.28 * Math.abs(Math.sin(x / 41) * Math.cos(x / 67 + 1)); return rise * fold * m * jag * 330 + (x > 1100 ? fold * 105 * (1 - Math.exp(-(((x - 1100) / 240) ** 2))) : 0); };
  const ground = pts(110, (u) => [front - 170 + u * (1920 - front + 170), L - height(front - 170 + u * (1920 - front + 170))]);
  const band = (dy: number, w: number, c: string) => <polyline points={pts(80, (u) => { const x0 = front + 24 - 130 * fold, x = x0 + u * (asia + 14 + 170 * fold - x0), v = (x - 1040) / 300; return [x, L + dy - fold * Math.exp(-v * v * 1.6) * (255 - dy) * (0.72 + 0.28 * Math.sin(x / 44 + dy / 30)) + (1 - fold) * (34 + dy * 0.2)]; })} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" />;
  return <Sheet><Defs />
    <rect width={1920} height={1080} fill="url(#ic-sky)" /><rect y={L + 80} width={1920} height={600} fill="url(#ic-mantle)" />
    <rect x={0} y={L - 6} width={1920} height={110} fill="url(#ic-water)" opacity={sea} />
    <path d={`M${front - 60} ${L + 74}H${asia + 20}Q${asia + 190} ${L + 110} ${asia + 300} ${L + 260}T${asia + 390} 1080H${asia + 270}Q${asia + 220} ${L + 330} ${asia + 120} ${L + 230}T${front - 60} ${L + 170}Z`} fill="url(#ic-floor)" stroke="#aab4bc" strokeOpacity={0.5} strokeWidth={3} opacity={1 - 0.75 * fold} />
    <path d={`M${asia - 40} ${L + 96}Q${asia} ${L} ${asia + 90} ${L}H1920V${L + 260}H${asia + 260}Q${asia + 130} ${L + 150} ${asia - 40} ${L + 96}Z`} fill="url(#ic-asia)" stroke="#2b1c10" strokeWidth={4} />
    <path d={`M-20 ${L}H${front - 30}Q${front + 10} ${L + 16} ${front + 40} ${L + 80}Q${front + 160 * fold} ${L + 130 + 40 * fold} ${front + 40 + 430 * fold} ${L + 190 + 130 * fold}L${front + 380 * fold} ${L + 250 + 120 * fold}H-20Z`} fill="url(#ic-crust)" stroke="#2b1c10" strokeWidth={4} />
    <rect x={-20} y={L} width={front - 20} height={16} fill="#5d9340" />
    {fold > 0.01 ? <g><polygon points={`${ground} ${pts(110, (u) => { const x = 1920 - u * (1920 - front + 170); return [x, L + 3 + Math.min(120, height(x) * 0.9)]; })}`} fill="url(#ic-snow)" opacity={Math.min(1, fold * 5)} /></g> : null}
    <g opacity={0.95}>{band(0, 17, '#d9cfa6')}{band(24, 17, '#7fb4c4')}{band(48, 17, '#bda97a')}</g>
    {up > 0 ? [0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${905 + i * 88} ${L - fold * (235 + [0, 52, 46, 4][i])}) scale(${up})`}><circle r={21} fill="#3d5c68" stroke="#fff" strokeWidth={4} /><path d="M9 0A9 9 0 1 1 0 -9A5 5 0 1 1 -3 0" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" /></g>) : null}
    <T x={330} y={L + 130} size={80}>India</T><T x={1680} y={L + 130} size={80}>Asia</T>
    <Arrow x={110} y={L + 210} r={0} k={ramp(frame, 10 * s, 30 * s)} beat={beat} len={260} color="#fff" />
    <T x={(front + asia) / 2} y={L - 40} size={56} k={ramp(frame, 12 * s, 22 * s) * sea * (1 - ramp(frame, marks[1], 30 * s))} fill="#d8f2fb">Tethys Sea</T>
    <T x={960} y={130} size={84} k={ramp(frame, marks[0], 22 * s) * (1 - ramp(frame, marks[1] - 8 * s, 16 * s))}>Sea floor: <Y>heavy, it sinks</Y></T>
    <T x={960} y={130} size={84} k={ramp(frame, marks[1] + 8 * s, 22 * s) * (1 - ramp(frame, marks[2] - 8 * s, 16 * s))}>Continents: <Y>light, they float</Y></T>
    <T x={960} y={130} size={84} k={ramp(frame, marks[3], 22 * s)}>The sea floor <Y>goes up</Y></T>
    <Note>Drawing, not to scale</Note>
  </Sheet>;
};

/** How the Ganga plain was made. marks: [the plate bends, rivers bring mud, the plain, the depth]. */
export const Trough: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, bend = ramp(frame, marks[0], 80 * s, 'glide'), fill = ramp(frame, marks[1], Math.max(80 * s, marks[2] - marks[1]), 'soft'), plain = ramp(frame, marks[2], 34 * s), deep = ramp(frame, marks[3], 34 * s), G = 600, beat = Math.sin(frame / (12 * s)) * 8;
  const base = (x: number) => G + bend * 250 * Math.max(0, Math.min(1, (x - 420) / 760)) ** 1.7, top = (x: number) => mix(base(x), G + 6, fill);
  const X = (u: number) => 380 + u * 780;
  const peaks = '1180,640 1230,560 1275,590 1330,440 1375,480 1440,300 1490,380 1550,220 1610,330 1680,250 1740,360 1800,310 1930,400';
  return <Sheet><Defs />
    <rect width={1920} height={1080} fill="url(#ic-sky)" />
    <polygon points={`${peaks} 1930,1080 1010,1080 1085,800`} fill="url(#ic-snow)" stroke="#3a2a1b" strokeWidth={4} strokeLinejoin="round" />
    <polygon points={`-10,${G} ${pts(60, (u) => [380 + u * 960, base(380 + u * 960)])} 1930,${G + 330} 1930,1090 -10,1090`} fill="url(#ic-crust)" stroke="#2b1c10" strokeWidth={4} />
    <clipPath id="ic-basin"><polygon points={`${pts(50, (u) => [X(u), top(X(u))])} ${pts(50, (u) => [X(1 - u), base(X(1 - u)) + 2])}`} /></clipPath>
    <g clipPath="url(#ic-basin)">{Array.from({length: 14}, (_, i) => <rect key={i} x={360} y={G + i * 21} width={940} height={21} fill={['#c9ad78', '#b89861', '#d6bd8a', '#a98a58'][i % 4]} />)}</g>
    <rect x={X(0)} y={G - 8} width={800 * plain} height={18} fill="#5fae3e" />
    <path d="M1435 330Q1400 470 1330 520T1215 596" fill="none" stroke="#5fd0f0" strokeWidth={13} strokeLinecap="round" strokeDasharray="30 18" strokeDashoffset={-frame * 3 / s} opacity={ramp(frame, marks[1], 24 * s)} />
    <path d="M1650 300Q1560 420 1470 500T1260 600" fill="none" stroke="#5fd0f0" strokeWidth={13} strokeLinecap="round" strokeDasharray="30 18" strokeDashoffset={-frame * 3 / s} opacity={ramp(frame, marks[1] + 14 * s, 24 * s)} />
    <Arrow x={1560} y={470} r={90} k={bend * (1 - fill)} beat={beat} len={220} color={C.danger} />
    <T x={230} y={G + 150} size={72}>India</T><T x={1610} y={180} size={72}>Himalaya</T>
    <T x={760} y={150} size={84} k={ramp(frame, marks[0], 22 * s) * (1 - ramp(frame, marks[1] - 6 * s, 16 * s))}>The ground <Y>bends</Y></T>
    <T x={760} y={150} size={84} k={ramp(frame, marks[1] + 12 * s, 22 * s) * (1 - ramp(frame, marks[2] - 6 * s, 16 * s))}>Rivers <Y>fill it</Y> with mud</T>
    <T x={760} y={150} size={92} k={plain}>The <Y>Ganga plain</Y></T>
    <g opacity={deep}><path d={`M1050 ${G + 14}V${mix(G + 14, base(1050) - 8, deep)}M1024 ${G + 14}H1076M1024 ${base(1050) - 8}H1076`} stroke={C.yellowHot} strokeWidth={8} /></g>
    <T x={1000} y={G + 110} size={64} k={deep} anchor="end"><Y>Kilometres</Y> of mud</T>
    <Note>Drawing, not to scale</Note>
  </Sheet>;
};

/** Stuck for centuries, then a jump. marks: [the plates are stuck and bend, release]. */
export const Spring: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, snap = ramp(frame, marks[1], 9 * s), load = ramp(frame, marks[0] - 30 * s, Math.max(60 * s, marks[1] - marks[0]), 'soft'), bend = load * (1 - snap), q = frame > marks[1] ? Math.exp(-(frame - marks[1]) / (34 * s)) : 0, shake = Math.sin(frame * 1.9 / s) * 13 * q, beat = Math.sin(frame / (12 * s)) * 8;
  const top = (x: number) => 520 - (x > 760 ? 90 * Math.min(1, (x - 760) / 260) : 0) + bend * 100 * Math.exp(-(((x - 860) / 170) ** 2)) - bend * 85 * Math.exp(-(((x - 1240) / 250) ** 2)) - snap * 28 * Math.exp(-(((x - 900) / 190) ** 2)), slide = snap * 46;
  return <Sheet><Defs /><rect width={1920} height={1080} fill="url(#ic-sky)" />
    <g transform={`translate(${shake} ${shake * 0.6})`}>
      <rect x={-60} y={760} width={2060} height={400} fill="url(#ic-mantle)" />
      <polygon points={`-60,520 700,520 ${1960},${900} 1960,1120 ${1500},${1000} 640,760 -60,760`} fill="url(#ic-crust)" stroke="#2b1c10" strokeWidth={5} />
      <polygon points={`${pts(70, (u) => [742 - slide + u * 1240, top(742 + u * 1240)])} 1982,890 ${742 - slide},525`} fill="url(#ic-asia)" stroke="#2b1c10" strokeWidth={5} strokeLinejoin="round" />
      <path d="M742 525L1700 815" stroke={snap > 0 ? '#ffb03a' : C.danger} strokeWidth={14 + 16 * q} strokeLinecap="round" opacity={Math.max(load, snap)} />
      {[0, 1, 2].map((i) => { const k = ramp(frame, marks[1] + i * 12 * s, 80 * s); return k > 0 && k < 1 ? <circle key={i} cx={1130} cy={640} r={60 + 760 * k} fill="none" stroke={C.danger} strokeWidth={10} opacity={(1 - k) * 0.8} /> : null; })}
      <T x={300} y={665} size={80}>India</T><T x={1520} y={600} size={80}>Himalaya</T><Arrow x={110} y={715} r={0} k={ramp(frame, 8 * s, 30 * s)} beat={beat * (1 - snap)} len={280} color="#fff" />
    </g>
    <T x={960} y={160} size={92} k={ramp(frame, marks[0], 24 * s) * (1 - ramp(frame, marks[1] - 6 * s, 12 * s))}>Stuck, for <Y>centuries</Y></T><T x={960} y={160} size={104} k={ramp(frame, marks[1] + 4 * s, 18 * s)}>Then it <tspan fill="#ff7a5c">lets go</tspan></T>
    <Note>Drawing, not to scale</Note>
  </Sheet>;
};

/** A tongue-shaped Glossopteris leaf pressed into stone. marks: [the name]. */
export const Leaf: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, k = ramp(frame, 10 * s, 70 * s, 'glide');
  const leaf = 'M0 330C-14 250 -150 120 -142 -90C-136 -240 -60 -330 0 -372C60 -330 136 -240 142 -90C150 120 14 250 0 330Z';
  return <Sheet><rect width={1920} height={1080} fill="#5b5a58" />
    {Array.from({length: 420}, (_, i) => <ellipse key={i} cx={random(`p${i}`) * 1920} cy={random(`q${i}`) * 1080} rx={10 + random(`r${i}`) * 90} ry={2 + random(`s${i}`) * 6} fill={i % 3 ? '#4d4c4a' : '#6d6b67'} opacity={0.5} />)}
    <g transform={`translate(620 555) scale(${1.12 + t * 0.008})`}>{[[0, 12, 1], [-205, -22, 0.72], [215, 40, 0.66]].map(([x, r, z], i) => <g key={i} transform={`translate(${x} ${i ? 110 : 0}) rotate(${r}) scale(${z})`} opacity={ramp(frame, (8 + i * 16) * s, 44 * s, 'glide')}>
      <path d={leaf} fill="#2a2420" /><path d={leaf} fill="#6b5238" transform="translate(4 -5)" opacity={0.9} />
      <path d="M2 330V-360" stroke="#1d1713" strokeWidth={9} /><path d="M-3 330V-360" stroke="#9a7c58" strokeWidth={3} />
      <clipPath id={`leaf${i}`}><path d={leaf} transform="translate(4 -5)" /></clipPath>
      <g clipPath={`url(#leaf${i})`}>{Array.from({length: 26}, (_, j) => { const y = 250 - j * 23, w = 138 * Math.sin(Math.max(0.05, Math.min(1, (j + 1.5) / 27)) * Math.PI) ** 0.62; return <g key={j} stroke="#241c16" strokeWidth={3.4} fill="none" opacity={k}><path d={`M0 ${y}Q${w * 0.5} ${y - 34} ${w} ${y - 74}`} /><path d={`M0 ${y}Q${-w * 0.5} ${y - 34} ${-w} ${y - 74}`} /></g>; })}</g>
    </g>)}</g>
    <T x={1390} y={500} size={104} k={ramp(frame, marks[0], 24 * s)}><Y>Glossopteris</Y></T><T x={1390} y={590} size={52} k={ramp(frame, marks[0] + 20 * s, 24 * s)}>a tree of the lost land</T>
    <Note>Drawing of a fossil</Note>
  </Sheet>;
};

/** A shaligram: black river stone with an ammonite. marks: [the stone, the spiral, the animal]. */
export const Shaligram: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, trace = ramp(frame, marks[1], 80 * s, 'glide'), alive = ramp(frame, marks[2], 60 * s, 'glide');
  const spiral = (u: number, w = 0): [number, number] => { const a = u * Math.PI * 2 * 3.4 + 0.6, r = 11 * Math.exp(a * 0.127) * 1.02 + w; return [Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12]; };
  return <Sheet>
    <g transform={`translate(${mix(960, 620, ramp(frame, marks[1] - 10 * s, 60 * s, 'glide'))} 590) scale(${1.25 + t * 0.006})`}>
      <ellipse cy={300} rx={330} ry={34} fill="#000" opacity={0.35} />
      <path d="M-300 40C-330 -140 -180 -290 10 -292C220 -290 330 -130 312 40C300 210 160 300 0 296C-170 296 -286 200 -300 40Z" fill="#17191c" stroke="#05070a" strokeWidth={8} /><path d="M-250 -40C-230 -170 -120 -250 10 -250C-90 -200 -190 -130 -250 -40Z" fill="#fff" opacity={0.13} />
      <path d="M-215 20C-215 -120 -110 -212 10 -212C140 -212 228 -110 222 20C216 140 120 222 0 220C-120 218 -212 140 -215 20Z" fill="#2c2f33" />
      <polyline points={pts(150, (u) => spiral(u))} fill="none" stroke="#6f6455" strokeWidth={17} strokeLinecap="round" />
      {Array.from({length: 74}, (_, i) => { const u = 0.1 + (i / 74) * 0.9, [a, b] = spiral(u, -5 - u * 17), [c, d] = spiral(u, 6 + u * 14); return <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#a7977c" strokeWidth={5} strokeLinecap="round" />; })}
      <polyline points={pts(150, (u) => spiral(u * Math.max(0.001, trace)))} fill="none" stroke={C.yellowHot} strokeWidth={9} strokeLinecap="round" opacity={trace > 0 ? 0.95 : 0} style={{filter: 'drop-shadow(0 0 12px #ffd60a)'}} />
    </g>
    <T x={960} y={150} size={100} k={ramp(frame, marks[0], 24 * s)}><Y>Shaligram</Y></T>
    <g transform={`translate(${1420 + Math.sin(t * 0.8) * 16} ${560 + Math.sin(t * 1.3) * 10}) scale(${0.9 * alive})`} opacity={alive}>
      <circle r={235} fill="#17709a" opacity={0.55} />
      {[-40, -20, 0, 20, 40].map((d, i) => <path key={d} d={`M95 ${95 + d * 0.5}Q${190} ${100 + d + Math.sin(t * 3 + i) * 12} ${225 + (i % 2) * 14} ${70 + d * 2.1}`} fill="none" stroke="#e9a07c" strokeWidth={13} strokeLinecap="round" />)}
      <circle r={132} fill="#d98b4a" stroke="#5a3115" strokeWidth={7} /><g transform="scale(.6)">{Array.from({length: 60}, (_, i) => { const u = 0.15 + (i / 60) * 0.85, [a, b] = spiral(u, -8 - u * 16), [c, d] = spiral(u, 8 + u * 14); return <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#8a4c20" strokeWidth={6} />; })}<polyline points={pts(120, (u) => spiral(u))} fill="none" stroke="#5a3115" strokeWidth={9} /></g>
      <circle cx={112} cy={74} r={20} fill="#fff" stroke="#5a3115" strokeWidth={5} /><circle cx={116} cy={74} r={9} fill="#1a1512" />
    </g>
    <T x={1420} y={885} size={84} k={ramp(frame, marks[2], 24 * s)}><Y>Ammonite</Y></T>
    <Note>Drawing, not to scale</Note>
  </Sheet>;
};

/** The purple frog and its burrow. marks: [the name, underground]. */
export const PurpleFrog: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, down = ramp(frame, marks[1], 90 * s, 'glide'), y = mix(470, 790, down), blink = t % 2.9 < 0.13, breath = 1 + Math.sin(t * 3.2) * 0.012;
  return <Sheet><Defs /><rect width={1920} height={1080} fill="#2c5b3a" />
    {Array.from({length: 26}, (_, i) => <path key={i} d={`M${i * 78 - 20} 560Q${i * 78 + 10} ${330 + random(`g${i}`) * 130} ${i * 78 + 60 + Math.sin(t + i) * 8} ${300 + random(`g${i}`) * 110}Q${i * 78 + 50} 450 ${i * 78 + 30} 560Z`} fill={i % 2 ? '#3c7a48' : '#23492f'} />)}
    <rect y={540} width={1920} height={540} fill="#4b3020" /><rect y={530} width={1920} height={26} fill="#4f8a3a" />
    {Array.from({length: 150}, (_, i) => <ellipse key={i} cx={random(`e${i}`) * 1920} cy={580 + random(`f${i}`) * 500} rx={6 + random(`h${i}`) * 22} ry={5 + random(`h${i}`) * 9} fill={i % 2 ? '#3c2517' : '#62422c'} />)}
    <path d={`M790 540Q${800} 640 700 ${mix(560, 780, down)}Q700 ${mix(560, 1000, down)} 960 ${mix(560, 1005, down)}T1220 ${mix(560, 780, down)}Q1110 640 1130 540Z`} fill="#24140b" opacity={down > 0 ? 1 : 0} />
    <g transform={`translate(960 ${y}) scale(${1.18 * breath})`}>
      <ellipse cy={88} rx={205} ry={18} fill="#000" opacity={0.3} />
      <path d="M-196 62Q-236 92 -250 84M-172 84Q-196 108 -216 108M196 62Q236 92 250 84M172 84Q196 108 216 108" stroke="#45304f" strokeWidth={20} strokeLinecap="round" />
      <path d="M-196 40C-200 -92 -96 -140 0 -138C96 -140 200 -92 196 40C190 98 96 100 0 98C-96 100 -190 98 -196 40Z" fill="#6a4a78" stroke="#2d1c36" strokeWidth={8} /><path d="M-150 -30C-110 -100 -40 -112 10 -112C-50 -90 -110 -60 -150 -30Z" fill="#fff" opacity={0.16} />
      <path d="M-62 18C-56 -34 -26 -50 0 -50C26 -50 56 -34 62 18C40 44 -40 44 -62 18Z" fill="#7d5a8c" stroke="#2d1c36" strokeWidth={6} /><ellipse cy={-24} rx={17} ry={12} fill="#f1dfe9" stroke="#2d1c36" strokeWidth={4} />
      {[-72, 72].map((x) => <g key={x}><circle cx={x} cy={-34} r={13} fill="#120b16" />{blink ? <rect x={x - 15} y={-50} width={30} height={30} fill="#6a4a78" /> : <circle cx={x + 4} cy={-39} r={4} fill="#fff" />}</g>)}
    </g>
    <T x={960} y={160} size={104} k={ramp(frame, marks[0], 24 * s)}><tspan fill="#d9a8f0">Purple</tspan> frog</T><T x={960} y={245} size={46} k={ramp(frame, marks[0] + 18 * s, 22 * s)} fill="#dfeadf">Nasikabatrachus</T>
    <Note>Drawing</Note>
  </Sheet>;
};

/** Flights around Everest, drawn from real heights by scripts/drift/everest.py. */
const flight = (name: string): React.FC<CardProps> => () => <OffthreadVideo muted src={staticFile(`drift/india-island/${name}.mp4`)} style={{position: 'absolute', inset: 0, width: 1920, height: 1080}} />;
export const Everest1 = flight('ev1'), Everest2 = flight('ev2'), Everest3 = flight('ev3');
