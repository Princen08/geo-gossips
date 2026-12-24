import React from 'react';
import {ramp} from '../core/motion.ts';
import {C} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';
import {Sheet, T, Y} from './greenlandCards.tsx';

/** The coast wound round the Earth: 37,653 of 40,075 km, so 94% of the circle. marks: [the coast is measured]. */
export const CoastRing: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, k = ramp(frame, marks[0] - 20 * s, 130 * s, 'glide'), r = 318, round = 2 * Math.PI * r, cx = 640, cy = 540;
  return <Sheet>
    <defs><radialGradient id="ru-earth" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#5fc0dd" /><stop offset=".55" stopColor="#1f6f9f" /><stop offset="1" stopColor="#0a2a4d" /></radialGradient></defs>
    <circle cx={cx} cy={cy} r={268} fill="url(#ru-earth)" />
    <g fill="none" stroke="#fff" strokeOpacity={0.24} strokeWidth={3}>{[90, 185].map((x) => <ellipse key={x} cx={cx} cy={cy} rx={x} ry={268} />)}<path d={`M${cx} ${cy - 268}V${cy + 268}M${cx - 268} ${cy}H${cx + 268}M${cx - 232} ${cy - 134}H${cx + 232}M${cx - 232} ${cy + 134}H${cx + 232}`} /></g>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={16} />
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.cyan} strokeWidth={20} strokeDasharray={`${round * 0.94 * k} ${round}`} transform={`rotate(-90 ${cx} ${cy})`} />
    <T x={1080} y={470} size={64} anchor="start" k={ramp(frame, 10 * s, 22 * s)}>Russia's coast</T>
    <T x={1080} y={610} size={132} anchor="start" k={ramp(frame, marks[0], 24 * s)} fill={C.yellowHot}>{Math.round(37653 * k).toLocaleString('en-US')} km</T>
    <T x={1080} y={700} size={50} anchor="start" k={ramp(frame, marks[0] + 40 * s, 24 * s)} fill="#cfe0ee">Around the Earth: 40,075 km</T>
    <T x={1840} y={1040} size={28} anchor="end" fill="#c9d8e4">Coastline: CIA World Factbook</T>
  </Sheet>;
};

/** Ships in 2025, one dot = 103 ships: 40,172 through the Bosphorus are 390 dots, 103 along the whole Arctic route are one. marks: [Bosphorus, Arctic]. */
export const ShipCount: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, fill = ramp(frame, marks[0] - 20 * s, 120 * s, 'glide'), b = ramp(frame, marks[1], 26 * s), pulse = 1 + 0.12 * Math.sin(frame / (13 * s));
  return <Sheet>
    <T x={960} y={130} size={78} k={ramp(frame, 8 * s, 22 * s)}>Ships in <Y>2025</Y></T>
    <T x={150} y={250} size={56} anchor="start" k={ramp(frame, marks[0] - 24 * s, 22 * s)}>Bosphorus</T>
    <T x={1340} y={250} size={88} anchor="end" k={ramp(frame, marks[0], 22 * s)} fill={C.cyan}>{Math.round(40172 * fill).toLocaleString('en-US')}</T>
    {Array.from({length: 390}, (_, i) => { const x = i % 30, y = Math.floor(i / 30), on = x * 13 + y < 390 * fill; return <circle key={i} cx={168 + x * 40.2} cy={312 + y * 42} r={14} fill={on ? C.cyan : '#4d6c8a'} opacity={on ? 1 : 0.35} />; })}
    <g opacity={b}><path d="M1430 200V850" stroke="#fff" strokeOpacity={0.4} strokeWidth={4} /></g>
    <T x={1650} y={250} size={56} k={b}>Arctic route</T>
    <circle cx={1650} cy={480} r={14 * pulse} fill={C.yellowHot} opacity={b} /><circle cx={1650} cy={480} r={60} fill="none" stroke={C.yellowHot} strokeWidth={6} opacity={b} />
    <T x={1650} y={690} size={170} k={b} fill={C.yellowHot}>103</T><T x={1650} y={760} size={42} k={b}>full crossings</T>
    <T x={150} y={920} size={34} anchor="start" fill="#c9d8e4" k={ramp(frame, marks[0] + 30 * s, 22 * s)}>1 dot = 103 ships</T>
  </Sheet>;
};

/** A well-known claim, then the verdict many historians give it. marks: [the claim, the verdict]. */
export const WarmMyth: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, line = ramp(frame, marks[1], 30 * s, 'glide'), k = ramp(frame, marks[1] + 6 * s, 24 * s);
  return <Sheet>
    <T x={960} y={230} size={62} k={ramp(frame, 8 * s, 22 * s)} fill="#cfe0ee">Many historians on an old idea</T>
    <g opacity={1 - 0.45 * k}><T x={960} y={470} size={104} k={ramp(frame, marks[0], 24 * s)}>“Russia only wants <tspan fill={C.cyan}>warm water</tspan>”</T></g>
    <path d={`M190 436H${190 + 1540 * line}`} stroke={C.danger} strokeWidth={14} strokeLinecap="round" opacity={line > 0 ? 1 : 0} />
    <T x={960} y={730} size={190} k={k} fill={C.yellowHot}>A myth</T>
  </Sheet>;
};
