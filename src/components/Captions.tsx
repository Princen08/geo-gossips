import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {leaving, ramp} from '../core/motion.ts';
import {FONT, H, SAFE, W, textShadow} from '../core/theme.ts';
import type {TWord, Timeline} from '../core/timeline.ts';

/** 2-4 words per caption, never across a sentence or beat, never wider than the safe zone. */
export const paginate = (t: Timeline): TWord[][] => t.beats.flatMap((b) => {
  const pages: TWord[][] = [], wide = W > H;
  let page: TWord[] = [];
  const chars = (p: TWord[]) => p.reduce((s, w) => s + w.text.length + 1, 0);
  for (const w of b.words) {
    if (page.length === (wide ? 7 : 4) || (page.length && chars([...page, w]) > (wide ? 38 : 23))) { pages.push(page); page = []; }
    page.push(w);
    if (/[.?!।,:;]$/.test(w.text)) { pages.push(page); page = []; }
  }
  if (page.length) pages.push(page);
  return pages;
});

export const Captions: React.FC<{timeline: Timeline; accent: string; mode?: 'emphasis' | 'spoken' | 'none'}> = ({timeline, accent, mode = 'emphasis'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pages = useMemo(() => paginate(timeline), [timeline]);
  const i = pages.findLastIndex((p) => p[0].from <= frame);
  const page = pages[i];
  if (!page || frame > page.at(-1)!.to + 0.45 * fps) return null;
  const s = fps / 60, inn = ramp(frame, page[0].from - 2, 9 * s, 'soft'), end = Math.min(pages[i + 1]?.[0].from ?? Infinity, page.at(-1)!.to + 0.45 * fps);
  return (
    <div style={{
      position: 'absolute', left: 40, right: 40, top: SAFE.captionY, transform: `translateY(calc(-50% + ${(1 - inn) * 10}px))`, opacity: inn * leaving(frame, end, fps, 0.1),
      display: 'flex', justifyContent: 'center', gap: 13, whiteSpace: 'nowrap',
      font: `600 46px/1.15 ${FONT}`, letterSpacing: -0.5, color: '#fff', textShadow,
    }}>
      {page.map((w, k) => {
        const on = mode === 'none' ? 0 : mode === 'spoken' ? ramp(frame, w.from, 4 * s, 'linear') * (1 - ramp(frame, (page[k + 1]?.from ?? Infinity), 4 * s, 'linear')) : w.emph ? ramp(frame, w.from, 5 * s, 'linear') : 0;
        const bump = mode === 'emphasis' && w.emph ? Math.sin(Math.PI * ramp(frame, w.from, 13 * s, 'linear')) * 0.08 : 0;
        return (
          <span key={k} style={{
            display: 'inline-block', transform: `scale(${1 + bump})`,
            color: `color-mix(in srgb, ${accent} ${on * 100}%, #fff)`,
            textShadow: on > 0 ? `${textShadow}, 0 0 14px color-mix(in srgb, ${accent} ${on * 35}%, transparent)` : undefined,
          }}>{w.text}</span>
        );
      })}
    </div>
  );
};
