import React from 'react';
import {OffthreadVideo, Sequence, staticFile} from 'remotion';
import tracks from '../assets/drift-tracks.json';
import {H, W} from '../core/theme.ts';
import type {LngLat} from '../core/types.ts';

/** Screen places at 60 per second, written by scripts/drift/render.py: video -> element -> "lng,lat" -> [x, y, visible] of every second frame. */
const all = tracks as unknown as Record<string, Record<string, Record<string, number[][]>>>;
export const driftAt = (video: string, id: string, c: LngLat, frame: number, fps: number) => {
  const track = all[video]?.[id]?.[c.join(',')];
  if (!track) throw new Error(`No drift position for ${id} ${c.join(',')} in "${video}". Run scripts/drift/render.py again`);
  const u = Math.max(0, Math.min(track.length - 1, (frame * 30) / fps)), i = Math.min(track.length - 2, Math.floor(u)), a = track[Math.max(0, i)], b = track[Math.max(0, i) + 1] ?? a, k = u - Math.max(0, i);
  return {x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, visible: a[2] > 0};
};

/** The globe of another age. The picture is made beforehand, see scripts/drift. */
export const Drift: React.FC<{video: string; name: string; from: number; opacity: number}> = ({video, name, from, opacity}) => (
  <div style={{position: 'absolute', inset: 0, opacity}}>
    <Sequence from={from} layout="none"><OffthreadVideo muted src={staticFile(`drift/${video}/${name}.mp4`)} style={{width: W, height: H, display: 'block'}} /></Sequence>
  </div>
);
