import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MapStage} from './core/MapStage.tsx';
import {C, setFormat} from './core/theme.ts';
import {heldToEnd, type Timeline} from './core/timeline.ts';
import {Clouds, Finish} from './components/Atmosphere.tsx';
import {Captions} from './components/Captions.tsx';
import {Overlays, blurAt, shakeAt} from './components/Overlays.tsx';
import {Sound} from './components/Sound.tsx';
import {videos} from './videos/index.ts';

export type ShortProps = {id: string; timeline: Timeline | null; esriTiles?: string | null; /** Picture size: 1 = 1080x1920, 2 = 2160x3840, 0.5 = draft. The map draws and loads tiles to match. */ density?: number; soundOnly?: boolean};

export const Short: React.FC<ShortProps> = ({id, timeline: planned, esriTiles, density = 1, soundOnly}) => {
  const frame = useCurrentFrame();
  // Kept between frames: a new object would make the map load again.
  const timeline = useMemo(() => planned && heldToEnd(planned), [planned]);
  const video = videos.find((v) => v.id === id)!;
  setFormat(video.format);
  if (!timeline) return null;
  const sound = <Sound timeline={timeline} music={video.music ?? 'music/where-maps-end.wav'} />;
  if (soundOnly) return sound;
  const {x, y, zoom} = shakeAt(frame, timeline.elements, timeline.fps);
  return (
    <AbsoluteFill style={{background: '#040a12'}}>
      <AbsoluteFill style={{transform: zoom > 1 ? `translate(${x}px,${y}px) scale(${zoom})` : undefined}}>
        <MapStage soft={blurAt(frame, timeline.elements, timeline.fps)} video={video} timeline={timeline} esriTiles={esriTiles ?? undefined} pixelRatio={density}>
          {video.opening === 'clouds' ? <Clouds /> : null}
          <Overlays video={video} timeline={timeline} elements={timeline.elements} accent={video.accent ?? C.focus} />
        </MapStage>
      </AbsoluteFill>
      <Finish />
      {video.captions === false ? null : <Captions timeline={timeline} accent={C.yellow} mode={video.captionHighlight} />}
      {sound}
    </AbsoluteFill>
  );
};
