import React from 'react';
import {Img, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {CampArt, CampTease, CanyonArt, IceTowers, Money, PollFree, PollUsa, SeaRise, Stadium, Steps, TunnelSqueeze} from './greenlandCards.tsx';
import {BreathReveal, ChainReaction, ClinicClue, CowClue, FallenHerd, GasCube, GasLimit, GasSource, Heavier, KivuGas, KivuPower, LampClue, NyosDepth, Percent, PipeBreath, PipeFountain, PipePump, ShoreWave, SodaLake, ThreeClues, TwoLakes, TwoThousand} from './killerLakeCards.tsx';
import {C, FONT, MAP_FONT} from '../core/theme.ts';

export type CardProps = {frame: number; fps: number; marks: number[]};

/** Side profile of a simple impact crater. Schematic: vertical scale is exaggerated. */
const CraterProfile: React.FC<CardProps> = ({frame, fps}) => {
  const s = fps / 60;
  const fall = ramp(frame, 6 * s, 26 * s, 'linear') ** 2;
  const dig = ramp(frame, 32 * s, 22 * s);
  const flash = frame > 32 * s ? 1 - ramp(frame, 32 * s, 20 * s) : 0;
  const d = 235 * dig, rim = 34 * dig;
  const ground = `M0 190 L150 190 Q205 ${190 - rim} 232 ${190 - rim} C300 ${190 + d * 0.5} 330 ${190 + d} 423 ${190 + d} S546 ${190 + d * 0.5} 614 ${190 - rim} Q641 190 696 190 L846 190 L846 500 L0 500 Z`;
  return (
    <svg width={846} height={490} viewBox="0 0 846 490" style={{display: 'block'}}>
      <defs>
        <clipPath id="ground"><path d={ground} /></clipPath>
      </defs>
      {/* Stacked lava flows of the Deccan Traps */}
      <g clipPath="url(#ground)">
        {['#6b5140', '#59443a', '#4b3a34', '#3e312e', '#322827'].map((c, i) => <rect key={c} x={0} y={140 + i * 72} width={846} height={90} fill={c} />)}
        {[212, 284, 356, 428].map((y) => <line key={y} x1={0} x2={846} y1={y} y2={y} stroke="#ffffff22" strokeWidth={2} />)}
      </g>
      <path d={ground} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={3} />
      {fall < 1 ? <g transform={`translate(${760 - 337 * fall} ${-60 + 250 * fall})`}>
        <line x1={0} y1={0} x2={105} y2={-78} stroke={C.focus} strokeWidth={16} strokeLinecap="round" opacity={0.65} />
        <circle r={19} fill="#ffe9c4" />
      </g> : null}
      {flash > 0 ? <circle cx={423} cy={190} r={60 + 380 * (1 - flash)} fill="#fff1d0" opacity={flash * 0.85} /> : null}
      <g style={{font: `800 30px ${FONT}`}} fill="#fff">
        <text x={26} y={462}>VOLCANIC BASALT</text>
      </g>
    </svg>
  );
};

const Back: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{display: 'block'}}>
    <defs>
      <radialGradient id="cu-back" cx="46%" cy="40%" r="85%"><stop offset="0" stopColor="#1d4f86" /><stop offset="1" stopColor="#0b2340" /></radialGradient>
      <radialGradient id="cu-desert" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#ffe2a0" /><stop offset="1" stopColor="#c98a3a" /></radialGradient>
      <linearGradient id="cu-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f9fc4" /><stop offset="1" stopColor="#0c3f63" /></linearGradient>
      <linearGradient id="cu-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b98d56" /><stop offset="1" stopColor="#5d4229" /></linearGradient>
      <linearGradient id="cu-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#17406e" /><stop offset="1" stopColor="#7fb6d6" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#cu-back)" />
    {children}
  </svg>
);
const words = (size: number, fill = '#fff'): React.CSSProperties => ({font: `800 ${size}px ${MAP_FONT}`, fill, textAnchor: 'middle', filter: 'drop-shadow(0 4px 10px rgba(0,0,0,.7))'});
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** First two close-ups, then a heap of round desert grains slides flat while angular sea grains hold. marks: [the shapes are named, the heaps build up, they are pressed]. Schematic. */
const SandGrains: React.FC<CardProps> = ({frame: now, fps, marks}) => {
  const s = fps / 60, near = 1 - ramp(now, marks[1], 34 * s, 'glide');
  const shape = ramp(now, marks[0], 26 * s);
  return (
    <>
      {/* Not before the photos cover the picture */}
      {now > 50 * s ? <GrainHeaps frame={now - marks[1]} fps={fps} marks={[marks[2] - marks[1]]} /> : null}
      {near > 0 ? <div style={{position: 'absolute', inset: 0, opacity: near}}>
        {['sand-desert', 'sand-sea'].map((src, i) => {
          const come = ramp(now, i * 9 * s, 34 * s, 'glide');
          return <div key={src} style={{position: 'absolute', left: 0, top: i * 960, width: 1080, height: 960, overflow: 'hidden', transform: `translateX(${(1 - come) * (i ? 1080 : -1080)}px)`}}>
            <Img src={staticFile(`footage/${src}.jpg`)} style={{width: 1080, height: 960, objectFit: 'cover', transform: `scale(${1.02 + 0.0007 * now / s})`, filter: 'brightness(.78)'}} />
          </div>;
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 956, height: 8, background: '#fff', opacity: ramp(now, 24 * s, 24 * s)}} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
          {[['Desert sand', 'round', 500], ['Sea sand', 'rough', 1130]].map(([a, b, y], i) => <g key={a} opacity={ramp(now, (22 + i * 9) * s, 24 * s)}>
            <text x={497} y={y as number} style={words(104)}>{a}</text>
            <text x={497} y={(y as number) + 112} style={words(104, '#FFD60A')} opacity={shape}>{b}</text>
          </g>)}
        </svg>
      </div> : null}
    </>
  );
};

const GrainHeaps: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, R = 31, floor = 900, press = ramp(frame, marks[0], 80 * s, 'glide');
  const rows = [5, 4, 3, 2, 1];
  const heap = rows.flatMap((n, r) => Array.from({length: n}, (_, i) => [(i - (n - 1) / 2) * R * 2, -R - r * R * 1.74]));
  const flat = [7, 6, 2].flatMap((n, r) => Array.from({length: n}, (_, i) => [(i - (n - 1) / 2) * R * 2 * 0.98, -R - r * R * 1.74]));
  const byX = (a: number[], b: number[]) => a[0] - b[0] || a[1] - b[1];
  const from = [...heap].sort(byX), to = [...flat].sort(byX);
  const cx = [275, 735], show = (i: number) => ramp(frame, (6 + i * 2.2) * s, 26 * s, 'glide');
  const rock = (i: number) => Array.from({length: 7}, (_, k) => {
    const a = (k / 7) * Math.PI * 2 + i * 1.3, r = R * (1.02 + 0.2 * Math.sin(i * 7.1 + k * 2.7));
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  const name = ramp(frame, 14 * s, 26 * s);
  return (
    <Back>
      <text x={497} y={420} style={words(92)} opacity={name}>Why not <tspan fill="#FFD60A">desert</tspan></text><text x={497} y={516} style={words(92)} opacity={name}>sand?</text>
      {cx.map((x, side) => <g key={side} transform={`translate(${x} ${floor})`}>
        <ellipse cx={0} cy={8} rx={225} ry={16} fill="#000" opacity={0.28} />
        <line x1={-225} x2={225} y1={2} y2={2} stroke="#fff" strokeOpacity={0.75} strokeWidth={4} />
        {from.map(([gx, gy], i) => {
          const p = side ? 0 : press, k = show(i), px = mix(gx, to[i][0], p), py = mix(gy, to[i][1], p) - Math.sin(p * Math.PI) * 14 - (1 - k) * 260;
          const squeeze = side ? press * 3 : 0;
          return <g key={i} transform={`translate(${px} ${py + squeeze * (-gy / 280)}) rotate(${(to[i][0] - gx) * p * 1.8})`} opacity={k}>
            {side ? <polygon points={rock(i)} fill={['#d9c7a2', '#c9b48b', '#e3d4b4'][i % 3]} stroke="#7c6643" strokeWidth={3} strokeLinejoin="round" />
              : <><circle r={R} fill="url(#cu-desert)" stroke="#8a5a20" strokeWidth={3} /><circle cx={-10} cy={-12} r={6} fill="#fff" opacity={0.6} /></>}
          </g>;
        })}
      </g>)}
      <g opacity={name}>
        <text x={cx[0]} y={990} style={words(54)}>Desert sand</text><text x={cx[1]} y={990} style={words(54)}>Sea sand</text>
      </g>
      <g opacity={ramp(frame, marks[0] + 30 * s, 24 * s)}>
        <text x={cx[0]} y={1068} style={words(62, '#ff7a6b')}>slides</text><text x={cx[1]} y={1068} style={words(62, '#FFD60A')}>locks</text>
      </g>
    </Back>
  );
};

/** Cross-section of a polder: sea wall, water pumped out, land below sea level. marks: [pumping starts, land is green, the depth is shown]. Not to scale. */
const Polder: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, sea = 800, bed = 1010, wall = 430;
  const pump = ramp(frame, marks[0], 110 * s, 'glide'), green = ramp(frame, marks[1], 50 * s, 'glide'), deep = ramp(frame, marks[2], 34 * s, 'glide');
  const inside = mix(sea, bed + 6, pump), wave = (y: number, from: number, to: number, a: number) => {
    let d = `M${from} ${y}`;
    for (let x = from; x < to + 12; x += 12) d += ` L${x} ${(y + Math.sin(x / 46 + frame / (17 * s)) * a).toFixed(1)}`;
    return `${d} L${to + 12} 1300 L${from} 1300 Z`;
  };
  const flowing = pump > 0.01 && pump < 0.99 ? Math.min(1, pump * 8, (1 - pump) * 8) : 0;
  return (
    <Back>
      <rect width={1080} height={1100} fill="url(#cu-sky)" />
      <path d={wave(sea, 0, wall + 20, 6)} fill="url(#cu-sea)" />
      <path d={wave(inside, wall - 20, 1080, 6 * (1 - pump))} fill="url(#cu-sea)" />
      <path d={`M0 1130 L${wall - 150} 1090 L${wall} ${bed} L1080 ${bed} L1080 1920 L0 1920 Z`} fill="url(#cu-soil)" />
      <rect x={wall} y={bed - 8} width={650} height={22} fill="#4f9a3c" opacity={green} />
      <path d={`M${wall - 130} 1100 L${wall - 26} ${sea - 90} L${wall + 26} ${sea - 90} L${wall + 120} ${bed + 4} L${wall + 120} 1100 Z`} fill="#8d8f92" stroke="#e8e8e8" strokeWidth={4} strokeLinejoin="round" />
      {/* The pump lifts the water over the wall */}
      <path d={`M${wall + 190} ${bed - 24} L${wall + 190} ${sea - 128} L${wall - 96} ${sea - 128} L${wall - 96} ${sea - 60}`} fill="none" stroke="#d6dde3" strokeWidth={30} strokeLinejoin="round" opacity={1 - ramp(frame, marks[1], 26 * s, 'glide')} />
      <path d={`M${wall + 190} ${bed - 24} L${wall + 190} ${sea - 128} L${wall - 96} ${sea - 128} L${wall - 96} ${sea - 60}`} fill="none" stroke="#35b6e6" strokeWidth={16} strokeLinejoin="round" strokeDasharray="34 20" strokeDashoffset={-frame * 5 / s} opacity={flowing} />
      <path d={`M${wall - 96} ${sea - 50} L${wall - 96} ${sea + 4}`} stroke="#8fdcff" strokeWidth={22} strokeLinecap="round" opacity={flowing} />
      {[640, 735, 850, 945].map((x, i) => {
        const g = ramp(frame, marks[1] + (12 + i * 7) * s, 34 * s, 'glide');
        return <g key={x} transform={`translate(${x} ${bed - 6}) scale(${g})`}><rect x={-6} y={-42} width={12} height={42} fill="#6b4a2b" /><circle cy={-66} r={36} fill="#3f8f39" /><circle cx={-12} cy={-76} r={18} fill="#5bb04c" /></g>;
      })}
      <g opacity={deep}>
        <line x1={wall + 40} x2={mix(wall + 40, 1010, deep)} y1={sea} y2={sea} stroke="#00E5FF" strokeWidth={6} strokeDasharray="20 14" />
        <line x1={590} x2={590} y1={sea + 14} y2={mix(sea + 14, bed - 16, deep)} stroke="#FFD60A" strokeWidth={8} />
        <path d={`M572 ${bed - 38} L590 ${bed - 12} L608 ${bed - 38} Z`} fill="#FFD60A" opacity={deep} />
        <text x={740} y={sea - 24} style={words(46)}>Sea level</text>
        <text x={497} y={560} style={words(96)}>Land <tspan fill="#FFD60A">1.2 m below</tspan></text>
      </g>
      <g opacity={ramp(frame, 10 * s, 24 * s)}>
        <text x={170} y={sea + 110} style={words(56)}>Sea</text>
        <text x={740} y={sea + 110} style={words(56)} opacity={1 - ramp(frame, marks[0] + 20 * s, 30 * s)}>Sea</text>
      </g>
    </Back>
  );
};

/** Register one-off explainer graphics here, then use {type: 'card', component: '<name>'}. */
/** The word Jambudipasi on Ashoka's Sahasram edict (photo: E. Hultzsch, public domain); each Brahmi letter lights up under its place on the stone. marks: [first letter, modern name]. */
const AshokaWord: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, x0 = 64, w = 866, k = w / 982;
  const signs: [string, string, number][] = [['\u{1101A}\u{11001}', 'jam', 125], ['\u{11029}\u{1103C}', 'bu', 323], ['\u{11024}\u{1103B}', 'dī', 518], ['\u{11027}', 'pa', 667], ['\u{11032}\u{1103A}', 'si', 850]];
  return (
    <>
      <Back>{null}</Back>
      <Img src={staticFile('footage/ashoka-jambudipasi.jpg')} style={{position: 'absolute', left: x0, top: 400, width: w, transform: `scale(${1 + 0.0004 * frame / s})`, filter: 'sepia(.55) brightness(1.05)'}} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
        <text x={497} y={340} style={words(76)}>Ashoka's inscription</text>
        {signs.map(([sign, sound, x], i) => {
          const on = ramp(frame, marks[0] + i * 11 * s, 22 * s, 'glide'), cx = x0 + x * k;
          return <g key={sound} opacity={on} transform={`translate(0 ${(1 - on) * 26})`}>
            <text x={cx} y={840} style={{...words(150, '#FFD60A'), font: '400 150px "Noto Sans Brahmi"'}}>{sign}</text>
            <text x={cx} y={940} style={words(56)}>{sound}</text>
          </g>;
        })}
        <text x={497} y={1130} style={words(124, '#FFD60A')} opacity={ramp(frame, marks[1], 20 * s, 'glide')}>Jambudvipa</text>
      </svg>
    </>
  );
};

export const custom: Record<string, React.FC<CardProps>> = {CraterProfile, SandGrains, Polder, AshokaWord, Stadium, IceTowers, SeaRise, TunnelSqueeze, PollUsa, PollFree, Steps, Money, CampTease, CampArt, CanyonArt,
  BreathReveal, ChainReaction, ClinicClue, CowClue, FallenHerd, GasCube, GasLimit, GasSource, Heavier, KivuGas, KivuPower, LampClue, NyosDepth, Percent, PipeBreath, PipeFountain, PipePump, ShoreWave, SodaLake, ThreeClues, TwoLakes, TwoThousand};
