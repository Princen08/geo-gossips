/**
 * Seven famous monuments drawn by code, in the look of the picture library (soft shading, dark-brown outline, no white border).
 *   npx tsx scripts/fx/monuments.ts     public/stickers/monuments/*.png, each marked as a placeholder until the user sends or approves a picture
 *   ... --keep                          leaves pictures that are no longer placeholders alone (always on; the flag is only a reminder)
 * They stand upright: leaning, falling and hugging is done by the `monument` element.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {PUBLIC} from '../lib/util.ts';
import {fingerprint, markerOf} from '../lib/images.ts';

const INK = '#3b2618', dir = path.join(PUBLIC, 'stickers/monuments');
type P = [number, number];
const poly = (p: P[], fill: string, w = 7, extra = '') => `<path d="M${p.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`;
const line = (p: P[], color = INK, w = 3, o = 1) => `<path d="M${p.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const shape = (d: string, fill: string, w = 7, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, s = 6, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${INK}" stroke-width="${s}" stroke-linejoin="round"/>`;
const grad = (id: string, stops: [number, string][], flat = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${flat ? 1 : 0}" y2="${flat ? 0 : 1}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A pointed Mughal arch standing on y, w wide, h high. */
const pointed = (cx: number, y: number, w: number, h: number) => `M${cx - w / 2} ${y}V${y - h * 0.6}C${cx - w / 2} ${y - h * 0.84} ${cx - w * 0.18} ${y - h * 0.9} ${cx} ${y - h}C${cx + w * 0.18} ${y - h * 0.9} ${cx + w / 2} ${y - h * 0.84} ${cx + w / 2} ${y - h * 0.6}V${y}Z`;
const round = (cx: number, y: number, w: number, h: number) => `M${cx - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} ${y - h + w / 2}V${y}Z`;

const pyramid = () => {
  const top: P = [640, 26], left: P = [24, 770], front: P = [800, 850], right: P = [1176, 742], n = 24;
  // Courses of blocks: the outer edges are small steps.
  const steps = (a: P, b: P, dir: number) => Array.from({length: n}, (_, i) => { const p = mix(a, b, i / n), q = mix(a, b, (i + 1) / n); return [p, [q[0] + dir * 3, p[1] + 4]] as P[]; }).flat();
  let s = poly([top, ...steps(top, left, -1), left, front], 'url(#lit)') + poly([top, ...steps(top, right, 1), right, front], 'url(#dark)');
  for (let i = 1; i < n; i++) {
    const t = i / n, l = mix(top, left, t), f = mix(top, front, t), r = mix(top, right, t);
    s += line([l, f], '#8a5a1e', 3, 0.55) + line([f, r], '#5b3714', 3, 0.6);
    const l0 = mix(top, left, (i - 1) / n), f0 = mix(top, front, (i - 1) / n), r0 = mix(top, right, (i - 1) / n);
    for (let k = 1; k < i * 0.7; k++) { const u = (k + (i % 2) * 0.5) / (i * 0.7); if (u < 0.97) s += line([mix(l0, f0, u), mix(l, f, u)], '#8a5a1e', 2.4, 0.42); }
    for (let k = 1; k < i * 0.42; k++) { const u = (k + (i % 2) * 0.5) / (i * 0.42); if (u < 0.96) s += line([mix(f0, r0, u), mix(f, r, u)], '#4a2c10', 2.4, 0.45); }
  }
  const c = 0.16;
  s += poly([top, mix(top, left, c), mix(top, front, c)], '#fff3b0', 6) + poly([top, mix(top, right, c), mix(top, front, c)], '#f3bd3c', 6);
  s += line([mix(top, front, c), front], '#ffe9a6', 5, 0.75);
  return {w: 1200, h: 880, defs: grad('lit', [[0, '#e8b04a'], [0.6, '#f7d27a'], [1, '#ffe39a']]) + grad('dark', [[0, '#b97a2c'], [1, '#8e5a20']]), s};
};

