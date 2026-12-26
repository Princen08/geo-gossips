import React from 'react';
import {ramp} from '../core/motion.ts';
import {C, MAP_FONT} from '../core/theme.ts';

/** Each digit is a reel. All start on `start` and turn, forwards or back in time, until they show `text`. The later digits turn more often. */
export const YearRoll: React.FC<{text: string; start: number; size: number; p: number; color?: string}> = ({text, start, size, p, color}) => {
  const a = String(start).padStart(text.length, '0'), dir = Number(text) >= start ? 1 : -1;
  return <div style={{display: 'flex', justifyContent: 'center', font: `900 ${size}px/1 ${MAP_FONT}`, color: color ?? C.yellowHot, letterSpacing: 0,
    maskImage: 'linear-gradient(transparent 2%, #000 17%, #000 88%, transparent 100%)', WebkitMaskImage: 'linear-gradient(transparent 2%, #000 17%, #000 88%, transparent 100%)'}}>
    {[...text].map((digit, i) => {
      const from = Number(a[i]), step = (((Number(digit) - from) * dir) % 10 + 10) % 10, at = from + dir * (step + 10 * i) * p, low = Math.floor(at), part = at - low;
      const show = (n: number) => ((n % 10) + 10) % 10;
      return <div key={i} style={{position: 'relative', width: size * 0.6, height: size * 1.24, overflow: 'hidden'}}>
        {[low, low + 1].map((n, k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: size * (0.14 + (part - k) * 1.1 * 1), textAlign: 'center', textShadow: '0.02em 0.035em 0.03em rgba(0,0,0,.75), 0 0 0.3em rgba(0,0,0,.3)'}}>{show(n)}</div>)}
      </div>;
    })}
  </div>;
};
export const rollAt = (frame: number, from: number, fps: number, seconds: number) => ramp(frame, from + 0.1 * fps, seconds * fps, 'glide');
