/**
 * Photos and objects a video needs from the user.
 *   npm run images -- <id>                              the request list (out/<id>/images-needed.md), and placeholders so the storyboard works
 *   npm run images -- <id> bridge.png=/path/to/file     puts a received file in place, after checking it
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {ROOT, getVideo} from './lib/util.ts';
import {fingerprint, imagesOf, markerOf} from './lib/images.ts';

const v = await getVideo();
const VIDEO = /\.(mp4|mov|webm)$/i;

for (const arg of process.argv.slice(3)) {
  const [name, ...rest] = arg.split('='), from = rest.join('=');
  const want = imagesOf(v).find((x) => x.name === name);
  if (!want) throw new Error(`"${name}" is not used in ${v.id}. Used: ${imagesOf(v).map((x) => x.name).join(', ') || 'none'}`);
  if (!fs.existsSync(from)) throw new Error(`No file at ${from}`);
  if (VIDEO.test(name)) {
    if (path.extname(from).toLowerCase() !== path.extname(name).toLowerCase()) throw new Error(`${name} needs a ${path.extname(name)} file, got ${path.basename(from)}`);
    fs.mkdirSync(path.dirname(want.file), {recursive: true});
    fs.copyFileSync(from, want.file);
  } else {
    const meta = await sharp(from).metadata();
    let img = sharp(from).rotate();
    if (want.cutout) {
      if (!meta.hasAlpha || (await sharp(from).stats()).isOpaque) throw new Error(`${path.basename(from)} has no transparent background, so it would show as a box. Ask for a PNG with the background removed.`);
      img = sharp(await img.trim().toBuffer()); // empty margins would make the object smaller than planned
    }
    const buffer = await (/\.jpe?g$/i.test(name) ? img.jpeg({quality: 94}) : /\.webp$/i.test(name) ? img.webp({quality: 94}) : img.png()).toBuffer();
    const {width = 0} = await sharp(buffer).metadata();
    if (width < want.minWidth) console.log(`warning: ${name} is ${width} px wide, ${want.minWidth} px or more stays sharp`);
    fs.mkdirSync(path.dirname(want.file), {recursive: true});
    fs.writeFileSync(want.file, buffer);
  }
  fs.rmSync(markerOf(want.file), {force: true});
  console.log(`${name} is in place`);
}

const missing = imagesOf(v).filter((x) => x.state !== 'ready');
for (const x of missing.filter((m) => m.state === 'missing')) {
  const [w, h] = x.cutout ? [800, 800] : x.shape === 'full' ? (v.format === 'wide' ? [1920, 1080] : [1080, 1920]) : x.shape === 'page' ? [1080, 1400] : [1200, 900];
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const png = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect x="12" y="12" width="${w - 24}" height="${h - 24}" rx="28" fill="#5b6672" stroke="#fff" stroke-width="8" stroke-dasharray="34 22"/>
    <text x="50%" y="47%" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="76" fill="#fff">IMAGE NEEDED</text><text x="50%" y="${47 + (80 / h) * 100}%" text-anchor="middle" font-family="sans-serif" font-size="46" fill="#fff">${esc(x.name)}</text></svg>`)).png().toBuffer();
  fs.mkdirSync(path.dirname(x.file), {recursive: true});
  if (VIDEO.test(x.name)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-i', '-', '-t', '8', '-r', '30', '-pix_fmt', 'yuv420p', ...(/webm$/i.test(x.name) ? [] : ['-c:v', 'libx264']), x.file], {input: png});
  else await sharp(png).toFormat(/\.jpe?g$/i.test(x.name) ? 'jpeg' : /\.webp$/i.test(x.name) ? 'webp' : 'png').toFile(x.file);
  fs.writeFileSync(markerOf(x.file), fingerprint(x.file));
}

const out = path.join(ROOT, 'out', v.id);
fs.mkdirSync(out, {recursive: true});
const text = missing.length ? `# Images needed for "${v.title}"

${missing.map((x, i) => `## ${i + 1}. \`${x.name}\`

- **Shows:** ${x.what ?? 'NOT DESCRIBED: add it to `images` in the video file'}
- **Used in:** scene ${x.beats.join(', ')}
- **Format:** ${x.cutout ? 'PNG, one object, transparent background, nothing cut off, no text or shadow' : `${VIDEO.test(x.name) ? 'video, 5 s or more' : 'photo'}, ${x.shape === 'full' ? 'vertical 9:16' : x.shape === 'page' ? 'the page itself, sharp enough to read (PDF page or full screenshot)' : 'landscape'}`}, ${x.minWidth} px wide or more
${x.real ? '- **Must be a real picture**, not made by AI. Tell me where it is from and whether you may use it.\n' : ''}${x.prompt ? `- **Prompt, if you make it with AI:** ${x.prompt}\n` : ''}`).join('\n')}` : `All images for "${v.title}" are in place.\n`;
fs.writeFileSync(path.join(out, 'images-needed.md'), text);
console.log(text);