const taj = () => {
  const M = 'url(#marble)', cx = 700, base = 1010;
  const minaret = (x: number, y: number, h: number, w: number) => {
    let r = poly([[x - w * 0.62, y], [x - w * 0.42, y - h], [x + w * 0.42, y - h], [x + w * 0.62, y]], M);
    for (const t of [0.34, 0.67, 1]) r += rect(x - w * 0.8, y - h * t - 9, w * 1.6, 18, '#fbf7ec', 5, 4);
    const t = y - h - 9;
    r += rect(x - w * 0.36, t - w * 0.8, w * 0.72, w * 0.8, '#b9c3d1', 5);
    r += shape(`M${x - w * 0.55} ${t - w * 0.8}C${x - w * 0.75} ${t - w * 1.6} ${x - w * 0.1} ${t - w * 1.7} ${x} ${t - w * 2.2}C${x + w * 0.1} ${t - w * 1.7} ${x + w * 0.75} ${t - w * 1.6} ${x + w * 0.55} ${t - w * 0.8}Z`, 'url(#dome)', 5);
    return r + line([[x, t - w * 2.2], [x, t - w * 2.7]], '#d9a62a', 6);
  };
  const dome = (x: number, y: number, w: number, h: number, sw = 7) => shape(`M${x - w * 0.42} ${y}C${x - w * 0.68} ${y - h * 0.42} ${x - w * 0.42} ${y - h * 0.72} ${x - w * 0.16} ${y - h * 0.87}C${x - w * 0.06} ${y - h * 0.93} ${x - w * 0.02} ${y - h * 0.96} ${x} ${y - h}C${x + w * 0.02} ${y - h * 0.96} ${x + w * 0.06} ${y - h * 0.93} ${x + w * 0.16} ${y - h * 0.87}C${x + w * 0.42} ${y - h * 0.72} ${x + w * 0.68} ${y - h * 0.42} ${x + w * 0.42} ${y}Z`, 'url(#dome)', sw);
  const finial = (x: number, y: number, h: number) => line([[x, y + 4], [x, y - h]], '#b8801c', 9) + `<circle cx="${x}" cy="${y - h * 0.35}" r="${h * 0.13}" fill="#ffd34d" stroke="${INK}" stroke-width="4"/><circle cx="${x}" cy="${y - h * 0.72}" r="${h * 0.085}" fill="#ffd34d" stroke="${INK}" stroke-width="4"/>`;
  let s = minaret(270, base - 60, 590, 50) + minaret(1130, base - 60, 590, 50);
  // Two small kiosks, then the drum and the great dome.
  for (const x of [cx - 205, cx + 205]) s += rect(x - 52, 442, 104, 62, '#c3ccd9') + [-30, 0, 30].map((d) => shape(round(x + d, 502, 20, 48), '#76849a', 3)).join('') + dome(x, 444, 118, 118) + finial(x, 326, 34);
  s += rect(cx - 128, 420, 256, 84, M) + line([[cx - 128, 446], [cx + 128, 446]], '#8b97a8', 4) + dome(cx, 424, 318, 330, 8) + shape(`M${cx - 58} 152C${cx - 36} 128 ${cx - 10} 118 ${cx} 92C${cx + 10} 118 ${cx + 36} 128 ${cx + 58} 152C${cx + 24} 166 ${cx - 24} 166 ${cx - 58} 152Z`, '#dfe5ee', 4) + finial(cx, 96, 74);
  // Main block with cut corners.
  s += poly([[cx - 340, base - 60], [cx - 340, 520], [cx - 262, 500], [cx - 262, base - 60]], 'url(#side)') + poly([[cx + 340, base - 60], [cx + 340, 520], [cx + 262, 500], [cx + 262, base - 60]], '#b9c3d3') + rect(cx - 262, 500, 524, base - 560, M);
  for (const [x, w] of [[cx - 301, 44], [cx + 301, 44], [cx - 200, 76], [cx + 200, 76]] as const) for (const y of [726, 930]) s += shape(pointed(x, y, w, 158), '#e8edf4', 4) + shape(pointed(x, y - 4, w * 0.62, 112), '#66748c', 4);
  s += rect(cx - 142, 462, 284, base - 522, '#fdfaf1') + rect(cx - 118, 488, 236, base - 548, '#eef1f5', 4) + shape(pointed(cx, base - 62, 188, 408), '#cfd8e4', 6) + shape(pointed(cx, base - 62, 128, 268), '#55637c', 5) + shape(pointed(cx, base - 62, 62, 128), '#2f3b52', 4);
  s += line([[cx - 104, 500], [cx + 104, 500]], '#c79a35', 5) + line([[cx - 254, 516], [cx - 150, 516]], '#c79a35', 4) + line([[cx + 254, 516], [cx + 150, 516]], '#c79a35', 4);
  for (const x of [cx - 142, cx + 142, cx - 262, cx + 262]) s += line([[x, 500], [x, x === cx - 142 || x === cx + 142 ? 424 : 462]], INK, 13) + line([[x, 498], [x, x === cx - 142 || x === cx + 142 ? 428 : 466]], '#fdfaf1', 6);
  // Plinth and the two front minarets.
  s += rect(96, base - 60, 1208, 74, 'url(#plinth)') + Array.from({length: 19}, (_, i) => shape(round(148 + i * 61.4, base + 12, 36, 52), '#c2cbd8', 3)).join('') + minaret(118, base - 40, 760, 62) + minaret(1282, base - 40, 760, 62) + rect(50, base + 10, 1300, 34, '#d8b98c');
  return {w: 1400, h: 1060, defs: grad('marble', [[0, '#ffffff'], [0.6, '#f4f3ee'], [1, '#c9d2df']]) + grad('dome', [[0, '#ffffff'], [0.55, '#f6f4ee'], [1, '#b4c0d1']]) + grad('side', [[0, '#e3e8ef'], [1, '#f3f4f3']]) + grad('plinth', [[0, '#fbf8f0'], [1, '#cfd6e0']]), s};
};

