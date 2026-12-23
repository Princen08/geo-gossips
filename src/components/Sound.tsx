import React from 'react';
import {Audio, Sequence, interpolate, staticFile} from 'remotion';
import type {Timeline} from '../core/timeline.ts';

const db = (v: number) => 10 ** (v / 20);

export const Sound: React.FC<{timeline: Timeline; music: string | false}> = ({timeline, music}) => {
  const {fps, frames} = timeline;
  const attack = Math.round(0.06 * fps), release = Math.round(0.28 * fps);
  const talk: [number, number][] = [];
  for (const w of timeline.beats.flatMap((b) => b.words)) {
    const last = talk.at(-1);
    if (last && w.from - last[1] < release + attack) last[1] = Math.max(last[1], w.to);
    else talk.push([w.from, w.to]);
  }
  const bed = (frame: number) => {
    let duck = 0;
    for (const [a, b] of talk) duck = Math.max(duck, interpolate(frame, [a - attack, a, b, b + release], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const edge = interpolate(frame, [0, 0.3 * fps, frames - 0.8 * fps, frames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return db(-19 - 3 * duck) * edge;
  };
  return (
    <>
      {timeline.audio ? timeline.voice.map((take) => (
        // The recording is only ever split in silence; two frames of fade hide the seam.
        <Sequence key={take.at} from={take.at} durationInFrames={take.length} layout="none">
          <Audio src={staticFile(timeline.audio!)} trimBefore={take.skip} volume={(n) => interpolate(n, [0, 2, take.length - 2, take.length], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </Sequence>
      )) : null}
      {music ? <Audio src={staticFile(music)} loop volume={bed} loopVolumeCurveBehavior="extend" /> : null}
      {timeline.sfx.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={s.length} layout="none">
          <Audio src={staticFile(s.file)} trimBefore={s.skip} volume={s.fade ? (n) => s.volume * interpolate(n, [s.length - 4, s.length], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : s.volume} toneFrequency={s.pitch} />
        </Sequence>
      ))}
    </>
  );
};
