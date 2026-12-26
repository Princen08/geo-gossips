import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C, MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';

const CX = 497, CY = 800;
const lib = (name: string) => staticFile(`stickers/library/${name}.png`);
const fill: React.CSSProperties = {position: 'absolute', inset: 0};

/** Flight through a tunnel of clock faces, odd years rushing past. Drawn, no claim: the years are the ones the video explains later. */
export const TimeTunnel: React.FC<CardProps> = ({frame, fps}) => {
  const t = frame / fps, fly = t * 0.42 + 0.16 * t * t;
  const years = ['1948', '2083', '2569', '5787', '2019'];
  return <div style={{...fill, background: 'radial-gradient(circle at 46% 41.6%, #bff4ff 0%, #2a8fb4 7%, #102B45 30%, #071526 72%)', overflow: 'hidden'}}>
    <svg width={1080} height={1920} style={fill}>
      {Array.from({length: 11}, (_, i) => {
        const z = (i / 11 + fly) % 1, r = 34 * 2 ** (z * 5.6), turn = (i % 2 ? 1 : -1) * (t * 26 + i * 17), show = Math.min(1, z * 5) * Math.min(1, (1 - z) * 6);
        return <g key={i} transform={`translate(${CX} ${CY}) rotate(${turn})`} opacity={show * 0.85} stroke={i % 3 ? '#42C7D9' : '#F4C76A'} fill="none" strokeLinecap="round">
          <circle r={r} strokeWidth={r * 0.018} /><circle r={r * 0.8} strokeWidth={r * 0.006} />
          {Array.from({length: 60}, (_, k) => <line key={k} y1={-r * (k % 5 ? 0.95 : 0.87)} y2={-r * 0.985} strokeWidth={r * (k % 5 ? 0.007 : 0.02)} transform={`rotate(${k * 6})`} />)}
          <line y2={-r * 0.62} strokeWidth={r * 0.022} transform={`rotate(${t * 420 + i * 40})`} /><line y2={-r * 0.42} strokeWidth={r * 0.032} transform={`rotate(${t * 60 + i * 70})`} />
        </g>;
      })}
    </svg>
    {years.map((y, i) => {
      const z = t * 0.6 + 0.42 - i * 0.24, k = Math.max(0, Math.min(1, z)), a = i * 2.4 + 0.5, far = 70 * 2 ** (k * 4.2);
      return z > 0 && z < 1 ? <div key={y} style={{position: 'absolute', left: CX + Math.cos(a) * far * 0.62, top: CY + Math.sin(a) * far, transform: `translate(-50%,-50%) scale(${0.12 + 2 ** (k * 3.2) * 0.19})`, opacity: Math.min(1, k * 6) * Math.min(1, (1 - k) * 4),
        font: `900 150px/1 ${MAP_FONT}`, letterSpacing: -4, color: i % 2 ? '#fff' : C.yellowHot, textShadow: '3px 5px 5px rgba(0,0,0,.7)'}}>{y}</div> : null;
    })}
  </div>;
};