const eiffel = () => {
  const cx = 400, foot = 1480, head = 120;
  /** Half the width of the tower at height y (0 = foot, 1 = top): the famous curve. */
  const half = (t: number) => 14 + 352 * (1 - t) ** 3.1, y = (t: number) => foot - (foot - head) * t;
  const inner = (t: number) => Math.max(0, half(t) - (118 - 170 * t));
  const L1 = 0.2, L2 = 0.4, L3 = 0.88;
  let s = '';
  const leg = (sign: number, from: number, to: number) => {
    const N = 14, ts = Array.from({length: N + 1}, (_, i) => from + ((to - from) * i) / N);
    let r = poly([...ts.map((t) => [cx + sign * half(t), y(t)] as P), ...[...ts].reverse().map((t) => [cx + sign * inner(t), y(t)] as P)], sign < 0 ? '#a8703f' : '#8a5730', 7);
    for (let i = 0; i < N; i += 2) {
      const a = ts[i], b = ts[i + 2], o = (t: number): P => [cx + sign * (half(t) - 7), y(t)], q = (t: number): P => [cx + sign * (inner(t) + 7), y(t)];
      r += line([o(a), q(b)], '#4a2c17', 6) + line([q(a), o(b)], '#4a2c17', 6) + line([o(b), q(b)], '#d9a873', 5);
    }
    return r + line(ts.map((t) => [cx + sign * (half(t) - 9), y(t)] as P), '#dcab75', 5, 0.9);
  };
  s += leg(-1, 0, L1) + leg(1, 0, L1);
  // The great arch between the feet.
  s += `<path d="M${cx - 232} ${foot - 40}C${cx - 190} ${y(L1) + 20} ${cx + 190} ${y(L1) + 20} ${cx + 232} ${foot - 40}" fill="none" stroke="${INK}" stroke-width="34"/><path d="M${cx - 232} ${foot - 40}C${cx - 190} ${y(L1) + 20} ${cx + 190} ${y(L1) + 20} ${cx + 232} ${foot - 40}" fill="none" stroke="#b67d49" stroke-width="20"/><path d="M${cx - 232} ${foot - 40}C${cx - 190} ${y(L1) + 20} ${cx + 190} ${y(L1) + 20} ${cx + 232} ${foot - 40}" fill="none" stroke="#4a2c17" stroke-width="20" stroke-dasharray="4 16"/>`;
  s += leg(-1, L1, L2) + leg(1, L1, L2);
  // One slender tower above the second floor.
  const N = 26, ts = Array.from({length: N + 1}, (_, i) => L2 + ((L3 - L2) * i) / N);
  s += poly([...ts.map((t) => [cx - half(t), y(t)] as P), ...[...ts].reverse().map((t) => [cx + half(t), y(t)] as P)], 'url(#iron)', 7);
  for (let i = 0; i < N; i++) { const a = ts[i], b = ts[i + 1], w = (t: number) => half(t) - 5; s += line([[cx - w(a), y(a)], [cx + w(b), y(b)]], '#4a2c17', 5) + line([[cx + w(a), y(a)], [cx - w(b), y(b)]], '#4a2c17', 5) + line([[cx - w(b), y(b)], [cx + w(b), y(b)]], '#d9a873', 4); }
  const deck = (t: number, over: number, h: number) => { const w = half(t) + over, top = y(t) - h / 2; return rect(cx - w, top, w * 2, h, 'url(#deck)', 7, 4) + Array.from({length: Math.floor(w / 13)}, (_, i) => line([[cx - w + 13 + i * 26, top + 9], [cx - w + 13 + i * 26, top + h - 9]], '#4a2c17', 5)).join('') + rect(cx - w - 8, top - 10, w * 2 + 16, 14, '#d9a873', 5, 3); };
  s += deck(L1, 22, 54) + deck(L2, 18, 42) + deck(L3, 18, 34);
  s += rect(cx - 20, y(L3) - 62, 40, 46, '#a8703f', 6) + shape(`M${cx - 22} ${y(L3) - 60}Q${cx} ${y(L3) - 104} ${cx + 22} ${y(L3) - 60}Z`, '#c78d55', 6) + line([[cx, y(L3) - 82], [cx, 20]], INK, 14) + line([[cx, y(L3) - 82], [cx, 24]], '#d9a873', 6);
  for (const k of [-1, 1]) s += rect(k < 0 ? cx - half(0) - 14 : cx + inner(0) - 14, foot - 14, half(0) - inner(0) + 28, 40, '#c9b79a', 7, 4);
  return {w: 800, h: 1520, defs: grad('iron', [[0, '#b77c49'], [1, '#85522c']]) + grad('deck', [[0, '#c78d55'], [1, '#95603a']]), s};
};

