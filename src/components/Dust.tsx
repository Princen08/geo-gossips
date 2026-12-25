import React, {useLayoutEffect, useRef} from 'react';
import {random} from 'remotion';
import {useProject} from '../core/MapStage.tsx';
import {ramp} from '../core/motion.ts';
import {frontAt, grains} from '../core/shrink.ts';
import {H, W} from '../core/theme.ts';
import type {Element} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

/** Grains in the colours of the flag. Each one lifts off when the front of `shrink` reaches it, is carried away by the wind and fades. */
export const Dust: React.FC<{el: Extract<Element, {type: 'shrink'}>; c: Ctx; id: string; cues: Record<string, number>}> = ({el, c: {frame, fps}, id, cues}) => {
  const ref = useRef<HTMLCanvasElement>(null), project = useProject();
  useLayoutEffect(() => {
    const g = ref.current!.getContext('2d')!, len = (el.duration ?? 1.5) * fps, km = el.km ?? 100;
    g.clearRect(0, 0, W, H);
    // When the front passes each distance: found once per picture from the same curve that moves it.
    const born: Record<string, number[]> = {};
    for (const a of el.dust!) {
      const go = cues[`go-${a}`] ?? cues.go;
      if (frame < go || frame > go + len + 2.6 * fps) continue;
      born[a] = [];
      let f = go;
      for (let d = 0; d <= km; d++) { while (frontAt(el, cues, f, fps, a) < d && f < go + len) f++; born[a][d] = f; }
    }
    (grains[id] ?? []).forEach((q, i) => {
      const at = born[q.area]?.[Math.min(km, Math.floor(q.d))];
      if (at === undefined || q.d > km || frame < at) return;
      const life = (1.1 + 1.3 * random(`l${i}`)) * fps, p = (frame - at) / life;
      if (p >= 1) return;
      const s = project(q.p), blow = ramp(p, 0, 1, 'soft') * p, turn = random(`t${i}`) * 6.3;
      const x = s.x + blow * (260 + 300 * random(`x${i}`)) + Math.sin(p * 5 + turn) * 26 * p;
      const y = s.y - blow * (120 + 330 * random(`y${i}`)) + Math.cos(p * 4 + turn) * 22 * p;
      const size = (1.6 + 4.2 * random(`s${i}`) ** 2) * (1 - 0.6 * p);
      g.globalAlpha = Math.min(1, p * 12) * (1 - p) ** 0.8 * 0.95;
      g.fillStyle = q.color;
      g.beginPath();
      g.arc(x, y, size, 0, 7);
      g.fill();
    });
    g.globalAlpha = 1;
  });
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};
