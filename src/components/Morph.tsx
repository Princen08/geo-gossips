import React, {useEffect, useState} from 'react';
import {Img, cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {MultiPolygon} from 'geojson';
import {useAreas} from '../core/MapStage.tsx';
import {boxOf, centroid, groupParts, mercY} from '../core/geo.ts';
import {leaving, pop, ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, LngLat, MorphAct} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

type Pt = [number, number];
type Of<T extends Element['type']> = Extract<Element, {type: T}>;
const N = 260;

/** `n` points at equal distances along a closed ring. */
const even = (ring: Pt[], n: number): Pt[] => {
  const r = [...ring, ring[0]], cum = [0];
  for (let i = 1; i < r.length; i++) cum.push(cum[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]));
  let j = 1;
  return Array.from({length: n}, (_, i) => {
    const d = (i / n) * cum[cum.length - 1];
    while (j < r.length - 1 && cum[j] < d) j++;
    const t = (d - cum[j - 1]) / (cum[j] - cum[j - 1] || 1);
    return [r[j - 1][0] + (r[j][0] - r[j - 1][0]) * t, r[j - 1][1] + (r[j][1] - r[j - 1][1]) * t];
  });
};
const area2 = (r: Pt[]) => r.reduce((a, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return a + x * v - u * y; }, 0);

type Shape = {outline: Pt[]; ratio: number};
const shapes = new Map<string, Shape>();
/** Outer edge of a cut-out, traced from its transparency: width 1, middle at 0,0. */
const trace = async (src: string): Promise<Shape> => {
  const img = new Image();
  img.src = staticFile(`stickers/${src}`);
  await img.decode();
  const w = 200, h = Math.round((w * img.naturalHeight) / img.naturalWidth), c = document.createElement('canvas');
  c.width = w + 2; c.height = h + 2;
  const g = c.getContext('2d', {willReadFrequently: true})!;
  g.drawImage(img, 1, 1, w, h);
  const data = g.getImageData(0, 0, c.width, c.height).data, on = (x: number, y: number) => x >= 0 && y >= 0 && x < c.width && y < c.height && data[(y * c.width + x) * 4 + 3] > 110;
  // Moore tracing from the first solid pixel of every body, the longest edge wins.
  const dirs: Pt[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], seen = new Set<number>();
  let best: Pt[] = [];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    if (!on(x, y) || on(x - 1, y) || seen.has(y * c.width + x)) continue;
    const ring: Pt[] = [];
    let [cx, cy] = [x, y], d = 6;
    for (let guard = 0; guard < 20000; guard++) {
      ring.push([cx, cy]);
      seen.add(cy * c.width + cx);
      let k = 0;
      for (; k < 8; k++) { const q = dirs[(d + k) % 8]; if (on(cx + q[0], cy + q[1])) break; }
      if (k === 8) break;
      d = (d + k) % 8;
      cx += dirs[d][0]; cy += dirs[d][1];
      d = (d + 6) % 8;
      if (cx === x && cy === y) break;
    }
    if (ring.length > best.length) best = ring;
  }
  return {outline: even(best, N).map(([x, y]) => [(x - 1) / w - 0.5, (y - 1) / w - h / w / 2]), ratio: h / w};
};
const useShape = (src: string) => {
  const [shape, set] = useState(shapes.get(src));
  useEffect(() => {
    if (shapes.has(src)) return set(shapes.get(src));
    const handle = delayRender(`Outline of ${src}`);
    trace(src).then((s) => { shapes.set(src, s); set(s); continueRender(handle); }, cancelRender);
    return () => continueRender(handle);
  }, [src]);
  return shape;
};
/** Like ramp, for a progress from 0 to 1: ramp itself never takes less than one frame, which here is the whole way. */
const part = (v: number, from: number, len: number, ease: Parameters<typeof ramp>[3]) => ramp(v * 1000, from * 1000, len * 1000, ease);
const mainRing = (g: MultiPolygon) => groupParts(g)[0][0][0];

