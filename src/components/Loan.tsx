import React from 'react';
import {leaving, ramp} from '../core/motion.ts';
import {C, H, W} from '../core/theme.ts';
import {LOAN_FLIGHT, LOAN_GAP} from '../core/timeline.ts';
import type {Element} from '../core/types.ts';
import {Letters, mapText} from './Lettering.tsx';
import type {Ctx} from './Techniques.tsx';

/** Borrowed words over one place fly home to another, one after the other, and leave a gap. */
export const Loan: React.FC<{el: Extract<Element, {type: 'loan'}>; c: Ctx; k: number; tilt: number; cues: Record<string, number>; /** Size of the map now against its size where the words land. */ kTo: number; end?: number}> = ({el, c, k: kFrom, kTo, tilt, cues, end}) => {
  const {frame, fps} = c, s = fps / 60, size = el.size ?? 74, row = size * 1.14, a0 = c.at(el.from), flight = (el.flight ?? LOAN_FLIGHT) * fps;
  const out = end === undefined ? 1 : leaving(frame, end, fps);
  // With its own flight time the camera follows: the words fly as one group, or they would overtake each other and overlap.
  const group = el.flight !== undefined;
  const words = el.words.map((w, i) => {
    const from = cues[`word${i}`], go = cues.pull + (group ? 0 : i * LOAN_GAP * fps), p = ramp(frame, go, flight, 'glide'), b0 = c.at(w.to ?? el.to);
    const A = [a0.x + (el.dx ?? 0) * kFrom, a0.y + ((el.dy ?? 0) + i * row) * kFrom], B = [b0.x + (el.tdx ?? 0) * kTo, b0.y + ((el.tdy ?? 0) + (w.to ? 0 : i * row)) * kTo];
    const k = (group && p > 0 ? Math.min(1.2, kFrom) : kFrom) * (1 - p) + kTo * p;
    // While the camera follows, the start leaves the picture. The flight does not.
    const S = p > 0 ? [Math.max(230, A[0]), Math.max(260, a0.y + (el.dy ?? 0) * kFrom) + (group ? 0 : i * row * Math.min(1.2, kFrom))] : A;
    if (group) B[1] = b0.y + (el.tdy ?? 0) * kTo;
    const far = Math.hypot(B[0] - S[0], B[1] - S[1]), M = [(S[0] + B[0]) / 2, Math.max(230, Math.min(S[1], B[1]) - far * 0.22)];
    const point = (t: number) => [0, 1].map((d) => (1 - t) ** 2 * S[d] + 2 * (1 - t) * t * M[d] + t * t * B[d] + (group && p > 0 && d ? i * row * k : 0));
    const tail = Math.max(0, p - 0.45 * Math.sin(Math.PI * p)), line = Array.from({length: 17}, (_, n) => point(tail + ((p - tail) * n) / 16));
    return {w, from, p, A, k, at: point(p), line, landed: ramp(frame, go + flight, 30 * s, 'soft')};
  });
  const place = ([x, y]: number[], scale: number, k: number): React.CSSProperties => ({...mapText(size), position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${tilt}deg) scale(${scale * k})`});
  return <>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: out}}>
      {words.map(({p, line, landed, at}, i) => <g key={i} fill="none" stroke={C.yellowHot} strokeLinecap="round">
        {p > 0.01 && p < 0.99 ? <path d={`M${line.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}`} strokeWidth={9} opacity={0.7} style={{filter: `drop-shadow(0 0 12px ${C.yellow})`}} /> : null}
        {landed > 0 && landed < 1 ? <ellipse cx={at[0]} cy={at[1]} rx={90 + 130 * landed} ry={34 + 50 * landed} strokeWidth={5} opacity={0.7 * (1 - landed)} /> : null}
      </g>)}
    </svg>
    {words.map(({w, from, p, A, at, k}, i) => frame < from ? null : <React.Fragment key={i}>
      {p > 0 ? <div style={{...place(A, 1, kFrom), opacity: 0.75 * p * out}}><span style={{color: 'transparent', textShadow: 'none', borderBottom: `${size * 0.07}px dashed #fff`, display: 'inline-block', lineHeight: 0.8}}>{w.text}</span></div> : null}
      <div style={{...place(at, 1 + 0.18 * Math.sin(Math.PI * p), k), ...(p > 0 ? {color: `color-mix(in srgb, #fff ${100 - Math.min(1, p * 3) * 100}%, ${C.yellowHot})`} : {})}}>
        <Letters text={w.text} frame={frame} from={from} s={s} to={end} />
      </div>
    </React.Fragment>)}
  </>;
};
