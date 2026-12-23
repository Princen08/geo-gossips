import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MapStage} from './core/MapStage.tsx';
import {C} from './core/theme.ts';
import type {Timeline} from './core/timeline.ts';
import {Clouds, Finish} from './components/Atmosphere.tsx';
import {Captions} from './components/Captions.tsx';
import {Overlays, shakeAt} from './components/Overlays.tsx';
import {Sound} from './components/Sound.tsx';
import {videos} from './videos/index.ts';

export type ShortProps = {id: string; timeline: Timeline | null; esriTiles?: string | null; draft?: boolean; soundOnly?: boolean};

export const Short: React.FC<ShortProps> = ({id, timeline, esriTiles, draft, soundOnly}) => {
  const frame = useCurrentFrame();
  const video = videos.find((v) => v.id === id)!;
  if (!timeline) return null;
  const sound = <Sound timeline={timeline} music={video.music ?? 'music/where-maps-end.wav'} />;
  if (soundOnly) return sound;
  const {x, y} = shakeAt(frame, timeline.elements, timeline.fps);
  return (
    <AbsoluteFill style={{background: '#040a12'}}>
      <AbsoluteFill style={{transform: x || y ? `translate(${x}px,${y}px) scale(1.02)` : undefined}}>
        <MapStage video={video} timeline={timeline} esriTiles={esriTiles ?? undefined} pixelRatio={draft ? 0.5 : 1}>
          {video.opening === 'clouds' ? <Clouds /> : null}
          <Overlays video={video} timeline={timeline} elements={timeline.elements} accent={video.accent ?? C.focus} />
        </MapStage>
      </AbsoluteFill>
      <Finish />
      <Captions timeline={timeline} accent={C.yellow} mode={video.captionHighlight} />
      {sound}
    </AbsoluteFill>
  );
};