/** An old film frame: a real street photo of 1945, grain and scratches, two cars rolling by in black and white. */
export const OldStreet: React.FC<CardProps> = ({frame, fps}) => {
  const t = frame / fps, tick = Math.floor(t * 12), jump = (random(`j${tick}`) - 0.5) * 3;
  const car = (delay: number, speed: number, width: number, y: number, left: boolean) => {
    const x = left ? 1080 - (t - delay) * speed : (t - delay) * speed - width;
    return <Img src={lib('car')} style={{position: 'absolute', left: x, top: y + Math.abs(Math.sin(t * 9 + delay * 5)) * -5, width, transform: left ? 'scaleX(-1)' : undefined, filter: 'grayscale(1) brightness(.62) contrast(1.35) drop-shadow(0 16px 9px rgba(0,0,0,.65))'}} />;
  };
  return <div style={{...fill, background: '#0c0b0a', overflow: 'hidden'}}>
    <div style={{...fill, transform: `translateY(${jump}px)`, filter: `grayscale(1) contrast(1.08) brightness(${0.97 + random(`b${tick}`) * 0.06})`}}>
      <Img src={staticFile('footage/calcutta-1945.jpg')} style={{...fill, width: 1080, height: 1920, objectFit: 'cover', filter: 'blur(26px) brightness(.36)', transform: 'scale(1.1)'}} />
      <div style={{position: 'absolute', left: 76, top: 400, width: 928, height: 760, overflow: 'hidden', borderRadius: 26, boxShadow: '0 0 70px rgba(0,0,0,.8)'}}>
        <Img src={staticFile('footage/calcutta-1945.jpg')} style={{width: 928, height: 760, objectFit: 'cover', transform: `scale(${1.03 + t * 0.018})`}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1200, height: 226, background: 'linear-gradient(#2b2a28,#121110)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1330, height: 8, backgroundImage: 'repeating-linear-gradient(90deg,#8d8a84 0 70px,transparent 70px 130px)', opacity: 0.55}} />
      {car(-0.35, 330, 370, 1075, false)}{car(0.55, 390, 430, 1170, true)}
    </div>
    <svg width={1080} height={1920} style={fill}>
      {Array.from({length: 4}, (_, i) => random(`s${i}${tick}`) > 0.55 ? <line key={i} x1={random(`x${i}${Math.floor(t * 3)}`) * 1080} x2={random(`x${i}${Math.floor(t * 3)}`) * 1080 + 3} y1={0} y2={1920} stroke="#fff" strokeOpacity={0.2} strokeWidth={2} /> : null)}
      {Array.from({length: 16}, (_, i) => <circle key={i} cx={random(`c${i}${tick}`) * 1080} cy={random(`d${i}${tick}`) * 1920} r={1 + random(`r${i}${tick}`) * 3.4} fill={i % 3 ? '#fff' : '#000'} opacity={0.42} />)}
      {[36, 1044].map((x) => Array.from({length: 18}, (_, i) => <rect key={`${x}${i}`} x={x - 19} y={((i * 116 + t * 90) % 2088) - 110} width={38} height={56} rx={9} fill="#000" stroke="#ffffff30" strokeWidth={2} />))}
    </svg>
    <div style={{position: 'absolute', left: CX, top: 330, transform: 'translate(-50%,-50%)', opacity: ramp(frame, 34 * fps / 60, 26 * fps / 60), font: `800 54px/1 ${MAP_FONT}`, letterSpacing: -1, color: '#fff', whiteSpace: 'nowrap'}}>Real photo: Calcutta, 1945</div>
    <div style={{...fill, background: 'radial-gradient(circle at 46% 42%, transparent 45%, rgba(0,0,0,.62) 100%)'}} />
  </div>;
};

/** Imagined city of 2569: towers by night, cars on glowing jets at three depths. A joke, not a forecast. */
export const FlyingCars: React.FC<CardProps> = ({frame, fps}) => {
  const t = frame / fps;
  const rows = [{n: 8, w: 180, base: 1340, dim: 0.34, move: 9, blur: 2}, {n: 5, w: 290, base: 1690, dim: 0.5, move: 20, blur: 0.6}, {n: 3, w: 470, base: 2240, dim: 0.72, move: 40, blur: 0}];
  const cars = [{y: 600, w: 170, v: 210, x: 60, l: false, hue: 200, row: 0}, {y: 720, w: 190, v: 230, x: 1130, l: true, hue: 90, row: 0}, {y: 940, w: 280, v: 300, x: 140, l: false, hue: 40, row: 1}, {y: 790, w: 300, v: 330, x: 760, l: true, hue: 265, row: 1}, {y: 1090, w: 480, v: 400, x: -260, l: false, hue: 0, row: 2}, {y: 560, w: 230, v: 270, x: 1240, l: true, hue: 150, row: 1}];
  return <div style={{...fill, overflow: 'hidden', background: 'linear-gradient(#071526 0%,#12305a 38%,#3a4f8c 58%,#c9688a 74%,#f4a76a 86%)'}}>
    <svg width={1080} height={1920} style={fill}>{Array.from({length: 70}, (_, i) => <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 760} r={1 + random(`sr${i}`) * 2} fill="#fff" opacity={0.35 + 0.35 * Math.sin(t * 2 + i)} />)}</svg>
    {rows.map((r, row) => <React.Fragment key={row}>
      {Array.from({length: r.n + 1}, (_, i) => {
        const h = r.w * (1.75 + random(`h${row}${i}`) * 1.15);
        return <Img key={i} src={lib('skyscraper')} style={{position: 'absolute', left: (i - 0.45) * (1180 / r.n) - t * r.move, top: r.base - h + random(`o${row}${i}`) * 120, width: r.w, height: h, filter: `brightness(${r.dim}) saturate(1.3) hue-rotate(${Math.round(random(`q${row}${i}`) * 50 - 10)}deg) blur(${r.blur}px)`}} />;
      })}
      {cars.filter((q) => q.row === row).map((q, i) => {
        const x = q.x + (q.l ? -1 : 1) * t * q.v, y = q.y + Math.sin(t * 2.6 + q.hue) * 11, d = q.l ? -1 : 1;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: q.w, height: q.w * 0.6, transform: `scaleX(${d}) rotate(${-3 + Math.sin(t * 1.8 + q.hue) * 1.5}deg)`}}>
          <div style={{position: 'absolute', left: '-88%', top: '47%', width: '92%', height: '11%', background: 'linear-gradient(90deg,transparent,#42C7D9)', filter: 'blur(5px)', opacity: 0.85}} />
          {[0.2, 0.79].map((k) => <div key={k} style={{position: 'absolute', left: `${k * 100 - 15}%`, top: '80%', width: '30%', height: '34%', background: 'radial-gradient(ellipse at 50% 0%, #eaffff 0%, #42C7D9 34%, transparent 70%)', transform: `scaleY(${0.9 + 0.16 * Math.sin(t * 31 + k * 9)})`, transformOrigin: '50% 0'}} />)}
          <Img src={lib('car')} style={{position: 'absolute', left: 0, top: 0, width: '100%', filter: `hue-rotate(${q.hue}deg) brightness(${0.8 + row * 0.1}) drop-shadow(0 6px 14px rgba(66,199,217,.7))`}} />
        </div>;
      })}
    </React.Fragment>)}
    <div style={{position: 'absolute', left: CX, top: 330, transform: 'translate(-50%,-50%)', font: `900 190px/1 ${MAP_FONT}`, letterSpacing: 2, color: '#eafcff', textShadow: '0 0 16px #42C7D9, 0 0 44px #42C7D9, 0 0 90px #1E6BFF'}}>2569</div>
    <div style={{position: 'absolute', left: CX, top: 460, transform: 'translate(-50%,-50%)', opacity: ramp(frame, 24 * fps / 60, 26 * fps / 60), font: `800 66px/1 ${MAP_FONT}`, letterSpacing: -1, color: '#fff', whiteSpace: 'nowrap', textShadow: '2px 4px 5px rgba(0,0,0,.6)'}}>543 years ahead</div>
  </div>;
};
