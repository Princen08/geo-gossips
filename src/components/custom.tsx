import React from 'react';
import {Img, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C, FONT} from '../core/theme.ts';

type CardProps = {frame: number; fps: number};

/** Side profile of a simple impact crater. Schematic: vertical scale is exaggerated. */
const CraterProfile: React.FC<CardProps> = ({frame, fps}) => {
  const s = fps / 60;
  const fall = ramp(frame, 6 * s, 26 * s, 'linear') ** 2;
  const dig = ramp(frame, 32 * s, 22 * s);
  const flash = frame > 32 * s ? 1 - ramp(frame, 32 * s, 20 * s) : 0;
  const d = 235 * dig, rim = 34 * dig;
  const ground = `M0 190 L150 190 Q205 ${190 - rim} 232 ${190 - rim} C300 ${190 + d * 0.5} 330 ${190 + d} 423 ${190 + d} S546 ${190 + d * 0.5} 614 ${190 - rim} Q641 190 696 190 L846 190 L846 500 L0 500 Z`;
  return (
    <svg width={846} height={490} viewBox="0 0 846 490" style={{display: 'block'}}>
      <defs>
        <clipPath id="ground"><path d={ground} /></clipPath>
      </defs>
      {/* Stacked lava flows of the Deccan Traps */}
      <g clipPath="url(#ground)">
        {['#6b5140', '#59443a', '#4b3a34', '#3e312e', '#322827'].map((c, i) => <rect key={c} x={0} y={140 + i * 72} width={846} height={90} fill={c} />)}
        {[212, 284, 356, 428].map((y) => <line key={y} x1={0} x2={846} y1={y} y2={y} stroke="#ffffff22" strokeWidth={2} />)}
      </g>
      <path d={ground} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={3} />
      {fall < 1 ? <g transform={`translate(${760 - 337 * fall} ${-60 + 250 * fall})`}>
        <line x1={0} y1={0} x2={105} y2={-78} stroke={C.focus} strokeWidth={16} strokeLinecap="round" opacity={0.65} />
        <circle r={19} fill="#ffe9c4" />
      </g> : null}
      {flash > 0 ? <circle cx={423} cy={190} r={60 + 380 * (1 - flash)} fill="#fff1d0" opacity={flash * 0.85} /> : null}
      <g style={{font: `800 30px ${FONT}`}} fill="#fff">
        <text x={26} y={462}>VOLCANIC BASALT</text>
      </g>
    </svg>
  );
};

/** Four countries inside each other, drawn as flags of true proportions. Schematic: sizes are not to scale. */
const NestedCountries: React.FC<CardProps> = ({frame, fps}) => {
  const s = fps / 60;
  // Official proportions: Bangladesh 5:3, India 3:2.
  const sets: [string, number, number, number][] = [['bd', 780, 468, 0], ['in', 540, 360, 34], ['bd', 340, 204, 76], ['in', 150, 100, 134]];
  return (
    <div style={{position: 'relative', width: 846, height: 690}}>
      {sets.map(([iso, w, h, at], i) => {
        const k = ramp(frame, at * s, 20 * s);
        return <Img key={i} src={staticFile(`flags/${iso}.svg`)} style={{position: 'absolute', left: 423 - w / 2, top: 262 - h / 2, width: w, height: h, opacity: k, transform: `scale(${1.25 - 0.25 * k})`,
          outline: '5px solid #fff', boxShadow: '0 12px 34px rgba(0,0,0,.65)'}} />;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 545, textAlign: 'center', font: `800 44px/1.25 ${FONT}`, color: '#fff'}}>
        {['Bangladesh', 'India', 'Bangladesh', 'India'].map((n, i) => <span key={i} style={{opacity: ramp(frame, sets[i][3] * s, 16 * s), color: i === 3 ? C.yellow : '#fff', fontSize: 38}}>{i ? '  ›  ' : ''}{n}</span>)}
      </div>
    </div>
  );
};

/** Register one-off explainer graphics here, then use {type: 'card', component: '<name>'}. */
export const custom: Record<string, React.FC<CardProps>> = {CraterProfile, NestedCountries};
