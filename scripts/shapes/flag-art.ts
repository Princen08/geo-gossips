/** Cuts the emblems for the video flag-world out of the real flag files. npx tsx scripts/shapes/flag-art.ts <folder with ca, in, bt, mz, br .svg> */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {PUBLIC} from '../lib/util.ts';

const dir = process.argv[2], out = path.join(PUBLIC, 'stickers/flag');
fs.mkdirSync(out, {recursive: true});
const read = (c: string) => fs.readFileSync(path.join(dir, `${c}.svg`), 'utf8'), body = (s: string) => s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const save = async (name: string, box: string, inner: string, width = 1200) => {
  const [, , w, h] = box.split(' ').map(Number);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${box}" width="${width}" height="${Math.round((width * h) / w)}">${inner}</svg>`;
  await sharp(Buffer.from(svg), {limitInputPixels: false}).trim({threshold: 0}).png().toFile(path.join(out, `${name}.png`));
};
const india = body(read('in')).replace(/<path fill="#(f93|fff|128807)"[^>]*\/>/g, '');
await save('chakra', '355 205 190 190', india, 1400);
const bhutan = body(read('bt')).replace(/<rect width="900"[^>]*\/>/, '').replace(/<path d="M0,600H900V0z"[^>]*\/>/, '');
await save('dragon', '0 0 900 600', bhutan, 2000);
const moz = read('mz').match(/<path[^>]*?>/g)!, book = moz.slice(2, 5).join(''), arms = moz[5];
const turn = 'transform="matrix(1.259719,0,0,1.259719,-29.41569,140.9042)"', bare = arms.replace(/transform="[^"]*"/, '');
const cut = (id: string, points: string) => `<clipPath id="${id}"><polygon points="${points}"/></clipPath><g ${turn}><g clip-path="url(#${id})">${bare}</g></g>`;
await save('mz-emblem', '0 180 300 220', moz.slice(1).join(''), 1600);
await save('mz-book', '0 180 300 220', book, 1600);
await save('mz-hoe', '0 180 300 220', cut('h', '50,60 104,65 116,82 113,84.6 129.3,103 136.8,111.6 196,178 190,186 130.6,116.8 122.8,107.2 107.7,90.3 100,100 72,132 50,115'), 1600);
await save('mz-rifle', '0 180 300 220', cut('r', '45,172 80,137 119,107 123.3,106.6 128.3,102.4 134,96 160,73 206,55 206,60 153,104 148,100 142,106 136.6,112.2 130.8,117 139.6,137 140,152 105,170 62,188'), 1600);
const brazil = body(read('br')).replace(/<rect y="-50%"[^>]*\/>/, '').replace(/<path d="M-1743[^>]*\/>/, '');
await save('br-sky', '-740 -740 1480 1480', brazil, 1500);
// Centres of the 27 stars, on a disc of radius 1, with their relative size.
const sizes: Record<string, number> = {r: 21, o: 0, p: 0, q: 15, s: 10.5};
const flag = read('br');
for (const id of ['o', 'p']) sizes[id] = Number(flag.match(new RegExp(`id="${id}"[^>]*scale\\(([\\d.]+)`))![1]);
const stars = [...flag.matchAll(/<use([^>]*)xlink:href="#([opqrs])"\/>/g)].map(([, a, id]) => [Number(a.match(/x="(-?\d+)"/)?.[1] ?? 0) / 735, Number(a.match(/y="(-?\d+)"/)?.[1] ?? 0) / 735, sizes[id] / 735].map((n) => Number(n.toFixed(4))));
fs.writeFileSync(path.join(PUBLIC, '../src/components/brazilStars.ts'), `/** The 27 stars of the Brazilian flag, made by scripts/shapes/flag-art.ts: x, y and size on a disc of radius 1. */\nexport const BRAZIL_STARS: [number, number, number][] = ${JSON.stringify(stars)};\n`);
console.log(stars.length, 'stars', sizes);
