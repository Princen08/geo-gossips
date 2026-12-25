import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {offset} from '../core/geo.ts';
import {leaving, pop, ramp} from '../core/motion.ts';
import {C, H, MAP_PADDING, W} from '../core/theme.ts';
import type {Element} from '../core/types.ts';
import {BRAZIL_STARS} from './brazilStars.ts';
import {Letters, mapText} from './Lettering.tsx';
import type {Ctx} from './Techniques.tsx';

type Of<T extends Element['type']> = Extract<Element, {type: T}>;
/** Pixels that `km` on the ground take at a place in this frame. */
const span = (c: Ctx, center: [number, number], km: number) => { const a = c.at(center), b = c.at(offset(center, km / 2, Math.PI / 2)); return 2 * Math.hypot(b.x - a.x, b.y - a.y); };
const middle = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', ...extra});

/** Two coronas turn against each other, so the flames never repeat. The pictures come from scripts/fx/sun.py. */
export const Sun: React.FC<{el: Of<'sun'>; c: Ctx}> = ({el, c}) => {
  const q = c.at(el.center), s = c.fps / 60, t = (c.frame - c.from) / c.fps;
  if (!q.visible) return null;
  const size = span(c, el.center, el.km) * 2 * (0.12 + 0.88 * ramp(c.frame, c.from, 50 * s)), out = leaving(c.frame, c.to, c.fps, 0.35), heat = ramp(c.frame, c.from + 30 * s, 90 * s, 'glide');
  const layer = (src: string, turn: number, scale: number): React.ReactNode => <Img src={staticFile(`stickers/flag/${src}.png`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', transform: `rotate(${turn}deg) scale(${scale})`}} />;
  return <div style={middle(q.x, q.y, {width: size, height: size, opacity: out * ramp(c.frame, c.from, 12 * s, 'soft')})}>
    <div style={{position: 'absolute', inset: `${-85 * heat}%`, background: 'radial-gradient(circle, rgba(255,110,30,.62) 18%, rgba(255,80,20,.3) 42%, rgba(255,60,10,0) 70%)', opacity: heat * (0.9 + 0.1 * Math.sin(t * 5))}} />
    {layer('sun-corona-1', t * 16, 1.04 + 0.03 * Math.sin(t * 4.1))}{layer('sun-corona-2', -t * 21 + 40, 1 + 0.04 * Math.sin(t * 5.3 + 1))}{layer('sun-disc', t * 5, 1)}
  </div>;
};

const STAR = 'M0-1L.2245-.309L.9511-.309L.3633.118L.5878.809L0 .382L-.5878.809L-.3633.118L-.9511-.309L-.2245-.309Z';
/** Directions spread evenly, in the order in which the stars stand round the middle of the flag. */
const TURN = (() => { const order = BRAZIL_STARS.map(([x, y], i) => [Math.atan2(y - 0.2, x), i]).sort((a, b) => a[0] - b[0]), out: number[] = []; order.forEach(([, i], n) => (out[i] = -Math.PI + ((n + 0.5) / order.length) * 2 * Math.PI)); return out; })();
/** Real positions from the flag. With `spread` they leave it and stand round the globe, each in its own direction. */
export const Stars: React.FC<{el: Of<'stars'>; c: Ctx; end?: number}> = ({el, c, end}) => {
  const q = c.at(el.center), s = c.fps / 60, r = span(c, el.center, el.km) / 2, t = c.frame / c.fps, out = end === undefined ? 1 : leaving(c.frame, end, c.fps);
  const cx = (W - MAP_PADDING.right) / 2, cy = (H - MAP_PADDING.bottom) / 2, far = el.spread ? ramp(c.frame, c.from + 6 * s, 100 * s, 'glide') : 0;
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: out}}>
    {el.spread ? Array.from({length: 170}, (_, i) => <circle key={i} cx={random(`sx${i}`) * W} cy={random(`sy${i}`) * H} r={1 + random(`sr${i}`) * 2} fill="#fff" opacity={far * (0.3 + 0.5 * random(`so${i}`)) * (Math.hypot(random(`sx${i}`) * W - cx, random(`sy${i}`) * H - cy) > 400 ? 1 : 0)} />) : null}
    {BRAZIL_STARS.map(([x, y, size], i) => {
      const p = el.spread ? 1 : pop(c.frame, c.from + i * 1.7 * s, 1e9, c.fps).scale, turn = TURN[i] + (random(`a${i}`) - 0.5) * 0.12, away = random(`d${i}`);
      const tx = cx + Math.cos(turn) * (395 + 60 * away), high = cy + Math.sin(turn) * (470 + 420 * away), ty = high < 460 && Math.abs(tx - cx) < 420 ? 70 + 90 * away : high, X = q.x + x * r, Y = q.y + y * r;
      const k = (size * r * 1.5 * (1 - far) + (15 + size * 520) * far) * p * (1 + 0.12 * Math.sin(t * 5 + i * 1.9));
      return <path key={i} d={STAR} fill="#fff" transform={`translate(${X + (tx - X) * far} ${Y + (ty - Y) * far}) rotate(${far * 72}) scale(${k})`} style={{filter: `drop-shadow(0 0 ${far > 0 ? 0.5 : 0.35}px #fff)`}} />;
    })}
  </svg>;
};

