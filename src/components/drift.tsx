import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {ramp} from '../core/motion.ts';
import {C, MAP_FONT} from '../core/theme.ts';
import type {CardProps} from './custom.tsx';

/**
 * The Earth with moving continents: real satellite land on 12 rigid plates, drawn by a shader.
 * Positions come from public/drift/plates.json (drafts/supercontinent/plates.py): the past from published rotations, the future read off published maps.
 */
export type Plate = 'sam' | 'nam' | 'grn' | 'eur' | 'afr' | 'ara' | 'mad' | 'ind' | 'aus' | 'ant' | 'eas' | 'wan';
const PLATES: Plate[] = ['sam', 'nam', 'grn', 'eur', 'afr', 'ara', 'mad', 'ind', 'aus', 'ant', 'eas', 'wan'];
type V3 = [number, number, number];
type Q = [number, number, number, number];
/** at: seconds after the card appears, or 'm0', 'm1'... for the card's marks (with an offset: ['m0', -0.5]). */
type When = number | string | [string, number];
type World = 'novo' | 'ultima' | 'amasia' | 'aurica';
export type DriftScene = {
  shape: 'globe' | 'world';
  /** All four future worlds side by side, arrived. names: when they appear. */
  quad?: {names?: When; ask?: When; india?: When};
  /** Millions of years ago, moving through time; or a future world, 0 = today, 1 = arrived. */
  past?: {at: When; age: number; dur: number}[];
  future?: {world: World; steps: {at: When; k: number; dur: number}[]};
  /** Camera. globe: zoom 1 = the ball fills 88% of the height. world: whole-world map, zoom 1 = full width. */
  view: {at?: When; lat: number; lon: number; zoom: number; dur?: number}[];
  /** Words that ride on a plate, at today's coordinates. **word** is yellow. */
  labels?: {text: string; plate?: Plate; lat: number; lon: number; at: When; until?: When; size?: number; dy?: number; dx?: number; color?: string}[];
  title?: {text: string; at: When; until?: When}[];
  /** Counter of years at the bottom left. */
  clock?: boolean;
  flag?: {at: When; until?: When; strength?: number};
  /** A road over several plates: [plate, lat, lon]. */
  road?: {at: When; dur: number; points: [Plate, number, number][]; car?: string};
  arrows?: {plate?: Plate; from: [number, number]; to: [number, number]; at: When; until?: When; color?: string}[];
  /** Fossil leaves of Glossopteris (tongue-shaped, net veins), riding on plates. */
  leaves?: {plate: Plate; lat: number; lon: number; at: When}[];
  tint?: {kind: 'heat' | 'ice'; at: When};
  /** A picture in front of the Earth, from public/. */
  photos?: {src: string; x: number; y: number; width: number; height?: number; at: When; until?: When; caption?: string; captionAt?: When; plain?: boolean}[];
  note?: string;
};

const rad = Math.PI / 180;
const unit = (lat: number, lon: number): V3 => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)];
const turn = (q: Q, v: V3): V3 => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
const slerp = (a: Q, b: Q, t: number): Q => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const e = d < 0 ? (b.map((v) => -v) as Q) : b; d = Math.min(1, Math.abs(d));
  const o = Math.acos(d); if (o < 1e-4) return e;
  const s = Math.sin(o), p = Math.sin((1 - t) * o) / s, q = Math.sin(t * o) / s;
  return a.map((v, i) => v * p + e[i] * q) as Q;
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** World, its name, longitude in the middle, corner of the picture. */
const QUAD: [World, string, number, number, number][] = [['novo', 'Novopangaea', 110, 0, 0], ['ultima', 'Pangaea Ultima', 60, 1, 0], ['aurica', 'Aurica', 160, 0, 1], ['amasia', 'Amasia', 40, 1, 1]];

