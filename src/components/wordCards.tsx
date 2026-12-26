import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C, FONT, MAP_FONT, SAFE} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';
import {Letters, mapText} from './Lettering.tsx';

/** Full-screen stages of "words-back". */
const INK = '#3b2417';
const Table: React.FC<{frame: number; children: React.ReactNode}> = ({frame, children}) => {
  const grid = (gap: number, w: number, a: number) => [0, 90].map((d) => `repeating-linear-gradient(${d}deg,rgba(255,255,255,${a}) 0 ${w}px,transparent ${w}px ${gap}px)`).join(',');
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: -80, transform: `scale(${1.06 + frame * 0.0002}) rotate(-1deg)`, background: `${grid(176, 3, 0.16)},${grid(44, 1, 0.07)},radial-gradient(circle at 46% 42%,#1f6fb4,#0f5492 45%,#0b3563)`}} />
    {children}
  </div>;
};
const Title: React.FC<{y: number; size: number; text: string; frame: number; from: number; s: number}> = ({y, size, text, frame, from, s}) => frame < from ? null :
  <div style={{...mapText(size), position: 'absolute', left: SAFE.cx, top: y, transform: 'translate(-50%,-50%) rotate(-2deg)'}}><Letters text={text} frame={frame} from={from} s={s} /></div>;

/** A shampoo bottle loses its name. marks: [the letters fall off, nobody knows the word]. */
export const NoName: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, come = (d: number) => ramp(frame, d * s, 34 * s, 'glide'), lost = marks[1], man = ramp(frame, lost, 14 * s, 'soft');
  const word = [...'Shampoo'];
  return <Table frame={frame / s}>
    {['man-think', 'man-shock'].map((src, i) => <Img key={src} src={staticFile(`stickers/library/${src}.png`)} style={{position: 'absolute', left: 84, bottom: 1920 - 1290, height: 720, opacity: i ? man : 1 - man, filter: 'drop-shadow(0 14px 16px rgba(0,0,0,.4))',
      transform: `translateX(${(1 - come(0)) * -600}px) rotate(${Math.sin(frame / (22 * s)) * 1.4}deg)`, transformOrigin: '50% 100%'}} />)}
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, overflow: 'visible', transform: `translateX(${(1 - come(8)) * 700}px)`, filter: 'drop-shadow(0 16px 18px rgba(0,0,0,.4))'}}>
      <defs><linearGradient id="wc-bottle" x1="0" x2="1"><stop offset="0" stopColor="#7fd0d8" /><stop offset=".55" stopColor="#4bb0bf" /><stop offset="1" stopColor="#2c8797" /></linearGradient></defs>
      <g stroke={INK} strokeWidth={10} strokeLinejoin="round" transform={`rotate(${3 + Math.sin(frame / (30 * s)) * 1.2} 740 1290)`}>
        <path d="M690 700h100v70h-100z" fill="#f3efe4" /><path d="M716 640h48v64h-48z" fill="#d9d2c0" /><path d="M640 596h140q24 0 24 24v26H640q-34 0-34-25t34-25z" fill="#f3efe4" />
        <path d="M640 770h200q62 0 62 70v390q0 60-60 60H638q-60 0-60-60V840q0-70 62-70z" fill="url(#wc-bottle)" />
        <path d="M578 890h324v270H578z" fill="#fbf7ec" /><path d="M612 810v40M612 1190v44" stroke="#d8f6f8" strokeWidth={16} strokeLinecap="round" opacity={0.8} />
      </g>
      {word.map((l, i) => { const f = ramp(frame, marks[0] + i * 3 * s, 46 * s, 'glide');
        return <text key={i} x={0} y={0} textAnchor="middle" style={{font: `800 70px ${MAP_FONT}`}} fill={INK} opacity={1 - f * f} transform={`translate(${608 + i * 44 + (random(`x${i}`) - 0.5) * 160 * f} ${1050 - 520 * f}) rotate(${3 + (random(`r${i}`) - 0.5) * 220 * f})`}>{l}</text>; })}
      <text x={742} y={1078} textAnchor="middle" style={{font: `900 150px ${MAP_FONT}`}} fill={C.danger} opacity={ramp(frame, lost, 12 * s, 'soft')} transform={`rotate(3 742 1050)`}>???</text>
    </svg>
    <Title y={330} size={98} text={'Wash hair with\n**what?**'} frame={frame} from={marks[0]} s={s} />
  </Table>;
};

