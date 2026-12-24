import React from 'react';
import {Composition, staticFile, type CalculateMetadataFunction} from 'remotion';
import {Short, type ShortProps} from './Short.tsx';
import {setFormat} from './core/theme.ts';
import {buildTimeline} from './core/timeline.ts';
import type {VoiceFile} from './core/types.ts';
import {videos} from './videos/index.ts';

const metadata: CalculateMetadataFunction<ShortProps> = async ({props}) => {
  const video = videos.find((v) => v.id === props.id)!;
  // No transcript yet: a draft timeline is estimated from the script, so you can animate before recording.
  const res = await fetch(staticFile(`voiceover/${video.id}.json`));
  const isJson = res.ok && res.headers.get('content-type')?.includes('json');
  const timeline = buildTimeline((props.density ?? 1) < 1 ? {...video, fps: 30} : video, isJson ? ((await res.json()) as VoiceFile) : null);
  return {durationInFrames: timeline.frames, fps: timeline.fps, props: {...props, timeline}};
};

export const Root: React.FC = () => (
  <>
    {videos.map((v) => (
      <Composition key={v.id} id={v.id} component={Short} width={setFormat(v.format).W} height={setFormat(v.format).H} fps={v.fps ?? 60} durationInFrames={60}
        defaultProps={{id: v.id, timeline: null} as ShortProps} calculateMetadata={metadata} />
    ))}
  </>
);
