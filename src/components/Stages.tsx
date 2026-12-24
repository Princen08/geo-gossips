import React, {useMemo} from 'react';
import {Img, random, staticFile} from 'remotion';
import {leaving, ramp} from '../core/motion.ts';
import {C, H, MAP_FONT, W} from '../core/theme.ts';
import type {Element} from '../core/types.ts';
import {Letters, mapText} from './Lettering.tsx';
import type {Ctx} from './Techniques.tsx';

type Of<T extends Element['type']> = Extract<Element, {type: T}>;
type Cues = Record<string, number>;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const show = (c: Ctx) => ramp(c.frame, c.from, c.fps / 3, 'soft') * leaving(c.frame, c.to, c.fps);

/** A drawn stand-in, so a scene works before the user's cut-outs arrive. */
const Doll: React.FC<{color: string; look: number; blink: boolean; talk: boolean}> = ({color, look, blink, talk}) => (
  <svg viewBox="0 0 120 200" style={{height: '100%', overflow: 'visible'}}>
    <path d="M22 198V128Q22 92 60 92T98 128V198Q60 206 22 198Z" fill={color} stroke="#1a1512" strokeWidth={5} strokeLinejoin="round" />
    <path d="M60 96V200" stroke="#1a1512" strokeWidth={3} opacity={0.5} /><path d="M45 97L60 116L75 97" fill="#f3ece0" stroke="#1a1512" strokeWidth={4} strokeLinejoin="round" />
    <path d="M14 62A46 48 0 0 1 106 62V74A46 34 0 0 1 14 74Z" fill="#e9b48f" stroke="#1a1512" strokeWidth={5} /><path d="M12 58Q10 8 60 8T108 58Q88 34 60 36T12 58Z" fill="#4a3526" stroke="#1a1512" strokeWidth={5} strokeLinejoin="round" />
    {[42, 78].map((x) => <ellipse key={x} cx={x + look * 7} cy={66} rx={5} ry={blink ? 1 : 7} fill="#1a1512" />)}
    {talk ? <ellipse cx={60 + look * 6} cy={86} rx={8} ry={6} fill="#7c2f2a" stroke="#1a1512" strokeWidth={3} /> : <path d={`M${52 + look * 6} 86H${68 + look * 6}`} stroke="#1a1512" strokeWidth={4} strokeLinecap="round" />}
  </svg>
);

const Shore: React.FC = () => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}} preserveAspectRatio="none">
    <defs><linearGradient id="shore" x2="0" y2="1"><stop offset="0" stopColor="#5f7486" /><stop offset="1" stopColor="#c9c4b8" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#shore)" /><path d="M300 1010L560 640L700 560L860 700L1080 860V1040H300Z" fill="#59685a" /><path d="M0 760L200 830L420 960L640 1040H0Z" fill="#45523f" />
    <rect y={1000} width={W} height={90} fill="#50707a" /><path d="M0 1090Q300 1050 640 1075T1080 1062V1920H0Z" fill="#5a4c42" /><path d="M0 1090Q300 1050 640 1075T1080 1062" fill="none" stroke="#e8edec" strokeWidth={10} opacity={0.8} />
  </svg>
);