const pisa = () => {
  const cx = 330, foot = 1330, R = 214;
  let s = shape(`M${cx - 262} ${foot + 24}V${foot - 10}H${cx + 262}V${foot + 24}Q${cx} ${foot + 58} ${cx - 262} ${foot + 24}Z`, '#d8c7a4');
  const ring = (y: number, r: number, h: number) => shape(`M${cx - r} ${y}Q${cx} ${y + r * 0.13} ${cx + r} ${y}V${y - h}Q${cx} ${y - h + r * 0.13} ${cx - r} ${y - h}Z`, 'url(#stone)', 6);
  /** Arches stand on a cylinder: towards the sides they get narrower. */
  const arcade = (y: number, r: number, h: number, n: number, blind: boolean) => {
    let g = shape(`M${cx - r * 0.93} ${y}V${y - h}H${cx + r * 0.93}V${y}Q${cx} ${y + r * 0.12} ${cx - r * 0.93} ${y}Z`, blind ? 'url(#stone)' : 'url(#deep)', 6);
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + (Math.PI * i) / n, a1 = a0 + Math.PI / n, x0 = cx + Math.sin(a0) * r * 0.93, x1 = cx + Math.sin(a1) * r * 0.93, w = x1 - x0, m = (x0 + x1) / 2, sag = Math.cos((a0 + a1) / 2) * r * 0.06;
      if (w < 12) continue;
      g += blind ? shape(round(m, y - 12 + sag, w * 0.68, h * 0.78), '#c9b48c', 4) : `<path d="${round(m, y + sag, w * 0.72, h * 0.8)}" fill="#6d563c" stroke="#f3e8cf" stroke-width="${Math.min(11, w * 0.2)}"/><path d="${round(m, y + sag, w * 0.92, h * 0.9)}" fill="none" stroke="${INK}" stroke-width="2.6" opacity=".75"/>`;
    }
    return g;
  };
  let y = foot - 8;
  s += arcade(y, R + 10, 204, 9, true) + shape(round(cx, y + 20, 62, 124), '#4c331f', 5); y -= 204;
  for (let i = 0; i < 6; i++) { s += ring(y + 8, R + 16, 24) + arcade(y - 14, R, 116, 13, false); y -= 132; }
  s += ring(y + 8, R + 16, 26) + arcade(y - 16, R * 0.74, 128, 7, false) + ring(y - 138, R * 0.8, 26) + shape(`M${cx - R * 0.78} ${y - 162}Q${cx} ${y - 214} ${cx + R * 0.78} ${y - 162}Q${cx} ${y - 140} ${cx - R * 0.78} ${y - 162}Z`, '#efe2c4', 6);
  s += `<path d="M${cx + R * 0.45} ${foot - 20}V${y - 10}H${cx + R + 6}V${foot - 20}Z" fill="#3b2618" opacity=".16"/>`;
  return {w: 660, h: 1400, defs: grad('stone', [[0, '#e9dcbc'], [0.35, '#fffaf0'], [1, '#c6b088']]) + grad('deep', [[0, '#b39b74'], [0.4, '#cdb78e'], [1, '#8c7350']]), s};
};

