import {Easing, interpolate, spring} from 'remotion';
import type {Timeline} from './timeline.ts';
import type {VideoConfig} from './types.ts';

export const EASE: Record<string, (t: number) => number> = {
  /** Default. Fastest at about 40% of the move, like the reference channel. */
  glide: Easing.bezier(0.55, 0, 0.25, 1),
  snap: Easing.bezier(0.25, 0.85, 0.25, 1),
  dive: Easing.bezier(0.6, 0, 0.1, 1),
  out: Easing.bezier(0.22, 1, 0.36, 1),
  linear: (t) => t,
};
const clampOpts = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (frame: number, from: number, len: number, ease: keyof typeof EASE = 'out') =>
  interpolate(frame, [from, from + Math.max(1, len)], [0, 1], {...clampOpts, easing: EASE[ease]});

/** 0 -> 112% -> 97% -> 100% sticker pop, with a short exit. `s` converts 60 fps frame counts to the real fps. */
export const pop = (frame: number, from: number, to: number, fps: number) => {
  const s = fps / 60;
  const scale = spring({frame: frame - from, fps, config: {stiffness: 280, damping: 18, mass: 0.8}});
  const exit = 1 - ramp(frame, to - 9 * s, 9 * s, 'linear');
  return {scale: scale * (0.8 + 0.2 * exit), opacity: Math.min(1, scale * 2) * exit};
};

export type Pose = {center: [number, number]; zoom: number; pitch: number; bearing: number};

/** One continuous camera: every move starts exactly where the previous one is at that moment. */
export const cameraAt = (frame: number, v: VideoConfig, t: Timeline): Pose => {
  let pose: Pose = {...v.start};
  const poseAt = (from: Pose, m: Timeline['moves'][number], at: number): Pose => {
    const p = ramp(at, m.from, m.to - m.from, m.ease);
    const z1 = m.zoom ?? from.zoom;
    const dz = z1 - from.zoom;
    // Zoom is logarithmic. This weighting keeps the target sliding evenly across the screen while it grows.
    const w = Math.abs(dz) < 1e-3 ? p : (1 - 2 ** (-dz * p)) / (1 - 2 ** -dz);
    const c = m.center ?? from.center;
    let dLng = c[0] - from.center[0];
    if (dLng > 180) dLng -= 360;
    if (dLng < -180) dLng += 360;
    return {
      center: [from.center[0] + dLng * w, from.center[1] + (c[1] - from.center[1]) * w],
      zoom: from.zoom + dz * p,
      pitch: from.pitch + ((m.pitch ?? from.pitch) - from.pitch) * p,
      bearing: from.bearing + ((m.bearing ?? from.bearing) - from.bearing) * p,
    };
  };
  for (let i = 0; i < t.moves.length && t.moves[i].from <= frame; i++) {
    const next = t.moves[i + 1];
    pose = poseAt(pose, t.moves[i], next ? Math.min(frame, next.from) : frame);
  }
  // The picture never rests: the map keeps swaying left and right (about 3 degrees a second) and breathing.
  const s = frame / t.fps, sway = v.sway ?? 1;
  return {
    ...pose,
    zoom: pose.zoom + Math.sin(s * 0.9) * 0.06 * sway,
    bearing: pose.bearing + Math.sin(s * 1.05) * 4 * sway,
  };
};

/** Share of the duration at which a move is fastest. The whoosh peaks there. */
export const peakOf = (ease: string) => {
  const e = EASE[ease];
  let best = 0, at = 0;
  for (let i = 1; i <= 100; i++) { const v = e(i / 100) - e((i - 1) / 100); if (v > best) [best, at] = [v, i / 100]; }
  return at;
};
/** Zoom at which the camera comes to rest around a frame: map lettering has its stated size there. */
export const restZoom = (frame: number, v: VideoConfig, t: Timeline) => {
  const m = t.moves.findLast((x) => x.from <= frame + 0.35 * t.fps && x.to > frame);
  return cameraAt(m ? m.to : frame, v, t).zoom;
};
