import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {Img, random, staticFile} from 'remotion';
import {useAreas, useMapCanvas, useProject} from '../core/MapStage.tsx';
import {boxOf, centroid, mercY} from '../core/geo.ts';
import {leaving, pop, ramp} from '../core/motion.ts';
import {C, H, SAFE, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import {Letters, mapText} from './Lettering.tsx';
import type {Ctx} from './Techniques.tsx';

type Of<T extends Element['type']> = Extract<Element, {type: T}>;
/** Official width / height of flags that are not 3:2. A flag missing here is cropped to 3:2, never stretched. */
const ASPECT: Record<string, number> = {mn: 2, gb: 2, ir: 7 / 4, us: 1.9, de: 5 / 3, ru: 1.5};

/**
 * A country swells into a bigger area: its real flag spreads from `center` like something blown up, inside the exact boundary.
 * The flag is laid on the map plane (it turns with the camera), and keeps its proportions.
 */
export const Grow: React.FC<{el: Of<'grow'>; c: Ctx; end?: number}> = ({el, c: {frame, fps, from}, end}) => {
  const g = useAreas()[el.area], project = useProject();
  const {box, reach, main} = useMemo(() => {
    const box = boxOf(g.coordinates.map((p) => p[0])), y0 = mercY(el.center[1]);
    let reach = 0;
    for (const p of g.coordinates) for (const [x, y] of p[0]) reach = Math.max(reach, Math.hypot(x - el.center[0], mercY(y) - y0));
    const big = [...g.coordinates].sort((a, b) => b[0].length - a[0].length)[0];
    return {box, reach, main: centroid(big[0])};
  }, [g, el.center]);
  const [w, s, e, n] = box, nw = project([w, n]), ne = project([e, n]), sw = project([w, s]);
  const width = Math.hypot(ne.x - nw.x, ne.y - nw.y), height = Math.hypot(sw.x - nw.x, sw.y - nw.y), turn = Math.atan2(ne.y - nw.y, ne.x - nw.x), px = width / (e - w);
  const p = ramp(frame, from, (el.duration ?? 1.8) * fps, 'glide'), mid = project(el.center), r = reach * px * p * 1.06;
  const line = (rings: number[][][]) => rings.map((ring) => `M${ring.map((q) => { const {x, y} = project(q as LngLat); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join('L')}Z`).join('');
  const shape = line(g.coordinates.flat());
  // The front bulges a little, like a balloon; the bulges are gone when it has arrived.
  const front = `M${Array.from({length: 72}, (_, i) => {
    const a = (i / 72) * Math.PI * 2, k = r * (1 + (1 - p) * (0.13 * Math.sin(a * 3 + frame / fps * 2.4) + 0.07 * Math.sin(a * 5 - frame / fps * 3.1)));
    return `${(mid.x + Math.cos(a) * k).toFixed(1)} ${(mid.y + Math.sin(a) * k).toFixed(1)}`;
  }).join('L')}Z`;
  const aspect = ASPECT[el.iso2] ?? 1.5, fh = Math.max(height, width / aspect), fw = fh * aspect;
  const place = (centre: number, size: number, full: number) => Math.min(0, Math.max(full - size, centre - size / 2));
  const fx = place((main[0] - w) * px, fw, width), fy = place((mercY(n) - mercY(main[1])) * px, fh, height);
  const out = end === undefined ? 1 : leaving(frame, end, fps, 0.35), id = `grow-${el.area}`;
  if (p <= 0) return null;
  return <div style={{position: 'absolute', inset: 0, opacity: out}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, clipPath: `path(evenodd, "${shape}")`}}>
      <div style={{position: 'absolute', inset: 0, clipPath: p < 1 ? `path("${front}")` : undefined, opacity: el.opacity ?? 0.7}}>
        <Img src={staticFile(`flags/${el.iso2}.svg`)} style={{position: 'absolute', left: 0, top: 0, width: fw, height: fh, maxWidth: 'none', objectFit: 'cover', transformOrigin: '0 0', transform: `translate(${nw.x}px,${nw.y}px) rotate(${turn}rad) translate(${fx}px,${fy}px)`}} />
      </div>
    </div>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><clipPath id={`${id}-in`}><path d={front} /></clipPath><clipPath id={`${id}-of`}><path d={shape} clipRule="evenodd" /></clipPath></defs>
      <path d={shape} fill="none" stroke="#fff" strokeWidth={3} strokeLinejoin="round" opacity={0.9} clipPath={p < 1 ? `url(#${id}-in)` : undefined} />
      {p < 1 ? <g clipPath={`url(#${id}-of)`}>
        <path d={front} fill="none" stroke="#fff" strokeWidth={30} opacity={0.3 * Math.min(1, (1 - p) * 6)} />
        <path d={front} fill="none" stroke="#fff" strokeWidth={10} opacity={0.9 * Math.min(1, (1 - p) * 6)} />
      </g> : null}
    </svg>
  </div>;
};