const liberty = () => {
  const G = 'url(#copper)', D = '#3f8f7d', K = '#2c6b5e';
  let s = poly([[150, 1580], [180, 1180], [520, 1180], [550, 1580]], 'url(#granite)') + rect(128, 1546, 444, 44, '#d9c6a2') + rect(164, 1160, 372, 36, '#e4d4b4');
  for (const x of [222, 292, 362, 432]) s += rect(x, 1236, 46, 190, '#8f7a58', 5) ;
  s += rect(188, 1450, 324, 22, '#e4d4b4', 5);
  // Raised arm behind the shoulder, then the robe.
  s += shape('M248 640C214 560 196 470 190 372L252 360C264 450 292 520 336 580Z', G) + shape('M232 640C196 566 186 500 186 452C214 430 246 428 262 442C272 508 306 566 352 604Z', '#7cc9b2');
  s += line([[210, 470], [226, 560], [262, 626]], K, 5, 0.7) + line([[238, 460], [254, 536], [300, 600]], K, 5, 0.7);
  s += shape('M250 620C296 574 400 574 452 622C492 676 506 760 512 860C520 976 532 1080 540 1164H166C176 1070 188 960 200 860C208 760 214 670 250 620Z', G);
  for (const [a, b, c] of [[270, 226, 214], [312, 280, 268], [356, 350, 334], [402, 424, 410], [440, 486, 482]]) s += `<path d="M${a} 700C${b + 10} 850 ${b} 1000 ${c} 1150" fill="none" stroke="${K}" stroke-width="7" opacity=".7" stroke-linecap="round"/><path d="M${a + 14} 716C${b + 26} 860 ${b + 16} 1000 ${c + 18} 1150" fill="none" stroke="#b6ecd8" stroke-width="7" opacity=".6" stroke-linecap="round"/>`;
  s += shape('M226 700C300 790 420 830 506 806C512 850 512 880 508 906C400 922 280 860 212 780Z', '#74c3ac', 6) + line([[250, 742], [340, 812], [500, 846]], K, 5, 0.7);
  // Tablet in the left arm.
  s += shape('M436 690L548 664L574 838L460 862Z', '#8fd4bf') + line([[462, 726], [542, 708]], K, 5, 0.8) + line([[470, 766], [550, 748]], K, 5, 0.8) + shape('M420 800C470 830 520 836 566 814L560 862C520 884 460 878 408 852Z', G, 6);
  // Neck, head, hair, crown with seven rays.
  s += shape('M318 520H388V610Q352 640 318 610Z', D);
  for (let i = 0; i < 7; i++) { const a = -Math.PI + (Math.PI * (i + 0.5)) / 7, p = (r: number, d: number): P => [353 + Math.cos(a + d) * r, 412 + Math.sin(a + d) * r]; s += poly([p(70, -0.13), p(172, 0), p(70, 0.13)], '#8fd4bf', 6); }
  s += shape('M286 470C276 396 310 352 353 352C396 352 430 396 420 470C422 512 414 540 404 552L302 552C292 540 284 512 286 470Z', D) + shape('M302 448C302 404 326 392 353 392C380 392 404 404 404 448C404 510 382 552 353 552C324 552 302 510 302 448Z', '#a5e0cc', 6);
  s += shape('M276 420C300 384 406 384 430 420L424 446C400 414 306 414 282 446Z', '#74c3ac', 6);
  s += line([[318, 454], [342, 452]], K, 6) + line([[364, 452], [388, 454]], K, 6) + `<ellipse cx="331" cy="468" rx="7" ry="5" fill="${INK}"/><ellipse cx="375" cy="468" rx="7" ry="5" fill="${INK}"/>` + line([[353, 466], [348, 496], [358, 498]], K, 5) + line([[338, 520], [353, 524], [368, 520]], INK, 5);
  // Hand and torch. The flame is the simulated fire of the `monument` element.
  s += shape('M196 300H246L238 388H204Z', '#6db9a4') + shape('M184 366C200 350 244 350 258 366L254 402C236 412 206 412 190 402Z', '#a5e0cc', 6) + shape('M168 300C170 272 272 272 274 300L262 322H180Z', '#74c3ac');
  return {w: 700, h: 1610, defs: grad('copper', [[0, '#a0dfca'], [0.5, '#6fbfa8'], [1, '#4a9785']]) + grad('granite', [[0, '#d8c39b'], [1, '#a78d62']]), s};
};

