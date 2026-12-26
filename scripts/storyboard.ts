/**
 * npm run storyboard -- <id>    out/<id>/storyboard.pdf: one card per beat with two frames, narration, camera, text and sound.
 * Run it before any render. The frames are real, so what is approved here is what gets rendered.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {ensureBrowser} from '@remotion/renderer';
import sharp from 'sharp';
import {ROOT, getVideo} from './lib/util.ts';
import {loadTimeline} from './lib/load.ts';

const v = await getVideo(), t = loadTimeline(v), out = path.join(ROOT, 'out', v.id);
const sec = (f: number) => f / t.fps, esc = (s: string) => s.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
const bold = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, ' ');
const times = t.beats.map((b) => [0.45, 0.9].map((p) => Number(sec(b.from + (b.to - b.from) * p).toFixed(1))));
const wide = v.format === 'wide', still = (s: number) => path.join(out, `still-${s.toFixed(1)}s.jpg`);
// A new browser for every eight frames: one browser holding a long video's maps and flags runs out of memory.
// --keep draws only what is missing, so an interrupted storyboard goes on where it stopped.
const todo = times.flat().filter((s) => !process.argv.includes('--keep') || !fs.existsSync(still(s)));
for (let i = 0; i < todo.length; i += 8) {
  execFileSync('npx', ['tsx', 'scripts/render.ts', v.id, todo.slice(i, i + 8).join(','), '--stills', '--draft'], {cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit']});
  console.log(`frames ${Math.min(i + 8, todo.length)} of ${todo.length}`);
}
const img = async (s: number) => `data:image/jpeg;base64,${(await sharp(still(s)).resize(wide ? 800 : 405, wide ? 450 : 720).jpeg({quality: 84}).toBuffer()).toString('base64')}`;
const cards = await Promise.all(v.beats.map(async (b, i) => {
  const beat = t.beats[i], own = t.elements.filter((e) => e.from >= beat.from && e.from < beat.to);
  const text = own.flatMap(({el}) => ('text' in el && el.text ? [`${bold(el.text)}${'sub' in el && el.sub ? ` <i>(${bold(el.sub)})</i>` : ''}`] : el.type === 'counter' ? [`<b>${el.value.toLocaleString('en-US')}${el.suffix ?? ''}</b>`] : []));
  const shows = [...new Set(own.filter(({el}) => !('text' in el) && el.type !== 'counter').map(({el}) => el.type === 'flag' ? `flag of ${el.area}` : el.type === 'join' ? `flags of ${el.pieces.map((p) => p.area).join(', ')}` : 'area' in el ? `${el.area}: ${el.type}` : el.type))];
  const sounds = [...new Set(t.sfx.filter((s) => s.at >= beat.from && s.at < beat.to && s.name !== 'tick').map((s) => path.parse(s.file).name.replace(/-/g, ' ')))];
  const [a, z] = await Promise.all(times[i].map(img));
  const chapter = b.chapter ? `<h2>${esc(b.chapter)}</h2>` : '';
  return `${chapter}<section><div class="pics"><img src="${a}"><img src="${z}"></div><div class="info"><header><em>${i + 1}</em><span>${sec(beat.from).toFixed(1)} to ${sec(beat.to).toFixed(1)} s</span></header>
<p class="say">${bold(b.say.replace(/\[pause[^\]]*\]/g, ''))}</p><dl><dt>We see</dt><dd>${esc(b.hero)}</dd>${text.length ? `<dt>Text</dt><dd>${text.join('<br>')}</dd>` : ''}${shows.length ? `<dt>On the map</dt><dd>${esc(shows.join(', '))}</dd>` : ''}<dt>Sound</dt><dd>${esc(sounds.join(', ')) || 'music only'}</dd></dl></div></section>`;
}));
const font = (family: string, weight: number, pkg: string, file: string) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'node_modules/@fontsource', pkg, 'files', file)).toString('base64')})}`;
const fonts = [400, 700, 800].map((w) => font('Roboto', w, 'roboto', `roboto-latin-${w}-normal.woff2`)).join('')
  + [400, 700].map((w) => font('Noto Sans Devanagari', w, 'noto-sans-devanagari', `noto-sans-devanagari-devanagari-${w}-normal.woff2`)).join('');
const html = `<!doctype html><meta charset="utf-8"><style>${fonts}@page{size:A4 landscape;margin:9mm}*{box-sizing:border-box}body{margin:0;font:10.5px/1.35 Roboto,"Noto Sans Devanagari",sans-serif;color:#18212b}
main{display:grid;grid-template-columns:1fr 1fr;gap:6mm}section{display:flex;gap:4mm;height:86mm;overflow:hidden;break-inside:avoid;border-top:2px solid #102b45;padding-top:3mm}.pics{display:flex;gap:1.5mm;flex:none}.pics img{height:81mm;width:45.6mm;object-fit:cover}
.info{min-width:0}header{display:flex;gap:8px;align-items:baseline}em{font:800 22px Roboto;color:#102b45}span{color:#566}.say{font-size:13px;margin:4px 0 8px}.say b{color:#b45a00}dl{margin:0}dt{font-weight:700;font-size:10px;color:#566;margin-top:5px}dd{margin:0}i{color:#566;font-style:normal}h1{font:800 20px Roboto;margin:0 0 3mm;line-height:1.1}h2{grid-column:1/-1;font:800 15px Roboto,"Noto Sans Devanagari";color:#b45a00;margin:0;break-after:avoid}
${wide ? 'main{gap:4mm 6mm}section{flex-direction:column;gap:2mm;height:auto;overflow:visible}.pics img{width:66mm;height:37.1mm}.say{font-size:11.5px;margin:2px 0 4px}dl{display:grid;grid-template-columns:19mm 1fr;gap:1px 2mm}dt{margin:0}em{font-size:17px}' : ''}</style>
<h1>${esc(v.title)} <span style="font:400 13px Roboto">${sec(t.frames).toFixed(1)} s, ${t.draft ? 'estimated timing' : 'timed to the recorded voice'}</span></h1><main>${cards.join('')}</main>`;
const file = path.join(out, 'storyboard.html');
fs.writeFileSync(file, html);
let chrome = process.env.REMOTION_BROWSER;
if (!chrome) { const status = await ensureBrowser(); if (!('path' in status)) throw new Error('No browser found'); chrome = status.path; }
execFileSync(chrome, ['--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${path.join(out, 'storyboard.pdf')}`, `file://${file}`], {stdio: 'ignore'});
console.log(path.join(out, 'storyboard.pdf'));
