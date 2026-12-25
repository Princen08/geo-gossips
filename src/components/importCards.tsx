import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C, MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';

/** One-off scenes of imports-stop. All of them are imagined: nothing here is a measurement. */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const text = (size: number, fill = '#fff'): React.CSSProperties => ({font: `800 ${size}px ${MAP_FONT}`, letterSpacing: -size * 0.02, fill, textAnchor: 'middle', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.75))'});
const lib = (name: string) => staticFile(`stickers/library/${name}.png`);
const INK = '#3a2415';

type Ride = {src: string; w: number; ratio: number; x: number};
const LANES: {y: number; speed: number; rides: Ride[]}[] = [
  {y: 905, speed: 330, rides: [{src: 'bus', w: 290, ratio: 269 / 484, x: 40}, {src: 'motorbike', w: 165, ratio: 271 / 506, x: 420}, {src: 'car', w: 220, ratio: 258 / 471, x: 650}, {src: 'motorbike', w: 165, ratio: 271 / 506, x: 950}]},
  {y: 1085, speed: 420, rides: [{src: 'motorbike', w: 195, ratio: 271 / 506, x: 60}, {src: 'car', w: 255, ratio: 258 / 471, x: 340}, {src: 'motorbike', w: 195, ratio: 271 / 506, x: 660}, {src: 'truck', w: 310, ratio: 284 / 479, x: 930}]},
  {y: 1295, speed: 520, rides: [{src: 'car', w: 300, ratio: 258 / 471, x: 20}, {src: 'motorbike', w: 230, ratio: 271 / 506, x: 400}, {src: 'motorbike', w: 230, ratio: 271 / 506, x: 690}, {src: 'car', w: 300, ratio: 258 / 471, x: 1000}]},
];
const LOOP = 1330;

/** An Indian road in the evening: everything rolls, then the fuel gauge drops and all lanes stop. marks: [they stop]. */
export const Traffic: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, halt = marks[0] / fps, brake = 0.75;
  // Driven seconds: full speed, then the speed falls evenly to zero.
  const u = Math.max(0, Math.min(1, (t - (halt - 0.25)) / brake)), driven = Math.min(t, halt - 0.25) + brake * (u - (u * u) / 2);
  const speed = 1 - u, dip = Math.sin(Math.PI * u) * 2.2, empty = ramp(frame, marks[0] - 75 * s, 85 * s, 'glide'), said = ramp(frame, marks[0] + 4 * s, 20 * s);
  const needle = mix(52, -52, empty);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(180deg,#17406e 0%,#4f8fb8 34%,#e9b777 42%)'}}>
    {[['skyscraper', -30, 230, 760], ['house', 190, 210, 770], ['skyscraper', 400, 190, 760], ['house', 590, 230, 770], ['skyscraper', 820, 250, 760]].map(([src, x, w, y], i) =>
      <Img key={i} src={lib(src as string)} style={{position: 'absolute', left: x as number, bottom: 1920 - (y as number), width: w as number, filter: 'brightness(.72) saturate(.8)'}} />)}
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect y={750} width={1080} height={1170} fill="#3c4550" /><rect y={738} width={1080} height={24} fill="#c9b48b" />
      {[925, 1110].map((y) => Array.from({length: 9}, (_, i) => <rect key={`${y}${i}`} x={i * 150 - 40} y={y} width={84} height={9} rx={4} fill="#f2ead6" opacity={0.75} />))}
      <rect y={1350} width={1080} height={14} fill="#f2ead6" opacity={0.7} /><rect y={1410} width={1080} height={510} fill="#2a313a" />
    </svg>
    {LANES.map((lane, n) => lane.rides.map((r, i) => {
      const x = ((r.x + driven * lane.speed) % LOOP) - 330, h = r.w * r.ratio, shake = speed * Math.sin(t * 34 + i * 2 + n) * 1.6;
      return <Img key={`${n}${i}`} src={lib(r.src)} style={{position: 'absolute', left: x, top: lane.y - h + shake, width: r.w, transformOrigin: '80% 100%', transform: `rotate(${dip}deg)`, filter: `hue-rotate(${r.src === 'car' || r.src === 'motorbike' ? [0, 205, 40, 140][(i + n * 2) % 4] : 0}deg) drop-shadow(0 10px 8px rgba(0,0,0,.4))`}} />;
    }))}
    {[['man', 'man-shock', 190, 430], ['girl', 'girl', 480, 330], ['grandpa', 'grandpa', 790, 420]].map(([calm, stunned, x, h], i) => {
      const jump = i ? 0 : Math.sin(Math.PI * ramp(frame, marks[0], 24 * s)) * 34;
      return [[calm, 1 - ramp(frame, marks[0], 8 * s)], [stunned, ramp(frame, marks[0], 8 * s)]].map(([src, o], k) => i && k ? null : <Img key={`${i}${k}`} src={lib(src as string)} style={{position: 'absolute', left: x as number, top: 1850 - (h as number) - jump, height: h as number, opacity: i ? 1 : (o as number), filter: 'drop-shadow(0 12px 10px rgba(0,0,0,.45))'}} />);
    })}
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform="translate(497 520)" opacity={ramp(frame, 4 * s, 18 * s)}>
        <path d="M-230 40A230 230 0 0 1 230 40L230 74L-230 74Z" fill="#111a25" stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
        <path d="M-172 10A178 178 0 0 1 -118 -95" fill="none" stroke={C.danger} strokeWidth={22} strokeLinecap="round" />
        <path d="M-84 -119A178 178 0 0 1 172 10" fill="none" stroke="#dfe7ee" strokeWidth={22} strokeLinecap="round" />
        <text x={-122} y={34} style={text(64, empty > 0.8 ? C.danger : '#fff')}>E</text><text x={122} y={34} style={text(64)}>F</text>
        <g transform={`rotate(${needle})`}><path d="M-9 40L0 -128L9 40Z" fill={C.yellowHot} /></g><circle cy={40} r={24} fill={C.yellowHot} />
      </g>
      <text x={497} y={720} style={text(92)} opacity={said} transform={`translate(0 ${(1 - said) * 24})`}>Out of <tspan fill={C.yellowHot}>fuel</tspan></text>
    </svg>
  </div>;
};

