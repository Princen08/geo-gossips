import {COUNT_FRAMES_60, parseSay, type Timeline} from '../../src/core/timeline.ts';
import {cameraAt} from '../../src/core/motion.ts';
import {C} from '../../src/core/theme.ts';
import type {Element, VideoConfig} from '../../src/core/types.ts';

const ON_MAP = ['fill', 'border', 'flag', 'spotlight', 'route', 'circle', 'lift', 'groundLabel', 'split', 'heatmap'];
/** Technique tags of the brief, detected from what the video really uses. */
const TECH: [string, (v: VideoConfig, el: Element[]) => boolean][] = [
  ['SWARM_HOOK', (_, e) => e.some((x) => x.type === 'swarm')],
  ['CROWD_TO_COUNTRY', (_, e) => e.some((x) => x.type === 'crowd')],
  ['HEIGHT_IN_OBJECTS', (_, e) => e.some((x) => x.type === 'stack')],
  ['SMOKE_CHANGE', (_, e) => e.some((x) => x.type === 'smoke')],
  ['PAST_THE_LENS', (_, e) => e.some((x) => (x.type === 'crowd' || x.type === 'sticker') && x.enter === 'past')],
  ['SIDE_VIEW', (_, e) => e.some((x) => x.type === 'profile')],
  ['STAGE_SLIDE', (_, e) => e.some((x) => 'slide' in x && !!x.slide)],
  ['FOCUS_BLUR', (_, e) => e.some((x) => x.type === 'blur')],
  ['EMPTY_REACH', (_, e) => e.some((x) => x.type === 'reach')],
  ['VOLCANO_ERUPTS', (_, e) => e.some((x) => x.type === 'eruption')],
  ['LAND_BREAKS_AWAY', (_, e) => e.some((x) => x.type === 'breakaway')],
  ['SHOCK_RINGS', (_, e) => e.some((x) => x.type === 'quake')],
  ['STREAMS', (_, e) => e.some((x) => x.type === 'flows')],
  ['LIGHT_CIRCLE', (_, e) => e.some((x) => x.type === 'light')],
  ['TRAVELLER', (_, e) => e.some((x) => x.type === 'travel')],
  ['NAME_NETWORK', (_, e) => e.some((x) => x.type === 'network')],
  ['GATHER_COUNT', (_, e) => e.some((x) => x.type === 'gather')],
  ['REASONS_SUM', (_, e) => e.some((x) => x.type === 'sum')],
  ['SPEC_LINE', (_, e) => e.some((x) => x.type === 'spec')],
  ['BRIDGE_WHAT_IF', (_, e) => e.some((x) => x.type === 'bridge')],
  ['ACTED_SCENE', (_, e) => e.some((x) => x.type === 'scene')],
  ['DEPTH_CUT', (_, e) => e.some((x) => x.type === 'depth')],
  ['FILM_JUMP', (_, e) => e.some((x) => x.type === 'film')],
  ['PUN_SWAP', (_, e) => e.some((x) => x.type === 'swap')],
  ['LASER_STARBURST', (_, e) => e.some((x) => x.type === 'laser')],
  ['ROUTE_SLAM_X', (_, e) => e.some((x) => x.type === 'route') && e.some((x) => x.type === 'x')],
  ['HEX_VIDEO_LEAD', (_, e) => e.some((x) => x.type === 'footage' && x.shape !== 'full')],
  ['DIMMED_DATA_COUNTER', (v) => v.beats.some((b) => b.grade === 'data' && b.elements?.some((x) => x.type === 'counter'))],
  ['SATELLITE_HEATMAP', (_, e) => e.some((x) => x.type === 'heatmap')],
  ['LIFT_OVERLAY', (_, e) => e.some((x) => x.type === 'lift')],
  ['SPLIT_PERCENT_PILLS', (_, e) => e.some((x) => x.type === 'split')],
  ['SCALE_OBJECT_STICKER', (_, e) => e.some((x) => x.type === 'sticker' && x.center)],
  ['STICKER_CONTRAST', (_, e) => e.filter((x) => x.type === 'sticker').length > 1],
  ['PROFILE_CUTAWAY', (_, e) => e.some((x) => x.type === 'card')],
  ['WEATHER_TERRAIN_VFX', (_, e) => e.some((x) => x.type === 'weather' || (x.type === 'fill' && x.texture))],
  ['HAZARD_PINS_FLOW', (_, e) => e.some((x) => x.type === 'icons' || x.type === 'radar')],
  ['TOOL_PROP_REDRAW', (_, e) => e.some((x) => x.type === 'border' && x.erase)],
  ['ISLANDS_MOVE', (_, e) => e.some((x) => x.type === 'haul')],
  ['FLAG_PINS_FLIP', (_, e) => e.some((x) => x.type === 'flagPin')],
  ['FLAG_RAISED', (_, e) => e.some((x) => x.type === 'pole')],
  ['FLAG_SKIT_BEAT', (_, e) => e.some((x) => x.type === 'flagBuddy')],
  ['TRACKED_REALITY_REVEAL', (_, e) => e.some((x) => x.type === 'footage' && x.shape === 'full')],
  ['GLOBE_WRAP_FINALE', (v) => (v.beats.at(-1)?.camera?.at(-1)?.zoom ?? 9) < 3.8],
];
const describe = (el: Element) => {
  const skip = new Set(['type', 'at', 'until', 'sfx', 'points', 'path']);
  const props = Object.entries(el).filter(([k, v]) => !skip.has(k) && v !== undefined).map(([k, v]) => `${k} ${Array.isArray(v) ? v.map((x) => (x && typeof x === 'object' ? JSON.stringify(x) : x)).join(', ') : String(v).replace(/\n/g, ' / ')}`);
  return `**${el.type}** ${props.join('; ')}`;
};
const cell = (s: string[]) => (s.length ? s.join('<br>').replaceAll('|', '/') : '-');

