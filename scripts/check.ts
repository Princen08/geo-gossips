/**
 * Beat table + lint. Run before rendering, and show out/<id>/beats.md for approval.
 *   npm run check -- <video-id>
 */
import fs from 'node:fs';
import path from 'node:path';
import {PUBLIC, ROOT, getVideo} from './lib/util.ts';
import {boxOf, groupParts, distanceKm} from '../src/core/geo.ts';
import {loadTimeline} from './lib/load.ts';
import {SAFE, setFormat} from '../src/core/theme.ts';
import {appearTime} from '../src/core/timeline.ts';
import {blueprint} from './lib/blueprint.ts';
import {imagesOf} from './lib/images.ts';

const v = await getVideo();
const wide = v.format === 'wide';
setFormat(v.format);
const t = loadTimeline(v); // throws on cues that are not in the narration
const errors: string[] = [], warnings: string[] = [];
const sec = (f: number) => f / t.fps;
const need = (f: string, fix: string) => fs.existsSync(path.join(PUBLIC, f)) || errors.push(`missing public/${f} (run: ${fix})`);

need('basemap/world/0/0/0.jpg', 'npm run basemap');
need(`geo/${v.id}/areas.json`, `npm run geo -- ${v.id}`);
for (const r of v.regions ?? []) need(`basemap/regions/${r.id}/meta.json`, `npm run basemap -- ${v.id}`);
for (const {el, from} of t.elements) {
  if (el.type === 'crowd') {
    if (el.fly !== undefined && !el.area) errors.push('crowd: `fly` needs an `area` to land in');
    if ((el.marked ?? 0) > el.count) errors.push(`crowd: ${el.marked} marked of only ${el.count}`);
    if (!el.srcs?.length && !el.icon) warnings.push('crowd: no `srcs` or `icon`, people are drawn');
  }
  if ('area' in el && el.area && !v.areas?.[el.area]) errors.push(`${el.type}: area "${el.area}" is not declared in areas`);
  if (el.type === 'shrink') { need(`shapes/shrink/${el.field}.png`, 'python3 scripts/shapes/border-shrink.py fields'); for (const a of Object.keys(el.flags ?? {})) if (!v.areas?.[a]) errors.push(`shrink: area "${a}" is not declared in areas`); }
  if (el.type === 'flag') need(`flags/${el.iso2.toLowerCase()}.svg`, `npm run geo -- ${v.id}`);
  if (v.opening === 'clouds' && el.type === 'border' && !el.erase && sec(from) < 2.5) warnings.push(`border "${el.area}" starts at ${sec(from).toFixed(1)}s, inside the borderless opening (2.5 s)`);
  if ('x' in el && el.x !== undefined && (el.x < SAFE.left || el.x > SAFE.right)) warnings.push(`${el.type} at x=${el.x} is outside the safe zone (${SAFE.left}-${SAFE.right})`);
  if ('y' in el && el.y !== undefined && (el.y < SAFE.top || el.y > SAFE.bottom)) warnings.push(`${el.type} at y=${el.y} is outside the safe zone (${SAFE.top}-${SAFE.bottom})`);
}
for (const x of imagesOf(v)) {
  if (x.state === 'missing') errors.push(`missing picture ${x.name} (run: npm run images -- ${v.id}, then ask the user for it)`);
  if (x.state === 'placeholder') warnings.push(`${x.name} is still a placeholder: ask the user for it (out/${v.id}/images-needed.md)`);
  if (x.state !== 'ready' && !x.what) warnings.push(`${x.name} has no description in images, so the user cannot know what to send`);
}
if (t.elements.filter((e) => e.el.type === 'flag' || (e.el.type === 'shrink' && e.el.flags)).length === 0) warnings.push('no flag highlight, the signature element of the channel');

