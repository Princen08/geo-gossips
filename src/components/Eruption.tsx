import React from 'react';
import {Img, staticFile} from 'remotion';
import {pop, ramp} from '../core/motion.ts';
import type {Element} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

/** Shape of library/volcano.png and its crater, as shares of the width. */
const RATIO = 405 / 546, MOUTH = {x: 0.5, y: 0.085};

/** The library volcano erupts: real simulated fire and smoke (scripts/fx/fire.py), light running down the streams. A pure function of the frame. */
export const Eruption: React.FC<{el: Extract<Element, {type: 'eruption'}>; c: Ctx}> = ({el, c: {frame, fps, from, to, at}}) => {
  const q = at(el.center);
  if (!q.visible) return null;
  const w = el.width ?? 430, h = w * RATIO, p = pop(frame, from, to, fps);
  const t = (frame - from) / fps, start = 0.22, power = ramp(frame, from + start * fps, 0.5 * fps, 'soft');
  const mouth = {x: w * MOUTH.x, y: h * MOUTH.y};

  // Simulated fire and smoke, 240 frames at 60 a second; the last 120 repeat without a jump.
  const n = Math.max(0, Math.floor((t - start) * 60) + 26), shot = n < 240 ? n : 120 + ((n - 240) % 120);
  const fire = {width: w * 1.5, height: w * 2.25};

  // Two bands of light travel down the streams, one behind the other.
  const band = (shift: number) => {
    const y = ((t * 0.62 + shift) % 1) * 150 - 25;
    return `linear-gradient(180deg, transparent ${y - 24}%, #000 ${y}%, transparent ${y + 24}%)`;
  };
  const mask = `${band(0)}, ${band(0.5)}`;
  const layer: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: w, height: h};
  const flicker = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
  return (
    <div style={{position: 'absolute', left: q.x, top: q.y, width: w, height: h, opacity: p.opacity, transform: `translate(-50%,-50%) scale(${p.scale})`}}>
      <div style={{position: 'absolute', left: mouth.x - w * 0.55, top: mouth.y - w * 0.55, width: w * 1.1, height: w * 1.1, opacity: 0.75 * power * flicker, background: 'radial-gradient(circle, rgba(255,140,30,.85) 0%, rgba(255,80,10,.35) 32%, rgba(255,60,0,0) 68%)'}} />
      <Img src={staticFile('stickers/library/volcano.png')} style={{...layer, filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.45))'}} />
      <Img src={staticFile('stickers/fx/volcano-lava.png')} style={{...layer, opacity: power, filter: 'brightness(1.5) saturate(1.15)', maskImage: mask, WebkitMaskImage: mask}} />
      {t > start ? <Img src={staticFile(`fx/fire/${String(shot).padStart(4, '0')}.webp`)} style={{position: 'absolute', left: mouth.x - fire.width / 2, top: mouth.y + w * 0.055 - fire.height, ...fire,
        opacity: ramp(frame, from + start * fps, 0.16 * fps, 'soft'), transformOrigin: '50% 100%', transform: `scale(${0.35 + 0.65 * ramp(frame, from + start * fps, 0.45 * fps)})`,
        maskImage: 'linear-gradient(0deg, transparent 0.6%, #000 4%)', WebkitMaskImage: 'linear-gradient(0deg, transparent 0.6%, #000 4%)'}} /> : null}
    </div>
  );
};
