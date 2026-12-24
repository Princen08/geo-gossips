import React from 'react';
import {leaving, ramp} from '../core/motion.ts';
import {C, H, SAFE, W} from '../core/theme.ts';
import type {Element} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

/** Side view through real heights. Height is to scale; width is only stretched to fit the picture. */
export const Profile: React.FC<{el: Extract<Element, {type: 'profile'}>; c: Ctx; label: React.ReactNode}> = ({el, c, label}) => {
  const s = c.fps / 60, hs = el.heights, low = Math.min(...hs), high = Math.max(...hs, el.deck ?? -Infinity), t = (c.frame - c.from) / c.fps;
  const TOP = H * 0.333, BOTTOM = H * 0.64;
  const y = (m: number) => BOTTOM - ((m - low) / (high - low || 1)) * (BOTTOM - TOP), px = (i: number) => (i / (hs.length - 1)) * W;
  // Rounded between the given heights, exact at each of them.
  const line = Array.from({length: (hs.length - 1) * 12 + 1}, (_, k) => {
    const i = Math.min(hs.length - 2, Math.floor(k / 12)), u = k / 12 - i, e = u * u * (3 - 2 * u);
    return `${px(i + u).toFixed(1)} ${y(hs[i] + (hs[i + 1] - hs[i]) * e).toFixed(1)}`;
  }).join('L');
  const at = el.measureAt ?? hs.indexOf(low), x = Math.min(SAFE.right - 300, Math.max(SAFE.left + 20, px(at))), top = y(el.deck ?? high), foot = y(hs[at]);
  const land = ramp(c.frame, c.from, 34 * s), deck = ramp(c.frame, c.from + 18 * s, 34 * s, 'glide'), drop = ramp(c.frame, c.from + 42 * s, 30 * s, 'glide');
  const ends = el.deck === undefined ? null : [hs.findIndex((h) => h < el.deck!), hs.length - 1 - [...hs].reverse().findIndex((h) => h < el.deck!)];
  const [a, b] = ends ? [px(Math.max(0, ends[0] - 1)), px(Math.min(hs.length - 1, ends[1] + 1))] : [0, 0], sag = (u: number) => top - 150 * (2 * u - 1) ** 2 - 14;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(#0b2a45,#1c5b80 55%,#7fb0bd)', opacity: ramp(c.frame, c.from, 20 * s, 'soft') * leaving(c.frame, c.to, c.fps)}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, transform: `scale(${1 + t * 0.008})`}}>
      <g transform={`translate(0 ${(1 - land) * 900})`}>
        <path d={`M${line}L${W} ${H}L0 ${H}Z`} fill="#6c5a45" /><path d={`M${line}L${W} ${H}L0 ${H}Z`} fill="#4b3f33" transform="translate(0 46)" /><path d={`M${line}L${W} ${H}L0 ${H}Z`} fill="#33302c" transform="translate(0 130)" />
        <path d={`M${line}`} fill="none" stroke="#7c9a4d" strokeWidth={12} strokeLinejoin="round" />
      </g>
      {ends ? <g stroke="#fff" fill="none" clipPath="url(#deck)">
        <clipPath id="deck"><rect x={a - 10} y={0} width={(b - a + 20) * deck} height={H} /></clipPath>
        <path d={`M${a} ${top}H${b}`} strokeWidth={14} /><path d={`M${Array.from({length: 41}, (_, i) => `${a + ((b - a) * i) / 40} ${sag(i / 40)}`).join('L')}`} strokeWidth={5} />
        {Array.from({length: 25}, (_, i) => <path key={i} d={`M${a + ((b - a) * i) / 24} ${top}V${sag(i / 24)}`} strokeWidth={2} />)}
      </g> : null}
      <g stroke={C.yellowHot} fill={C.yellowHot} strokeWidth={6} opacity={Math.min(1, drop * 8)}>
        <line x1={x} x2={x} y1={top} y2={top + (foot - top) * drop} /><circle cx={x} cy={top} r={9} /><circle cx={x} cy={top + (foot - top) * drop} r={9} />
      </g>
    </svg>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(transparent 60%, rgba(6,12,20,.55) 70%)'}} />
    <div style={{position: 'absolute', left: x + 28, top: (top + foot) / 2, transform: 'translateY(-50%)'}}>{label}</div>
  </div>;
};