const GHOST = 'grayscale(1) brightness(1.55) contrast(.9) sepia(1) hue-rotate(135deg) saturate(2.1)';
const GLOW = 'drop-shadow(0 0 10px rgba(190,255,250,.9)) drop-shadow(0 0 34px rgba(60,235,225,.75))';

/**
 * A country lifts off the map in the colours of its flag and its outline bends into a cut-out. Afterwards the figure lives on: see MorphAct.
 * The edge of the figure comes from the picture itself, so a new picture needs no other change.
 */
export const Morph: React.FC<{el: Of<'morph'>; c: Ctx; k: number; cues: Record<string, number>; end?: number}> = ({el, c, k: onMap, cues, end}) => {
  const {frame, fps, from, to, at} = c, geo = useAreas()[el.area], shape = useShape(el.src);
  if (!shape || !geo) return null;
  const ring = mainRing(geo), home = at(el.center ?? centroid(ring));
  if (!home.visible) return null;
  const k = el.fixed ? 1 : onMap, t = (frame - from) / fps, len = (el.duration ?? 1) * fps, morphs = el.enter !== 'pop';
  const m = morphs ? ramp(frame, from, len, 'glide') : 1, alive = morphs ? ramp(frame, from + len * 0.8, fps * 0.5, 'soft') : 1;
  const act = <T extends MorphAct['do']>(name: T) => {
    const i = (el.acts ?? []).findIndex((a) => a.do === name);
    return i < 0 || frame < cues[`act${i}`] ? undefined : {a: el.acts![i] as Extract<MorphAct, {do: T}>, on: cues[`act${i}`], t: (frame - cues[`act${i}`]) / fps};
  };
  const grow = act('grow'), roam = act('roam'), hop = act('hop'), flee = act('flee'), turn = act('become'), gone = act('vanish');
  const size = 1 + ((grow?.a.by ?? 1) - 1) * (grow ? ramp(frame, grow.on, (grow.a.seconds ?? 0.9) * fps, 'glide') : 0);
  const w = el.width * k * size, h = w * shape.ratio;

  // Where it is: always moving a little, flying a loop, hopping, or running away.
  let x = home.x + (el.dx ?? 0) * k * m, y = home.y + (el.dy ?? 0) * k * m + Math.sin(t * 2.6 + from) * 7 * alive, tilt = Math.sin(t * 2.1 + from) * 1.6 * alive, face = el.flip ? -1 : 1, sx = 1, sy = 1;
  if (roam) {
    const go = (roam.t * roam.t) / (roam.t + 0.35), a = (go / (roam.a.seconds ?? 3)) * 2 * Math.PI, r = roam.a.radius * k;
    x += Math.sin(a) * r; y += -Math.sin(a * 2) * r * 0.34; tilt += Math.cos(a * 2) * 6 * ramp(frame, roam.on, fps * 0.4, 'soft');
    face *= Math.max(-1, Math.min(1, Math.cos(a) * 3.2));
  }
  if (hop) {
    const each = 0.46, n = Math.floor(hop.t / each), u = (hop.t % each) / each, times = hop.a.times ?? 2;
    if (n === times) { sy = 1 - 0.16 * Math.max(0, 1 - u * 7); sx = 2 - sy; } // springs back from the last landing
    if (n < times) { const up = Math.sin(Math.PI * u); y -= up * hop.a.height * k * (1 - n * 0.3); sy = 1 + 0.1 * up - 0.16 * Math.max(0, 1 - (n ? Math.min(u, 1 - u) : 1 - u) * 7); sx = 2 - sy; tilt += Math.sin(u * 4 * Math.PI) * 7; }
  }
  if (flee) {
    const f = Math.max(0, flee.t - (flee.a.wait ?? 0)), jump = Math.sin(Math.PI * Math.min(1, f / 0.3)), run = Math.max(0, f - 0.12);
    x += flee.a.by[0] * run * run * 1.6; y += flee.a.by[1] * run * run * 1.6 - jump * 26; tilt += Math.sin(f * 26) * 6 * Math.min(1, f * 5);
    const want = Math.sign(flee.a.by[0]) || 1; face += (want - face) * ramp(f * fps, 0, fps * 0.2, 'soft');
  }
  const p = morphs ? {scale: 1, opacity: end === undefined ? 1 : leaving(frame, to, fps)} : pop(frame, from, end === undefined ? to + fps : to, fps);
  const fade = gone ? ramp(frame, gone.on, 1.1 * fps, 'soft') : 0;
  y -= fade * 70;
  const ghost = el.look === 'ghost', shadowOnly = el.look === 'shadow';
  const look = ghost ? `${GHOST} ${GLOW}` : shadowOnly ? `brightness(0) ${GLOW}` : `${fade ? `grayscale(${fade}) brightness(${1 + fade * 0.5}) blur(${fade * 9}px) ` : ''}drop-shadow(0 8px 16px rgba(0,0,0,.45))`;
  const opacity = p.opacity * (1 - fade) * (ghost ? 0.84 + 0.06 * Math.sin(t * 7) : 1);
  const box = (width: number, height: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x - width / 2, top: y - height / 2, width, height, ...extra});
  const pose = `scale(${p.scale * face * sx},${p.scale * sy}) rotate(${tilt}deg)`;
  // The feet fade away. A mask also cuts off whatever is outside its box, so the box gets room for the glow.
  const room = 130, fadeOut = `linear-gradient(#000 ${room + h * 0.74}px, transparent ${room + h * 0.99}px)`;
  const veil: React.CSSProperties = ghost ? {boxSizing: 'content-box', maxWidth: 'none', padding: room, left: x - w / 2 - room, top: y - h / 2 - room, maskImage: fadeOut, WebkitMaskImage: fadeOut} : {};
  const halo = ghost ? <div style={box(w * 1.9, w * 1.9, {opacity: opacity * m * (0.75 + 0.12 * Math.sin(t * 3.1)), background: 'radial-gradient(circle, rgba(70,240,228,.55), rgba(40,190,200,.2) 40%, transparent 68%)'})} /> : null;

  if (m < 1) {
    // The coast is matched with the edge of the figure so that no point travels further than it must.
    const land = even(ring.slice(0, -1).map((q) => { const s = at(q as LngLat); return [s.x, s.y] as Pt; }), N);
    if (Math.sign(area2(land)) !== Math.sign(area2(shape.outline))) land.reverse();
    const mid = land.reduce((a, q) => [a[0] + q[0] / N, a[1] + q[1] / N], [0, 0]), goal = shape.outline.map(([a, b]) => [a * w * face, b * w] as Pt), wide = Math.max(1, ...land.map((q) => Math.hypot(q[0] - mid[0], q[1] - mid[1]))) / (0.5 * Math.hypot(w, h));
    let start = 0, least = Infinity;
    for (let s = 0; s < N; s += 4) {
      let sum = 0;
      for (let i = 0; i < N; i += 5) { const a = land[(i + s) % N], b = goal[i]; sum += ((a[0] - mid[0]) / wide - b[0]) ** 2 + ((a[1] - mid[1]) / wide - b[1]) ** 2; }
      if (sum < least) [least, start] = [sum, s];
    }
    const rise = Math.sin(Math.PI * m) * 34 * k;
    const d = `M${goal.map((b, i) => { const a = land[(i + start) % N]; return `${(a[0] + (x + b[0] - a[0]) * m).toFixed(1)} ${(a[1] + (y + b[1] - a[1]) * m - rise).toFixed(1)}`; }).join('L')}Z`;
    // The flag lies exactly as the map drew it, then melts into the figure.
    const [west, south, east, north] = boxOf(groupParts(geo)[0].map((q) => q[0])), A = at([west, north]), B = at([east, north]), D = at([west, south]), sw = east - west, sh = mercY(north) - mercY(south);
    const [cx, cy] = centroid(ring), ar = el.iso2 ? flagRatio[el.iso2] ?? 1.5 : 1.5, fw = Math.max(sw, sh * ar), fh = fw / ar, place = (centre: number, s: number, full: number) => Math.min(0, Math.max(full - s, centre - s / 2));
    const u = 1000 / fw, fx = place(cx - west, fw, sw), fy = place(mercY(north) - mercY(cy), fh, sh), e = [(B.x - A.x) / sw, (B.y - A.y) / sw, (D.x - A.x) / sh, (D.y - A.y) / sh];
    // The flag keeps its size and proportions, so no emblem is ever stretched; the figure already waits underneath.
    const melt = part(m, 0.3, 0.66, 'soft');
    return <>
      {halo}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: 0.4 * Math.min(1, m * 5)}}><path d={d} transform="translate(8 26)" style={{filter: 'blur(14px)'}} /></svg>
      <div style={{position: 'absolute', inset: 0, clipPath: `path("${d}")`, opacity: ramp(frame, from, fps * 0.1, 'soft')}}>
        <div style={{position: 'absolute', inset: 0, background: ghost ? '#8ff5ee' : '#e9eef0', opacity: 1 - melt}} />
        <Img src={staticFile(`stickers/${el.src}`)} style={box(w, h, {top: y - h / 2 - rise, filter: ghost ? GHOST : shadowOnly ? 'brightness(0)' : undefined, transform: `scaleX(${face})`})} />
        {el.iso2 ? <Img src={staticFile(`flags/${el.iso2}.svg`)} onLoad={(q) => { const i = q.currentTarget as HTMLImageElement; if (i.naturalWidth) flagRatio[el.iso2!] = i.naturalWidth / i.naturalHeight; }} style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1000 / ar, maxWidth: 'none', transformOrigin: '0 0', opacity: 1 - melt,
          transform: `matrix(${e[0] / u},${e[1] / u},${e[2] / u},${e[3] / u},${A.x + e[0] * fx + e[2] * fy},${A.y + e[1] * fx + e[3] * fy})`}} /> : null}
      </div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={d} fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" opacity={(1 - part(m, 0.7, 0.3, 'soft')) * ramp(frame, from, fps * 0.2, 'soft')} style={{filter: `drop-shadow(0 0 12px ${ghost ? '#6ff' : '#fff'})`}} />
      </svg>
    </>;
  }
  const next = turn ? ramp(frame, turn.on, 0.85 * fps, 'glide') : 0, open = turn ? turn.a.width * k * size : 0;
  // It turns on the spot: the old picture closes to its edge, the new one opens from there. The two are never seen side by side.
  const shut = part(next, 0, 0.36, 'soft'), wide = Math.max(0, (next - 0.3) / 0.7);
  return <>
    {halo}
    {el.flies ? <Img src={staticFile(`stickers/${el.src}`)} style={box(w, h, {left: x - w / 2 + 34 * k, top: y - h / 2 + 105 * k, opacity: 0.34 * opacity * alive, transform: `${pose} scale(.82)`, filter: 'brightness(0) blur(9px)'})} /> : null}
    {next < 0.4 ? <Img src={staticFile(`stickers/${el.src}`)} style={box(w, h, {opacity: opacity * (1 - part(next, 0.3, 0.1, 'soft')), transform: shut ? `scaleX(${1 - 0.84 * shut}) ${pose}` : pose, filter: look, transformOrigin: el.acts?.some((a) => a.do === 'hop') ? '50% 100%' : undefined, ...veil})} /> : null}
    {turn && next > 0.3 ? <Img src={staticFile(`stickers/${turn.a.src}`)} style={{position: 'absolute', left: x - open / 2, bottom: H - (y + h / 2), width: open, opacity: opacity * part(next, 0.3, 0.08, 'soft'), transformOrigin: '50% 100%', transform: `scale(${(0.12 + 0.88 * wide) * face},${0.6 + 0.4 * wide}) rotate(${tilt}deg)`, filter: look}} /> : null}
  </>;
};
/** Width by height of each flag, measured when it loads. */
const flagRatio: Record<string, number> = {in: 1.5, us: 1.9, fr: 1.5, co: 1.5, cl: 1.5, nz: 2, jp: 1.5, mu: 1.5, de: 5 / 3};

