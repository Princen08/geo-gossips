import React from 'react';
import {Img, staticFile} from 'remotion';
import {bearing, boxOf, distanceKm, offset} from '../core/geo.ts';
import {useAreas} from '../core/MapStage.tsx';
import {leaving, pop, ramp} from '../core/motion.ts';
import {C, H, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import {Letters, mapText} from './Lettering.tsx';
import type {Ctx} from './Techniques.tsx';

type Of<T extends Element['type']> = Extract<Element, {type: T}>;
type P = {x: number; y: number};
const flagSrc = (iso2: string) => staticFile(`flags/${iso2.toLowerCase()}.svg`);
const full: React.CSSProperties = {position: 'absolute', inset: 0};
const mixP = (a: P, b: P, t: number): P => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});

/** 0 to 1 while `v` goes from a to b. (`ramp` counts in whole frames, this is for shares.) */
const share = (v: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Three pulls on a rope: forward, a short rest, forward again. Speed never drops below zero and never jumps. */
const heave = (t: number) => t - Math.sin(2 * Math.PI * 3 * t) / (2 * Math.PI * 3);

/** Islands leave their place at true size: they wear a flag, change it on arrival, hang on a rope, snap back or fall into a pocket. */
export const Haul: React.FC<{el: Of<'haul'>; c: Ctx; back: number; end?: number}> = ({el, c: {frame, fps, from, to, at}, back, end}) => {
  const area = useAreas()[el.area], s = fps / 60, len = (el.duration ?? 1.5) * fps;
  const [w0, s0, e0, n0] = boxOf(area.coordinates.map((p) => p[0]));
  const start: LngLat = [(w0 + e0) / 2, (s0 + n0) / 2], km = distanceKm(start, el.to), way = bearing(start, el.to);
  const go = from + (el.rope ? 34 : 16) * s, pull = (f: number) => { const t = ramp(f, go, len, el.rope ? 'soft' : 'glide'); return el.rope ? heave(t) : t; };
  const home = ramp(frame, back, 30 * s, 'snap');
  // Pulled home it overshoots a little, and swings back.
  const p = pull(Math.min(frame, back)) * (1 - home) - 0.07 * Math.sin(Math.PI * ramp(frame, back + 20 * s, 40 * s, 'soft'));
  const centre: LngLat = offset(start, Math.abs(p) * km, p < 0 ? way + Math.PI : way);
  const show = ramp(frame, from, 14 * s, 'soft') * (end === undefined ? 1 : leaving(frame, to, fps));

  const drop = el.pocket ? share(p, 0.55, 1) : 0, mid = at(centre), size = 1 - 0.55 * drop, sink = 78 * drop - (el.pocket ? 190 * Math.sin(Math.PI * Math.max(0, p)) : 0);
  const rings = area.coordinates.map((poly) => poly[0]);
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const moved = rings.map((r) => r.map((q) => {
    const a = at(offset(centre, distanceKm(start, q), bearing(start, q))), x = mid.x + (a.x - mid.x) * size, y = mid.y + (a.y - mid.y) * size + sink;
    box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  }));
  const shape = moved.map((r) => `M${r.join('L')}Z`).join('');
  const ghost = Math.min(1, Math.max(0, p) * 6) * (el.rope ? 1 - home : 1);
  const [bw, bh] = [box[2] - box[0], box[3] - box[1]], middle: P = {x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2};
  const turned = el.turn ? share(p, 0.62, 0.97) : 0;
  const cloth = (iso2: string, opacity: number) => <Img src={flagSrc(iso2)} style={{position: 'absolute', left: box[0] - 2, top: box[1] - 2, width: bw + 4, height: bh + 4, objectFit: 'cover', opacity}} />;

  const rope = () => {
    const a = at(el.rope!), thrown = ramp(frame, from, 32 * s, 'glide'), loose = ramp(frame, back, 34 * s, 'glide');
    const hold: P = {x: middle.x + (a.x - middle.x) * 0.12, y: box[1] + bh * 0.3};
    const free = mixP(at(start), a, loose), tip = loose > 0 ? {x: free.x, y: free.y + 120 * Math.sin(Math.PI * loose)} : mixP(a, hold, thrown);
    const tight = ramp(frame, go, 20 * s, 'soft') * (1 - loose), L = Math.hypot(tip.x - a.x, tip.y - a.y) || 1, sag = (1 - tight) * L * 0.28 + 8 + 40 * loose;
    const wave = 34 * loose * Math.sin(((frame - back) / fps) * 22);
    const line = `M${a.x} ${a.y}C${a.x + (tip.x - a.x) * 0.33 + wave} ${a.y + (tip.y - a.y) * 0.33 + sag} ${a.x + (tip.x - a.x) * 0.66 - wave} ${a.y + (tip.y - a.y) * 0.66 + sag} ${tip.x} ${tip.y}`;
    const rx = 44 + (bw * 0.5 + 16 - 44) * thrown, loop = loose > 0 ? 44 : Math.min(rx, 92);
    const gone = 1 - ramp(frame, back + 22 * s, 16 * s, 'soft');
    return <g fill="none" strokeLinecap="round" opacity={gone} style={{filter: 'drop-shadow(0 6px 5px rgba(0,0,0,.5))'}}>
      {[['#3b2410', 17, ''], ['#c99a5b', 12, ''], ['#8a5f2e', 12, '5 11']].map(([color, width, dash]) => <g key={String(color)} stroke={String(color)} strokeWidth={width} strokeDasharray={String(dash)} strokeLinecap={dash ? 'butt' : 'round'}>
        <path d={line} /><ellipse cx={tip.x} cy={tip.y} rx={loop} ry={loop * 0.36} />
      </g>)}
    </g>;
  };
  const pocket = () => {
    const q = at(el.to), inn = pop(frame, from, to, fps), hit = Math.sin(Math.PI * share(p, 0.86, 1)) * 10;
    return {q, y: q.y + 70 + hit, scale: inn.scale, opacity: inn.opacity};
  };
  const k = el.pocket ? pocket() : null;
  return <div style={{...full, opacity: show}}>
    {k ? <svg width={W} height={H} style={{...full, overflow: 'visible'}}><g transform={`translate(${k.q.x} ${k.y}) scale(${k.scale})`}><path d="M-150 -62Q0 -92 150 -62L146 -20H-146Z" fill="#132c4f" stroke="#0A0E14" strokeWidth={7} strokeLinejoin="round" /></g></svg> : null}
    <svg width={W} height={H} style={{...full, overflow: 'visible'}}>
      <path d={rings.map((r) => `M${r.map((q) => { const a = at(q as LngLat); return `${a.x.toFixed(1)} ${a.y.toFixed(1)}`; }).join('L')}Z`).join('')} fill="rgba(9,52,68,.88)" stroke="#fff" strokeWidth={2.5} strokeDasharray="9 8" opacity={ghost * 0.85} />
      <path d={shape} fill="rgba(0,0,0,.5)" stroke="rgba(0,0,0,.5)" strokeWidth={8} transform={`translate(${6 + 10 * Math.min(1, Math.abs(p) * 5)} ${8 + 16 * Math.min(1, Math.abs(p) * 5)})`} style={{filter: 'blur(7px)'}} />
    </svg>
    <div style={{...full, clipPath: `path('${shape}')`}}>
      <div style={{...full, background: el.color ?? C.focus}} />
      {el.wear ? cloth(el.wear, 1) : null}
      {el.turn && turned > 0 ? cloth(el.turn, turned) : null}
    </div>
    <svg width={W} height={H} style={{...full, overflow: 'visible'}}>
      <path d={shape} fill="none" stroke="#fff" strokeWidth={Math.min(3.5, 1.4 + bw / 130)} strokeLinejoin="round" />
      {el.rope ? rope() : null}
      {k ? <g transform={`translate(${k.q.x} ${k.y}) scale(${k.scale})`} style={{filter: 'drop-shadow(0 12px 12px rgba(0,0,0,.5))'}}>
        <path d="M-150 -62Q0 -30 150 -62L138 118Q136 142 112 152L0 190L-112 152Q-136 142 -138 118Z" fill="#2f5f9e" stroke="#0A0E14" strokeWidth={8} strokeLinejoin="round" />
        <path d="M-134 -28Q0 0 134 -28M-124 -18L-116 112Q-114 128 -98 134L0 167L98 134Q114 128 116 112L124 -18" fill="none" stroke="#f0b64a" strokeWidth={5} strokeDasharray="13 9" strokeLinecap="round" />
      </g> : null}
    </svg>
    {k ? <Img src={flagSrc(el.pocket!)} style={{position: 'absolute', left: k.q.x, top: k.y + 62 * k.scale, width: 128, transform: `translate(-50%,-50%) scale(${k.scale})`, outline: '4px solid #fff'}} /> : null}
  </div>;
};

/** A map pin that carries a flag. On `flip` it turns over like a coin and shows the new owner. For islands too small to colour on a world map. */
export const FlagPin: React.FC<{el: Of<'flagPin'>; c: Ctx; flip: number; end?: number}> = ({el, c, flip, end}) => {
  const q = c.at(el.center), p = pop(c.frame, c.from, c.to, c.fps), w = el.width ?? 170, s = c.fps / 60;
  if (!q.visible) return null;
  const t = ramp(c.frame, flip, 30 * s, 'glide'), iso2 = t > 0.5 && el.turn ? el.turn : el.iso2, x = q.x, y = q.y;
  const [ox, oy] = [el.dx ?? 0, el.dy ?? 0], stem = ramp(c.frame, c.from, 16 * s);
  return <div style={{...full, opacity: p.opacity}}>
    <svg width={W} height={H} style={{...full, overflow: 'visible'}}>
      <circle cx={x} cy={y} r={26 * (1 + 0.5 * ramp(c.frame, flip, 26 * s))} fill="none" stroke={C.yellowHot} strokeWidth={5} opacity={0.9} />
      <circle cx={x} cy={y} r={8} fill="#fff" />
      <path d={`M${x} ${y}L${x + ox * stem} ${y + (oy - w * 0.4) * stem}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" style={{filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.6))'}} />
    </svg>
    <div style={{position: 'absolute', left: x + ox, top: y + oy - w * 0.5, width: w, height: w, transform: `translate(-50%,-50%) scale(${p.scale}) translateY(${-26 * Math.sin(Math.PI * t)}px) scaleX(${Math.max(0.03, Math.abs(Math.cos(Math.PI * t)))})`,
      borderRadius: '50%', overflow: 'hidden', border: '7px solid #fff', boxSizing: 'border-box', boxShadow: '0 10px 16px rgba(0,0,0,.55)'}}>
      <Img src={flagSrc(iso2)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
    </div>
    {el.text ? <div style={{position: 'absolute', left: x + ox, top: Math.max(y + 62, y + oy + 40), ...mapText(el.size ?? 48), textAlign: 'center', transform: 'translate(-50%,-50%)'}}><Letters text={el.text} frame={c.frame} from={c.from + 6 * s} s={s} to={end} /></div> : null}
  </div>;
};

/** The real flag climbs a pole and waves in the wind. The foot stands on `center`. */
export const Pole: React.FC<{el: Of<'pole'>; c: Ctx}> = ({el, c}) => {
  const q = c.at(el.center), s = c.fps / 60, w = el.width ?? 420, h = w / (el.ratio ?? 1.5), tall = h * 1.5 + 200, t = (c.frame - c.from) / c.fps, n = 30;
  if (!q.visible) return null;
  const grow = ramp(c.frame, c.from, 26 * s), climb = ramp(c.frame, c.from + 8 * s, 52 * s, 'glide'), top = q.y - tall + 14 + (tall - h - 40) * (1 - climb);
  const wave = (k: number) => w * 0.045 * Math.min(1, k * 2.4) * Math.sin(k * 7.5 - t * 6.5);
  // Each strip leans along the wave, so together they make one smooth edge.
  const lean = (k: number) => (Math.atan2(wave(k + 1 / n) - wave(k), w / n) * 180) / Math.PI;
  return <div style={{...full, opacity: ramp(c.frame, c.from, 10 * s, 'soft') * leaving(c.frame, c.to, c.fps), filter: 'drop-shadow(0 12px 12px rgba(0,0,0,.45))'}}>
    <div style={{position: 'absolute', left: q.x - 8, top: q.y - tall * grow, width: 16, height: tall * grow, borderRadius: 8, background: 'linear-gradient(90deg,#8d99a3,#fff 45%,#7a858f)'}} />
    <div style={{position: 'absolute', left: q.x - 17, top: q.y - tall * grow - 26, width: 34, height: 34, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%,#fff3c4,#F4C76A 45%,#a97a1c)'}} />
    <div style={{...full, opacity: ramp(c.frame, c.from + 6 * s, 14 * s, 'soft')}}>{Array.from({length: n}, (_, i) => {
      const k = i / n, slope = Math.cos(k * 7.5 - t * 6.5) * Math.min(1, k * 2.4);
      return <div key={i} style={{position: 'absolute', left: q.x + 8 + k * w, top: top + wave(k), width: w / n + 1, height: h, overflow: 'hidden', transformOrigin: '0 0', transform: `skewY(${lean(k)}deg)`}}>
        <Img src={flagSrc(el.iso2)} style={{position: 'absolute', left: -k * w, top: 0, width: w, height: h, maxWidth: 'none'}} />
        <div style={{...full, background: slope > 0 ? `rgba(0,0,0,${0.24 * slope})` : `rgba(255,255,255,${-0.2 * slope})`}} />
      </div>;
    })}</div>
  </div>;
};
