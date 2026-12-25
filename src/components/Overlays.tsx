import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useAreas, useProject} from '../core/MapStage.tsx';
import {distanceKm, greatCircle, slice, splitAnchors} from '../core/geo.ts';
import {leaving, cameraAt, pop, ramp, restZoom} from '../core/motion.ts';
import {C, FONT, H, MAP_FONT, SAFE, SERIF, W, textShadow} from '../core/theme.ts';
import {COUNT_FRAMES_60, type TElement, type Timeline} from '../core/timeline.ts';
import type {LngLat, VideoConfig} from '../core/types.ts';
import {Board, Bubble, FlagBuddy, Footage, Icons, Laser, Ring, Swap, Swarm, Weather, Page} from './Techniques.tsx';
import {Crowd, Smoke, Stack} from './Crowd.tsx';
import {Eruption} from './Eruption.tsx';
import {Breakaway} from './Breakaway.tsx';
import {Monument, Wall} from './Monument.tsx';
import {Profile} from './Profile.tsx';
import {Bridge, Flows, Gather, Light, Network, PhotoPin, Quake, Reach, Spec, Sum, Travel} from './Explain.tsx';
import {Letters, halo, mapText} from './Lettering.tsx';
import {Depth, Film, Scene} from './Stages.tsx';
import {custom} from './custom.tsx';

const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
/** Keeps anything readable out of the Shorts interface. */
const clampX = (x: number, half = 0) => Math.min(SAFE.right - half, Math.max(SAFE.left + half, x));
const clampY = (y: number) => Math.min(SAFE.bottom, Math.max(SAFE.top, y));
const Svg: React.FC<{children: React.ReactNode; opacity?: number}> = ({children, opacity}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity, overflow: 'visible'}}>{children}</svg>
);