const FRAG = `#version 300 es
precision highp float;
uniform vec2 size, org; uniform bool ball; uniform vec3 view; uniform vec4 q[12]; uniform vec4 cone[12];
uniform float join, flagK, heat, ice; uniform vec4 flagBox;
uniform sampler2D land, ids, coast, flag;
out vec4 o;
const float PI = 3.14159265;
vec3 back(vec4 r, vec3 v){ vec3 u = -r.xyz; vec3 t = 2.0 * cross(u, v); return v + r.w * t + cross(u, t); }
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ return n3(p) * .52 + n3(p * 2.1) * .28 + n3(p * 4.4) * .2; }
void main(){
  vec2 s = gl_FragCoord.xy - org - size * .5; float k = 1080.0 / size.y; s *= k;
  vec3 p; float edge = 1.0, light = 1.0;
  vec3 dark = mix(vec3(.012, .035, .075), vec3(.03, .09, .17), exp(-dot(s, s) / 700000.0));
  float star = step(.9975, h(floor(s / 3.0))) * h(floor(s / 3.0) + 7.0); vec3 sky = dark + star * .45;
  if (ball) {
    float R = 475.0 * view.z; vec2 c = s / R; float d = length(c);
    edge = 1.0 - smoothstep(1.0 - 1.4 / R, 1.0 + 1.4 / R, d);
    sky += vec3(.16, .46, .75) * exp(-max(d - 1.0, 0.0) * 13.0) * .75;
    if (edge <= 0.0) { o = vec4(sky, 1); return; }
    float z = sqrt(max(0.0, 1.0 - min(d, 1.0) * min(d, 1.0)));
    float sa = sin(view.x), ca = cos(view.x); vec3 e = vec3(z * ca - c.y * sa, c.x, z * sa + c.y * ca);
    float so = sin(view.y), co = cos(view.y); p = vec3(e.x * co - e.y * so, e.x * so + e.y * co, e.z);
    light = mix(.5, 1.08, pow(z, .55)) * (1.0 + .08 * (c.y - c.x)); 
  } else {
    float hw = 915.0 * view.z; vec2 c = s / vec2(hw, hw * .5); c.y += view.x / (PI * .5);
    float x = c.x, y = c.y, inside = x * x + y * y; float aa = 2.0 / hw;
    edge = 1.0 - smoothstep(1.0 - aa * 2.0, 1.0 + aa, inside);
    if (edge <= 0.0) { sky += vec3(.16, .46, .75) * exp(-(inside - 1.0) * 5.0) * .35; o = vec4(sky, 1); return; }
    float th = asin(clamp(y, -1.0, 1.0)); float la = asin(clamp((2.0 * th + sin(2.0 * th)) / PI, -1.0, 1.0)); float lo = PI * clamp(x / max(cos(th), 1e-3), -1.0, 1.0) + view.y;
    p = vec3(cos(la) * cos(lo), cos(la) * sin(lo), sin(la)); light = mix(.8, 1.0, smoothstep(1.0, .55, inside));
  }
  float a1 = -999.0, a2 = -999.0; vec2 uv1 = vec2(0); int win = -1; vec3 loc = p; int gap = 0;
  for (int i = 0; i < 12; i++) {
    if (dot(p, cone[i].xyz) < cone[i].w) continue;
    vec3 v = back(q[i], p); vec2 uv = vec2(atan(v.y, v.x) / (2.0 * PI) + .5, .5 - asin(clamp(v.z, -1.0, 1.0)) / PI);
    int id = int(textureLod(ids, uv, 0.0).r * 255.0 + .5) / 16;
    if (id != i + 1) { bool a = i == 3 || i == 7 || i == 10, b = id == 4 || id == 8 || id == 11; if (a && b && textureLod(coast, uv, 0.0).g > .5) gap++; continue; }
    float d = (textureLod(coast, uv, 0.0).g * 255.0 - 128.0) * 4.0;
    if (d > a1) { a2 = a1; a1 = d; uv1 = uv; win = i; loc = v; } else if (d > a2) a2 = d;
  }
  vec3 np = loc * 30.0; float wave = fbm(p * 9.0);
  float meet = 0.0, belt = 0.0; vec3 rock = vec3(0);
  if (join > 0.0) {
    float f1 = fbm(np), f2 = fbm(np * 2.3 + 5.0);
    if (a1 < 0.0 && gap > 1) { a1 = max(a1, -60.0); a2 = -60.0; }
    meet = join * smoothstep(-640.0, -430.0, a1 + a2 + (f1 - .5) * 320.0);
    belt = join * exp(-pow((a1 - a2) / 210.0, 2.0)) * smoothstep(-650.0, -250.0, a1 + a2);
    rock = mix(vec3(.2, .19, .1), vec3(.5, .42, .29), f1) * (.72 + .6 * f2); rock = mix(rock, vec3(.88), smoothstep(.6, .8, f2) * smoothstep(.35, .7, belt) * .75);
  }
  float shore = max(smoothstep(-5.0, 5.0, a1), meet);
  vec3 sat = pow(textureLod(land, uv1, 0.0).rgb, vec3(.8)) * 1.06;
  vec3 deep = vec3(.022, .125, .215) * (.82 + .4 * wave), shelf = vec3(.07, .4, .48);
  vec3 sea = mix(deep, shelf, .8 * exp(min(a1, 0.0) / 95.0));
  vec3 g = mix(sat, rock, clamp(max(belt * .8, step(a1, 0.0) * meet), 0.0, 1.0));
  if (heat > 0.0) g = mix(g, vec3(.93, .3, .1) * (.55 + .7 * dot(g, vec3(.33))), heat * .62 * smoothstep(60.0, 330.0, max(a1, 0.0)));
  if (ice > 0.0) { float f = smoothstep(.72, .86, p.z + (fbm(np) - .5) * .16); g = mix(g, vec3(.93, .97, 1.0) * (.86 + .2 * fbm(np * 3.0)), ice * f * .92); sea = mix(sea, vec3(.75, .88, .95), ice * f * .5); }
  if (win == 7 && flagK > 0.0) {
    float inIndia = smoothstep(.35, .65, textureLod(coast, uv1, 0.0).b) * smoothstep(-5.0, 5.0, a1); vec2 f = vec2((uv1.x - flagBox.x) / (flagBox.z - flagBox.x), (uv1.y - flagBox.y) / (flagBox.w - flagBox.y));
    vec3 fl = texture(flag, clamp(f, 0.0, 1.0)).rgb; g = mix(g, fl * (.55 + .9 * dot(g, vec3(.33))), inIndia * flagK);
  }
  vec3 c = mix(sea, g, shore) * light;
  if (ball) c += vec3(.16, .46, .75) * .22 * pow(1.0 - clamp(light / 1.08, 0.0, 1.0), 1.4);
  o = vec4(mix(sky, c, edge), 1);
}`;

