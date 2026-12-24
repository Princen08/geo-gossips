import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';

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
          position: 'absolute', left: W / 2 - 1600, top: H / 2 - 1600, width: 3200, height: 3200, backgroundImage: `url(${src})`, backgroundSize: '3200px 3200px',
          opacity: fade * 0.8, transform: `rotate(${i * 75}deg) scale(${1 + i * 0.25 + p * (0.9 + i * 0.7)})`,
        }} />;
      })}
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
