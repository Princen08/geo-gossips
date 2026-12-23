import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {ramp} from '../core/motion.ts';

/** Fractal value noise. Seeded, so every render worker draws the same sky. */
export const noiseTexture = (size: number, seed: string, paint: (n: number) => [number, number, number, number], octaves: number, base: number) => {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const grids = Array.from({length: octaves}, (_, o) => {
    const n = base * 2 ** o;
    return {n, v: Float32Array.from({length: n * n}, (_, i) => random(`${seed}${o}-${i}`))};
  });
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let sum = 0, amp = 0.5, norm = 0;
    for (const {n, v} of grids) {
      const fx = (x / size) * n, fy = (y / size) * n, x0 = Math.floor(fx), y0 = Math.floor(fy);
      const g = (a: number, b: number) => v[(b % n) * n + (a % n)];
      const tx = smooth(fx - x0), ty = smooth(fy - y0);
      sum += amp * ((g(x0, y0) * (1 - tx) + g(x0 + 1, y0) * tx) * (1 - ty) + (g(x0, y0 + 1) * (1 - tx) + g(x0 + 1, y0 + 1) * tx) * ty);
      norm += amp;
      amp *= 0.55;
    }
    img.data.set(paint(sum / norm), (y * size + x) * 4);
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
};

/** Opening clouds: the camera falls through three parallax layers, all gone by 2.5 s. */
export const Clouds: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const layers = useMemo(() => ['a', 'b', 'c'].map((s) => noiseTexture(512, s, (n) => {
    const a = Math.min(1, Math.max(0, (n - 0.47) / 0.24));
    return [255, 255, 255, 255 * a * a * (3 - 2 * a)];
  }, 6, 4)), []);
  const end = 2.5 * fps;
  if (frame >= end) return null;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {layers.map((src, i) => {
        const p = ramp(frame, 0, end, 'out');
        const fade = 1 - ramp(frame, i * 0.12 * fps, end * (0.62 + i * 0.12), 'linear');
        return <div key={i} style={{
          position: 'absolute', left: 540 - 1600, top: 960 - 1600, width: 3200, height: 3200, backgroundImage: `url(${src})`, backgroundSize: '3200px 3200px',
          opacity: fade * 0.8, transform: `rotate(${i * 75}deg) scale(${1 + i * 0.25 + p * (0.9 + i * 0.7)})`,
        }} />;
      })}
    </AbsoluteFill>
  );
};

/** Aged paper over the map: fibres, stains, folds and burnt edges. level: 0 = none, 1 = all. */
export const Paper: React.FC<{level: number}> = ({level}) => {
  const {stain, fibre} = useMemo(() => ({
    stain: noiseTexture(256, 'stain', (n) => { const k = Math.min(1, Math.max(0, (n - 0.35) / 0.4)); return [255 - 70 * k, 250 - 95 * k, 235 - 125 * k, 255]; }, 5, 3),
    fibre: noiseTexture(256, 'fibre', (n) => { const v = 205 + 50 * n; return [v, v * 0.98, v * 0.93, 255]; }, 2, 128),
  }), []);
  if (level <= 0) return null;
  const fold = (deg: number, at: number) => `linear-gradient(${deg}deg, transparent ${at - 1.2}%, rgba(70,40,15,.22) ${at}%, rgba(255,245,215,.28) ${at + 0.25}%, transparent ${at + 1.4}%)`;
  return (
    <AbsoluteFill style={{opacity: level}}>
      <AbsoluteFill style={{backgroundImage: `url(${stain})`, backgroundSize: '1920px 1920px', mixBlendMode: 'multiply', opacity: 0.75}} />
      <AbsoluteFill style={{backgroundImage: `url(${fibre})`, backgroundSize: '512px 512px', mixBlendMode: 'multiply', opacity: 0.8}} />
      <AbsoluteFill style={{background: [fold(90, 50), fold(180, 33), fold(180, 67)].join(',')}} />
      <AbsoluteFill style={{background: 'radial-gradient(78% 70% at 50% 45%, transparent 55%, rgba(74,42,14,.62) 100%)', mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  );
};

export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  const grain = useMemo(() => noiseTexture(256, 'grain', (n) => [n * 255, n * 255, n * 255, 255], 1, 256), []);
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(75% 62% at 50% 45%, transparent 55%, rgba(0,0,0,.2) 100%)'}} />
      <AbsoluteFill style={{backgroundImage: `url(${grain})`, opacity: 0.025, mixBlendMode: 'overlay', backgroundPosition: `${(frame * 97) % 256}px ${(frame * 57) % 256}px`}} />
    </>
  );
};
