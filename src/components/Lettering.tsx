import React from 'react';
import {ramp} from '../core/motion.ts';
import {C, MAP_FONT} from '../core/theme.ts';

/** Map lettering: white and heavy. A tight shadow keeps the edge crisp; a wide one alone makes letters look blurred. No outline. */
export const mapText = (size: number): React.CSSProperties => ({
  font: `800 ${size}px/1.08 ${MAP_FONT}`, letterSpacing: '-0.025em', wordSpacing: '0.09em', color: '#fff', whiteSpace: 'nowrap',
  textShadow: '0.02em 0.035em 0.03em rgba(0,0,0,.75), 0 0 0.3em rgba(0,0,0,.3)',
});
/**
 * Letters pop up one after the other from the left; **word** is yellow and a little bigger, or white with a halo if `glow` is set.
 * Before `to` they shrink away in the same order. Each new line steps to the right.
 */
export const Letters: React.FC<{text: string; frame: number; from: number; s: number; to?: number; glow?: string}> = ({text, frame, from, s, to, glow}) => {
  let n = 0;
  const total = text.replace(/\*\*|\n/g, '').length, lines = text.split('\n');
  const body = lines.map((line, row) => {
    const letters = line.split('**').map((part, i) => <span key={i} style={i % 2 ? {color: glow ? '#fff' : C.yellowHot, fontSize: '1.16em', ...(glow ? {textShadow: halo(glow)} : {})} : undefined}>
      {[...part].map((l, k) => {
        const at = n++, p = ramp(frame - from - at * 2.1 * s, 0, 13 * s), gone = to === undefined ? 0 : ramp(frame, to - (18 - (at / total) * 8) * s, 9 * s, 'linear');
        return <span key={k} style={{display: 'inline-block', whiteSpace: 'pre', transform: p < 1 || gone ? `translateY(${(1 - p) * 0.28}em) scale(${p * (1 - gone)})` : undefined, transformOrigin: '50% 90%'}}>{l}</span>;
      })}
    </span>);
    return lines.length > 1 ? <div key={row} style={{textAlign: 'left', marginLeft: `${row * 0.75}em`}}>{letters}</div> : <React.Fragment key={row}>{letters}</React.Fragment>;
  });
  return <>{body}</>;
};
export const halo = (color: string) => `0.02em 0.035em 0.03em rgba(0,0,0,.6), 0 0 0.3em ${color}, 0 0 0.7em ${color}, 0 0 1.1em ${color}`;