const One: React.FC<{t: TElement; accent: string; video: VideoConfig; timeline: Timeline}> = ({t: {id, el, from, to, page, cues, full}, accent, video, timeline}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const project = useProject();
  const areas = useAreas();
  if (frame < from || frame >= to) return null;
  const s = fps / 60;
  // Fades begin before `to`, so for those that stay it lies beyond the end.
  const p = pop(frame, from, to >= timeline.frames ? to + 2 * fps : to, fps);
  const popStyle = {opacity: p.opacity, transform: `translate(-50%,-50%) scale(${p.scale})`};
  // What stays to the last frame of the video stays whole, so the ending is a clean picture.
  const end = to >= timeline.frames ? undefined : to;
  const out = end === undefined ? 1 : leaving(frame, to, fps);
  const at = (c: LngLat) => project(c);

  /** Lettering belongs to the map: it grows, shrinks and tilts with the camera. */
  const onMap = () => {
    const pose = cameraAt(frame, video, timeline), k = 2 ** (pose.zoom - restZoom(from, video, timeline));
    return {k: Math.min(6, Math.max(0.35, k)), tilt: Math.max(-9, Math.min(9, -pose.bearing))};
  };
  const c = {frame, fps, from, to: end === undefined ? to + 2 * fps : to, at};
  /** Pixels per degree of longitude where the camera rests. */
  const restScale = () => (512 * 2 ** restZoom(from, video, timeline)) / 360;
  switch (el.type) {
    case 'swarm': return <Swarm el={el} c={c} />;
    case 'icons': return <Icons el={el} c={c} />;
    case 'laser': return <Laser el={el} c={c} />;
    case 'footage': return el.shape === 'pin' ? <PhotoPin el={el} c={c} /> : <Footage el={el} c={c} />;
    case 'reach': return <Reach el={el} c={c} {...onMap()} end={end} />;
    case 'eruption': return <Eruption el={el} c={c} />;
    case 'breakaway': return <Breakaway el={el} c={c} end={end} />;
    case 'monument': return <Monument el={el} c={c} end={end} cues={cues!} restScale={restScale()} />;
    case 'wall': return <Wall el={el} c={c} end={end} restScale={restScale()} />;
    case 'quake': return <Quake el={el} c={c} />;
    case 'flows': return <Flows el={el} c={c} />;
    case 'light': return <Light el={el} c={c} {...onMap()} />;
    case 'travel': return <Travel el={el} c={c} {...onMap()} />;
    case 'network': return <Network el={el} c={c} {...onMap()} link={cues!.link} />;
    case 'gather': return <Gather el={el} c={c} {...onMap()} end={end} />;
    case 'sum': return <Sum el={el} c={c} {...onMap()} />;
    case 'spec': return <Spec el={el} c={c} end={end} />;
    case 'bridge': return <Bridge el={el} c={c} fall={cues!.collapse} />;
    case 'scene': return <Scene el={el} c={c} cues={cues!} />;
    case 'depth': return <Depth el={el} c={c} cues={cues!} />;
    case 'film': return <Film el={el} c={c} full={full!} />;
    case 'flagBuddy': return <FlagBuddy el={el} c={c} />;
    case 'weather': {
      if (!el.center || !el.radius || (el.kind !== 'snow' && el.kind !== 'rain')) return <Weather el={el} c={c} />;
      // Snow or rain over one place only.
      const q = at(el.center), mask = `radial-gradient(circle ${el.radius}px at ${q.x}px ${q.y}px, #000 55%, transparent 100%)`;
      return <div style={{position: 'absolute', inset: 0, maskImage: mask, WebkitMaskImage: mask}}><Weather el={el} c={c} /></div>;
    }
    case 'ring': return <Ring el={el} c={c} {...onMap()} />;
    case 'crowd': return <>
      <Crowd el={el} c={c} id={id} area={el.area ? areas[el.area] : undefined} cues={{mark: cues!.mark, fly: cues!.fly}} />
      {el.text ? <div style={abs(SAFE.cx, (el.y ?? 480) - 110, {...mapText(76), transform: 'translate(-50%,-50%) rotate(-3deg)'})}><Letters text={el.text} frame={frame} from={from + 10 * s} s={s} to={cues!.fly < to ? cues!.fly + 18 * s : end} /></div> : null}
    </>;
    case 'stack': return <Stack el={el} c={c} label={<>
      <div style={{...mapText(84), color: C.yellowHot}}><Letters text={el.text} frame={frame} from={from + 22 * s} s={s} /></div>
      {el.sub ? <div style={mapText(48)}><Letters text={el.sub} frame={frame} from={from + 40 * s} s={s} /></div> : null}
    </>} />;
    case 'profile': return <Profile el={el} c={c} label={<>
      <div style={{...mapText(92), color: C.yellowHot}}><Letters text={el.text} frame={frame} from={from + 56 * s} s={s} /></div>
      {el.sub ? <div style={mapText(50)}><Letters text={el.sub} frame={frame} from={from + 72 * s} s={s} /></div> : null}
    </>} />;
    case 'smoke': return <Smoke el={el} c={c} full={full!} />;
    case 'page': return <Page el={el} c={c} cues={page!} />;
    case 'board': return <Board c={c} />;
    case 'bubble': return <Bubble el={el} c={c} />;
    case 'swap': return <Swap el={el} c={c} />;
    case 'split': {
      const [a, b] = splitAnchors(el, areas[el.area]).map(at), v = ramp(frame, from + 14 * s, 36 * s), cols = el.colors ?? [C.cyan, C.focus];
      return <>{[a, b].map((q, i) => <div key={i} style={abs(q.x, q.y, {transform: 'translate(-50%,-50%)', opacity: v * out, textAlign: 'center'})}>
        <div style={{...mapText(96), fontWeight: 900, fontVariantNumeric: 'tabular-nums'}}>{Math.round(el.percents[i] * v)}%</div>
        {el.labels ? <div style={mapText(44)}>{el.labels[i]}</div> : null}
      </div>)}</>;
    }
    case 'label': {
      const q = at(el.center);
      if (!q.visible) return null;
      const {k, tilt} = onMap(), size = el.size ?? 76, swapAt = from + (el.swap?.after ?? 0) * fps;
      const strike = el.swap ? ramp(frame, swapAt, 14 * s) : 0, swapped = el.swap && frame > swapAt + 34 * s;
      const [head, tail] = el.swap ? el.text.split(el.swap.word) : [el.text, ''];
      return <div style={abs(q.x + (el.dx ?? 0) * k, q.y + (el.dy ?? 0) * k, {...mapText(size), textAlign: 'center', opacity: el.plate || el.swap ? out : 1, transform: `translate(-50%,-50%) rotate(${tilt}deg) scale(${k})`,
        ...(el.color ? {color: el.color} : {}), ...(el.italic ? {fontStyle: 'italic', fontWeight: 700} : {}),
        ...(el.glow && !el.text.includes('**') ? {textShadow: `0 0 26px ${el.glow}, 0 0 60px ${el.glow}, 0 3px 8px rgba(0,0,0,.45)`} : {}),
        ...(el.plate ? {background: el.plate, padding: '6px 20px 9px', boxShadow: '7px 9px 0 rgba(0,0,0,.32)', textShadow: '0 2px 5px rgba(0,0,0,.35)', clipPath: `inset(-20px ${100 - 102 * ramp(frame, from, 16 * s)}% -20px -20px)`} : {})})}>
        <Letters text={head} frame={frame} from={from} s={s} to={el.swap ? undefined : end} glow={el.glow} />
        {el.swap ? swapped ? <span style={{color: C.yellowHot}}><Letters text={el.swap.to} frame={frame} from={swapAt + 34 * s} s={s} /></span>
          : <span style={{position: 'relative', display: 'inline-block', opacity: 1 - 0.35 * strike}}><Letters text={el.swap.word} frame={frame} from={from + head.length * 2.1 * s} s={s} />
              <span style={{position: 'absolute', left: '-6%', top: '50%', height: '0.13em', width: `${112 * strike}%`, background: C.danger, boxShadow: `0 0 14px ${C.danger}`}} /></span> : null}
        {tail}{el.sub ? <div style={{fontSize: '0.5em', marginTop: 4}}><Letters text={el.sub} frame={frame} from={from + 12 * s} s={s} to={end} /></div> : null}
      </div>;
    }
    case 'pin': {
      const q = at(el.center);
      if (!q.visible) return null;
      const color = el.color ?? C.yellow, dir = el.side === 'left' ? -1 : 1, stem = ramp(frame, from + 5 * s, 14 * s);
      const card = pop(frame, from + 14 * s, to, fps);
      const [tx, ty] = [q.x + dir * 58, q.y - 90];
      return <>
        <Svg opacity={out}>
          <line x1={q.x} y1={q.y} x2={q.x + dir * 58 * stem} y2={q.y - 90 * stem} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
          <circle cx={q.x} cy={q.y} r={9 * p.scale} fill={color} stroke="#fff" strokeWidth={3} style={{filter: `drop-shadow(0 0 12px ${color})`}} />
        </Svg>
        <div style={abs(tx, ty, {...mapText(66), textAlign: dir > 0 ? 'left' : 'right', opacity: card.opacity, transformOrigin: dir > 0 ? '0% 100%' : '100% 100%',
          transform: `translate(${dir > 0 ? '-14px' : 'calc(-100% + 14px)'},-108%) scale(${card.scale})`})}>
          {el.text}{el.sub ? <div style={{...mapText(38), color, marginTop: 6}}>{el.sub}</div> : null}
        </div>
      </>;
    }
    case 'callout': {
      const q = at(el.center);
      if (!q.visible) return null;
      const {k: grow, tilt} = onMap(), size = (el.size ?? 88) * grow, dx = (el.dx ?? 40) * grow, dy = (el.dy ?? -300) * grow;
      // During a pull-back the name may start outside the frame and rush in; at rest it stays in the safe area.
      const settled = Math.abs(grow - 1) < 0.25, lx = settled ? clampX(q.x + dx, 210) : q.x + dx, ly = settled ? clampY(q.y + dy) : q.y + dy, k = ramp(frame, from + 8 * s, 26 * s);
      // Tapered body: thin at the name, thick at the head, ending just short of the place.
      const P0 = [lx - 90, ly + size * (el.sub ? 1.05 : 0.62)], P2 = [q.x - 4, q.y - 14], bend = el.bend ?? -110;
      const L = Math.hypot(P2[0] - P0[0], P2[1] - P0[1]) || 1;
      const P1 = [(P0[0] + P2[0]) / 2 + ((P2[1] - P0[1]) / L) * bend, (P0[1] + P2[1]) / 2 - ((P2[0] - P0[0]) / L) * bend];
      const pt = (t: number) => [0, 1].map((i) => (1 - t) ** 2 * P0[i] + 2 * (1 - t) * t * P1[i] + t * t * P2[i]);
      const tan = (t: number) => { const d = [0, 1].map((i) => 2 * (1 - t) * (P1[i] - P0[i]) + 2 * t * (P2[i] - P1[i])), m = Math.hypot(d[0], d[1]) || 1; return [d[0] / m, d[1] / m]; };
      const side = (sign: number) => Array.from({length: 25}, (_, i) => {
        const t = (i / 24) * k * 0.9, [x, y] = pt(t), [tx, ty] = tan(t), w = (3 + 7 * (i / 24)) * sign;
        return `${x - ty * w} ${y + tx * w}`;
      });
      const [hx, hy] = pt(k * 0.9), [ux, uy] = tan(k * 0.9);
      return <>
        <Svg opacity={out}><g fill="#fff" style={{filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.55))'}} opacity={Math.min(1, k * 6)}>
          <path d={`M${side(1).join('L')}L${side(-1).reverse().join('L')}Z`} strokeLinejoin="round" />
          <path d="M34 0L-8 -21L0 0L-8 21Z" stroke="#fff" strokeWidth={5} strokeLinejoin="round" transform={`translate(${hx} ${hy}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})`} />
        </g></Svg>
        <div style={abs(lx, ly, {...mapText(size), textAlign: 'center', ...(el.color ? {color: el.color} : {}), ...(el.italic ? {fontStyle: 'italic', fontWeight: 700} : {}), transform: `translate(-50%,-50%) rotate(${tilt}deg)`})}>
          <Letters text={el.text} frame={frame} from={from} s={s} to={end} />{el.sub ? <div style={{fontSize: '0.5em'}}><Letters text={el.sub} frame={frame} from={from + 12 * s} s={s} to={end} /></div> : null}
        </div>
      </>;
    }
    case 'radar': {
      const q = at(el.center);
      if (!q.visible) return null;
      const color = el.color ?? C.danger;
      return <Svg opacity={out}>{[0, 1, 2].map((i) => {
        const c = ((frame - from) / (55 * s) - i / 3);
        if (c < 0) return null;
        const k = c % 1;
        return <circle key={i} cx={q.x} cy={q.y} r={34 * (1 + 1.8 * k)} fill="none" stroke={color} strokeWidth={3} opacity={0.85 * (1 - k)} />;
      })}</Svg>;
    }
    case 'measure': {
      // A thick white double arrow lying on the map, the number in yellow along it: one unit on each side.
      const a = at(el.from), b = at(el.to), color = el.color ?? C.yellowHot, d = ramp(frame, from, 28 * s);
      const [mx, my] = [(a.x + b.x) / 2, (a.y + b.y) / 2], half = (Math.hypot(b.x - a.x, b.y - a.y) / 2) * d;
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, upright = angle > 90 ? angle - 180 : angle < -90 ? angle + 180 : angle;
      const km = distanceKm(el.from, el.to), n = (v: number) => (v < 10 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US'));
      const [first, second] = el.text ? el.text.split(/ \/ /) : [`${n(km)} km`, `${n(km * 0.621371)} mi`];
      const size = el.size ?? 62, head = Math.min(34, half);
      return <>
        <Svg opacity={out}><g transform={`translate(${mx} ${my}) rotate(${angle})`} fill="#fff" stroke="#fff" strokeLinejoin="round" style={{filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.5))'}}>
          <line x1={-half + head} x2={half - head} strokeWidth={11} />
          {[1, -1].map((k) => <path key={k} d={`M${k * half} 0L${k * (half - head)} ${-head * 0.62}L${k * (half - head)} ${head * 0.62}Z`} strokeWidth={3} />)}
        </g></Svg>
        {[first, second].map((text, i) => text ? <div key={i} style={abs(mx, my, {...mapText(size * (i ? 0.8 : 1)), color, opacity: out,
          transform: `translate(-50%,-50%) rotate(${upright}deg) translateY(${(i ? 0.86 : -0.86) * size}px)`})}>
          <Letters text={text} frame={frame} from={from + (12 + i * 8) * s} s={s} />
        </div> : null)}
      </>;
    }
    case 'sticker': {
      const q = el.center ? at(el.center) : {x: el.x ?? SAFE.cx, y: el.y ?? H * 0.4, visible: true};
      if (!q.visible) return null;
      // Library figures have their own dark outline and no white border; photos cut out by hand keep one.
      const line = el.src.startsWith('library/') ? [] : [[5, 0], [-5, 0], [0, 5], [0, -5]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fff)`);
      const hot = el.heat === undefined ? 0 : ramp(frame, cues!.heat, 0.8 * fps, 'soft');
      const near = el.enter === 'rise' || el.enter === 'past' ? 1 - ramp(frame, from, (el.enter === 'rise' ? 34 : 42) * s) : 0;
      const enter = el.enter === 'rise' ? `translate(-50%,calc(-50% + ${near * 1500}px)) rotate(${near * 7}deg)` : el.enter === 'past' ? `translate(-50%,-50%) scale(${1 + near * 7}) rotate(${near * 14}deg)` : null;
      return <Img src={staticFile(`stickers/${el.src}`)} style={abs(q.x, q.y, {...popStyle, width: el.width, opacity: enter ? out * ramp(frame, from, 5 * s, 'linear') : popStyle.opacity,
        transform: enter ?? `${popStyle.transform} rotate(${-6 * (1 - ramp(frame, from, 18 * s))}deg)`, filter: `${near > 0.04 ? `blur(${near * 7}px) ` : ''}${line.join(' ')} ${hot ? `brightness(${1 - 0.24 * hot}) sepia(${hot}) saturate(${1 + 3.4 * hot}) hue-rotate(${-20 * hot}deg) drop-shadow(0 0 ${26 * hot}px rgba(255,110,20,${0.9 * hot}))` : 'drop-shadow(0 8px 18px rgba(0,0,0,.45))'}`})} />;
    }
    case 'counter': {
      const start = el.from ?? 0;
      const k = 1 - (1 - ramp(frame, from, COUNT_FRAMES_60 * s, 'linear')) ** 4;
      const v = (start + (el.value - start) * k).toLocaleString('en-US', {minimumFractionDigits: el.decimals ?? 0, maximumFractionDigits: el.decimals ?? 0});
      const color = el.color ?? C.yellowHot, q = el.center ? at(el.center) : null;
      return <div style={abs(q ? q.x + (el.dx ?? 0) : (el.x ?? SAFE.cx), q ? q.y + (el.dy ?? 0) : (el.y ?? 400), {...popStyle, textAlign: 'center', whiteSpace: 'nowrap'})}>
        <div style={{font: `900 132px/1 ${MAP_FONT}`, fontVariantNumeric: 'tabular-nums', letterSpacing: -2, color, textShadow: '3px 5px 4px rgba(0,0,0,.7), 0 0 30px rgba(0,0,0,.3)'}}>
          {el.prefix}{v}<span style={{fontSize: 84, letterSpacing: 0, color: el.suffix === '%' ? undefined : '#fff'}}>{el.suffix}</span>
        </div>
        {el.caption ? <div style={{...mapText(54)}}><Letters text={el.caption} frame={frame} from={from + 14 * s} s={s} /></div> : null}
      </div>;
    }
    case 'hook': {
      const parts = el.text.split('\n');
      return <div style={abs(SAFE.cx, el.y ?? 380, {transform: 'translate(-50%,-50%)', width: 866, textAlign: 'center', opacity: out, font: `900 100px/1.02 ${MAP_FONT}`, letterSpacing: -2,
        color: '#fff', textShadow: '3px 5px 4px rgba(0,0,0,.75), 0 0 34px rgba(0,0,0,.45)', textTransform: 'uppercase'})}>
        {parts.map((line, i) => {
          const r = ramp(frame, from + i * 7 * s, 16 * s);
          // Frame 0 must already show the hook: it is also the thumbnail.
          const first = from === 0 && i === 0;
          return <div key={i} style={{opacity: first ? 1 : r, transform: first ? undefined : `translateY(${(1 - r) * 40}px)`, color: i === parts.length - 1 && parts.length > 1 ? (el.accent ?? C.yellow) : '#fff'}}>{line}</div>;
        })}
      </div>;
    }
    case 'year': {
      const w = ramp(frame, from, 26 * s);
      return <div style={abs(SAFE.cx, el.y ?? 340, {transform: 'translate(-50%,-50%)', opacity: w * out, textAlign: 'center', whiteSpace: 'nowrap', font: `800 72px ${SERIF}`, color: C.cream, textShadow})}>
        {el.text}<div style={{height: 2, marginTop: 8, background: C.cream, boxShadow: `0 0 12px ${C.cream}`, transform: `scaleX(${w})`}} />
      </div>;
    }
    case 'x': {
      const q = at(el.center), r = 70, a = ramp(frame, from, 9 * s), b = ramp(frame, from + 7 * s, 9 * s);
      if (!q.visible) return null;
      return <Svg opacity={out}><g stroke={C.danger} strokeWidth={26} strokeLinecap="round" style={{filter: `drop-shadow(0 0 18px ${C.danger})`}}>
        <line x1={q.x - r} y1={q.y - r} x2={q.x - r + 2 * r * a} y2={q.y - r + 2 * r * a} />
        {b > 0 ? <line x1={q.x + r} y1={q.y - r} x2={q.x + r - 2 * r * b} y2={q.y - r + 2 * r * b} /> : null}
      </g></Svg>;
    }
    case 'route': {
      // The line itself lives on the map; this is its glowing tip or arrowhead.
      const k = ramp(frame, from, (el.draw ?? 0.6) * fps);
      const line = slice(greatCircle(el.points), 0, k);
      const tip = at(line.at(-1) as LngLat), back = at(line.at(-2) as LngLat);
      if (!tip.visible) return null;
      const color = el.color ?? C.yellow;
      return <Svg opacity={out}>{el.arrow
        ? <path d="M12 0L-16 -15L-16 15Z" fill={color} transform={`translate(${tip.x} ${tip.y}) rotate(${(Math.atan2(tip.y - back.y, tip.x - back.x) * 180) / Math.PI})`} />
        : <circle cx={tip.x} cy={tip.y} r={8} fill="#fff" style={{filter: `drop-shadow(0 0 10px ${color}) drop-shadow(0 0 20px ${color})`}} />}</Svg>;
    }
    case 'card': {
      const Component = custom[el.component];
      if (!Component) throw new Error(`Unknown card component "${el.component}". Register it in src/components/custom.tsx`);
      const w = ramp(frame, from, 16 * s), marks = (el.marks ?? []).map((_, i) => cues![`mark${i}`] - from);
      if (el.full) return <div style={abs(0, 0, {width: W, height: H, opacity: ramp(frame, from, 30 * s, 'glide') * out})}><Component frame={frame - from} fps={fps} marks={marks} /></div>;
      return <div style={abs(SAFE.left + 10, el.y ?? 700, {width: 846, height: el.height ?? 560, borderRadius: 16, overflow: 'hidden', background: 'rgba(9,15,22,.88)', border: '1px solid rgba(255,255,255,.28)',
        boxShadow: '0 18px 50px rgba(0,0,0,.55)', opacity: w * out, transform: `translateY(${(1 - w) * 90}px)`})}>
        {el.title ? <div style={{padding: '22px 28px 0', font: `800 36px ${FONT}`, color: '#fff'}}>{el.title}</div> : null}
        <Component frame={frame - from} fps={fps} marks={marks} />
      </div>;
    }
    default:
      return null;
  }
};

/** Full-screen stages can slide. Whatever stands on one moves with it. */
export const STAGES = ['board', 'page', 'profile', 'depth', 'scene', 'footage'];
const isStage = ({el}: TElement) => STAGES.includes(el.type) && (el.type !== 'footage' || el.shape === 'full');
/** Scene changes lie above everything. */
const covers = ({el}: TElement) => el.type === 'smoke' || el.type === 'film';
const slideOf = (t: TElement) => ('slide' in t.el ? t.el.slide : undefined);
const SLIDE = 40; // frames at 60 fps
/** Sideways offset of a sliding stage and the last frame it is needed. */
const slideAt = (stage: TElement, all: TElement[], frame: number, s: number, frames: number) => {
  const dir = slideOf(stage) === 'left' ? -1 : 1, next = all.find((t) => t !== stage && isStage(t) && slideOf(t) && Math.abs(t.from - stage.to) <= 3);
  const last = stage.to >= frames;
  const away = next || last ? 0 : ramp(frame, stage.to - SLIDE * s, SLIDE * s, 'glide');
  return {x: ((1 - ramp(frame, stage.from, SLIDE * s, 'glide')) - away) * dir * 1100, until: next ? stage.to + SLIDE * s : stage.to};
};
/** How far out of focus the map is, in pixels. */
export const blurAt = (frame: number, elements: TElement[], fps: number) => Math.max(0, ...elements.map(({el, from, to}) =>
  (el.type === 'blur' ? (el.strength ?? 14) * ramp(frame, from, fps * 0.5, 'soft') * leaving(frame, to, fps, 0.45) : 0)));

export const Overlays: React.FC<{elements: TElement[]; accent: string; video: VideoConfig; timeline: Timeline}> = ({elements, ...rest}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), s = fps / 60, frames = rest.timeline.frames;
  const stages = elements.filter((t) => isStage(t) && slideOf(t)), soft = blurAt(frame, elements, fps), sharpFrom = Math.max(-1, ...elements.filter((t) => t.el.type === 'blur' && t.from <= frame && frame < t.to).map((t) => t.from));
  const order = [...elements].sort((a, b) => Number(covers(a)) - Number(covers(b)));
  return <>{order.map((t) => {
    const stage = stages.find((x) => x === t) ?? stages.find((x) => t.from >= x.from && t.to <= x.to && elements.indexOf(t) > elements.indexOf(x) && !isStage(t) && !covers(t));
    let el = <One key={t.id} t={t} {...rest} />;
    if (stage) {
      const {x, until} = slideAt(stage, elements, frame, s, frames);
      if (frame < stage.from || frame >= until) return null;
      // The slide replaces the usual fade, so the stage is shown as if it had been there for a second.
      const shown: TElement = {...t, from: t === stage ? t.from - fps : t.from, to: t.to === stage.to ? t.to + 2 * fps : t.to};
      el = <div key={t.id} style={{position: 'absolute', inset: 0, transform: x ? `translateX(${x}px)` : undefined, boxShadow: t === stage && x ? '0 0 0 8px #fff, 0 0 60px rgba(0,0,0,.6)' : undefined}}><One t={shown} {...rest} /></div>;
    }
    return soft > 0.3 && t.from < sharpFrom && !covers(t) ? <div key={t.id} style={{position: 'absolute', inset: 0, filter: `blur(${soft}px)`}}>{el}</div> : el;
  })}</>;
};

/** Damped impact shake: an offset for the whole picture, and just enough zoom to keep its edges out of sight. Both grow and fade, so nothing snaps. */
export const shakeAt = (frame: number, elements: TElement[], fps: number) => {
  let x = 0, y = 0, zoom = 1;
  for (const {el, from} of elements) {
    const t = ((frame - from) * 60) / fps;
    if (el.type !== 'shake' || t < 0 || t > 16) continue;
    const a = (el.strength ?? 9) * (1 - t / 16) ** 2 * Math.min(1, t / 3);
    zoom += (2.6 * a) / Math.min(W, H);
    x += Math.sin(t * 2.1) * a;
    y += Math.cos(t * 1.7) * a;
  }
  return {x, y, zoom};
};