type CardProps = {frame: number; fps: number; marks: number[]};
/** Four flags without a single object on them. marks: [no objects]. Stands on a `board`. */
export const Stripes: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60;
  return <>
    <div style={middle(497, 400, mapText(104))}><Letters text="Only **stripes**" frame={frame} from={10 * s} s={s} /></div>
    {['fr', 'it', 'de', 'ru'].map((f, i) => {
      const p = pop(frame, (6 + i * 7) * s, 1e9, fps);
      return <Img key={f} src={staticFile(`flags/${f}.svg`)} style={{...middle([285, 709][i % 2], [640, 920][i >> 1]), width: 380, height: 236, objectFit: 'cover', opacity: p.opacity, transform: `translate(-50%,-50%) scale(${p.scale}) rotate(${[-2, 1.5, 1.5, -2][i]}deg)`, boxShadow: '0 18px 34px rgba(0,0,0,.45)', outline: '5px solid #fff'}} />;
    })}
    <div style={middle(497, 1180, mapText(104))}>{frame >= marks[0] ? <Letters text="**0** objects" frame={frame} from={marks[0]} s={s} /> : null}</div>
  </>;
};

/** Toy packaging with the three things on the flag of Mozambique, cut from the flag itself. marks: [book, hoe, rifle]. Stands on a `board`. */
export const StarterPack: React.FC<CardProps> = ({frame, fps, marks}) => {
  const s = fps / 60, slots = [{src: 'mz-book', name: 'Book', x: 292, y: 640, w: 372, h: 330, iw: 300}, {src: 'mz-hoe', name: 'Hoe', x: 702, y: 640, w: 372, h: 330, iw: 262}, {src: 'mz-rifle', name: 'AK-47', x: 497, y: 1035, w: 782, h: 390, iw: 390}];
  return <>
    <div style={middle(497, 745, {width: 866, height: 1040, borderRadius: 30, background: 'linear-gradient(170deg,#fce100,#f2b705)', boxShadow: '0 30px 70px rgba(0,0,0,.5), inset 0 0 0 8px #fff'})}>
      <div style={{position: 'absolute', left: '50%', top: 24, width: 130, height: 26, marginLeft: -65, borderRadius: 13, background: '#0f5492', boxShadow: 'inset 0 4px 6px rgba(0,0,0,.5)'}} />
    </div>
    <Img src={staticFile('flags/mz.svg')} style={middle(190, 380, {width: 170, outline: '4px solid #fff', boxShadow: '0 8px 16px rgba(0,0,0,.35)'})} />
    <div style={middle(590, 380, {...mapText(88), color: '#111', textShadow: 'none'})}>Starter pack</div>
    {slots.map(({src, name, x, y, w, h, iw}, i) => {
      const on = frame >= marks[i], p = pop(frame, marks[i], 1e9, fps), art = staticFile(`stickers/flag/${src}.png`), tall = y - 30;
      return <React.Fragment key={src}>
        <div style={middle(x, y, {width: w, height: h, borderRadius: 26, background: 'linear-gradient(160deg,#ffffff,#dfeaf2)', boxShadow: 'inset 0 5px 16px rgba(0,30,60,.35), 0 2px 0 #fff'})} />
        <Img src={art} style={middle(x, tall, {width: iw, opacity: 0.1, filter: 'brightness(0)'})} />
        {on ? <Img src={art} style={middle(x, tall, {width: iw, opacity: p.opacity, transform: `translate(-50%,-50%) scale(${p.scale})`, filter: 'drop-shadow(0 12px 12px rgba(0,0,0,.35))'})} /> : null}
        {on ? <div style={middle(x, y + h / 2 - 42, {...mapText(62), color: i === 2 ? C.danger : '#111', textShadow: 'none'})}><Letters text={name} frame={frame} from={marks[i]} s={s} /></div> : null}
      </React.Fragment>;
    })}
  </>;
};
