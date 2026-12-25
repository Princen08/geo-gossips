import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';
import {outlines} from './languageShapes.ts';

const INK = '#2a1710', KEY = '#FFD60A';
const words = (size: number, fill = '#fff'): React.CSSProperties => ({font: `800 ${size}px ${MAP_FONT}`, fill, textAnchor: 'middle', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.75))'});
const Sheet: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>{children}</svg>;

type Mood = 'boss' | 'sad' | 'peek';
/** A country as a person: its real outline, its real flag (cut, never stretched), a face. x, y: centre in the picture. size: longer side in pixels. */
const Buddy: React.FC<{name: string; flags: string[]; x: number; y: number; size: number; face: [number, number, number]; mood: Mood; t: number; look?: number; tilt?: number; glasses?: number}> = ({name, flags, x, y, size, face, mood, t, look = 0, tilt = 0, glasses = 0}) => {
  const {size: [w, h], parts} = outlines[name], k = size / 1000, blink = (t + x / 300) % 2.3 > 2.18 ? 0.12 : 1, breathe = Math.sin(t * 2.6 + x) * 0.012;
  return <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${k * (1 - breathe * 0.5)}, ${k * (1 + breathe)}) rotate(${tilt}deg)`, filter: 'drop-shadow(0 18px 22px rgba(0,0,0,.5))'}}>
    {parts.map((p, i) => <div key={i} style={{position: 'absolute', inset: 0, clipPath: `path("${p.d}")`}}>
      <Img src={staticFile(`flags/${flags[i]}.svg`)} style={{position: 'absolute', left: p.box[0] - 4, top: p.box[1] - 4, width: p.box[2] - p.box[0] + 8, height: p.box[3] - p.box[1] + 8, objectFit: 'cover'}} />
    </div>)}
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {parts.map((p, i) => <path key={i} d={p.d} fill="none" stroke={INK} strokeWidth={(parts[0].d.split('M').length > 2 ? 5 : 9) / k ** 0.8} strokeLinejoin="round" />)}
      <g transform={`translate(${face[0]} ${face[1]}) scale(${face[2]})`}>
        {[-52, 52].map((e) => <g key={e} transform={`translate(${e} 0)`}>
          <g transform={`scale(1 ${blink})`}><ellipse rx={43} ry={50} fill="#fff" stroke={INK} strokeWidth={8} /><circle cx={look * 18} cy={mood === 'sad' ? 14 : 4} r={21} fill={INK} /><circle cx={look * 18 + 7} cy={mood === 'sad' ? 6 : -4} r={6} fill="#fff" /></g>
          {mood !== 'boss' ? <path d={e < 0 ? 'M-46 -56L30 -82' : 'M46 -56L-30 -82'} stroke={INK} strokeWidth={13} strokeLinecap="round" /> : null}
        </g>)}
        {glasses > 0 ? <g transform={`translate(0 ${(1 - glasses) * -420}) rotate(${(1 - glasses) * -24})`} opacity={Math.min(1, glasses * 4)}>
          <path d="M-118 -44H118V-20Q112 48 58 48Q12 48 6 -12H-6Q-12 48 -58 48Q-112 48 -118 -20Z" fill="#0c0f14" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-92 -28L-60 -28L-84 14ZM30 -28L62 -28L38 14Z" fill="#fff" opacity={0.35} />
        </g> : null}
        <path d={mood === 'boss' ? 'M-46 86Q6 132 58 74' : mood === 'sad' ? 'M-34 108Q0 76 34 108' : 'M-24 98Q0 86 24 98'} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      </g>
    </svg>
  </div>;
};

/** Brazil drops into the boss chair, Portugal looks round the corner. A joke, sizes not to scale. marks: [Brazil sits, Portugal appears]. */
export const BossChair: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, come = ramp(frame, 0, 34 * s, 'glide');
  const fall = ramp(frame, marks[0] - 30 * s, 30 * s, 'linear') ** 2, after = Math.max(0, frame - marks[0]) / fps;
  const give = frame > marks[0] ? Math.sin(after * 13) * Math.exp(-after * 5) * 26 : 0;
  const peek = ramp(frame, marks[1] - 6 * s, 46 * s, 'glide'), near = ramp(frame, marks[1] + 6 * s, 80 * s, 'glide'), cx = 440;
  const y = 770 - (1 - fall) * 1300 + give;
  const zoom = 1 + near * 0.13 + t * 0.006;
  return <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 42% 40%,rgba(16,43,69,.35),rgba(4,10,18,.82))'}}>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '900px 1010px', transform: `scale(${zoom})`}}>
      <Sheet><defs>
        <linearGradient id="lc-leather" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4a130f" /><stop offset=".45" stopColor="#a8322a" /><stop offset="1" stopColor="#5a1713" /></linearGradient>
        <linearGradient id="lc-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe48a" /><stop offset="1" stopColor="#c08a1e" /></linearGradient>
        <linearGradient id="lc-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3b2417" /><stop offset=".25" stopColor="#6d452b" /><stop offset="1" stopColor="#4b2e1d" /></linearGradient>
      </defs>
        <ellipse cx={cx} cy={1330} rx={400} ry={62} fill="#000" opacity={0.45 * come} />
        <g transform={`translate(0 ${(1 - come) * 700 + Math.max(0, give) * 0.6})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
          <path d={`M${cx - 26} 1130H${cx + 26}V1250H${cx - 26}Z`} fill="#6b7680" />
          {[-190, -95, 95, 190].map((d) => <path key={d} d={`M${cx} 1238L${cx + d} ${Math.abs(d) > 100 ? 1290 : 1312}`} stroke={INK} strokeWidth={40} strokeLinecap="round" />)}
          {[-190, -95, 95, 190].map((d) => <g key={d}><path d={`M${cx} 1238L${cx + d} ${Math.abs(d) > 100 ? 1290 : 1312}`} stroke="#8d99a3" strokeWidth={22} strokeLinecap="round" /><circle cx={cx + d} cy={(Math.abs(d) > 100 ? 1290 : 1312) + 20} r={21} fill="#262b31" /></g>)}
          <path d={`M${cx - 270} 1070C${cx - 330} 800 ${cx - 320} 560 ${cx - 250} 440C${cx - 170} 360 ${cx + 170} 360 ${cx + 250} 440C${cx + 320} 560 ${cx + 330} 800 ${cx + 270} 1070Z`} fill="url(#lc-gold)" />
          <path d={`M${cx - 240} 1060C${cx - 296} 800 ${cx - 286} 580 ${cx - 224} 468C${cx - 150} 396 ${cx + 150} 396 ${cx + 224} 468C${cx + 286} 580 ${cx + 296} 800 ${cx + 240} 1060Z`} fill="url(#lc-leather)" strokeWidth={6} />
          {[500, 620].flatMap((by, r) => (r ? [-190, -64, 64, 190] : [-126, 0, 126]).map((bx) => <circle key={`${bx}${by}`} cx={cx + bx} cy={by} r={11} fill="url(#lc-gold)" strokeWidth={5} />))}
          <path d={`M${cx - 300} 1040H${cx + 300}Q${cx + 330} 1150 ${cx + 250} 1150H${cx - 250}Q${cx - 330} 1150 ${cx - 300} 1040Z`} fill="url(#lc-leather)" />
        </g>
      </Sheet>
      <Buddy name="brazil" flags={['br']} x={cx} y={y} size={560} face={[545, 235, 1.55]} mood="boss" t={t} look={near * 0.8} glasses={ramp(frame, marks[0] + 14 * s, 30 * s, 'glide')} />
      <Sheet><g transform={`translate(0 ${(1 - come) * 700 + Math.max(0, give) * 0.6})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        {[-1, 1].map((d) => <g key={d} transform={`translate(${cx + d * 290} 0)`}><path d="M-24 930H24V1100H-24Z" fill="url(#lc-gold)" /><rect x={-54} y={884} width={108} height={62} rx={30} fill="url(#lc-leather)" /></g>)}
      </g></Sheet>
      <Buddy name="portugal" flags={['pt']} x={1010 - peek * 172} y={1120} size={330} face={[215, 330, 1.35]} mood="peek" t={t} look={-1} tilt={-7 * peek + Math.sin(t * 3) * 1.2} />
      <Sheet><g transform={`translate(${(1 - come) * 300} 0)`}><path d="M890 -200H1500V2200H890Z" fill="url(#lc-wall)" stroke={INK} strokeWidth={10} /><path d="M930 -200V2200" stroke="#fff" strokeOpacity={0.12} strokeWidth={6} /></g>
        <text x={735} y={1345} style={words(56)} opacity={ramp(frame, marks[1] + 24 * s, 22 * s)}>Portugal</text></Sheet>
    </div>
    <Sheet><g opacity={ramp(frame, marks[0] + 4 * s, 18 * s) * (1 - ramp(frame, marks[1] - 4 * s, 20 * s, 'soft'))} transform={`translate(0 ${(1 - ramp(frame, marks[0] + 4 * s, 26 * s)) * 40})`}><text x={497} y={320} style={words(108)}>New <tspan fill={KEY}>boss</tspan></text></g></Sheet>
  </div>;
};

/** The 22 languages of the Eighth Schedule, each by the first syllable of its name in its own script. */
const TONGUES: [string, string][] = [
  ['हि', 'Devanagari'], ['বা', 'Bengali'], ['த', 'Tamil'], ['తె', 'Telugu'], ['ગુ', 'Gujarati'], ['ਪੰ', 'Gurmukhi'], ['ಕ', 'Kannada'], ['മ', 'Malayalam'], ['ଓ', 'Oriya'], ['म', 'Devanagari'], ['অ', 'Bengali'],
  ['ار', 'Arabic'], ['ک', 'Arabic'], ['سن', 'Arabic'], ['ꯃ', 'Meetei Mayek'], ['ᱥ', 'Ol Chiki'], ['सं', 'Devanagari'], ['को', 'Devanagari'], ['मै', 'Devanagari'], ['ने', 'Devanagari'], ['बो', 'Devanagari'], ['डो', 'Devanagari'],
];
type V3 = [number, number, number];
const AXES: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const turn = ([x, y, z]: V3, axis: number, a: number): V3 => {
  const c = Math.cos(a), q = Math.sin(a);
  return axis === 0 ? [x, y * c - z * q, y * q + z * c] : axis === 1 ? [x * c + z * q, y, -x * q + z * c] : [x * c - y * q, x * q + y * c, z];
};
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const SPAN = [-1, 0, 1];
const CUBIES = SPAN.flatMap((x) => SPAN.flatMap((y) => SPAN.map((z) => ({at: [x, y, z] as V3})))).map(({at}) => ({at, faces: AXES.flatMap((axis, a) => [1, -1].map((sign, i) => {
  const normal = axis.map((q) => q * sign) as V3, up = AXES[a === 1 ? 2 : 1];
  // 54 places, 22 languages: 22 stickers in a row are always different (5 and 22 share no divisor).
  return {normal, up, tongue: at[a] === sign ? (((i * 3 + a) * 9 + (at[(a + 1) % 3] + 1) * 3 + at[(a + 2) % 3] + 1) * 5) % 22 : -1};
}))}));

const Cube: React.FC<{frame: number; fps: number; wild: number}> = ({frame, fps, wild}) => {
  const s = fps / 60, size = 158;
  // The turns go calmly at first, then faster and faster once the cube starts to glitch.
  const calm = 24 * s, quick = 9 * s, first = Math.floor(wild / calm), start = first * calm;
  const at = frame < start ? frame / calm : first + (frame - start) / quick, done = Math.floor(at), part = ramp(at - done, 0.05, 0.9 * 1, 'linear');
  const move = (n: number) => { const axis = (n * 2 + (n % 3 === 0 ? 1 : 0)) % 3; return {axis, layer: SPAN[Math.floor(random(`layer${n}`) * 3)], way: random(`way${n}`) > 0.5 ? 1 : -1}; };
  let list = CUBIES.map((c) => ({at: c.at, faces: c.faces, slab: 0}));
  const quarter = Math.PI / 2, apply = (m: ReturnType<typeof move>, angle: number, exact: boolean) => {
    const r = (v: V3): V3 => { const q = turn(v, m.axis, angle); return exact ? q.map(Math.round) as V3 : q; };
    list = list.map((c) => { const slab = Math.round(c.at[m.axis]); return slab === m.layer ? {slab, at: r(c.at), faces: c.faces.map((f) => ({...f, normal: r(f.normal), up: r(f.up)}))} : {...c, slab}; });
  };
  for (let n = 0; n < done; n++) apply(move(n), move(n).way * quarter, true);
  const now = move(done), e = part * part * (3 - 2 * part);
  apply(now, now.way * quarter * e, false);
  const yaw = 0.72 + frame / fps * 0.42, pitch = 0.52 + Math.sin(frame / fps * 1.3) * 0.08;
  const view = (v: V3) => turn(turn(v, 1, yaw), 0, pitch);
  const lean = view(AXES[now.axis])[2];
  const sorted = [...list].sort((a, b) => a.slab === b.slab ? view(a.at)[2] - view(b.at)[2] : (a.slab - b.slab) * lean);
  return <g>{sorted.map((c, i) => <g key={i}>{c.faces.map((f, j) => {
    const n = view(f.normal);
    if (n[2] <= 0.002) return null;
    const m = view(add(c.at, f.normal, 0.5)), u = view(f.up), r = view(cross(f.up, f.normal)), light = Math.max(0, n[0] * -0.35 + n[1] * 0.7 + n[2] * 0.62);
    const look = f.tongue >= 0 ? TONGUES[f.tongue] : null;
    return <g key={j} transform={`matrix(${r[0]} ${-r[1]} ${-u[0]} ${u[1]} ${m[0] * size} ${-m[1] * size})`}>
      <rect x={-size / 2 - 0.6} y={-size / 2 - 0.6} width={size + 1.2} height={size + 1.2} rx={8} fill="#0d1015" />
      {look ? <><rect x={-size * 0.44} y={-size * 0.44} width={size * 0.88} height={size * 0.88} rx={20} fill={`hsl(${f.tongue * 360 / 22} ${f.tongue % 2 ? 92 : 78}% ${f.tongue % 2 ? 57 : 45}%)`} />
        <text y={size * 0.2} textAnchor="middle" style={{font: `800 ${size * 0.54}px "Noto Sans ${look[1]}"`}} fill="#fff" stroke="#00000055" strokeWidth={3} paintOrder="stroke">{look[0]}</text></> : null}
      <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={8} fill="#000" opacity={Math.max(0, 0.42 - light * 0.42)} />
    </g>;
  })}</g>)}</g>;
};

/** A cube with 22 colours, one for each scheduled language of India. It cannot be solved. marks: [the cube is named, it glitches]. */
export const LanguageCube: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, come = ramp(frame, 0, 36 * s, 'glide'), wild = marks[1], cx = 497, cy = 850;
  const beat = Math.floor(frame / (4 * s)), on = frame >= wild ? 0.55 + 0.45 * random(`amp${beat}`) : 0;
  const torn = on > 0 && random(`tear${beat}`) > 0.3, shift = torn ? 20 * on : 0, body = <Cube frame={frame} fps={fps} wild={wild} />;
  const strip = 90, strips = torn ? Array.from({length: 11}, (_, i) => ({y: -495 + i * strip, dx: random(`cut${beat}-${i}`) > 0.55 ? (random(`dx${beat}-${i}`) - 0.5) * 170 * on : 0})) : [];
  return <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 46% 44%,rgba(8,20,36,.25),rgba(4,10,18,.8))'}}>
    <Sheet>
      <defs>{strips.map((q, i) => <clipPath key={i} id={`lc-cut${i}`}><rect x={-600} y={q.y} width={1200} height={strip + 0.5} /></clipPath>)}</defs>
      <ellipse cx={cx} cy={1265} rx={290 * come} ry={34} fill="#000" opacity={0.4} />
      <g transform={`translate(${cx} ${cy + Math.sin(frame / fps * 2.2) * 12}) scale(${0.55 + 0.45 * come})`}>
        {torn ? strips.map((q, i) => <g key={i} clipPath={`url(#lc-cut${i})`}><g transform={`translate(${q.dx} 0)`}>{body}</g></g>) : body}
        {shift ? <g style={{mixBlendMode: 'screen'}}>{([['#ff0033', -1], ['#00e5ff', 1]] as const).map(([c, d]) => strips.filter((q) => q.dx && Math.abs(q.y + 45) < 280).map((q, i) => <rect key={`${c}${i}`} x={-280 + q.dx + d * shift} y={q.y + 12} width={560} height={6 + 16 * random(`bar${beat}-${i}`)} fill={c} opacity={0.34} />))}</g> : null}
      </g>
      <g opacity={come}><text x={497} y={340} style={words(112)}><tspan fill={KEY}>22</tspan> languages</text></g>
    </Sheet>
  </div>;
};

const Table: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
  <ellipse cy={208} rx={150} ry={26} fill="#000" stroke="none" opacity={0.4} />
  <path d="M-15 20H15V180H-15Z" fill="#8a5a34" /><path d="M-84 204Q0 150 84 204Z" fill="#8a5a34" />
  <path d="M-190 0Q-198 122 -160 114Q-130 92 -96 128Q-50 104 0 138Q50 104 96 128Q130 92 160 114Q198 122 190 0Z" fill="#e9e2d2" /><ellipse rx={190} ry={44} fill="#fffaf0" />
  <path d="M64 -44H112Q110 -4 88 -4Q66 -4 64 -44Z" fill="#fff" strokeWidth={6} /><path d="M112 -36Q134 -34 108 -14" fill="none" strokeWidth={6} /><ellipse cx={88} cy={-44} rx={24} ry={7} fill="#5b3218" strokeWidth={5} />
</g>;
const Empty: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
  {([[INK, 26], ['#b27a45', 13]] as const).map(([c, w]) => <g key={c} stroke={c} strokeWidth={w}><path d="M40 -170V210M-50 -150V20M40 -150Q-4 -176 -50 -150M40 -90H-50M40 20H-60L-66 200M10 30V170" /></g>)}
</g>;

/** Three countries, three tables, three empty chairs. Korea is the whole peninsula, both states with their own flags. Sizes not to scale. marks: Japan, Korea, Hungary, alone. */
export const LonelyTables: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps;
  const seats = [
    {name: 'japan', flags: ['jp'], text: 'Japan', x: 250, y: 710, k: 0.96, size: 390, up: 185, face: [560, 520, 1.15] as [number, number, number]},
    {name: 'korea', flags: ['kp', 'kr'], text: 'Korea', x: 650, y: 970, k: 1, size: 400, up: 195, face: [300, 480, 1.05] as [number, number, number]},
    {name: 'hungary', flags: ['hu'], text: 'Hungary', x: 270, y: 1240, k: 1.04, size: 390, up: 122, face: [490, 280, 1.2] as [number, number, number]},
  ];
  const sigh = ramp(frame, marks[3], 24 * s, 'glide');
  return <div style={{position: 'absolute', inset: 0, background: `rgba(4,9,16,${0.72 + 0.1 * sigh})`}}>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '497px 860px', transform: `scale(${1.05 - 0.012 * t})`}}>{seats.map((q, i) => {
      const p = ramp(frame, marks[i] - 5 * s, 24 * s, 'glide'), rise = p;
      return <div key={q.name} style={{position: 'absolute', inset: 0, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - rise) * 60}px)`}}>
        <Sheet><defs><linearGradient id={`lc-beam${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2c4" stopOpacity={0} /><stop offset="1" stopColor="#fff2c4" stopOpacity={0.34} /></linearGradient></defs>
          <path d={`M${q.x - 60} ${q.y - 560}H${q.x + 110}L${q.x + 330} ${q.y + 200}H${q.x - 230}Z`} fill={`url(#lc-beam${i})`} /><ellipse cx={q.x + 50} cy={q.y + 200} rx={280} ry={46} fill="#fff2c4" opacity={0.3} />
          <Empty x={q.x + 235 * q.k} y={q.y + 10} k={q.k * 0.9} /></Sheet>
        <Buddy name={q.name} flags={q.flags} x={q.x} y={q.y - q.up} size={q.size} face={q.face} mood="sad" t={t} look={Math.sin(t * 1.5 + i) * 0.8 * (1 - sigh) + sigh * 0.9} />
        <Sheet><Table x={q.x} y={q.y + 6} k={q.k} /><text x={q.x} y={q.y + 6 + 96 * q.k} style={{...words(50 * q.k + 4, INK), filter: 'none'}}>{q.text}</text></Sheet>
      </div>;
    })}</div>
    <Sheet><g opacity={ramp(frame, 0, 24 * s)}><text x={497} y={270} style={words(96)}>Table for <tspan fill={KEY}>one</tspan></text></g></Sheet>
  </div>;
};
