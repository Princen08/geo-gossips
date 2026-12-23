import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const PUBLIC = path.join(ROOT, 'public');
export const CACHE = path.join(ROOT, '.cache');

/** Downloads once and keeps the result in .cache, so re-runs work offline. */
export const cached = async (name: string, urls: string | string[]): Promise<Buffer> => {
  const file = path.join(CACHE, name);
  if (fs.existsSync(file)) return fs.readFileSync(file);
  let last: unknown;
  for (const url of [urls].flat()) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
        const buf = Buffer.from(await res.arrayBuffer());
        fs.mkdirSync(path.dirname(file), {recursive: true});
        fs.writeFileSync(file + '.part', buf);
        fs.renameSync(file + '.part', file);
        return buf;
      } catch (e) {
        last = e;
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    }
  }
  throw last;
};

export const pool = async <T>(items: T[], size: number, fn: (item: T) => Promise<void>) => {
  let i = 0;
  await Promise.all(
    Array.from({length: Math.min(size, items.length)}, async () => {
      while (i < items.length) await fn(items[i++]);
    }),
  );
};

export const getVideo = async () => {
  const id = process.argv[2];
  const {videos} = await import('../../src/videos/index.ts');
  const video = videos.find((v) => v.id === id);
  if (!video) {
    console.error(`Usage: npm run <script> -- <video-id>\nKnown videos: ${videos.map((v) => v.id).join(', ')}`);
    process.exit(1);
  }
  return video;
};
