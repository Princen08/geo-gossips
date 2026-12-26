import React, {useLayoutEffect, useMemo, useRef} from 'react';
import type {MultiPolygon, Position} from 'geojson';
import {useAreas, useFlags, useMapCanvas, useProject} from '../core/MapStage.tsx';
import {bearing, boxOf, centroid, distanceKm, groupParts, offset} from '../core/geo.ts';
import {leaving, ramp} from '../core/motion.ts';
import {H, W} from '../core/theme.ts';
import type {Element, LngLat} from '../core/types.ts';
import type {Ctx} from './Techniques.tsx';

type El = Extract<Element, {type: 'join'}>;
type Group = {/** Biggest first. */ polys: Position[][][]; home: boolean};
const prepare = (area: MultiPolygon, whole?: boolean) => {
  const size = (p: Position[][]) => { const [w, s, e, n] = boxOf([p[0]]); return (e - w) * (n - s); }, g = {coordinates: [...area.coordinates].sort((a, b) => size(b) - size(a))};
  const past = (p: Position[][]) => boxOf([p[0]])[0] > 179.9;
  // Land past the edge of the flat sheet cannot be shown at home, only once the piece flies.
  const home = {type: 'MultiPolygon' as const, coordinates: g.coordinates.filter((p) => !past(p))}, over = g.coordinates.filter(past);
  const groups: Group[] = (whole ? [home.coordinates] : groupParts(home)).map((polys) => ({polys, home: true}));
  if (over.length) groups.push({polys: over, home: false});
  const b = boxOf(g.coordinates.map((p) => p[0])), c: LngLat = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  // Distance and direction from the centre, once: these stay true wherever the copy lies.
  const polar = groups.map(({polys}) => polys.map((p) => p.map((r) => r.map((q) => [distanceKm(c, q), bearing(c, q)]))));
  return {groups, polar, c, main: centroid(groups[0].polys[0][0])};
};

/** Countries in their flags that fly together at true size and get one common halo. */
export const Join: React.FC<{el: El; c: Ctx; cues: Record<string, number>; end?: number}> = ({el, c: {frame, fps, from, to}, cues, end}) => {
  const canvas = useRef<HTMLCanvasElement>(null), project = useProject(), areas = useAreas(), flags = useFlags(), map = useMapCanvas();
  const pieces = useMemo(() => el.pieces.map((p) => prepare(areas[p.area], p.whole)), [el, areas]);
  const s = fps / 60, len = (el.duration ?? 1.3) * fps, out = end === undefined ? 1 : leaving(frame, to, fps, 0.35);

  // No dependency list: the map moves without React knowing.
  useLayoutEffect(() => {
    const g = canvas.current!.getContext('2d')!, density = g.canvas.width / W;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    g.scale(density, density);
    const shown = pieces.map((piece, i) => {
      const {to: goal, iso2, stripes} = el.pieces[i], start = el.rest ? from - 1000 : cues[`piece${i}`];
      const fly = !goal ? 0 : el.rest ? 1 : ramp(frame, cues.go + i * 3 * s, len, 'glide');
      const on = ramp(frame, start, 26 * s, 'glide');
      const here: LngLat = goal ? [piece.c[0] + (goal[0] - piece.c[0]) * fly, piece.c[1] + (goal[1] - piece.c[1]) * fly] : piece.c;
      const groups = piece.groups.map(({polys, home}, k) => {
        const shape = new Path2D(), b = [Infinity, Infinity, -Infinity, -Infinity];
        polys.forEach((p, a) => p.forEach((ring, d) => {
          ring.forEach((q, n) => {
            const [km, dir] = piece.polar[k][a][d][n], {x, y} = project(fly > 0 ? offset(here, km, dir) : (q as LngLat));
            if (n) shape.lineTo(x, y); else shape.moveTo(x, y);
            if (!d) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
          });
          shape.closePath();
        }));
        return {shape, b, alpha: home ? 1 : Math.min(1, fly * 4)};
      });
      const mid = project(fly > 0 ? offset(here, distanceKm(piece.c, piece.main), bearing(piece.c, piece.main)) : piece.main);
      return {stripes, groups, on, fly, mid, flag: flags[iso2.toLowerCase()], flash: el.rest ? 0 : ramp(frame, start, 8 * s, 'soft') * (1 - ramp(frame, start + 10 * s, 34 * s, 'glide'))};
    });

    // One halo round everything that has come together. Drawn first, so it only shows outside.
    const goTime = el.rest ? from - 1000 : cues.go, flies = el.pieces.some((p) => p.to);
    const halo = ramp(frame, goTime + (flies ? len * 0.75 : 0), 30 * s, 'glide');
    if (halo > 0) {
      const pulse = 1 + 0.18 * Math.sin(((frame - goTime) / fps) * 4);
      g.save();
      g.globalAlpha = halo;
      g.strokeStyle = g.shadowColor = el.color ?? '#fff';
      g.lineJoin = 'round';
      for (const [width, blur] of [[16, 60], [12, 26]]) {
        g.lineWidth = width; g.shadowBlur = blur * density * pulse;
        for (const x of shown) for (const q of x.groups) { g.globalAlpha = halo * q.alpha * x.on; g.stroke(q.shape); }
      }
      g.restore();
    }
    for (const {stripes, groups, on, fly, mid, flag, flash} of shown) {
      if (on <= 0) continue;
      const up = Math.sin(Math.PI * fly); // lifted off the ground in the middle of the flight
      for (const [k, {shape, b, alpha}] of groups.entries()) {
        if (alpha <= 0 || b[2] < -400 || b[0] > W + 400) continue;
        g.save();
        g.globalAlpha = on * alpha;
        if (fly > 0) { // dark ground under a copy, so the flag keeps its colours over sea and foreign land
          g.save();
          g.shadowColor = `rgba(0,0,0,${0.6 * Math.min(1, fly * 6)})`; g.shadowBlur = (10 + 26 * up) * density; g.shadowOffsetY = (4 + 34 * up) * density;
          g.fillStyle = `rgba(20,30,36,${Math.min(1, fly * 6)})`;
          g.fill(shape, 'evenodd');
          g.restore();
        }
        g.save();
        g.clip(shape, 'evenodd');
        const w = b[2] - b[0], h = b[3] - b[1], cover = Math.max(w / flag.naturalWidth, h / flag.naturalHeight), [fw, fh] = stripes ? [w, h] : [flag.naturalWidth * cover, flag.naturalHeight * cover];
        const place = (low: number, high: number, at: number, size: number) => Math.min(low, Math.max(high - size, at - size / 2)), centre = k ? {x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2} : mid;
        g.globalAlpha = on * alpha * (0.8 + 0.16 * Math.min(1, fly * 3));
        g.drawImage(flag, place(b[0], b[2], centre.x, fw), place(b[1], b[3], centre.y, fh), fw, fh);
        if (flash > 0) { g.globalAlpha = flash * 0.85; g.fillStyle = '#fff'; g.fillRect(b[0], b[1], w, h); }
        g.restore();
        g.lineJoin = 'round';
        g.lineWidth = 2.2 + 1.2 * fly;
        g.strokeStyle = 'rgba(255,255,255,.9)';
        g.stroke(shape);
        g.restore();
      }
    }
  });
  return <canvas ref={canvas} width={map?.width ?? W} height={map?.height ?? H} style={{position: 'absolute', inset: 0, width: W, height: H, opacity: out}} />;
};