const words = t.beats.reduce((n, b) => n + b.words.length, 0), length = sec(t.frames);
if (!wide && (length < 40 || length > 60)) warnings.push(`runtime ${length.toFixed(1)}s, target is 45-60 s`);
if (!wide && (words < 115 || words > 170)) warnings.push(`${words} words, target is 135-165`);
v.beats.forEach((b, i) => {
  const say = t.beats[i].words.map((w) => w.text).join(' ');
  if (t.beats[i].words.length > (wide ? 34 : 22)) warnings.push(`beat ${i + 1}: ${t.beats[i].words.length} words, split it (one idea per beat)`);
  if (!b.hero.trim()) warnings.push(`beat ${i + 1}: no hero`);
  for (const el of b.elements ?? []) if ('text' in el && el.text && el.type !== 'groundLabel' && el.text.split(/\s+/).length >= 3 && say.toLowerCase().includes(el.text.replace(/\n/g, ' ').toLowerCase()))
    warnings.push(`beat ${i + 1}: "${el.text}" is shown and spoken word for word`);
});

// Something has to change on screen at least every 2.5 s.
/** Seconds for which an element keeps changing by itself. */
const busy = ({el}: (typeof t.elements)[number]) => (el.type === 'travel' ? (el.duration ?? 2) : el.type === 'breakaway' ? (el.duration ?? 4) : el.type === 'shrink' ? 0.6 : el.type === 'gather' ? el.count * 0.13 + 0.4 : el.type === 'sum' ? el.icons.length * 0.2 + 0.3 : el.type === 'reach' || el.type === 'flows' || el.type === 'depth' ? 1.6 : 0);
const events = [...new Set([0, ...t.elements.flatMap((e) => [e.from, Math.min(t.frames, e.from + Math.round(busy(e) * t.fps)), ...(e.page ? [...e.page.views, ...e.page.marks] : []), ...Object.values(e.cues ?? {}).filter((f) => f < t.frames)]), ...t.moves.flatMap((m) => [m.from, m.to]), t.frames])].sort((a, b) => a - b);
events.slice(1).forEach((e, i) => { if (sec(e - events[i]) > (wide ? 4 : 2.5)) warnings.push(`no visual change from ${sec(events[i]).toFixed(1)}s to ${sec(e).toFixed(1)}s`); });
for (let f = 0; f < t.frames; f += Math.round(t.fps / 4)) {
  const active = t.elements.filter((e) => f >= e.from && f < e.to && !['spotlight', 'shake', 'border', 'radar', 'board', 'blur', 'light', 'film', 'smoke'].includes(e.el.type) && !('quiet' in e.el && e.el.quiet));
  if (active.length > 4) { warnings.push(`${active.length} overlays at ${sec(f).toFixed(1)}s, keep to 2-3 focal elements`); break; }
}
t.moves.forEach((m) => { if ((m.pitch ?? 0) > 45) warnings.push(`camera pitch ${m.pitch} is above 45 degrees`); });
// The hook has to be readable at once, and a video needs more than one kind of scene.
const texts = t.elements.filter((e) => ['label', 'hook', 'callout', 'pin', 'counter', 'crowd', 'measure', 'groundLabel'].includes(e.el.type) && !('quiet' in e.el && e.el.quiet));
const ready = Math.min(...texts.map((e) => sec(e.from) + appearTime(e.el)));
if (ready > 1.2) warnings.push(`the first lettering is complete at ${Number.isFinite(ready) ? `${ready.toFixed(1)}s` : 'no time'}, a hook should be readable by about 1 s`);
const stage = t.elements.some(({el}) => ['board', 'page', 'profile', 'depth', 'scene', 'card', 'blur'].includes(el.type) || (el.type === 'footage' && el.shape === 'full'));
if (length > 30 && !stage) warnings.push('the whole video stays on the map: change the kind of scene at least once (footage, page, profile, board, blur with a sticker)');
for (const {el} of t.elements) if (el.type === 'profile') {
  if (el.heights.length < 3) errors.push('profile: give at least 3 heights');
  const drawn = (el.deck ?? Math.max(...el.heights)) - (el.measureAt === undefined ? Math.min(...el.heights) : el.heights[el.measureAt]);
  console.log(`profile "${el.text}": the yellow line spans ${drawn} m. Compare with the text and its source.`);
}
for (const {el} of t.elements) {
  if (el.type === 'reach' && el.to && el.text) console.log(`reach "${el.text}": the real distance is ${Math.round(distanceKm(el.center, el.to)).toLocaleString('en-US')} km.`);
  if (el.type === 'depth') for (const d of [el, ...(el.compare ? [el.compare] : [])]) if (parseFloat(d.text.replace(/,/g, '')) !== d.metres) warnings.push(`depth: "${d.text}" is drawn as ${d.metres} m, make both the same`);
  if (el.type === 'network' && (el.names.length < 3 || el.names.length > 8)) errors.push('network: 3 to 8 names');
  if (el.type === 'gather' && (el.count > 12 || el.count < 1)) errors.push('gather: draw 1 to 12 things and put the real number in total');
  if (el.type === 'reach' && !el.to && !el.km) errors.push('reach: give to or km');
  if (el.type === 'scene') {
    for (const l of el.lines ?? []) if (!el.actors[l.actor]) errors.push(`scene: line "${l.text}" has no actor ${l.actor}`);
    if (el.lines?.length) warnings.push('scene: spoken lines are invented unless a source has them. Say so in `facts`, and keep real people out of made-up quotes');
  }
}
// Neighbours need clearly different hues: warm against cool.
const hue = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  return d === 0 ? 0 : (60 * (max === r ? (g - b) / d + 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4)) % 360;
};
const areaFile = path.join(PUBLIC, 'geo', v.id, 'areas.json');
if (fs.existsSync(areaFile)) {
  const areas = JSON.parse(fs.readFileSync(areaFile, 'utf8'));
  const box = (a: string) => boxOf(groupParts(areas[a])[0].map((p) => p[0]));
  const fills = t.elements.flatMap((e) => (e.el.type === 'fill' && !e.el.texture && !e.el.hatch && areas[e.el.area] ? [{...e, el: e.el}] : []));
  fills.forEach((a, i) => fills.slice(i + 1).forEach((b) => {
    if (a.el.area === b.el.area || a.from >= b.to || b.from >= a.to) return;
    const [p, q] = [box(a.el.area), box(b.el.area)];
    if (p[0] > q[2] || q[0] > p[2] || p[1] > q[3] || q[1] > p[3]) return;
    const d = Math.abs(hue(a.el.color ?? v.accent ?? '#FF6B00') - hue(b.el.color ?? v.accent ?? '#FF6B00'));
    if (Math.min(d, 360 - d) < 45) warnings.push(`"${a.el.area}" and "${b.el.area}" are neighbours with similar colours, pair warm with cool`);
  }));
}
for (const s of t.tooShort) warnings.push(`${s.what} at ${s.at.toFixed(1)}s has ${s.has.toFixed(1)}s, needs ${s.needs.toFixed(1)}s: remove a camera move, end it later, or put a comma before its end cue`);
if (t.held) console.log(`${t.held.toFixed(1)} s of breaths added for reading time`);
if (!v.facts.length) warnings.push('no fact notes');

