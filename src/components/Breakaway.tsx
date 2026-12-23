import React, {useLayoutEffect, useRef} from 'react';
import {useAreas, useMapCanvas, useProject} from '../core/MapStage.tsx';
import {ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

/**
 * A piece of the real ground tears off and turns away around `pole`; sea fills the gap.
 * It copies the finished map picture, so the piece keeps its satellite image and everything coloured on it.
 */
export const Breakaway: React.FC<{el: Extract<Element, {type: 'breakaway'}>; c: Ctx; end?: number}> = ({el, c: {frame, fps, from, to}, end}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const project = useProject(), area = useAreas()[el.area], map = useMapCanvas();
  const closing = 0.9 * fps;
  const open = ramp(frame, from, (el.duration ?? 4) * fps, 'soft') * (end === undefined ? 1 : 1 - ramp(frame, to - closing, closing, 'soft'));

  // No dependency list: the map picture changes without React knowing.
  useLayoutEffect(() => {
    const g = canvas.current!.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    if (!map || open <= 0) return;
    const density = map.width / W;
    g.scale(density, density);
    const shape = new Path2D();
    for (const polygon of area.coordinates) polygon[0].forEach((p, i) => {
      const {x, y} = project(p as LngLat);
      if (i) shape.lineTo(x, y); else shape.moveTo(x, y);
    });
    const pole = project(el.pole), turn = ((el.degrees * Math.PI) / 180) * open;
    const turned = () => { g.translate(pole.x, pole.y); g.rotate(turn); g.translate(-pole.x, -pole.y); };

    // The gap: deep in the middle, shallow and bright along both new coasts.
    g.save();
    g.clip(shape);
    g.fillStyle = el.color ?? '#0b4560';
    g.fillRect(0, 0, W, H);
    g.lineJoin = 'round';
    const wide = Math.min(1, open * 3);
    for (const [width, alpha] of [[54, 0.16], [30, 0.2], [13, 0.3]]) {
      g.lineWidth = width * wide;
      g.strokeStyle = `rgba(63,176,190,${alpha})`;
      g.stroke(shape);
      g.save(); turned(); g.stroke(shape); g.restore();
    }
    g.restore();

    // The piece itself, with a soft shadow so it reads as lifted off.
    g.save();
    turned();
    g.shadowColor = `rgba(0,0,0,${0.55 * wide})`;
    g.shadowBlur = 26 * density;
    g.fillStyle = '#26301c';
    g.fill(shape);
    g.shadowColor = 'transparent';
    g.clip(shape);
    g.drawImage(map, 0, 0, W, H);
    g.lineWidth = 3;
    g.strokeStyle = `rgba(226,240,226,${0.55 * wide})`;
    g.stroke(shape);
    g.restore();
  });
  return <canvas ref={canvas} width={map?.width ?? W} height={map?.height ?? H} style={{position: 'absolute', inset: 0, width: W, height: H}} />;
};
