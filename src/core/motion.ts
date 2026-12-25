import {Easing, interpolate, spring} from 'remotion';
import type {Timeline} from './timeline.ts';
import type {VideoConfig} from './types.ts';

/** Least-jerk curve: speed and force both start and end at zero, so nothing begins or stops with a jolt. `early` < 1 moves the fastest point forward. */
const smooth = (early: number) => (t: number) => { const x = t ** early; return x * x * x * (x * (x * 6 - 15) + 10); };

export const EASE: Record<string, (t: number) => number> = {
  /** Default. Fastest at about 43% of the move, like the reference channel. */
  glide: smooth(0.82),
  /** Quicker off the mark, long soft landing. */
  snap: smooth(0.66),
  dive: smooth(0.76),
  /** Fades and exits. */
  soft: (t) => t * t * (3 - 2 * t),
  /** For things that appear: fast at once, soft landing. Not for the camera. */
  out: Easing.bezier(0.22, 1, 0.36, 1),
  linear: (t) => t,
};
const clampOpts = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (frame: number, from: number, len: number, ease: keyof typeof EASE = 'out') =>
  interpolate(frame, [from, from + Math.max(1, len)], [0, 1], {...clampOpts, easing: EASE[ease]});

/** Opacity of something about to leave: a soft quarter second. */
export const leaving = (frame: number, to: number, fps: number, seconds = 0.27) => 1 - ramp(frame, to - seconds * fps, seconds * fps, 'soft');

/** 0 -> 105% -> 100% sticker pop, with a soft exit. */
export const pop = (frame: number, from: number, to: number, fps: number) => {
  const scale = spring({frame: frame - from, fps, config: {stiffness: 280, damping: 22, mass: 0.8}});
  const exit = leaving(frame, to, fps);
  return {scale: scale * (0.8 + 0.2 * exit), opacity: Math.min(1, scale * 2) * exit};
};

export type Pose = {center: [number, number]; zoom: number; pitch: number; bearing: number};

/** One continuous camera. A move that starts early takes over gently: the one before keeps running underneath, so the camera never freezes in between. */
export const cameraAt = (frame: number, v: VideoConfig, t: Timeline): Pose => {
  let pose: Pose = {...v.start};
  const round = t.beats.find((b) => frame < b.to)?.projection === 'globe';
  const poseAt = (from: Pose, m: Timeline['moves'][number], at: number): Pose => {
    const p = ramp(at, m.from, m.to - m.from, m.ease);
    const z1 = m.zoom ?? from.zoom;
    const dz = z1 - from.zoom;
    // Zoom is logarithmic. This weighting keeps the target sliding evenly across the screen while it grows.
    const w = Math.abs(dz) < 1e-3 ? p : (1 - 2 ** (-dz * p)) / (1 - 2 ** -dz);
    const c = m.center ?? from.center;
    let dLng = c[0] - from.center[0];
    // Only a ball has a short way across the date line. The flat sheet ends there, and the camera would leave it.
    if (round && dLng > 180) dLng -= 360;
    if (round && dLng < -180) dLng += 360;
    return {
      center: [from.center[0] + dLng * w, from.center[1] + (c[1] - from.center[1]) * w],
      zoom: from.zoom + dz * p,
      pitch: from.pitch + ((m.pitch ?? from.pitch) - from.pitch) * p,
      bearing: from.bearing + ((m.bearing ?? from.bearing) - from.bearing) * p,
    };
  };
  for (let i = 0; i < t.moves.length && t.moves[i].from <= frame; i++) {
    pose = poseAt(pose, t.moves[i], frame);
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