/** The four-part production document of the brief, generated from the video itself so it can never drift from it. */
export const blueprint = (v: VideoConfig, t: Timeline) => {
  const all = v.beats.flatMap((b) => b.elements ?? []);
  const sec = (f: number) => (f / t.fps).toFixed(1);
  const tags = TECH.filter(([, test]) => test(v, all)).map(([n]) => `[TECH: ${n}]`);
  const words = v.beats.reduce((n, b) => n + parseSay(b.say).length, 0);
  const inBeat = (f: number, i: number) => f >= t.beats[i].from && f < t.beats[i].to;
  const rows = v.beats.map((b, i) => {
    const beat = t.beats[i];
    const mine = t.elements.filter((e) => e.id.startsWith(`b${i}e`));
    const line = (e: (typeof mine)[number]) => `${describe(e.el)} (f${e.from}-${e.to})`;
    const cams = t.moves.filter((m) => inBeat(m.from, i)).map((m) => {
      const p = cameraAt(m.to, v, t);
      return `f${m.from}-${m.to}: ${p.center[1].toFixed(2)}, ${p.center[0].toFixed(2)}; z${p.zoom.toFixed(1)}; pitch ${p.pitch.toFixed(0)}°; bearing ${p.bearing.toFixed(0)}°; ${m.ease}`;
    });
    const sfx = t.sfx.filter((s) => s.name !== 'tick' && inBeat(s.at, i)).map((s) => `${s.name} f${s.at}`);
    if (mine.some((e) => e.el.type === 'counter')) sfx.push(`tick loop over ${Math.round((COUNT_FRAMES_60 * t.fps) / 60)} frames`);
    return `| ${sec(beat.from)}-${sec(beat.to)}s (${beat.from}-${beat.to}f) | ${b.say.replaceAll('|', '/')} | ${cell(cams)} | grade ${beat.grade}<br>${cell(mine.filter((e) => ON_MAP.includes(e.el.type)).map(line))} | ${cell(mine.filter((e) => !ON_MAP.includes(e.el.type)).map(line))} | ${cell(sfx)} |`;
  });
  const media = [...new Set(all.flatMap((e) => (e.type === 'crowd' ? (e.srcs ?? []).map((x) => `public/stickers/${x}`) : 'src' in e && e.src ? [`${e.type === 'footage' || e.type === 'page' ? 'public/footage' : 'public/stickers'}/${e.src}`] : [])))];
  const used = [...new Set(t.sfx.map((s) => s.name))];
  return `# ${v.title}: production blueprint

## 1. Voiceover script (${sec(t.frames)} s, ${words} words${t.draft ? ', timing estimated' : ', timed to the voiceover'})

${v.beats.map((b, i) => `${i + 1}. ${b.say}`).join('\n')}

## 2. Global style and audio

| Item | Value |
|---|---|
| Accent | ${v.accent ?? C.focus} |
| Palette used | ${[...new Set(all.flatMap((e) => ('color' in e && e.color ? [e.color] : [])))].join(', ') || 'defaults'} |
| Type | Roboto 800 map names (letter by letter), 600 captions (46 px), 900 tabular numerals (132 px) |
| Imagery | ${v.imagery === 'esri' ? 'Esri World Imagery (streamed) over NASA Blue Marble' : 'NASA Blue Marble + ESA WorldCover Sentinel-2'}, boundaries: Natural Earth (${v.worldview}) |
| Music | ${v.music === false ? 'none' : (v.music ?? 'music/where-maps-end.wav')}; ducked 3 dB, attack 60 ms, release 280 ms |
| Voice | 80 Hz high-pass, 3:1 compression, clarity at 3.5 kHz; master -14 LUFS, -1 dBTP |
| Techniques | ${tags.join(' ')} |

## 3. Production table (${t.fps} fps)

| Time and frames | Narration | Camera (lat, lon) | Grade and map overlays | Stickers, icons, counters | SFX |
|---|---|---|---|---|---|
${rows.join('\n')}

## 4. Assets and SFX

${media.length ? media.map((m) => `- \`${m}\`: ${m.startsWith('public/footage') ? 'photo or video' : 'one object, transparent background, no outline (the white sticker edge is added in code)'}`).join('\n') + `\n\nWhat to send: \`npm run images -- ${v.id}\`` : '- No photo or sticker assets needed.'}

| Sound | Files, in turn | Frames |
|---|---|---|
${used.map((n) => `| ${n} | ${[...new Set(t.sfx.filter((s) => s.name === n).map((s) => s.file.replace(/^sfx\/(library\/)?|\.wav$/g, '')))].join(', ')} | ${t.sfx.filter((s) => s.name === n).slice(0, 12).map((s) => s.at).join(', ')} |`).join('\n')}

## Facts

${v.facts.map((f) => `- ${f}`).join('\n')}
`;
};