const christ = () => {
  const S = 'url(#soap)', K = '#7d7a72', L = '#ffffff';
  let s = poly([[560, 1190], [586, 1010], [814, 1010], [840, 1190]], 'url(#block)') + rect(540, 1170, 320, 40, '#8f8a80');
  // Sleeves: long arms, open hands, cloth hanging from them.
  for (const k of [1, -1]) {
    const x = (v: number) => 700 + k * v;
    s += shape(`M${x(560)} 334C${x(600)} 322 ${x(640)} 318 ${x(672)} 330C${x(684)} 338 ${x(676)} 350 ${x(660)} 352C${x(676)} 360 ${x(668)} 374 ${x(650)} 374C${x(620)} 384 ${x(590)} 384 ${x(560)} 378Z`, '#e9e6de', 6);
    s += shape(`M${x(60)} 300C${x(200)} 292 ${x(400)} 306 ${x(572)} 316L${x(576)} 398C${x(560)} 446 ${x(520)} 470 ${x(484)} 462C${x(420)} 440 ${x(330)} 450 ${x(270)} 500C${x(230)} 540 ${x(180)} 560 ${x(120)} 560Z`, k > 0 ? 'url(#soapr)' : S);
    s += line([[x(150), 330], [x(330), 344], [x(560), 346]], L, 7, 0.8);
    for (const [a, b, c] of [[536, 392, 512], [470, 388, 446], [396, 384, 360], [316, 380, 276], [236, 380, 196]]) s += `<path d="M${x(a)} 352Q${x(a - 6)} ${b + 20} ${x(c)} ${b + 58}" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round" opacity=".75"/>`;
  }
  s += shape('M604 300C640 282 760 282 796 300C826 400 822 520 826 640C832 780 836 900 838 1016H562C564 900 568 780 574 640C578 520 574 400 604 300Z', S);
  for (const [a, b, c] of [[640, 618, 604], [676, 664, 650], [724, 734, 748], [764, 784, 800]]) s += `<path d="M${a} 470C${b} 640 ${b} 820 ${c} 1006" fill="none" stroke="${K}" stroke-width="7" opacity=".7" stroke-linecap="round"/><path d="M${a + 13} 486C${b + 13} 650 ${b + 13} 820 ${c + 13} 1006" fill="none" stroke="${L}" stroke-width="6" opacity=".7" stroke-linecap="round"/>`;
  s += shape('M610 320C660 420 740 520 824 560L826 626C730 590 640 500 588 400Z', '#dedad0', 6) + line([[626, 384], [712, 496], [822, 588]], K, 5, 0.7) + line([[584, 700], [700, 716], [830, 700]], K, 6, 0.7);
  // Head, slightly bowed. The face is only hinted at, like the real one from afar.
  s += shape('M668 262H732V318Q700 340 668 318Z', '#cfcbc1', 6) + shape('M636 196C630 118 664 80 700 80C736 80 770 118 764 196C770 246 760 292 748 308L720 290H680L652 308C640 292 630 246 636 196Z', '#c4bfb4') + shape('M656 186C658 140 680 126 700 126C720 126 742 140 744 186C744 242 726 284 700 292C674 284 656 242 656 186Z', '#f1eee7', 5);
  s += line([[672, 184], [690, 184]], K, 5) + line([[710, 184], [728, 184]], K, 5) + line([[700, 186], [697, 214], [704, 215]], K, 4) + `<path d="M664 226C672 262 688 288 700 290C712 288 728 262 736 226C722 240 712 232 700 232C688 232 678 240 664 226Z" fill="#c4bfb4" stroke="${INK}" stroke-width="4"/>`;
  return {w: 1400, h: 1230, defs: grad('soap', [[0, '#fbf9f4'], [0.55, '#ece9e1'], [1, '#c9c5bb']]) + grad('soapr', [[0, '#ece9e1'], [1, '#c3bfb5']]) + grad('block', [[0, '#aaa598'], [1, '#77736a']]), s};
};

