import React from 'react';
import {Img, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';
import {Sheet, T, Y} from './greenlandCards.tsx';

/** Full 1920x1080 explainers of the Antarctica film. marks: the words on which their steps begin. */
const PX = 0.36;
/** Mean ice of 2,148 m and two towers of 828 m, same scale. marks: [the thickness, first tower, sinking in] */
export const IceMean: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, G = 950, top = G - 2148 * PX, k = ramp(frame, marks[0], 40 * s, 'glide'), deep = ramp(frame, marks[2], 50 * s, 'glide'), small = ramp(frame, marks[1] + 62 * s, 48 * s, 'glide');
  const surface = Array.from({length: 49}, (_, i) => `${i * 40},${top + Math.sin(i * 0.9) * 7}`).join(' ');
  return <Sheet>
    <rect y={G} width={1920} height={220} fill="url(#gc-rock)" />
    <polygon points={`0,${G} ${surface} 1920,${G}`} fill="url(#gc-ice)" />
    {[0, 1].map((i) => { // the first stands large, then shrinks to its true size beside the ice, then the second lands on it
      const a = ramp(frame, marks[1] + i * 112 * s, 24 * s), big = i ? 1 : 2.7 - 1.7 * small, h = 828 * PX * big;
      return <foreignObject key={i} opacity={a * (1 - 0.3 * deep)} x={960 - 250} y={G - i * 828 * PX - h - (1 - a) * (i ? 120 : 0)} width={500} height={h}><Img src={staticFile('stickers/antarctica/burj-khalifa.png')} style={{display: 'block', height: '100%', margin: '0 auto'}} /></foreignObject>;
    })}
    <polygon points={`0,${G} ${surface} 1920,${G}`} fill="#bfe3f2" opacity={0.42 * deep} />
    <polyline points={surface} fill="none" stroke="#fff" strokeWidth={6} />
    <g opacity={k}><path d={`M430 ${G}V${G - 2148 * PX * k}M405 ${G}H455M405 ${G - 2148 * PX * k}H455`} stroke="#0d2a40" strokeWidth={8} /></g>
    <T x={480} y={560} size={110} k={k} anchor="start"><Y>2.1 km</Y></T><T x={480} y={625} size={46} k={k} anchor="start">average thickness</T>
    <T x={1090} y={560} size={62} k={ramp(frame, marks[1] + 118 * s, 22 * s)} anchor="start">2 × Burj Khalifa</T>
    <T x={960} y={118} size={80} k={ramp(frame, marks[2], 22 * s)}>Both <Y>under the ice</Y></T>
    <T x={1890} y={1050} size={26} fill="#c9d8e4" anchor="end" k={0.85 * small}>Heights to scale</T>
  </Sheet>;
};

/** 58 m of water beside a tower block of 20 floors (3 m each). marks: [the water rises, the number] */
export const SeaRise58: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, G = 880, m = 11, rise = ramp(frame, marks[0] - 20 * s, 130 * s, 'glide'), y = G - 58 * m * rise;
  const wave = Array.from({length: 49}, (_, i) => `${i * 40},${y + Math.sin(i * 0.7 + frame / (16 * s)) * 7 * Math.min(1, rise * 8)}`).join(' ');
  const block = (x: number, floors: number, w: number, color: string) => <g><rect x={x} y={G - floors * 3 * m} width={w} height={floors * 3 * m} fill={color} stroke="#1b2733" strokeWidth={5} />
    {Array.from({length: floors * 4}, (_, i) => <rect key={i} x={x + 18 + (i % 4) * ((w - 30) / 4)} y={G - floors * 3 * m + 9 + Math.floor(i / 4) * 3 * m} width={(w - 30) / 4 - 14} height={17} fill="#ffe7a8" opacity={0.85} />)}</g>;
  return <Sheet>
    <rect y={G} width={1920} height={200} fill="url(#gc-rock)" />
    {block(420, 7, 230, '#a98f78')}{block(820, 20, 260, '#8fa3b3')}{block(1230, 11, 220, '#b48a72')}
    <polygon points={`0,1080 ${wave} 1920,1080`} fill="url(#gc-sea)" opacity={rise > 0 ? 0.74 : 0} /><polyline points={wave} fill="none" stroke="#fff" strokeOpacity={rise > 0 ? 0.85 : 0} strokeWidth={5} />
    <T x={1500} y={Math.min(G - 40, y + 190)} size={150} k={ramp(frame, marks[0], 24 * s)} anchor="start" fill={C.yellowHot}>{Math.round(58 * rise)} m</T>
    <T x={960} y={118} size={86} k={ramp(frame, 8 * s, 22 * s)}>If <Y>all of it</Y> melts</T>
    <T x={960} y={985} size={56} k={ramp(frame, marks[1], 24 * s)}>As high as a tower of <Y>19 floors</Y></T>
  </Sheet>;
};