const GOODS = ['smartphone', 'crate', 'bicycle', 'car', 'smartphone', 'sack', 'crate', 'bicycle'];
const EMPTY = [1, 4, 6, 3];
/** A mall cut open, eight shops. marks: [the lights of every second shop go out, its goods are gone]. Exactly half, as the script says. */
export const Mall: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, W0 = 398, H0 = 228, said = ramp(frame, marks[1], 20 * s);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(180deg,#0f2c4d,#3c7ba3 70%,#24435c)'}}>
    <div style={{position: 'absolute', left: 64, top: 410, width: 866, height: 1010, background: '#e6ddcb', border: `8px solid ${INK}`, borderRadius: 18, boxShadow: '0 30px 60px rgba(0,0,0,.5)'}} />
    {GOODS.map((src, i) => {
      const col = i % 2, row = Math.floor(i / 2), x = 92 + col * (W0 + 14), y = 436 + row * (H0 + 14), turn = EMPTY.indexOf(i);
      const out = turn < 0 ? 0 : ramp(frame, marks[0] + turn * 5 * s, 26 * s, 'glide'), gone = turn < 0 ? 0 : ramp(frame, marks[0] + (8 + turn * 5) * s, 34 * s, 'glide');
      const wide = src === 'car' || src === 'bicycle';
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: W0, height: H0, overflow: 'hidden', borderRadius: 8, border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#ffe7ad'}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 26, background: '#a9794b'}} />
        {[0, 1, 2].map((k) => <Img key={k} src={lib(src)} style={{position: 'absolute', left: 22 + k * 118, bottom: 18, width: wide ? 116 : undefined, height: wide ? undefined : 108,
          opacity: 1 - gone, transform: `translateY(${gone * 60}px) scale(${1 - gone * 0.5})`, filter: 'drop-shadow(0 4px 4px rgba(0,0,0,.35))'}} />)}
        <div style={{position: 'absolute', inset: 0, background: '#0b1622', opacity: 0.78 * out}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 44, background: `repeating-linear-gradient(90deg,${[C.danger, C.blue, '#2f9e44', '#e8820c'][(i * 3) % 4]} 0 38px,#fff7e8 38px 76px)`, borderBottom: `5px solid ${INK}`, filter: `brightness(${1 - 0.55 * out})`}} />
        {turn < 0 ? null : <div style={{position: 'absolute', left: 0, right: 0, top: 88, textAlign: 'center', font: `900 60px ${MAP_FONT}`, color: '#ff7a6b', opacity: gone}}>EMPTY</div>}
      </div>;
    })}
    <div style={{position: 'absolute', left: 0, right: 0, top: 1412, bottom: 0, background: 'linear-gradient(180deg,#5b6672,#2a313a)', borderTop: `8px solid ${INK}`}} />
    {[['man-sad', 200, 330], ['grandma', 640, 310]].map(([src, x, h]) => <Img key={src} src={lib(src as string)} style={{position: 'absolute', left: x as number, top: 1800 - (h as number), height: h as number, filter: 'drop-shadow(0 12px 10px rgba(0,0,0,.45))'}} />)}
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><text x={497} y={350} style={text(104)} opacity={said} transform={`translate(0 ${(1 - said) * 24})`}><tspan fill={C.yellowHot}>Half</tspan> empty</text></svg>
  </div>;
};

