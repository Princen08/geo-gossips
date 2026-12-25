import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {leaving, pop, ramp} from '../core/motion.ts';
import type {Element} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

/** Mouths of the two chimneys of library/factory.png, as shares of its width and height, and its shape. */
const MOUTHS = [[0.655, 0.03], [0.815, 0.075]], RATIO = 460 / 514;
/** Seconds between two clouds, and how long one lives. */
const EVERY = 0.16, LIFE = 2.4;

/** Library factories on real places. Soft simulated clouds (scripts/fx/smoke.py) rise from both chimneys; from `stop` on no new ones come and the last drift away. */
export const Chimneys: React.FC<{el: Extract<Element, {type: 'chimneys'}>; c: Ctx; k: number; stop: number}> = ({el, c: {frame, fps, from, to, at}, k, stop}) => {
  const w = (el.width ?? 210) * k, h = w * RATIO, t = frame / fps, off = stop / fps;
  return <>{el.points.map((place, n) => {
    const q = at(place), p = pop(frame, from + (n * 5 * fps) / 60, to, fps);
    if (!q.visible) return null;
    const clouds = MOUTHS.flatMap(([mx, my], m) => {
      // Clouds are counted from the start of the video, so the plume is already there when the factory appears.
      const shift = random(`ch${n}${m}`) * EVERY, last = Math.floor((t - shift) / EVERY);
      return Array.from({length: Math.ceil(LIFE / EVERY)}, (_, i) => last - i).map((id) => {
        const born = id * EVERY + shift, age = t - born;
        if (age < 0 || age > LIFE || born > off) return null;
        const f = age / LIFE, r = (x: string) => random(`${x}${n}${m}${id}`), size = w * (0.2 + 0.62 * f ** 0.7);
        const x = mx * w - w / 2 + w * (0.5 * f ** 1.5 + (r('x') - 0.5) * 0.16 * f), y = my * h - h - w * 1.25 * (f - 0.22 * f * f);
        return <Img key={`${m}-${id}`} src={staticFile(`fx/smoke/${((id % 8) + 8) % 8}.webp`)} style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size,
          opacity: 0.85 * Math.min(1, age / 0.25) * (1 - f) ** 1.1, transform: `rotate(${r('a') * 360 + (r('b') - 0.5) * 70 * age}deg)`, filter: 'brightness(1.25)'}} />;
      });
    });
    return <div key={n} style={{position: 'absolute', left: q.x, top: q.y, opacity: p.opacity, transform: `scale(${p.scale})`, transformOrigin: '0 0'}}>
      <div style={{opacity: ramp(frame, from + (n * 5 + 6) * fps / 60, 0.4 * fps, 'soft') * leaving(frame, to, fps)}}>{clouds}</div>
      <Img src={staticFile('stickers/library/factory.png')} style={{position: 'absolute', left: -w / 2, top: -h, width: w, filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.45))'}} />
    </div>;
  })}</>;
};