/** The treaty in five lines. marks: one word per line. */
export const Rules: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, lines: [boolean, string, string][] = [[false, 'New', 'claims'], [false, 'Military', 'bases'], [false, 'Nuclear', 'explosions'], [true, 'Open to all', 'science'], [true, 'Stations open to', 'inspection']];
  return <Sheet>
    <T x={960} y={150} size={86} k={ramp(frame, 8 * s, 22 * s)}>The Antarctic <Y>Treaty</Y></T>
    {lines.map(([ok, a, b], i) => { const k = ramp(frame, marks[i], 26 * s), y = 310 + i * 128, color = ok ? C.green : C.danger; return <g key={a} opacity={k} transform={`translate(${(1 - k) * -60} 0)`}>
      <path d={ok ? `M470 ${y - 24}l26 28l52 -62` : `M478 ${y - 54}l58 58m0 -58l-58 58`} fill="none" stroke={color} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      <T x={610} y={y} size={74} anchor="start">{a} <tspan fill={color}>{b}</tspan></T></g>; })}
  </Sheet>;
};

/** 58 members, 29 of them vote, one of these is India. marks: [who votes, 29, India] */
export const Votes: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, vote = ramp(frame, marks[0], 50 * s, 'glide'), india = ramp(frame, marks[2], 30 * s), n = Math.round(29 * ramp(frame, marks[1], 40 * s, 'glide'));
  return <>
    <Sheet>
      {Array.from({length: 58}, (_, i) => { const col = i % 15, row = Math.floor(i / 15), on = i < 29 * vote, x = 435 + col * 75, y = 420 + row * 116, me = i === 14; return <g key={i} transform={`translate(${x} ${y}) scale(${me ? 1 + 0.55 * india : 1})`} opacity={ramp(frame, i * 0.5 * s, 14 * s)}><circle r={27} fill={me && india > 0 ? '#FF9933' : on ? C.yellow : '#56728f'} stroke="#fff" strokeWidth={on ? 4 : 0} /></g>; })}
      <T x={960} y={150} size={86} k={ramp(frame, 8 * s, 22 * s)}>Research earns a <Y>vote</Y></T>
      <T x={960} y={285} size={76} k={ramp(frame, marks[1], 22 * s)}><Y>{n}</Y> of 58 countries</T>
    </Sheet>
    <div style={{position: 'absolute', left: 1555, top: 330, opacity: india, transform: `translateY(${(1 - india) * 30}px)`}}><Img src={staticFile('flags/in.svg')} style={{width: 230, boxShadow: '0 10px 26px rgba(0,0,0,.5)'}} /></div>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}><T x={1670} y={560} size={60} k={india}>India</T></svg>
  </>;
};

/** Years of the mining ban and the 2048 rumour. marks: [2048, over?, not true, no end date, a review, still hard] */
export const Ban2048: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, at = (i: number, len = 24) => ramp(frame, marks[i], len * s), wrong = at(2), X = (year: number) => 250 + ((year - 1990) / 75) * 1420, go = ramp(frame, 6 * s, 50 * s, 'glide'), on = at(3, 60);
  return <Sheet>
    <T x={960} y={190} size={86} k={at(1) * (1 - wrong)}>The ban <tspan fill={C.danger}>ends in 2048?</tspan></T>
    <T x={960} y={190} size={86} k={wrong * (1 - at(4))}><Y>Not true</Y></T>
    <T x={960} y={190} size={86} k={at(4) * (1 - at(5))}>From 2048: a <Y>review</Y> can be asked for</T>
    <T x={960} y={190} size={86} k={at(5)}>Lifting the ban stays <Y>very hard</Y></T>
    <rect x={X(1998)} y={500} width={(X(2048) - X(1998)) * go} height={74} fill={C.cyan} opacity={0.85} />
    <rect x={X(2048)} y={500} width={(1920 - X(2048)) * on} height={74} fill={C.cyan} opacity={0.85} />
    <T x={X(2000)} y={554} size={50} k={go} anchor="start">Mining ban</T>
    {[[1998, 'in force', go], [2048, on > 0 ? 'no end date' : '', at(0)]].map(([year, note, k]) => <g key={year as number} opacity={k as number}><path d={`M${X(year as number)} 450V620`} stroke="#fff" strokeWidth={8} strokeLinecap="round" /><T x={X(year as number)} y={715} size={92}><Y>{year}</Y></T><T x={X(year as number)} y={780} size={48}>{note}</T></g>)}
  </Sheet>;
};
