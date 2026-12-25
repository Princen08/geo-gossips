import React from 'react';
import {Img, staticFile} from 'remotion';
import {pop, ramp} from '../core/motion.ts';
import {MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';

const YELLOW = '#FFD60A', RED = '#ff4a3d';
const words = (size: number, fill = '#fff', anchor: 'start' | 'middle' | 'end' = 'middle'): React.CSSProperties => ({font: `800 ${size}px ${MAP_FONT}`, fill, textAnchor: anchor, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.7))'});

/** Three lanes full of cars; on marks[0] every car is pulled away backwards, one after the other. marks[1]: the lettering. */
export const EmptyHighway: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps, gone = ramp(frame, marks[0], 60 * s, 'glide');
  const lanes = [{y: 742, w: 250, v: 90, n: 5, hue: [200, 45, 0, 280, 120]}, {y: 985, w: 350, v: 130, n: 4, hue: [0, 215, 40, 170]}, {y: 1330, w: 480, v: 175, n: 3, hue: [220, 0, 48]}];
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(#17406e, #7fb6d6 32%)'}}>
      {[-30, 150, 330, 500, 690, 860, 1000].map((x, i) => <Img key={x} src={staticFile('stickers/library/skyscraper.png')} style={{position: 'absolute', left: x - t * 5, bottom: 1920 - 618, height: 210 + ((i * 73) % 150), filter: 'brightness(.5) saturate(.7)'}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 612, height: 858, background: 'linear-gradient(#3b4148, #2a2f35)', borderTop: '12px solid #c9ced3', borderBottom: '14px solid #c9ced3'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1468, bottom: 0, background: 'linear-gradient(#5d7a3a, #2c3f20)'}} />
      {[[800, 8], [1066, 12]].map(([y, h]) => <div key={y} style={{position: 'absolute', left: 0, right: 0, top: y, height: h, background: `repeating-linear-gradient(90deg, #f2f4f5 0 ${h * 11}px, transparent ${h * 11}px ${h * 20}px)`}} />)}
      {lanes.map((l, row) => Array.from({length: l.n}, (_, i) => {
        const gap = (1080 + l.w * 1.3) / l.n, span = gap * l.n, x = ((i * gap + row * 120 + t * l.v) % span) - l.w * 1.1;
        const pull = ramp(frame, marks[0] + ((i * 5 + row * 4) % 13) * s, 44 * s, 'glide');
        return pull === 1 ? null : <Img key={`${row}${i}`} src={staticFile('stickers/library/car.png')} style={{position: 'absolute', left: x - pull * 1500, top: l.y - l.w * 0.56 - pull * 260, width: l.w, transform: `rotate(${pull * 16}deg)`,
          filter: `hue-rotate(${l.hue[i]}deg) drop-shadow(0 12px 8px rgba(0,0,0,.4)) blur(${Math.sin(pull * Math.PI) * 5}px)`}} />;
      }))}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <text x={497} y={360} style={words(108)} opacity={1 - ramp(frame, marks[0], 18 * s, 'soft')}>Highways</text>
        <text x={497} y={360} style={words(108)} opacity={ramp(frame, marks[1], 18 * s, 'soft')}>Highways <tspan fill={YELLOW}>empty</tspan></text>
        <g opacity={gone * 0.5} stroke="#fff" strokeWidth={4} strokeLinecap="round">{[690, 920, 1240].map((y, i) => <line key={y} x1={1080 - gone * (500 + i * 160)} x2={1080 - gone * (260 + i * 120)} y1={y} y2={y} opacity={1 - ramp(frame, marks[0] + 40 * s, 40 * s, 'soft')} />)}</g>
      </svg>
    </div>
  );
};

/** A bank balance, a countdown and a computer lose every zero on their own word. marks: [bank, rocket, computer, error]. The numbers are examples. */
export const ZeroCrash: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, t = frame / fps;
  /** Text whose zeros fall out from `at` on. */
  const digits = (text: string, x: number, y: number, size: number, step: number, at: number, fill: string) => [...text].map((ch, i) => {
    const off = ch === '0' ? ramp(frame, at + (i % 7) * 2 * s, 34 * s, 'glide') : 0, fade = ch === ',' ? ramp(frame, at, 14 * s, 'soft') : 0;
    return <text key={i} x={x + i * step} y={y} style={{...words(size, ch === '0' ? YELLOW : fill)}} opacity={(1 - off) * (1 - fade)} transform={`translate(${off * 70} ${-off * 210}) rotate(${off * 30} ${x + i * step} ${y})`}>{ch}</text>;
  });
  const panels = [{y: 250, name: 'Bank'}, {y: 610, name: 'Rocket'}, {y: 970, name: 'Computer'}];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{display: 'block'}}>
      <defs><radialGradient id="zc" cx="46%" cy="40%" r="85%"><stop offset="0" stopColor="#1d4f86" /><stop offset="1" stopColor="#0b2340" /></radialGradient></defs>
      <rect width={1080} height={1920} fill="url(#zc)" />
      {/* A slow push-in: the screens never stand quite still. */}
      <g transform={`translate(497 775) scale(${0.95 + 0.016 * t}) translate(-497 -775)`}>
      {panels.map(({y, name}, i) => {
        const err = ramp(frame, marks[3] + i * 5 * s, 10 * s, 'soft'), hit = pop(frame, marks[3] + i * 5 * s, 1e9, fps), come = ramp(frame, i * 5 * s, 26 * s, 'glide');
        const jolt = frame > marks[i] ? Math.sin((frame - marks[i]) / s * 0.9) * 9 * Math.max(0, 1 - (frame - marks[i]) / (24 * s)) : 0;
        return <g key={name} opacity={come} transform={`translate(${jolt} ${(1 - come) * 80})`}>
          <rect x={64} y={y} width={866} height={330} fill="#07111d" stroke={err > 0.5 ? RED : '#cfe0ec'} strokeWidth={8} />
          <rect x={64} y={y} width={866} height={330} fill={RED} opacity={0.3 * err} />
          <text x={96} y={y + 66} style={words(50, '#fff', 'start')}>{name}</text>
          <g opacity={1 - err}>
            {i === 0 ? digits('₹10,00,000', 150, y + 215, 116, 77, marks[0], '#fff') : null}
            {i === 1 ? digits('10', 690, y + 250, 210, 125, marks[1], '#fff') : null}
            {i === 2 ? [0, 1].map((r) => <g key={r}>{digits(r ? '0110010100' : '1001011010', 160, y + 175 + r * 105, 96, 74, marks[2], '#7df0a0')}</g>) : null}
          </g>
          {i === 1 ? <g transform={`rotate(${ramp(frame, marks[1], 40 * s, 'glide') * 90} 370 ${y + 300})`} opacity={1 - err}><image href={staticFile('stickers/library/rocket.png')} x={170} y={y + 78 + Math.sin(t * 9) * 3} width={200} height={240} /></g> : null}
          {err > 0 ? <text x={497} y={y + 232} style={words(150, '#fff')} opacity={hit.opacity} transform={`translate(${497} ${y + 190}) scale(${hit.scale}) translate(${-(497)} ${-(y + 190)})`}>ERROR</text> : null}
        </g>;
      })}
      </g>
    </svg>
  );
};
