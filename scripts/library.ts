/**
 * The picture library: characters, ships and objects that every video can reuse (public/stickers/library).
 *   npm run library                                  what is there and what is still missing
 *   npm run library -- sheet.png man woman grandpa   cuts a sheet into its figures, named from left to right, top to bottom
 *   npm run library -- --replace boat.png boat       puts a better picture in place of an old one
 *   npm run library -- --prompts                     writes out/library/prompts.html, a page with a copy button for every prompt
 * Then use it in any video: src: 'library/boat.png'
 */
import fs from 'node:fs';
import path from 'node:path';
import {PUBLIC} from './lib/util.ts';
import {GROUPS, allNames, sheet, single} from './lib/libraryItems.ts';
import {keyed, split} from './lib/sheet.ts';

const dir = path.join(PUBLIC, 'stickers/library'), args = process.argv.slice(2), replace = args.includes('--replace');
const [file, ...names] = args.filter((a) => !a.startsWith('--'));
fs.mkdirSync(dir, {recursive: true});
if (file) {
  if (!fs.existsSync(file)) throw new Error(`No file at ${file}`);
  if (!names.length) throw new Error('Give a name for every figure, left to right, top to bottom');
  for (const n of names) if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n)) throw new Error(`"${n}": use small letters, digits and hyphens`);
  if (new Set(names).size !== names.length) throw new Error('Two figures have the same name');
  const pieces = await split(await keyed(file));
  if (pieces.length !== names.length) throw new Error(`Found ${pieces.length} figure(s) but got ${names.length} name(s). Nothing was saved. Look at the sheet: figures that touch count as one.`);
  const taken = names.filter((n) => fs.existsSync(path.join(dir, `${n}.png`)));
  if (taken.length && !replace) throw new Error(`Already in the library: ${taken.join(', ')}. Add --replace to overwrite. Nothing was saved.`);
  pieces.forEach((p, i) => {
    fs.writeFileSync(path.join(dir, `${names[i]}.png`), p.png);
    console.log(`library/${names[i]}.png  ${p.width}x${p.height}${Math.max(p.width, p.height) < 500 ? '  small: blurred when shown large' : ''}`);
  });
}
const have = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4)).sort();
const planned = allNames;
console.log(`\nIn the library (${have.length}): ${have.join(', ') || 'nothing yet'}\nPlanned, not there yet (${planned.filter((n) => !have.includes(n)).length}): ${planned.filter((n) => !have.includes(n)).join(', ') || 'nothing'}`);

if (args.includes('--prompts')) {
  const esc = (t: string) => t.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`), out = path.join(PUBLIC, '../out/library');
  const card = (title: string, text: string, done: boolean) => `<details${done ? ' class="done"' : ''}><summary><b>${title}</b>${done ? ' <i>in the library</i>' : ''}<button type="button">Copy</button></summary><pre>${esc(text)}</pre></details>`;
  const body = GROUPS.map((g, i) => { const names = Object.keys(g.items); return `<section><h2>${i + 1}. ${g.title}</h2>${card(`All ${names.length} on one sheet`, sheet(g), names.every((n) => have.includes(n)))}<p>Or one by one:</p>${names.map((n) => card(n, single(g, n), have.includes(n))).join('')}</section>`; }).join('');
  fs.mkdirSync(out, {recursive: true});
  fs.writeFileSync(path.join(out, 'prompts.html'), `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Picture library prompts</title><style>
:root{color-scheme:light dark}body{font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:20px 16px 60px;background:light-dark(#fff,#0f1822);color:light-dark(#14202b,#e8eef3)}h1{font-size:26px;line-height:1.2;margin:0 0 8px}h2{font-size:19px;margin:34px 0 8px}p{margin:8px 0}
details{border-bottom:1px solid light-dark(#d9e0e6,#2a3947)}summary{display:flex;align-items:center;gap:10px;min-height:48px;cursor:pointer}summary b{flex:1}summary i{color:light-dark(#1c7a3a,#6fd48c);font-style:normal;font-size:14px}
button{font:inherit;font-weight:600;min-height:40px;min-width:92px;border:0;border-radius:6px;background:#0b6b80;color:#fff;cursor:pointer}pre{white-space:pre-wrap;font:14px/1.5 ui-monospace,monospace;margin:0 0 14px;padding:12px;background:light-dark(#f1f4f6,#172430);border-radius:6px}</style>
<h1>Picture library: ${allNames.length} prompts</h1><p>Copy a prompt, paste it into an image generator, and send me the picture. A sheet makes six pictures at once and keeps their style equal; I cut it apart.</p><p>From the second picture on, attach your first one and add: “Use exactly the same drawing style as the attached picture.”</p>${body}
<script>document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const p=b.closest('details').querySelector('pre');try{await navigator.clipboard.writeText(p.textContent);b.textContent='Copied'}catch{p.parentElement.open=true;const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent=document.execCommand('copy')?'Copied':'Selected'}setTimeout(()=>b.textContent='Copy',1600)})</script></html>`);
  console.log('Prompts: out/library/prompts.html');
}
