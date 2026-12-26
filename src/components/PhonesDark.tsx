import React from 'react';
import {Img, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';

const APPS = ['youtube', 'instagram', 'whatsapp', 'google'];
const DUMMY = ['#ffb84d', '#6ad1c7', '#ff7a6b', '#8fb8ff', '#c79bff', '#7ddc7a', '#ffd95e', '#f59ac1'];
const COLS = 5, ROWS = 7, PW = 168, PH = 318, GX = 206, GY = 352, CX = 540, CY = 800;

/** Close to one phone whose American apps fly off, then the view pulls out and every second phone goes black. marks: [apps leave, pull out, screens go black]. */
export const PhonesDark: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, out = ramp(frame, marks[1] - 14 * s, 62 * s, 'glide'), zoom = Math.exp(Math.log(3.1) * (1 - out)) * (1 + 0.004 * frame / fps);
  const mid = Math.floor(COLS / 2), midRow = Math.floor(ROWS / 2);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'radial-gradient(circle at 50% 42%,#1f6fb4,#0f5492 45%,#0b3563)'}}>
      <div style={{position: 'absolute', left: CX, top: CY, transform: `scale(${zoom})`}}>
        {Array.from({length: COLS * ROWS}, (_, i) => {
          const c = i % COLS, r = Math.floor(i / COLS), dx = c - mid, dy = r - midRow, hero = !dx && !dy;
          // Every second phone, the one in the middle among them; the dark runs outwards from it.
          const off = (c + r) % 2 === (mid + midRow) % 2 ? ramp(frame, marks[2] + Math.hypot(dx, dy) * 5 * s, 12 * s, 'soft') : 0;
          return <div key={i} style={{position: 'absolute', left: dx * GX - PW / 2, top: dy * GY - PH / 2, width: PW, height: PH, borderRadius: 26, background: '#15181d', border: '3px solid #2b1d16', boxShadow: '0 8px 16px rgba(0,0,0,.4)', boxSizing: 'border-box', zIndex: hero ? 2 : 1}}>
            <div style={{position: 'absolute', inset: 8, borderRadius: 18, background: 'linear-gradient(160deg,#bfe6ff,#7fb4ea 55%,#8a7fe0)'}} />
            {Array.from({length: 12}, (_, k) => {
              const x = 20 + (k % 3) * 44, y = 34 + Math.floor(k / 3) * 58, brand = [1, 3, 5, 7].indexOf(k), size = 36;
              const go = brand < 0 ? 0 : ramp(frame, marks[0] + (hero ? brand * 5 : 16 + brand * 2) * s, 34 * s, 'glide');
              return brand < 0
                ? <div key={k} style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 9, background: DUMMY[(k * 3 + i) % DUMMY.length]}} />
                : <Img key={k} src={staticFile(`stickers/library/app-${APPS[brand]}.png`)} style={{position: 'absolute', left: x - 1, top: y - 1, width: size + 2, height: size + 2, opacity: 1 - Math.max(0, Math.min(1, (go - 0.55) / 0.4)), transform: `translate(${(brand - 1.5) * -14 * go}px,${-330 * go}px) rotate(${(brand % 2 ? 1 : -1) * 22 * go}deg)`}} />;
            })}
            <div style={{position: 'absolute', inset: 8, borderRadius: 18, background: 'linear-gradient(125deg,#23272e,#050608 45%)', opacity: off}} />
          </div>;
        })}
      </div>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(6,20,40,.88) 0 20%,transparent 31%)', opacity: out}} />
      <div style={{position: 'absolute', left: 497, top: 320, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * ramp(frame, marks[2], 22 * s)})`, opacity: ramp(frame, marks[2], 16 * s), font: `800 104px/1.05 ${MAP_FONT}`, letterSpacing: '-0.025em', color: '#fff', whiteSpace: 'nowrap', textShadow: '0.02em 0.035em 0.03em rgba(0,0,0,.75)'}}>
        Screens <span style={{color: '#FFF200', fontSize: '1.16em'}}>off</span>
      </div>
    </div>
  );
};