/** Eyes and a mouth on a territory: the country itself is angry or shocked. A joke, two or three seconds. */
export const Face: React.FC<{el: Of<'face'>; c: Ctx; k: number; tilt: number}> = ({el, c, k, tilt}) => {
  const q = c.at(el.center), p = pop(c.frame, c.from, c.to, c.fps), t = (c.frame - c.from) / c.fps, w = (el.width ?? 420) * k;
  if (!q.visible) return null;
  const angry = el.mood === 'angry', blink = t % 1.9 > 1.78 ? 0.12 : 1, look = Math.sin(t * (angry ? 2.2 : 3.4)) * (angry ? 10 : 16);
  const jaw = angry ? 0.72 + 0.28 * Math.sin(t * 9) : 1;
  return <svg viewBox="-200 -130 400 260" width={w} height={w * 0.65} style={{position: 'absolute', left: q.x, top: q.y, overflow: 'visible', opacity: p.opacity, transform: `translate(-50%,-50%) rotate(${tilt}deg) scale(${p.scale})`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,.45))'}}>
    {[-78, 78].map((x) => <g key={x} transform={`translate(${x} -38) scale(1 ${blink})`}>
      <ellipse rx={angry ? 50 : 56} ry={angry ? 46 : 64} fill="#fff" stroke={C.ink} strokeWidth={8} /><circle cx={look} cy={angry ? 8 : 4} r={angry ? 21 : 17} fill={C.ink} /><circle cx={look - 6} cy={-2} r={6} fill="#fff" />
    </g>)}
    {angry ? <>
      <path d="M-142 -104L-26 -58M142 -104L26 -58" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
      <g transform={`translate(0 66) scale(1 ${jaw})`}><path d="M-92 -14Q0 22 92 -14Q74 66 0 66Q-74 66 -92 -14Z" fill="#7d0f12" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-74 -5L-56 26L-38 5M38 5L56 26L74 -5M-14 9L0 34L14 9" fill="#fff" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" /></g>
    </> : <><path d="M-128 -124Q-84 -152 -40 -128M128 -124Q84 -152 40 -128" fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" /><ellipse cy={76} rx={26} ry={34 + 4 * Math.sin(t * 7)} fill={C.ink} /></>}
  </svg>;
};

/** Real flags drop onto one place and pile up, each with the name of its empire. The first item lies at the bottom. */
export const Pile: React.FC<{el: Of<'pile'>; c: Ctx; end?: number}> = ({el, c, end}) => {
  const q = c.at(el.center), s = c.fps / 60, row = el.size ?? 112, gap = (el.every ?? 0.3) * c.fps, x = Math.min(SAFE.right - 330, Math.max(SAFE.left + 330, q.x));
  if (!q.visible) return null;
  const out = end === undefined ? 1 : leaving(c.frame, end, c.fps);
  return <div style={{position: 'absolute', inset: 0, opacity: out}}>
    {el.items.map((item, i) => {
      const at = c.from + i * gap, p = ramp(c.frame, at, 24 * s, 'snap');
      if (c.frame < at) return null;
      // Every landing pushes the pile down a little.
      const press = el.items.slice(i + 1).reduce((sum, _, j) => { const t = (c.frame - (c.from + (i + 1 + j) * gap) - 15 * s) / (12 * s); return sum + (t > 0 && t < 1 ? Math.sin(t * Math.PI) * 7 : 0); }, 0);
      return <div key={item.iso2} style={{position: 'absolute', left: x, top: q.y - 70 - i * row + press - (1 - p) * 420, opacity: ramp(c.frame, at, 9 * s, 'soft'), transform: `translate(-50%,-100%) rotate(${[-1.6, 1.3, -0.8, 1.7, -1.2][i % 5] * p}deg)`, display: 'flex', alignItems: 'center', gap: 24, width: 640}}>
        <div style={{width: 210, display: 'flex', justifyContent: 'flex-end', flex: 'none'}}><Img src={staticFile(`flags/${item.iso2}.svg`)} style={{height: row * 0.84, display: 'block', outline: '4px solid #fff', boxShadow: '0 12px 20px rgba(0,0,0,.5)'}} /></div>
        <div style={mapText(row * 0.62)}><Letters text={item.text} frame={c.frame} from={at + 8 * s} s={s} /></div>
      </div>;
    })}
  </div>;
};

/** The finished map picture breaks: strips slip sideways with split colours, then the squares let go one by one and fall, and only the dark table is left. */
export const Crash: React.FC<{el: Of<'crash'>; c: Ctx}> = ({el, c: {frame, fps, from}}) => {
  const canvas = useRef<HTMLCanvasElement>(null), map = useMapCanvas();
  // Tells React when the map of this frame is finished; without it the picture of an older frame would be copied.
  useProject();
  const t = (frame - from) / fps, hold = 0.42, cols = 9, rows = 16;
  // No dependency list: the map picture changes without React knowing.
  useLayoutEffect(() => {
    const g = canvas.current!.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    if (!map) return;
    const d = map.width / W;
    g.scale(d, d);
    g.fillStyle = '#081a2e';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.07)';
    g.lineWidth = 2;
    for (let x = 0; x <= W; x += W / cols) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y <= H; y += H / rows) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // Five steps a second and pale tints: a faster red and blue flicker can harm viewers with photosensitive epilepsy.
    const strength = Math.min(1, t / 0.12), step = Math.floor(t * 5), wide = W / cols, high = H / rows;
    const slip = (row: number) => (random(`slip${step}-${row}`) < 0.45 ? (random(`far${step}-${row}`) - 0.5) * 190 * strength : 0) * Math.max(0, 1 - Math.max(0, t - hold) / 0.5);
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      // Squares near the top hold on longest, so the picture drains downwards.
      const late = t - hold - random(`go${r}-${k}`) * 0.55 - (1 - r / rows) * 0.45, fall = Math.max(0, late), y = r * high + 1500 * fall * fall, x = k * wide + slip(r) + (random(`side${r}-${k}`) - 0.5) * 260 * fall;
      if (y > H + 200) continue;
      g.save();
      g.translate(x + wide / 2, y + high / 2);
      g.rotate((random(`turn${r}-${k}`) - 0.5) * 3.2 * fall);
      g.fillStyle = '#1d4c86';
      const pad = fall > 0 ? -1 : 0.6;
      g.fillRect(-wide / 2 - pad, -high / 2 - pad, wide + 2 * pad, high + 2 * pad);
      g.drawImage(map, k * wide * d, r * high * d, wide * d, high * d, -wide / 2 - pad, -high / 2 - pad, wide + 2 * pad, high + 2 * pad);
      if (Math.abs(slip(r)) > 8) {
        g.globalCompositeOperation = 'screen';
        g.globalAlpha = 0.26;
        g.fillStyle = slip(r) > 0 ? '#e62e2d' : '#00b7ff';
        g.fillRect(-wide / 2, -high / 2, wide, high);
      }
      g.restore();
    }
  });
  const s = fps / 60;
  return <>
    <canvas ref={canvas} width={map?.width ?? W} height={map?.height ?? H} style={{position: 'absolute', inset: 0, width: W, height: H}} />
    {el.text ? <div style={{...mapText(el.size ?? 124), position: 'absolute', left: SAFE.cx, top: 760, transform: 'translate(-50%,-50%)'}}><Letters text={el.text} frame={frame} from={from + (hold + 0.12) * fps} s={s} />
      {el.sub ? <div style={{fontSize: '0.44em', marginTop: 14, textAlign: 'center'}}><Letters text={el.sub} frame={frame} from={from + (hold + 0.5) * fps} s={s} /></div> : null}</div> : null}
  </>;
};