type Gl = {gl: WebGL2RenderingContext; at: (n: string) => WebGLUniformLocation | null; canvas: HTMLCanvasElement; poses: Record<string, Q[]>};
/** 3:2 like the real flag: 30.4 degrees high, 49 degrees of longitude at 22 N are one and a half times as long. */
const FLAG_BOX = {west: 55, east: 104, south: 6.7, north: 37.1};
let shared: Promise<Gl> | null = null;
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = staticFile(src); });
/** One WebGL picture for all cards: a browser allows only a few of them. */
const setup = () => (shared ??= (async () => {
  const [land, plates, flag, poses] = await Promise.all([load('drift/land.jpg'), load('drift/plates.png'), load('flags/in.svg'), fetch(staticFile('drift/plates.json')).then((r) => r.json())]);
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', {preserveDrawingBuffer: true, antialias: false})!;
  const prog = gl.createProgram()!;
  for (const [kind, src] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(kind)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader'); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog); gl.bindVertexArray(gl.createVertexArray());
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const f = document.createElement('canvas'); f.width = 900; f.height = 600; f.getContext('2d')!.drawImage(flag, 0, 0, 900, 600);
  ([['land', land, gl.LINEAR], ['ids', plates, gl.NEAREST], ['coast', plates, gl.LINEAR], ['flag', f, gl.LINEAR]] as const).forEach(([name, img, filter], i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, name === 'flag' ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(prog, name), i);
  });
  return {gl, canvas, poses, at: (n: string) => gl.getUniformLocation(prog, n)};
})());

/** Middle of each plate today and the angle that holds all of it with its shallow sea. */
const CONES: Record<Plate, [number, number, number]> = {sam: [-20, -62, 48], nam: [48, -98, 62], grn: [72, -41, 22], eur: [58, 62, 72], afr: [3, 17, 50], ara: [24, 45, 25], mad: [-19, 47, 18], ind: [22, 79, 28], aus: [-22, 146, 52], ant: [-78, 75, 42], eas: [20, 110, 48], wan: [-76, -110, 38]};

const Letters: React.FC<{text: string}> = ({text}) => <>{text.split('**').map((t, i) => <tspan key={i} fill={i % 2 ? C.yellowHot : undefined}>{t}</tspan>)}</>;
const style = (size: number, fill = '#fff'): React.CSSProperties => ({font: `800 ${size}px ${MAP_FONT}`, fill, textAnchor: 'middle', letterSpacing: -size * 0.02, filter: 'drop-shadow(0 3px 7px rgba(0,0,0,.85))'});