const wall = () => {
  const B = 'url(#brick)';
  /** Crenellated wall between two points; h: height below the walkway. */
  const run = (a: P, b: P, ha: number, hb: number, n: number, fill: string) => {
    const top: P[] = [];
    for (let i = 0; i < n; i++) { const p = mix(a, b, i / n), q = mix(a, b, (i + 0.55) / n), r = mix(a, b, (i + 1) / n), t = 30; top.push([p[0], p[1] - t], [q[0], q[1] - t], [q[0], q[1]], [r[0], r[1]]); }
    let g = poly([...top, b, [b[0], b[1] + hb], [a[0], a[1] + ha]], fill);
    for (let k = 1; k < 7; k++) g += line([[a[0], a[1] + (ha * k) / 7], [b[0], b[1] + (hb * k) / 7]], '#7a5836', 3, 0.55);
    for (let k = 0; k < 7; k++) for (let i = 0; i < n * 1.5; i++) { const u = (i + (k % 2 ? 0.5 : 0.05)) / (n * 1.5); if (u < 1) { const p = mix(a, b, u), h = ha + (hb - ha) * u; g += line([[p[0], p[1] + (h * k) / 7], [p[0], p[1] + (h * (k + 1)) / 7]], '#7a5836', 3, 0.45); } }
    return g + line([[a[0], a[1] + 12], [b[0], b[1] + 12]], '#f3dcb2', 6, 0.8);
  };
  const tower = (x: number, y: number, w: number, h: number) => {
    let g = poly([[x - w * 0.54, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.54, y]], B);
    for (let k = 1; k < 9; k++) g += line([[x - w * 0.51, y - (h * k) / 9], [x + w * 0.51, y - (h * k) / 9]], '#7a5836', 3, 0.5);
    const top: P[] = [], n = 6;
    for (let i = 0; i < n; i++) { const c = (w * 1.16) / n, l = x - w * 0.58 + i * c; top.push([l, y - h - 46], [l + c * 0.6, y - h - 46], [l + c * 0.6, y - h - 22], [l + c, y - h - 22]); }
    g += poly([...top, [x + w * 0.58, y - h + 14], [x - w * 0.58, y - h + 14]], '#e2bd87');
    for (const d of [-0.29, 0, 0.29]) g += shape(round(x + w * d, y - h * 0.5, w * 0.17, h * 0.26), '#4c331f', 5);
    // Small roofed hut on top.
    const t = y - h - 24;
    g = rect(x - w * 0.27, t - 72, w * 0.54, 74, '#a03a28', 6) + shape(`M${x - w * 0.46} ${t - 62}Q${x - w * 0.26} ${t - 80} ${x - w * 0.18} ${t - 122}H${x + w * 0.18}Q${x + w * 0.26} ${t - 80} ${x + w * 0.46} ${t - 62}Z`, '#5f6d66', 6) + g;
    return g;
  };
  const s = tower(1180, 500, 120, 150) + run([1230, 420], [1392, 330], 130, 100, 5, '#b98f5c') + tower(200, 560, 150, 190) + run([10, 470], [140, 440], 150, 150, 4, '#b98f5c')
    + run([260, 470], [600, 600], 150, 220, 9, B) + run([840, 610], [1130, 430], 220, 130, 8, '#cfa36c') + tower(720, 870, 270, 400);
  return {w: 1400, h: 900, defs: grad('brick', [[0, '#e6c48f'], [0.5, '#d9b079'], [1, '#b98a55']]), s};
};

const all = {pyramid, 'taj-mahal': taj, 'eiffel-tower': eiffel, 'pisa-tower': pisa, 'statue-of-liberty': liberty, 'christ-statue': christ, 'great-wall': wall};
fs.mkdirSync(dir, {recursive: true});
for (const [name, draw] of Object.entries(all)) {
  const file = path.join(dir, `${name}.png`), marker = markerOf(file);
  if (fs.existsSync(file) && !(fs.existsSync(marker) && fs.readFileSync(marker, 'utf8') === fingerprint(file))) { console.log(`${name}: the user's picture stays`); continue; }
  const {w, h, defs, s} = draw();
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${s}</svg>`)).trim({background: '#00000000', threshold: 1}).png().toFile(file);
  fs.writeFileSync(marker, fingerprint(file));
  console.log(`${name}: drawn`);
}