/** Lies over the map of Taiwan: a chip with a cable that feeds the world; the plug is pulled out. marks: [the pull]. */
export const ChipCable: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, come = ramp(frame, 0, 34 * s, 'glide'), pull = ramp(frame, marks[0], 22 * s, 'snap'), after = Math.max(0, frame - marks[0]) / fps;
  const px = 497, socket = 1300, plug = socket - 96 - 175 * pull, swing = pull * Math.sin(after * 6) * 9 * Math.exp(-after * 1.2), top = 805;
  const cable = `M${px} ${top + 60}C${px - 170} ${top + 150} ${px + 190 + swing * 4} ${mix(top + 270, top + 130, pull)} ${px + swing * 2} ${plug - 74}`;
  const spark = after > 0 && after < 0.55 ? 1 - after / 0.55 : 0, glow = 1 - pull;
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}} opacity={come}>
    <g transform={`translate(0 ${(1 - come) * 90})`}>
      <path d={cable} fill="none" stroke={INK} strokeWidth={42} strokeLinecap="round" /><path d={cable} fill="none" stroke="#2b3644" strokeWidth={30} strokeLinecap="round" />
      <path d={cable} fill="none" stroke={C.cyan} strokeWidth={10} strokeLinecap="round" strokeDasharray="34 40" strokeDashoffset={-t * 260} opacity={glow} style={{filter: `drop-shadow(0 0 10px ${C.cyan})`}} />
      {/* The socket of the world */}
      <g transform={`translate(${px} ${socket})`}>
        <rect x={-150} y={-8} width={300} height={112} rx={26} fill="#e9eef2" stroke={INK} strokeWidth={9} />
        {[-44, 44].map((x) => <rect key={x} x={x - 11} y={8} width={22} height={34} rx={8} fill="#1b2430" />)}
        <circle cx={112} cy={74} r={11} fill={pull > 0.4 ? C.danger : C.green} />
        <text x={-10} y={88} style={{...text(42, '#1b2430'), filter: 'none'}}>World</text>
      </g>
      <g transform={`rotate(${swing} ${px} ${top}) translate(${px + swing * 2} ${plug})`}>
        {[-44, 44].map((x) => <rect key={x} x={x - 9} y={58} width={18} height={62} rx={6} fill="#d8b23a" stroke={INK} strokeWidth={5} />)}
        <path d="M-84 66L-84 -8Q-84 -60 -34 -64L34 -64Q84 -60 84 -8L84 66Z" fill="#2b3644" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <rect x={-54} y={-16} width={108} height={20} rx={10} fill="#46566a" />
      </g>
      {spark ? <g transform={`translate(${px} ${socket - 26})`} stroke={C.yellowHot} strokeWidth={9} strokeLinecap="round" opacity={spark} style={{filter: `drop-shadow(0 0 12px ${C.yellowHot})`}}>
        {Array.from({length: 11}, (_, i) => { const a = (i / 11) * Math.PI * 2 + 0.2, r = 40 + 260 * (1 - spark) * (0.6 + random(`sp${i}`) * 0.5); return <line key={i} x1={Math.cos(a) * r} y1={Math.sin(a) * r * 0.7} x2={Math.cos(a) * (r + 34 * spark + 4)} y2={Math.sin(a) * (r + 34 * spark + 4) * 0.7} />; })}
      </g> : null}
      {/* The chip */}
      <g transform={`translate(${px} ${top})`} style={{filter: 'drop-shadow(0 12px 16px rgba(0,0,0,.5))'}}>
        {[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a})`}>{[-66, -33, 0, 33, 66].map((x) => <rect key={x} x={x - 8} y={-132} width={16} height={36} rx={4} fill="#d8b23a" stroke={INK} strokeWidth={4} />)}</g>)}
        <rect x={-104} y={-104} width={208} height={208} rx={22} fill="#1f2b38" stroke={INK} strokeWidth={9} />
        <rect x={-58} y={-58} width={116} height={116} rx={12} fill="#33465a" stroke={C.cyan} strokeWidth={6} strokeOpacity={0.35 + 0.65 * glow} />
        <text y={15} style={{...text(42, C.yellowHot), filter: 'none'}}>CHIP</text>
      </g>
    </g>
  </svg>;
};

/** Phone, car and internet stand below the map; ice grows over all three. marks: [phone, car, internet, freeze]. */
export const FrozenThings: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, y = 1250, ice = ramp(frame, marks[3], 40 * s, 'glide');
  const things = [{x: 215, w: 122, h: 210, src: 'smartphone'}, {x: 497, w: 262, h: 144, src: 'car'}, {x: 779, w: 0, h: 180, src: null}];
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <defs><linearGradient id="im-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4fcff" /><stop offset=".5" stopColor="#a9dcf0" /><stop offset="1" stopColor="#5fb2d6" /></linearGradient></defs>
    {things.map((q, i) => {
      const p = ramp(frame, marks[i], 22 * s), g = ramp(ice, i * 0.12, 0.7, 'soft'), b = 124;
      return <g key={i} transform={`translate(${q.x} ${y}) scale(${0.4 + 0.6 * p})`} opacity={p}>
        {q.src ? <image href={lib(q.src)} x={-q.w / 2} y={-q.h / 2} width={q.w} height={q.h} style={{filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.5))'}} />
          : <g fill="none" stroke={INK} strokeLinecap="round">{[[26, INK], [15, '#fff']].map(([w, col]) => <g key={w} stroke={col as string} strokeWidth={w as number}>
            {[92, 60, 28].map((r) => <path key={r} d={`M${-r * 0.77} ${52 - r * 0.77}A${r} ${r} 0 0 1 ${r * 0.77} ${52 - r * 0.77}`} />)}<circle cy={56} r={4} /></g>)}</g>}
        {g > 0 ? <g opacity={g} transform={`translate(0 ${(1 - g) * 26})`}>
          <path d={`M${-b} ${-b + 22}L${-b + 30} ${-b - 6}L${b - 18} ${-b}L${b + 4} ${-b + 30}L${b} ${b - 16}L${b - 26} ${b + 4}L${-b + 18} ${b}L${-b - 4} ${b - 26}Z`} fill="url(#im-ice)" fillOpacity={0.62} stroke="#eafaff" strokeWidth={6} strokeLinejoin="round" />
          <path d={`M${-b + 26} ${-b + 34}L${-b + 70} ${-b + 26}M${-b + 24} ${-b + 60}L${-b + 24} ${-20}M${b - 30} ${b - 30}L${b - 74} ${b - 24}M-20 ${-b + 4}L6 -50L-22 -8M${b - 6} 10L58 26L74 60`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        </g> : null}
      </g>;
    })}
  </svg>;
};