const CHAT: [string, string, boolean][] = [['Happy birthday', '🎂🥳', false], ['Thank you', '😍🙏', true], ['So funny', '😂🤣', false], ['See you', '👋😎', true]];
/** A chat loses its emoji. marks: [they vanish]. */
export const ChatNoEmoji: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, up = ramp(frame, 0, 34 * s, 'glide');
  return <Table frame={frame / s}>
    <div style={{position: 'absolute', left: SAFE.cx - 256, top: 430, width: 512, height: 880, transform: `translateY(${(1 - up) * 900}px) rotate(-2deg)`, filter: 'drop-shadow(0 20px 24px rgba(0,0,0,.45))'}}>
      <Img src={staticFile('stickers/library/smartphone.png')} style={{width: 512, height: 880}} />
      <div style={{position: 'absolute', left: 61, right: 61, top: 136, display: 'flex', flexDirection: 'column', gap: 40}}>
        {CHAT.map(([text, emoji, mine], i) => <div key={text} style={{alignSelf: mine ? 'flex-end' : 'flex-start', background: mine ? '#d6f5c8' : '#fff', borderRadius: 28, padding: '18px 20px', whiteSpace: 'nowrap', font: `600 33px/1.2 ${FONT}`, color: '#111', opacity: ramp(frame, i * 4 * s, 14 * s, 'soft')}}>
          {text} <span style={{display: 'inline-flex', gap: 8, verticalAlign: 'middle'}}>{[...emoji].map((e, n) => {
            const gone = ramp(frame, marks[0] + (i * 2 + n) * 4 * s, 22 * s, 'glide');
            return <span key={n} style={{position: 'relative', width: 48, height: 48, display: 'inline-block'}}>
              <span style={{position: 'absolute', inset: 3, border: '4px dashed #8a949c', borderRadius: 8, opacity: gone}} />
              <span style={{position: 'absolute', inset: 0, font: '44px/48px "Noto Color Emoji"', textAlign: 'center', opacity: 1 - gone, transform: `translateY(${-190 * gone}px) scale(${1 + 0.7 * gone}) rotate(${(n ? 40 : -40) * gone}deg)`}}>{e}</span>
            </span>; })}</span>
        </div>)}
      </div>
    </div>
    <Title y={330} size={104} text="No **emoji?**" frame={frame} from={6 * s} s={s} />
  </Table>;
};

/** Inherited from Old English: they stay. */
const OWN = ['hand', 'house', 'water', 'bread', 'man', 'night', 'friend', 'home', 'love', 'sun', 'fire', 'tree', 'foot'];
const TAKEN = ['shampoo', 'pajamas', 'jungle', 'guru', 'bungalow', 'restaurant', 'menu', 'ballet', 'coffee', 'sofa', 'algebra', 'tsunami', 'karaoke', 'emoji', 'kindergarten', 'democracy', 'pizza', 'music', 'table', 'city', 'family', 'school', 'idea'];
const PAGE = [...OWN, ...TAKEN].sort();
/** A dictionary page: 23 of 36 words leave, about the borrowed share of the whole dictionary. marks: [the first leave, the page is empty]. */
export const Dictionary: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, up = ramp(frame, 0, 36 * s, 'glide'), span = Math.max(20 * s, marks[1] - marks[0]);
  return <Table frame={frame / s}>
    <div style={{position: 'absolute', left: 74, top: 440, width: 846, height: 850, background: 'linear-gradient(90deg,#d9c9a6,#f7efdc 6%,#f7efdc 94%,#e2d4b4)', border: `9px solid ${INK}`, borderRadius: 14, transform: `translateY(${(1 - up) * 1100}px) rotate(-1.5deg)`, boxShadow: '12px 14px 0 #8c2f25, 0 30px 40px rgba(0,0,0,.45)'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '24px 34px 14px', paddingBottom: 16, borderBottom: `5px solid ${INK}`, font: `900 58px ${MAP_FONT}`, letterSpacing: '-0.02em', color: INK}}>
        English dictionary<span style={{display: 'flex', gap: 14}}>{['gb', 'us'].map((f) => <Img key={f} src={staticFile(`flags/${f}.svg`)} style={{height: 46, border: `3px solid ${INK}`}} />)}</span>
      </div>
      {PAGE.map((w, i) => {
        const col = Math.floor(i / 12), row = i % 12, own = OWN.includes(w), f = own ? 0 : ramp(frame, marks[0] + random(w) * span, 40 * s, 'glide'), hot = own ? 0 : ramp(frame, marks[0] - 14 * s, 14 * s, 'soft');
        return <div key={w} style={{position: 'absolute', left: [36, 296, 592][col], top: 134 + row * 56, font: `700 43px ${MAP_FONT}`, color: hot > 0.5 ? '#c4400a' : INK, opacity: 1 - f * f, transform: `translate(${(random(`${w}x`) - 0.5) * 500 * f}px,${-700 * f}px) rotate(${(random(`${w}r`) - 0.5) * 70 * f}deg) scale(${1 + 0.5 * f})`, ...(w === 'hand' ? {boxShadow: `inset 0 -${28 * ramp(frame, marks[1] + 8 * s, 24 * s, 'glide')}px 0 #ffd60a`} : {})}}>{w}</div>;
      })}
    </div>
    <Title y={330} size={84} text="Over **60%** borrowed" frame={frame} from={marks[0]} s={s} />
  </Table>;
};
