import fs from 'node:fs';
import path from 'node:path';
import {buildTimeline} from '../../src/core/timeline.ts';
import type {VideoConfig, VoiceFile} from '../../src/core/types.ts';
import {PUBLIC} from './util.ts';

export const loadTimeline = (v: VideoConfig) => {
  const file = path.join(PUBLIC, 'voiceover', `${v.id}.json`);
  return buildTimeline(v, fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as VoiceFile) : null);
};
