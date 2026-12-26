import React from 'react';
import {Img, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';

const words = (size: number, fill = '#fff', anchor: 'start' | 'middle' | 'end' = 'middle'): React.CSSProperties =>
  ({font: `800 ${size}px ${MAP_FONT}`, letterSpacing: '-0.02em', fill, textAnchor: anchor, filter: 'drop-shadow(0 4px 5px rgba(0,0,0,.65))', fontVariantNumeric: 'tabular-nums'});
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** Two anthems start together: India stops at 52 s, Uruguay runs on to about five minutes. Bars to scale. Stand it on a `board`. marks: [the long bar is full]. */
export const AnthemRace: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, x0 = 84, full = 826, INDIA = 52, URUGUAY = 300;
  const start = 26 * s, run = ramp(frame, start, Math.max(60 * s, (marks[0] ?? 130 * s) - start), 'soft') * URUGUAY;
  const row = (y: number, iso: string, name: string, sec: number, end: number, color: string, about: string) => {
    const come = ramp(frame, y > 700 ? 8 * s : 0, 24 * s), now = Math.min(sec, end);
    return <g key={iso} opacity={come} transform={`translate(${(1 - come) * -90} 0)`}>
      <text x={x0 + 128} y={y - 24} style={words(68, '#fff', 'start')}>{name}</text>
      <text x={x0 + full} y={y - 24} style={words(78, '#FFF200', 'end')}>{sec >= end - 0.5 ? about : clock(now)}</text>
      <rect x={x0} y={y} width={full} height={62} fill="#000" opacity={0.28} />
      <rect x={x0} y={y} width={(now / URUGUAY) * full} height={62} fill={color} />
      <rect x={x0 + (now / URUGUAY) * full - 6} y={y - 8} width={9} height={78} fill="#fff" />
    </g>;
  };
  return <>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      {row(600, 'in', 'India', run, INDIA, '#FF9933', '52 sec')}
      {row(860, 'uy', 'Uruguay', run, URUGUAY, '#38A3E8', '~5 min')}
    </svg>
    {[['in', 508], ['uy', 768]].map(([iso, y], i) => <Img key={iso} src={staticFile(`flags/${iso}.svg`)} style={{position: 'absolute', left: x0, top: y as number, height: 70, outline: '3px solid #fff', opacity: ramp(frame, i * 8 * s, 24 * s)}} />)}
  </>;
};

/** Karaoke without words: the ball hops along empty lines. Lies over the map. marks: none. */
export const EmptyKaraoke: React.FC<CardProps> = ({frame, fps}) => {
  const s = fps / 60, x0 = 150, rows = [[150, 110, 190, 130], [120, 200, 90, 170]], gap = 34, step = 24 * s, t = frame - 14 * s;
  const slots = rows.flatMap((r, j) => r.map((w, i) => ({x: x0 + r.slice(0, i).reduce((a, b) => a + b + gap, 0), y: 1080 + j * 130, w})));
  const at = Math.max(0, t / step), n = Math.min(slots.length - 1, Math.floor(at)), next = slots[Math.min(slots.length - 1, n + 1)], k = Math.min(1, at - n), here = slots[n];
  const mid = (q: typeof here) => q.x + q.w / 2, hop = n === slots.length - 1 ? 0 : k, bx = mid(here) + (mid(next) - mid(here)) * hop, by = here.y + (next.y - here.y) * hop - 34 - Math.sin(hop * Math.PI) * 62;
  return <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(0 5px 6px rgba(0,0,0,.7))'}}>
    {slots.map((q, i) => {
      const come = ramp(frame, i * 2.5 * s, 18 * s), lit = ramp(t, i * step, 12 * s, 'soft');
      return <g key={i}><rect x={q.x} y={q.y} width={q.w * come} height={13} fill="#fff" /><rect x={q.x} y={q.y} width={q.w * lit} height={13} fill="#FFF200" /></g>;
    })}
    <circle cx={bx} cy={by} r={21} fill="#FFF200" opacity={ramp(frame, 4 * s, 14 * s, 'soft')} />
  </svg>;
};
