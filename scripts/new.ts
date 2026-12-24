/** npm run new -- <video-id>  creates src/videos/<id>.ts from the template and registers it. */
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './lib/util.ts';

const id = process.argv[2] ?? '';
if (!/^[a-z][a-z0-9-]*$/.test(id)) { console.error('Usage: npm run new -- my-video   (lowercase letters, digits, dashes)'); process.exit(1); }
const dir = path.join(ROOT, 'src/videos');
const file = path.join(dir, `${id}.ts`);
if (fs.existsSync(file)) { console.error(`${file} already exists`); process.exit(1); }
const name = id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

fs.writeFileSync(file, `import type {VideoConfig} from '../core/types.ts';

export const ${name}: VideoConfig = {
  id: '${id}',
  title: '${id}',
  language: 'en', // Hindi or Hinglish: 'hi'
  captions: false,
  worldview: 'ind',
  accent: '#FF6B00',
  start: {center: [78, 18], zoom: 2.6, pitch: 0, bearing: 3},
  areas: {india: {country: 'IND'}},
  // Close-ups: add {id, bbox: [west, south, east, north], minZoom, maxZoom (up to 14), terrain}
  regions: [],
  facts: [
    'Claim, number, date: source',
  ],
  beats: [
    {
      say: 'Why does this country look **impossible**? [pause 0.3s]',
      hero: 'India from space',
      camera: [{center: [79, 22], zoom: 3.6, pitch: 22, bearing: 0, duration: 3.5, ease: 'dive'}],
      elements: [{type: 'hook', text: 'Your hook\\nhere'}],
    },
    {
      say: 'This is **India**, and the answer is hidden in its shape.',
      hero: 'India lit up with its flag',
      camera: [{zoom: 4.2, pitch: 12, duration: 2.5}],
      elements: [
        {type: 'border', area: 'india', at: 'India', until: 'video'},
        {type: 'flag', area: 'india', iso2: 'in', at: 'India'},
      ],
    },
  ],
};
`);
const index = path.join(dir, 'index.ts');
let src = fs.readFileSync(index, 'utf8');
src = src.replace(/(import type .*\n)/, `$1import {${name}} from './${id}.ts';\n`).replace(/= \[(.*)\];/s, (_, l: string) => `= [${[...l.split(',').map((x) => x.trim()).filter(Boolean), name].join(', ')}];`);
fs.writeFileSync(index, src);
console.log(`Created src/videos/${id}.ts\nNext: edit it, then  npm run setup-video -- ${id}  and  npm run studio`);