const COATS = ['#2b4568', '#7a3b34', '#5d6b3f', '#6d5137', '#3f6670', '#8a6a2f'];
export const Scene: React.FC<{el: Of<'scene'>; c: Ctx; cues: Cues}> = ({el, c, cues}) => {
  const s = c.fps / 60, t = (c.frame - c.from) / c.fps;
  // The stage camera: like the views of a page, but it starts wide and keeps creeping in.
  let cam = {x: 0.5, y: 0.5, zoom: 1};
  el.views?.forEach((v, i) => { const k = ramp(c.frame, cues[`view${i}`], 44 * s, 'glide'); cam = {x: mix(cam.x, v.x, k), y: mix(cam.y, v.y, k), zoom: mix(cam.zoom, v.zoom, k)}; });
  const move = (depth: number): React.CSSProperties => {
    const z = 1 + (cam.zoom - 1) * depth + 0.03 + t * 0.006, room = (size: number) => ((z - 1) * size) / 2, keep = (v: number, r: number) => Math.max(-r, Math.min(r, v));
    return {position: 'absolute', inset: 0, transform: `translate(${keep((0.5 - cam.x) * W * z, room(W))}px,${keep((0.5 - cam.y) * H * z, room(H))}px) scale(${z})`};
  };
  const line = (el.lines ?? []).reduce((now, _, i) => (c.frame >= cues[`line${i}`] ? i : now), -1), says = line >= 0 ? el.lines![line] : null;
  const place = (i: number) => ({x: el.actors[i].x, y: el.actors[i].y ?? 1180, h: el.actors[i].height ?? 330});
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#20272c', opacity: show(c)}}>
    <div style={move(0.7)}>{el.src ? <Img src={staticFile(`footage/${el.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Shore />}</div>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(transparent 58%, rgba(0,0,0,.5) 76%)'}} />
    <div style={move(1)}>
      {el.actors.map((a, i) => {
        const {x, y, h} = place(i), on = cues[`actor${i}`], k = ramp(c.frame, on, 26 * s), side = a.from === 'left' ? -1 : a.from === 'right' ? 1 : 0;
        if (c.frame < on) return null;
        // Walks in with three small hops, or grows out of the ground.
        const hop = side && k < 1 ? Math.abs(Math.sin(k * Math.PI * 3)) * 34 * (1 - k) : 0, talk = says?.actor === i, age = c.frame - cues[`line${line}`], bob = talk && age < 40 * s ? Math.abs(Math.sin((age / (13 * s)) * Math.PI)) * 9 : 0;
        const look = says && !talk ? Math.sign(place(says.actor).x - x) : Math.sin(t * 0.8 + i * 2) > 0.6 ? 1 : 0;
        return <div key={i} style={{position: 'absolute', left: x + side * (1 - k) * 760, top: y - h - hop - bob, height: h, transformOrigin: '50% 100%', filter: `drop-shadow(0 10px 8px rgba(0,0,0,.4))${side && k < 0.6 ? ' blur(2px)' : ''}`,
          transform: `translateX(-50%) ${side ? '' : a.from === 'up' ? `translateY(${-(1 - k) * 900}px)` : `scale(${0.4 + 0.6 * k},${k})`} rotate(${Math.sin(t * 1.6 + i * 1.3) * 0.9}deg)`}}>
          {a.src ? <Img src={staticFile(`stickers/${a.src}`)} style={{height: '100%', transform: a.flip ? 'scaleX(-1)' : undefined}} /> : <Doll color={a.color ?? COATS[i % COATS.length]} look={look} blink={(t + i * 0.7) % 3.1 < 0.12} talk={talk && age < 70 * s && Math.floor(age / (7 * s)) % 2 === 0} />}
        </div>;
      })}
      {el.actors.map((a, i) => { const {x, y, h} = place(i), k = ramp(c.frame, cues[`actor${i}`] + 22 * s, 16 * s); const quiet = 1 - (el.lines ?? []).reduce((m, l, j) => { const on = cues[`line${j}`], off = cues[`line${j + 1}`] ?? c.to + c.fps; return l.actor === i ? Math.max(m, ramp(c.frame, on - 12 * s, 12 * s, 'soft') * (1 - ramp(c.frame, off, 18 * s, 'soft'))) : m; }, 0); return a.name && k && quiet ? <div key={i} style={{opacity: quiet, position: 'absolute', left: x, top: y - h - 34, transform: `translate(-50%,-100%)`, textAlign: 'center'}}>
        <div style={mapText(50)}><Letters text={a.name} frame={c.frame} from={cues[`actor${i}`] + 22 * s} s={s} /></div><svg width={30} height={34} style={{opacity: k, overflow: 'visible'}}><path d="M15 2V30M6 20L15 31L24 20" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg></div> : null; })}
      {says ? (() => { const {x, y, h} = place(says.actor), from = cues[`line${line}`], until = cues[`line${line + 1}`] ?? c.to, half = Math.min(400, says.text.split('\n').reduce((m, l) => Math.max(m, l.length), 0) * 15), left = Math.max(80 + half, Math.min(914 - half, x));
        return <div key={line}><svg width={W} height={H} style={{position: 'absolute', inset: 0}}><line x1={mix(x, left, 0.35)} y1={y - h - 64} x2={x} y2={y - h - 16} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={ramp(c.frame, from, 8 * s) * leaving(c.frame, until, c.fps, 0.2)} /></svg>
          <div style={{position: 'absolute', left, top: y - h - 78, ...mapText(60), whiteSpace: 'pre', textAlign: 'center', transform: `translate(-50%,-100%) scale(${0.85 + 0.15 * ramp(c.frame, from, 12 * s)})`}}>{says.text.split('\n').map((l, i) => <div key={i}><Letters text={l} frame={c.frame} from={from + i * 10 * s} s={s} to={until} /></div>)}</div></div>; })() : null}
    </div>
  </div>;
};

const SURFACE = 520, FLOOR = 1190;
/** Rough rock edge from top to bottom, seeded. */
const cliff = (seed: string, x: number, dir: 1 | -1, to: number) => {
  const n = Math.max(3, Math.round((to - SURFACE + 130) / 68));
  return Array.from({length: n + 1}, (_, i) => `${x + dir * ((i ? 0 : -60) + random(`${seed}${i}`) * 46)} ${SURFACE - 130 + (i / n) * (to - SURFACE + 130)}`);
};
const Sea: React.FC<{id: string; floor: number; t: number; left: number; right: number}> = ({id, floor, t, left, right}) => {
  const wave = (amp: number, y: number, v: number) => `M0 ${y}${Array.from({length: 13}, (_, i) => `L${i * 90} ${y + Math.sin(i * 1.1 + t * v) * amp}`).join('')}L${W} ${floor + 40}L0 ${floor + 40}Z`;
  const a = cliff(`${id}l`, left, 1, floor), b = cliff(`${id}r`, right, -1, floor);
  return <>
    <defs><linearGradient id={`sea${id}`} x2="0" y2="1"><stop offset="0" stopColor="#5fa3bd" /><stop offset=".16" stopColor="#256f93" /><stop offset="1" stopColor="#0e3350" /></linearGradient></defs>
    <path d={wave(9, SURFACE, 1.7)} fill={`url(#sea${id})`} /><path d={wave(8, SURFACE + 44, -1.2)} fill="#1f6488" opacity={0.35} />
    <path d={`M-20 ${SURFACE - 210}L${left - 90} ${SURFACE - 190}L${a.join('L')}L${a.at(-1)!.split(' ')[0]} ${H * 2}L-20 ${H * 2}Z`} fill="#0b2238" strokeLinejoin="round" stroke="#0b2238" strokeWidth={26} />
    <path d={`M${W + 20} ${SURFACE - 230}L${right + 90} ${SURFACE - 200}L${b.join('L')}L${b.at(-1)!.split(' ')[0]} ${H * 2}L${W + 20} ${H * 2}Z`} fill="#0b2238" strokeLinejoin="round" stroke="#0b2238" strokeWidth={26} />
  </>;
};

/** Straight cut through a strait. The depth is to scale, and a second water beside it uses the same scale. */
export const Depth: React.FC<{el: Of<'depth'>; c: Ctx; cues: Cues}> = ({el, c, cues}) => {
  const s = c.fps / 60, t = (c.frame - c.from) / c.fps, scale = (FLOOR - SURFACE) / Math.max(el.metres, el.compare?.metres ?? 0), y = (m: number) => SURFACE + m * scale, floor = y(el.metres);
  const measure = ramp(c.frame, c.from + 20 * s, 46 * s, 'glide'), split = ramp(c.frame, cues.compare, 34 * s, 'glide'), sink = ramp(c.frame, cues.drill, 44 * s, 'glide') * (1 - split), cur = ramp(c.frame, cues.currents, 20 * s) * (1 - split) * (1 - sink);
  const sway = cur * Math.sin(t * 6) * 5, stones = useMemo(() => Array.from({length: 150}, (_, i) => ({x: (i % 15) * 74 + random(`sx${i}`) * 34, y: 70 + Math.floor(i / 15) * 62 + random(`sy${i}`) * 26, rx: 17 + random(`rx${i}`) * 15, ry: 13 + random(`ry${i}`) * 12, a: random(`ra${i}`) * 90})), []);
  const bore = Math.min(1, Math.max(0, (c.frame - cues.drill - 26 * s) / (c.fps * 3))), tip = W - 330 * ramp(c.frame, cues.drill + 14 * s, 34 * s) - bore * 60, drillY = floor + 330, pierX = [330, 540, 750];
  const Label: React.FC<{x: number; m: number; text: string; sub?: string; from: number}> = ({x, m, text, sub, from}) => {
    const k = ramp(c.frame, from, 46 * s, 'glide'), top = y(0) + 14, foot = y(m), mid = foot - top > 190 ? (top + foot) / 2 : foot + 160; // shallow water: the number stands below the bed
    return <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><line x1={x} x2={x} y1={top} y2={top + (foot - top) * k} stroke="#fff" strokeWidth={5} strokeDasharray="14 10" /><circle cx={x} cy={top} r={8} fill="#fff" /><circle cx={x} cy={top + (foot - top) * k} r={8} fill="#fff" /></svg>
      <div style={{position: 'absolute', left: x + 26, top: mid, transform: 'translateY(-50%)'}}><div style={{...mapText(82), color: C.yellowHot}}><Letters text={text} frame={c.frame} from={from + 16 * s} s={s} /></div>{sub ? <div style={mapText(46)}><Letters text={sub} frame={c.frame} from={from + 28 * s} s={s} /></div> : null}</div>
    </>;
  };
  const name = (text: string, x: number) => <div style={{position: 'absolute', left: x, top: 292, ...mapText(66), color: '#0b2238', textShadow: 'none', transform: 'translateX(-50%)'}}><Letters text={text} frame={c.frame} from={c.from + 8 * s} s={s} /></div>;
  const half = split * (W / 2);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(#e8d9b8,#dfe6e4 420px,#dfe6e4)', opacity: show(c)}}>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${-sink * 560}px) scale(${1 + t * 0.004})`, transformOrigin: '50% 40%'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <Sea id="a" floor={floor} t={t} left={150} right={930} />
        {el.bridge ? <g fill="none" stroke="#0a1b2d" opacity={1 - split}>
          {pierX.map((x, i) => { const k = ramp(c.frame, c.from + (26 + i * 8) * s, 34 * s, 'glide'), up = floor + 20 - (floor - SURFACE + 80) * k; return <g key={x}><path d={`M${x} ${floor + 20}Q${x + sway * (i % 2 ? 1 : -1) * 2} ${(floor + up) / 2} ${x} ${up}`} strokeWidth={22} />{[0.25, 0.5, 0.75].map((h) => <rect key={h} x={x - 18 + sway * (i % 2 ? 1 : -1) * h} y={floor - (floor - SURFACE) * h * k} width={36} height={16} fill="#0a1b2d" stroke="none" opacity={k} />)}</g>; })}
          {(() => { const k = ramp(c.frame, c.from + 54 * s, 34 * s, 'glide'); return <g style={{clipPath: `inset(-300px ${W * (1 - k)}px -300px -300px)`}}><path d={`M60 ${SURFACE - 92}H1020`} strokeWidth={18} /><path d={`M120 ${SURFACE - 30}Q225 ${SURFACE - 130} 330 ${SURFACE - 30}Q435 ${SURFACE - 130} 540 ${SURFACE - 30}Q645 ${SURFACE - 130} 750 ${SURFACE - 30}Q855 ${SURFACE - 130} 960 ${SURFACE - 30}`} strokeWidth={10} /></g>; })()}
        </g> : null}
        {cur ? <g fill="none" stroke="#a9dcec" strokeWidth={8} strokeLinecap="round" opacity={0.75 * cur}>{Array.from({length: 7}, (_, i) => { const run = (t * 0.45 + random(`c${i}`)) % 1, yy = SURFACE + 120 + i * ((floor - SURFACE - 180) / 6); return <path key={i} pathLength={1} strokeDasharray="0.3 2" strokeDashoffset={0.3 - run * 1.3} d={i % 2 ? `M180 ${yy}Q420 ${yy - 40} 620 ${yy}T900 ${yy - 10}` : `M180 ${yy}H640Q760 ${yy} 760 ${yy - 50}T690 ${yy - 90}T650 ${yy - 40}`} />; })}</g> : null}
        <rect x={-20} y={floor} width={W + 40} height={1600} fill="#071827" />
        <g fill="#7d8b96" opacity={0.16 + 0.5 * sink}>{stones.map((r, i) => <ellipse key={i} cx={r.x} cy={floor + r.y} rx={r.rx} ry={r.ry} transform={`rotate(${r.a} ${r.x} ${floor + r.y})`} />)}</g>
        {sink > 0.02 ? <g transform={`translate(${tip + Math.sin(c.frame / s * 0.9) * 2 * (bore < 1 ? 1 : 0)} ${drillY})`}>
          <path d="M0 0L90-62H900V62H90Z" fill="#aeb8c4" stroke="#0a1b2d" strokeWidth={6} />
          <clipPath id="bit"><path d="M0 0L90-62H900V62H90Z" /></clipPath><g clipPath="url(#bit)">{Array.from({length: 12}, (_, i) => { const x = i * 80 - ((t * 190) % 80); return <path key={i} d={`M${x} 70L${x + 60} -70H${x + 92}L${x + 32} 70Z`} fill="#75808d" />; })}</g>
          {Array.from({length: 9}, (_, i) => { const u = (t * 1.3 + random(`d${i}`)) % 1; return <circle key={i} cx={-10 - u * 60} cy={(random(`dy${i}`) - 0.5) * 150 * u} r={12 + 34 * u} fill="#b9b0a6" opacity={0.4 * (1 - u)} style={{filter: 'blur(6px)'}} />; })}
        </g> : null}
      </svg>
      {el.shores ? <div style={{opacity: 1 - split}}>{name(el.shores[0], 250)}{name(el.shores[1], 790)}</div> : null}
      <Label x={el.bridge && !split ? 590 : mix(590, 200, split)} m={el.metres} text={el.text} sub={el.sub} from={c.from + 20 * s} />
    </div>
    {split && el.compare ? <div style={{position: 'absolute', left: W - half, top: 0, width: W / 2, height: H, overflow: 'hidden', background: 'linear-gradient(#e8d9b8,#dfe6e4 420px,#dfe6e4)', boxShadow: '0 0 40px rgba(0,0,0,.5)'}}>
      <svg width={W} height={H} style={{position: 'absolute', left: -W / 2, top: 0}}>
        <Sea id="b" floor={y(el.compare.metres)} t={t + 2} left={560} right={1160} /><rect x={W / 2 - 10} y={y(el.compare.metres)} width={W} height={1600} fill="#0a2135" />
        {el.compare.tunnel ? <g><rect x={W / 2 - 10} y={y(el.compare.metres) + 4} width={W} height={58} fill="#02070c" stroke="#e9eef2" strokeWidth={6} />{[0, 1].map((i) => <g key={i} transform={`translate(${W / 2 + ((t * 230 + i * 330) % 660) - 60} ${y(el.compare!.metres) + 44})`}><path d="M0 0V-18H16L28-32H54L66-18H78V0Z" fill="#31475c" /><path d="M78-12H140L170 6H78Z" fill="#ffe9a8" opacity={0.35} /></g>)}</g> : null}
      </svg>
      <div style={{position: 'absolute', left: -W / 2, top: 0, width: W, height: H}}><Label x={665} m={el.compare.metres} text={el.compare.text} sub={el.compare.sub} from={cues.compare + 24 * s} /></div>
    </div> : null}
    {split ? <div style={{position: 'absolute', left: W - half - 6, top: 0, width: 12, height: H, background: C.yellow}} /> : null}
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(transparent 62%, rgba(4,12,20,.6) 71%)'}} />
  </div>;
};

/** An old film strip runs past; what is behind it is the live picture, so no still is needed. The flash is opaque exactly on the cue. */
export const Film: React.FC<{el: Of<'film'>; c: Ctx; full: number}> = ({el, c, full}) => {
  const s = c.fps / 60, inn = ramp(c.frame, c.from, 24 * s, 'glide'), out = ramp(c.frame, c.to - 30 * s, 30 * s, 'glide'), open = Math.max(1 - inn, out), t = (c.frame - c.from) / c.fps, color = el.color ?? '#b0307c';
  const flash = c.frame <= full ? ramp(c.frame, full - 14 * s, 14 * s, 'soft') : 1 - ramp(c.frame, full + 2 * s, 30 * s, 'soft');
  // Open: the frame is larger than the screen. Closed: strip with two rows of holes. It runs fastest at the cut.
  const step = 1500, run = ramp(c.frame, c.from + 8 * s, full - c.from + 26 * s, 'glide') * step * 3, jitter = (random(`j${Math.floor(c.frame / (3 * s))}`) - 0.5) * 9 * (1 - open);
  const tint = 0.34 * (1 - open), k = ramp(c.frame, full + 6 * s, 10 * s);
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, background: color, opacity: tint, mixBlendMode: 'color'}} /><div style={{position: 'absolute', inset: 0, background: '#1b0714', opacity: tint * 0.7}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, transform: `translate(${jitter}px,${jitter * 1.6}px) scale(${1 + open * 0.75})`, overflow: 'visible'}}>
      <defs><linearGradient id="hole" x2="1" y2="0"><stop offset="0" stopColor="#ffe9f3" /><stop offset="1" stopColor="#d9a4c0" /></linearGradient></defs>
      <g transform={`translate(0 ${(run % step) - step + 890})`}>{[-1, 0, 1, 2].map((i) => <path key={i} fillRule="evenodd" fill="#0d060b" d={`M-400 ${i * step - 760}H${W + 400}V${(i + 1) * step - 760}H-400ZM150 ${i * step - 640}V${i * step + 620}Q150 ${i * step + 640} 170 ${i * step + 640}H${W - 170}Q${W - 150} ${i * step + 640} ${W - 150} ${i * step + 620}V${i * step - 640}Q${W - 150} ${i * step - 660} ${W - 170} ${i * step - 660}H170Q150 ${i * step - 660} 150 ${i * step - 640}Z`} />)}
        {Array.from({length: 18}, (_, i) => [34, W - 106].map((x) => <rect key={`${i}${x}`} x={x} y={i * 375 - 2360} width={72} height={190} rx={16} fill="url(#hole)" />))}</g>
    </svg>
    {[0, 1, 2].map((i) => { const x = random(`scr${i}${Math.floor(c.frame / (5 * s))}`) * W; return <div key={i} style={{position: 'absolute', left: x, top: 0, width: 2, height: H, background: '#fff', opacity: 0.22 * (1 - open)}} />; })}
    {el.text && k ? <div style={{position: 'absolute', left: Math.max(497, (String(el.text).length * 122 * Math.min(1, (W - 300) / (String(el.text).length * 122))) / 2 + 170), top: 620, transform: `translate(-50%,-50%) scale(${1.15 - 0.15 * k + t * 0.01})`, font: `900 ${Math.round(210 * Math.min(1, (W - 300) / (String(el.text).length * 122)))}px/1 ${MAP_FONT}`, letterSpacing: '-0.02em', color: '#fff', textShadow: '0 0 30px rgba(255,190,220,.7), 0 5px 10px rgba(0,0,0,.6)', opacity: k * (1 - ramp(c.frame, c.to - 18 * s, 18 * s, 'soft')), whiteSpace: 'nowrap'}}>{el.text}</div> : null}
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 45%, #fff6fa, ${color} 130%)`, opacity: flash}} />
  </div>;
};