/** Colour runs over a sea from one place outwards, in bands, inside its real coasts. */
export const Tide: React.FC<{el: Of<'tide'>; c: Ctx; id: string; k: number}> = ({el, c, id, k}) => {
  const {frame, fps, from, to, at} = c, geo = useAreas()[el.area], q = at(el.center), t = (frame - from) / fps, p = ramp(frame, from, (el.duration ?? 1.4) * fps, 'glide');
  const d = geo.coordinates.map((poly) => poly.map((r) => `M${r.map((g) => { const s = at(g as LngLat); return `${s.x.toFixed(1)} ${s.y.toFixed(1)}`; }).join('L')}Z`).join('')).join('');
  const reach = (el.radius ?? 1200) * k, bands = 13, colors = el.colors;
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: leaving(frame, to, fps)}}>
    <defs>
      <clipPath id={`${id}-c`}><path d={d} clipRule="evenodd" /></clipPath>
      <radialGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" cx={q.x} cy={q.y} r={reach} spreadMethod="repeat">
        {Array.from({length: bands + 1}, (_, i) => <stop key={i} offset={i / bands} stopColor={colors[i % colors.length]} />)}
      </radialGradient>
      <radialGradient id={`${id}-m`} gradientUnits="userSpaceOnUse" cx={q.x} cy={q.y} r={Math.max(1, p * reach)}><stop offset={0.6} stopColor="#fff" /><stop offset={1} stopColor="#000" /></radialGradient>
      <mask id={`${id}-k`} maskUnits="userSpaceOnUse" x={-W} y={-H} width={3 * W} height={3 * H}><rect x={-W} y={-H} width={3 * W} height={3 * H} fill={`url(#${id}-m)`} /></mask>
    </defs>
    <g clipPath={`url(#${id}-c)`}><g mask={`url(#${id}-k)`}>
      <rect x={-W} y={-H} width={3 * W} height={3 * H} fill={`url(#${id}-g)`} opacity={0.62} />
      {Array.from({length: 7}, (_, i) => { const r = ((t * 0.16 + i / 7) % 1) * reach; return <circle key={i} cx={q.x} cy={q.y} r={r} fill="none" stroke="#fff" strokeWidth={6} opacity={0.32 * Math.sin((Math.PI * r) / reach)} style={{filter: 'blur(3px)'}} />; })}
    </g></g>
  </svg>;
};

/** Loud sound: arcs run from a beak or mouth towards somebody. */
export const Shout: React.FC<{el: Of<'shout'>; c: Ctx; k: number}> = ({el, c, k}) => {
  const {frame, fps, from, to, at} = c, a = at(el.center), b = at(el.to), t = (frame - from) / fps;
  const x = a.x + (el.dx ?? 0) * k, y = a.y + (el.dy ?? 0) * k, far = Math.hypot(b.x - x, b.y - y), turn = (Math.atan2(b.y - y, b.x - x) * 180) / Math.PI;
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: leaving(frame, to, fps)}}><g transform={`translate(${x} ${y}) rotate(${turn})`} fill="none" stroke={el.color ?? '#FFF200'} strokeLinecap="round" style={{filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.6))'}}>
    {Array.from({length: 5}, (_, i) => { const u = t * 1.25 - i * 0.2; if (u <= 0) return null; const v = u % 1, r = 24 + far * v; return <path key={i} strokeWidth={13 - 5 * v} opacity={Math.sin(Math.PI * v)} d={`M${r * 0.84} ${-r * 0.54}A${r} ${r} 0 0 1 ${r * 0.84} ${r * 0.54}`} />; })}
  </g></svg>;
};