const rows = v.beats.map((b, i) => {
  const beat = t.beats[i];
  return `| ${i + 1} | ${sec(beat.from).toFixed(1)}-${sec(beat.to).toFixed(1)}s (${beat.from}-${beat.to}f) | ${b.say.replaceAll('|', '/')} | ${b.hero} | ${(b.elements ?? []).map((e) => e.type).join(', ')} |`;
});
const md = `# ${v.title}\n\n${length.toFixed(1)} s, ${words} words, ${t.draft ? 'ESTIMATED timing (no voiceover yet)' : 'timed to the voiceover'}\n\n| # | Time | Narration | Hero | On screen |\n|---|---|---|---|---|\n${rows.join('\n')}\n\n## Facts\n\n${v.facts.map((f) => `- ${f}`).join('\n')}\n`;
const out = path.join(ROOT, 'out', v.id);
fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, 'beats.md'), md);
fs.writeFileSync(path.join(out, 'blueprint.md'), blueprint(v, t));
console.log(md);
console.log(`Full production blueprint: out/${v.id}/blueprint.md\n`);
warnings.forEach((w) => console.log(`warning: ${w}`));
errors.forEach((e) => console.log(`ERROR: ${e}`));
if (wide) {
  const stamp = (f: number) => `${Math.floor(sec(f) / 60)}:${String(Math.floor(sec(f) % 60)).padStart(2, '0')}`;
  fs.writeFileSync(path.join(out, 'chapters.txt'), v.beats.flatMap((b, i) => (b.chapter ? [`${stamp(t.beats[i].from)} ${b.chapter}`] : [])).join('\n') + '\n');
}
if (errors.length) process.exit(1);
console.log(`check passed, ${warnings.length} warning(s)`);
