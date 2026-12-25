import React, {useLayoutEffect, useRef} from 'react';
import {useAreas, useMapCanvas, useProject} from '../core/MapStage.tsx';
import {ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

/** Little legs and a face under a piece that walks away, drawn like FlagBuddy's. (x, y): middle of the piece, r: its half height. */
const walker = (g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, show: number, going: number) => {
  const k = (r / 100) * show, step = Math.sin(t * 13) * going;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.lineCap = g.lineJoin = 'round';
  for (const [color, width] of [['#0A0E14', 17], ['#fff', 9]] as const) {
    g.strokeStyle = color; g.lineWidth = width;
    for (const side of [-1, 1]) {
      const lift = Math.max(0, step * side) * 22, reach = step * side * 20;
      g.beginPath(); g.moveTo(side * 30, 76); g.lineTo(side * 30 + reach * 0.5, 118 - lift * 0.5); g.lineTo(side * 30 + reach, 158 - lift); g.lineTo(side * 30 + reach + 20, 158 - lift); g.stroke();
    }
  }
  for (const side of [-1, 1]) {
    g.fillStyle = '#fff'; g.strokeStyle = '#0A0E14'; g.lineWidth = 5;
    g.beginPath(); g.ellipse(side * 26, -8, 19, t % 1.9 > 1.8 ? 3 : 23, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#0A0E14'; g.beginPath(); g.arc(side * 26 + 6, -4, 9, 0, Math.PI * 2); g.fill();
  }
  g.lineWidth = 7; g.beginPath(); g.moveTo(-14, 36); g.quadraticCurveTo(0, 46, 16, 32); g.stroke();
  g.restore();
};

/** A shining soap bubble. */
const soap = (g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, show: number) => {
  if (show <= 0.01) return;
  const R = r * (0.35 + 0.65 * show), w = 1 + Math.sin(t * 3.1) * 0.018;
  g.save();
  g.translate(x, y);
  g.scale(w, 2 - w);
  g.globalAlpha = Math.min(1, show * 1.6);
  const halo = g.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 1.35);
  halo.addColorStop(0, 'rgba(170,240,255,.5)'); halo.addColorStop(1, 'rgba(170,240,255,0)');
  g.fillStyle = halo; g.beginPath(); g.arc(0, 0, R * 1.35, 0, Math.PI * 2); g.arc(0, 0, R * 0.98, 0, Math.PI * 2, true); g.fill();
  const skin = g.createRadialGradient(-R * 0.2, -R * 0.25, R * 0.2, 0, 0, R);
  for (const [at, c] of [[0, 'rgba(255,255,255,0)'], [0.62, 'rgba(190,235,255,.06)'], [0.8, 'rgba(255,170,235,.2)'], [0.9, 'rgba(120,235,255,.38)'], [0.97, 'rgba(255,244,170,.5)'], [1, 'rgba(255,255,255,.9)']] as const) skin.addColorStop(at, c);
  g.fillStyle = skin; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
  g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.92)';
  g.lineWidth = R * 0.055; g.beginPath(); g.arc(0, 0, R * 0.84, Math.PI * 1.08, Math.PI * 1.36); g.stroke();
  g.lineWidth = R * 0.05; g.beginPath(); g.arc(0, 0, R * 0.84, Math.PI * 1.43, Math.PI * 1.47); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = R * 0.035; g.beginPath(); g.arc(0, 0, R * 0.86, Math.PI * 0.12, Math.PI * 0.34); g.stroke();
  g.restore();
};

/**
 * A piece of the real ground tears off and turns away around `pole` (or slides to `to`); sea fills the gap.
 * It copies the finished map picture, so the piece keeps its satellite image and everything coloured on it.
 */
export const Breakaway: React.FC<{el: Extract<Element, {type: 'breakaway'}>; c: Ctx; end?: number}> = ({el, c: {frame, fps, from, to}, end}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const project = useProject(), area = useAreas()[el.area], map = useMapCanvas();
  const closing = 0.9 * fps;
  // A bubble or legs appear first, then the piece moves.
  const wait = el.carry ? 0.55 * fps : 0, time = (frame - from) / fps;
  const show = ramp(frame, from, 0.7 * fps, 'glide') * (end === undefined ? 1 : 1 - ramp(frame, to - 0.27 * fps, 0.27 * fps, 'soft'));
  const open = ramp(frame, from + wait, (el.duration ?? 4) * fps, el.to ? 'glide' : 'soft') * (end === undefined || el.to ? 1 : 1 - ramp(frame, to - closing, closing, 'soft'));
  const gone = el.to && end !== undefined ? 1 - ramp(frame, to - 0.27 * fps, 0.27 * fps, 'soft') : 1;

  // No dependency list: the map picture changes without React knowing.
  useLayoutEffect(() => {
    const g = canvas.current!.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    if (!map || (open <= 0 && show <= 0)) return;
    g.globalAlpha = gone;
    const density = map.width / W;
    g.scale(density, density);
    const shape = new Path2D();
    for (const polygon of area.coordinates) polygon[0].forEach((p, i) => {
      const {x, y} = project(p as LngLat);
      if (i) shape.lineTo(x, y); else shape.moveTo(x, y);
    });
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const polygon of area.coordinates) for (const p of polygon[0]) { const {x, y} = project(p as LngLat); box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
    const mid = {x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2};
    const goal = el.to ? project(el.to) : mid, pole = el.pole && !el.to ? project(el.pole) : mid, turn = (((el.degrees ?? 0) * Math.PI) / 180) * open;
    // Floating things never lie still.
    const bob = el.to ? Math.sin(time * 2.2) * 5 * open : 0, hop = el.carry === 'legs' ? -Math.abs(Math.sin(time * 13)) * 9 * Math.sin(Math.PI * Math.min(1, open)) : 0;
    const now = {x: mid.x + (goal.x - mid.x) * open, y: mid.y + (goal.y - mid.y) * open + bob + hop}, grow = 1 + ((el.grow ?? 1) - 1) * open;
    const turned = el.to ? () => { g.translate(now.x, now.y); g.rotate(turn); g.scale(grow, grow); g.translate(-mid.x, -mid.y); }
      : () => { g.translate(pole.x, pole.y); g.rotate(turn); g.translate(-pole.x, -pole.y); };
    const half = Math.hypot(box[2] - box[0], box[3] - box[1]) / 2;

    // The gap: deep in the middle, shallow and bright along both new coasts.
    const wide = Math.min(1, open * 3);
    if (open > 0) {
    g.save();
    g.clip(shape);
    g.fillStyle = el.color ?? '#0b4560';
    g.fillRect(0, 0, W, H);
    g.lineJoin = 'round';
    for (const [width, alpha] of [[54, 0.16], [30, 0.2], [13, 0.3]]) {
      g.lineWidth = width * wide;
      g.strokeStyle = `rgba(63,176,190,${alpha})`;
      g.stroke(shape);
      g.save(); turned(); g.stroke(shape); g.restore();
    }
    g.restore();
    }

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
    if (el.carry === 'bubble') soap(g, now.x, now.y, half * 1.12 * grow, time, show);
    if (el.carry === 'legs') walker(g, now.x, now.y, ((box[3] - box[1]) / 2) * grow, time, show, open > 0 && open < 1 ? 1 : 0.25);
  });
  return <canvas ref={canvas} width={map?.width ?? W} height={map?.height ?? H} style={{position: 'absolute', inset: 0, width: W, height: H}} />;
};
