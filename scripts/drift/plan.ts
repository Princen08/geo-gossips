/** npx tsx scripts/drift/plan.ts <video-id>   writes .cache/drift/plan-<id>.json for render.py: every globe clip with its keys in seconds, and the places that lettering rides on. */
import fs from 'node:fs';
import path from 'node:path';
import {CACHE, getVideo} from '../lib/util.ts';
import {loadTimeline} from '../lib/load.ts';

const v = await getVideo(), t = loadTimeline(v), sec = (f: number) => f / t.fps;
const clips = t.elements.flatMap(({el, from, to, cues}) => el.type !== 'drift' ? [] : [{
  name: el.name, seconds: sec(to - from), keys: el.keys.map((k, i) => ({...k, at: Math.max(0, sec(cues![`key${i}`] - from))})),
  riders: t.elements.flatMap((r) => 'rides' in r.el && r.el.rides !== undefined && r.from >= from && r.from < to
    ? [{id: r.id, plate: r.el.rides, from: sec(r.from - from), to: sec(r.to - from), points: r.el.type === 'icons' ? r.el.points : [r.el.center]}] : []),
}]);
for (const r of t.elements) if ('rides' in r.el && r.el.rides !== undefined && !clips.some((c) => c.riders.some((x) => x.id === r.id))) throw new Error(`${r.el.type} ${r.id} rides a plate but no drift globe under it`);
fs.mkdirSync(path.join(CACHE, 'drift'), {recursive: true});
fs.writeFileSync(path.join(CACHE, 'drift', `plan-${v.id}.json`), JSON.stringify({id: v.id, clips}, null, 1));
console.log(clips.map((c) => `${c.name} ${c.seconds.toFixed(1)} s, ${c.riders.length} names`).join('\n'), `\n${clips.reduce((n, c) => n + c.seconds, 0).toFixed(0)} s of globe`);