export const Drift: React.FC<CardProps & {scene: DriftScene}> = ({frame, fps, marks, scene}) => {
  const [kit, setKit] = useState<Gl | null>(null), [wait] = useState(() => delayRender('drift globe')), ref = useRef<HTMLCanvasElement>(null), t = frame / fps;
  const when = (w: When): number => typeof w === 'number' ? w * fps : typeof w === 'string' ? marks[Number(w.slice(1))] : marks[Number(w[0].slice(1))] + w[1] * fps;
  const life = (a: When, b?: When) => ramp(frame, when(a), 0.4 * fps) * (b === undefined ? 1 : 1 - ramp(frame, when(b) - 0.25 * fps, 0.25 * fps, 'soft'));
  React.useEffect(() => { setup().then(setKit); }, []);

  // Where the plates are now
  let age = 0, k = 0;
  if (scene.past) { age = scene.past[0].age; for (const p of scene.past.slice(1)) age = mix(age, p.age, ramp(frame, when(p.at), p.dur * fps, 'glide')); }
  if (scene.future) { k = scene.future.steps[0].k; for (const p of scene.future.steps.slice(1)) k = mix(k, p.k, ramp(frame, when(p.at), p.dur * fps, 'glide')); }
  const poses = kit?.poses, still: Q = [0, 0, 0, 1];
  const pose = PLATES.map((_, i): Q => {
    if (!poses) return still;
    if (scene.future) return slerp(poses['0'][i], poses[scene.future.world][i], k);
    const a = Math.min(200, Math.max(0, age)), lo = Math.floor(a / 10) * 10, hi = Math.min(200, lo + 10);
    return slerp(poses[lo][i], poses[hi][i], hi === lo ? 0 : (a - lo) / 10);
  });
  // Camera, never quite still
  let cam = scene.view[0];
  for (const v of scene.view.slice(1)) { const e = ramp(frame, when(v.at ?? 0), (v.dur ?? 2) * fps, 'glide'); cam = {...cam, lat: mix(cam.lat, v.lat, e), lon: mix(cam.lon, v.lon, e), zoom: cam.zoom * (v.zoom / cam.zoom) ** e}; }
  const ball = scene.shape === 'globe', lat = cam.lat, lon = cam.lon + Math.sin(t * 0.33) * (ball ? 2.2 : 0.8), zoom = cam.zoom * (1 + t * 0.0022);

  const project = (w: V3, mid = lon): {x: number; y: number; z: number} => {
    const l0 = mid * rad, p0 = lat * rad;
    if (ball) { const x1 = w[0] * Math.cos(l0) + w[1] * Math.sin(l0), y1 = -w[0] * Math.sin(l0) + w[1] * Math.cos(l0), R = 475 * zoom; return {x: 960 + y1 * R, y: 540 - (w[2] * Math.cos(p0) - x1 * Math.sin(p0)) * R, z: x1 * Math.cos(p0) + w[2] * Math.sin(p0)}; }
    const la = Math.asin(w[2]); let lo = Math.atan2(w[1], w[0]) - l0; lo = ((lo + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    let th = la; for (let i = 0; i < 9; i++) th -= (2 * th + Math.sin(2 * th) - Math.PI * Math.sin(la)) / Math.max(0.02, 2 + 2 * Math.cos(2 * th));
    const hw = 915 * zoom; return {x: 960 + (lo / Math.PI) * Math.cos(th) * hw, y: 540 - (Math.sin(th) - p0 / (Math.PI / 2)) * hw * 0.5, z: 1};
  };
  const spot = (plate: Plate | undefined, la: number, lo: number) => { const v = unit(la, lo); return project(plate ? turn(pose[PLATES.indexOf(plate)], v) : v); };

  useLayoutEffect(() => {
    if (!kit || !ref.current) return;
    const {gl, canvas, at} = kit, out = ref.current, density = Math.min(2, window.devicePixelRatio || 1), w = Math.round(1920 * density), h = Math.round(1080 * density);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (out.width !== w) { out.width = w; out.height = h; }
    const b = FLAG_BOX, paint = (x: number, y: number, pw: number, ph: number, p: Q[], v: V3, join: number) => {
      gl.viewport(x, y, pw, ph); gl.uniform2f(at('org'), x, y); gl.uniform2f(at('size'), pw, ph); gl.uniform1i(at('ball'), ball ? 1 : 0); gl.uniform3f(at('view'), ...v);
      gl.uniform4fv(at('q'), p.flat()); gl.uniform1f(at('join'), join);
      gl.uniform4fv(at('cone'), PLATES.flatMap((name, i) => { const [la, lo, r] = CONES[name]; return [...turn(p[i], unit(la, lo)), Math.cos(r * rad)]; }));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    gl.uniform1f(at('flagK'), scene.flag ? life(scene.flag.at, scene.flag.until) * (scene.flag.strength ?? 0.72) : 0);
    gl.uniform1f(at('heat'), scene.tint?.kind === 'heat' ? ramp(frame, when(scene.tint.at), 2.2 * fps, 'glide') : 0);
    gl.uniform1f(at('ice'), scene.tint?.kind === 'ice' ? ramp(frame, when(scene.tint.at), 2.2 * fps, 'glide') : 0);
    gl.uniform4f(at('flagBox'), b.west / 360 + 0.5, 0.5 - b.north / 180, b.east / 360 + 0.5, 0.5 - b.south / 180);
    if (scene.quad) for (const [world, , mid, i, j] of QUAD) paint((i * w) / 2, ((1 - j) * h) / 2, w / 2, h / 2, kit.poses[world], [0, (mid + Math.sin(t * 0.4 + i + j) * 3) * rad, 1.04 * zoom], 1);
    else paint(0, 0, w, h, pose, [lat * rad, lon * rad, zoom], scene.future ? ramp(k * 100, 78, 22, 'soft') : 0);
    out.getContext('2d')!.drawImage(canvas, 0, 0);
    continueRender(wait);
  });

  // The road: a smooth line over the joined land
  let road: React.ReactNode = null;
  if (scene.road && poses) {
    const r = scene.road, pts = r.points.map(([p, a, b]) => turn(pose[PLATES.indexOf(p)], unit(a, b))), line: {x: number; y: number}[] = [];
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 24; j++) {
      const u = j / 24, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      const v = [0, 1, 2].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * u + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * u * u + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * u ** 3)) as V3, m = Math.hypot(...v);
      line.push(project([v[0] / m, v[1] / m, v[2] / m]));
    }
    const g = ramp(frame, when(r.at), r.dur * fps, 'glide'), f = g * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)), head = {x: mix(line[i].x, line[i + 1].x, f - i), y: mix(line[i].y, line[i + 1].y, f - i)};
    const d = [...line.slice(0, i + 1), head].map((p, j) => `${j ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
    if (g > 0) road = <><path d={d} fill="none" stroke="#1b1b1b" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} /><path d={d} fill="none" stroke={C.yellow} strokeWidth={5} strokeDasharray="20 14" strokeLinecap="round" />
      {r.car ? <image href={staticFile(r.car)} x={-62} y={-82} width={124} height={90} preserveAspectRatio="xMidYMax meet" transform={`translate(${head.x} ${head.y}) scale(${line[i + 1].x < line[i].x ? -1 : 1} 1)`} opacity={ramp(frame, when(r.at), 0.3 * fps)} style={{filter: 'drop-shadow(0 4px 5px rgba(0,0,0,.6))'}} /> : null}</>;
  }
  const years = scene.future ? Math.round((k * 200) / 5) * 5 : Math.round(age);
  return <div style={{position: 'absolute', inset: 0, background: '#050f1d'}}>
    <canvas ref={ref} style={{position: 'absolute', inset: 0, width: 1920, height: 1080}} />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      {road}
      {scene.quad ? QUAD.map(([world, name, mid, i, j], n) => <g key={world}>
        {scene.quad!.india === undefined || !poses ? null : (() => {
          const p = project(turn(poses[world][PLATES.indexOf('ind')], unit(22, 79)), mid + Math.sin(t * 0.4 + i + j) * 3), x = 480 + i * 960 + (p.x - 960) * 0.52, y = 270 + j * 540 + (p.y - 540) * 0.52, on = when(scene.quad!.india!) + n * 0.28 * fps, g = ramp(frame, on, 0.5 * fps), beat = ((frame - on) / fps * 0.7) % 1;
          return <g opacity={g}><circle cx={x} cy={y} r={mix(150, 56, g)} fill="none" stroke={C.yellowHot} strokeWidth={9} /><circle cx={x} cy={y} r={56 + 44 * beat} fill="none" stroke={C.yellowHot} strokeWidth={4} opacity={1 - beat} /></g>;
        })()}
        <text x={i ? 1884 : 36} y={56 + j * 540} opacity={scene.quad!.names === undefined ? 0 : life(scene.quad!.names)} style={{...style(48), textAnchor: i ? 'end' : 'start'}}>{name}</text>
        {scene.quad!.ask === undefined ? null : <text x={480 + i * 960} y={340 + j * 540} opacity={life(scene.quad!.ask)} style={style(210, C.yellowHot)}>?</text>}</g>) : null}
      {scene.arrows?.map((a, i) => { const p = spot(a.plate, ...a.from), q = spot(a.plate, ...a.to), g = ramp(frame, when(a.at), 0.8 * fps, 'glide'), x = mix(p.x, q.x, g), y = mix(p.y, q.y, g), r = Math.atan2(q.y - p.y, q.x - p.x) / rad;
        return p.z > 0.15 && g > 0 ? <g key={i} opacity={life(a.at, a.until)} fill="none" stroke={a.color ?? C.yellow} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.7))'}}><path d={`M${p.x} ${p.y}L${x} ${y}`} /><path d="M-30 -24L0 0L-30 24" transform={`translate(${x} ${y}) rotate(${r})`} /></g> : null; })}
      {scene.leaves?.map((l, i) => { const p = spot(l.plate, l.lat, l.lon), g = ramp(frame, when(l.at), 0.45 * fps); return g > 0 ? <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${i ? 14 : -12}) scale(${g * 1.15})`} opacity={g} style={{filter: 'drop-shadow(0 5px 7px rgba(0,0,0,.65))'}}>
        <path d="M0 78C-38 40 -40 -40 0 -84C40 -40 38 40 0 78Z" fill="#8a5a2c" stroke="#2c1a0c" strokeWidth={6} /><path d="M0 92V-72" stroke="#2c1a0c" strokeWidth={6} strokeLinecap="round" />
        {[-46, -28, -10, 8, 26, 44].map((y) => <path key={y} d={`M0 ${y + 14}Q-14 ${y + 6} -23 ${y - 6}M0 ${y + 14}Q14 ${y + 6} 23 ${y - 6}`} fill="none" stroke="#2c1a0c" strokeWidth={3} />)}</g> : null; })}
      {scene.labels?.map((l, i) => { const p = spot(l.plate, l.lat, l.lon), o = life(l.at, l.until) * (ball ? Math.min(1, Math.max(0, (p.z - 0.12) * 6)) : 1); return o > 0 ? <text key={i} x={p.x + (l.dx ?? 0)} y={p.y + (l.dy ?? 0) + (1 - ramp(frame, when(l.at), 0.4 * fps)) * 22} opacity={o} style={style(l.size ?? 56, l.color)} dominantBaseline="middle"><Letters text={l.text} /></text> : null; })}
      {scene.photos?.map((f, i) => { const o = life(f.at, f.until), hgt = f.height ?? f.width; return o > 0 ? <g key={i} opacity={o} transform={`translate(${f.x} ${f.y + (1 - ramp(frame, when(f.at), 0.5 * fps)) * 40}) scale(${1 + Math.max(0, frame - when(f.at)) / fps * 0.004})`} style={{filter: 'drop-shadow(0 14px 26px rgba(0,0,0,.6))'}}>
        {f.plain ? null : <rect x={-f.width / 2 - 10} y={-hgt / 2 - 10} width={f.width + 20} height={hgt + 20} fill="#f4efe6" />}
        <image href={staticFile(f.src)} x={-f.width / 2} y={-hgt / 2} width={f.width} height={hgt} preserveAspectRatio={f.plain ? 'xMidYMid meet' : 'xMidYMid slice'} />
        {f.caption ? <text y={hgt / 2 + 66} opacity={f.captionAt === undefined ? 1 : life(f.captionAt)} style={style(46)}><Letters text={f.caption} /></text> : null}</g> : null; })}
      {scene.title?.map((l, i) => <text key={i} x={960} y={118 + (1 - ramp(frame, when(l.at), 0.4 * fps)) * 24} opacity={life(l.at, l.until)} style={style(88)}><Letters text={l.text} /></text>)}
      {scene.clock ? <text x={96} y={900} style={{...style(74, C.yellowHot), textAnchor: 'start', fontVariantNumeric: 'tabular-nums'}}>{years === 0 ? 'Today' : scene.future ? `+${years}` : years}{years ? <tspan fill="#fff" fontSize={46}>{scene.future ? ' million years' : ' million years ago'}</tspan> : null}</text> : null}
      {scene.note ? <text x={1880} y={1050} style={{...style(26, '#c9d8e4'), textAnchor: 'end', letterSpacing: 0}}>{scene.note}</text> : null}
    </svg>
  </div>;
};
