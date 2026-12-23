import sharp from 'sharp';

export type Piece = {png: Buffer; width: number; height: number};
type Raw = {data: Buffer; width: number; height: number};

/** Removes a plain green or magenta background. A picture that is transparent already stays as it is. */
export const keyed = async (file: string): Promise<Raw> => {
  const {data, info: {width, height}} = await sharp(file).rotate().ensureAlpha().raw().toBuffer({resolveWithObject: true});
  let clear = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 20) clear++;
  if (clear > width * height * 0.05) return {data, width, height};
  const at = (x: number, y: number) => (y * width + x) * 4;
  const corners = [at(3, 3), at(width - 4, 3), at(3, height - 4), at(width - 4, height - 4)].map((i) => [data[i], data[i + 1], data[i + 2]]);
  const key = [0, 1, 2].map((c) => corners.reduce((s, p) => s + p[c], 0) / 4);
  const strong = (p: number[]) => (p[1] - Math.max(p[0], p[2]) > 70 ? 'green' : Math.min(p[0], p[2]) - p[1] > 70 ? 'magenta' : null);
  const hue = strong(key);
  if (!hue || corners.some((p) => strong(p) !== hue)) throw new Error('The background is neither transparent nor plain green or magenta (a painted checkerboard counts as neither). Ask for the picture again with a plain #00FF00 background.');
  const pure = hue === 'green' ? key[1] - Math.max(key[0], key[2]) : Math.min(key[0], key[2]) - key[1];
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]], excess = hue === 'green' ? g - Math.max(r, b) : Math.min(r, b) - g;
    const k = Math.max(0, Math.min(1, (excess / pure - 0.22) / 0.6));
    data[i + 3] = Math.round(data[i + 3] * (1 - k));
  }
  // Background colour that spilled onto the rim: every pixel within 3 px of a see-through one loses it.
  const reach = 3, rim = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[at(x, y) + 3] < 250 && data[at(x, y) + 3] > 0 || (data[at(x, y) + 3] === 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => x + i >= 0 && y + j >= 0 && x + i < width && y + j < height && data[at(x + i, y + j) + 3] > 0))) {
    for (let j = Math.max(0, y - reach); j <= Math.min(height - 1, y + reach); j++) for (let i = Math.max(0, x - reach); i <= Math.min(width - 1, x + reach); i++) rim[j * width + i] = 1;
  }
  for (let p = 0; p < rim.length; p++) if (rim[p]) {
    const i = p * 4, [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    // Dark ink with green in it would stay olive, so the darker the pixel, the closer green goes to the middle of the other two.
    if (hue === 'green') { const top = Math.max(r, b), k = Math.max(0, Math.min(1, (top - 110) / 90)); data[i + 1] = Math.round(Math.min(g, (r + b) / 2 + (top - (r + b) / 2) * k)); }
    else if (Math.min(r, b) > g) { data[i] = Math.min(r, g + Math.max(0, r - b)); data[i + 2] = Math.min(b, g + Math.max(0, b - r)); }
  }
  return {data, width, height};
};

/** Finds the separate figures on a sheet, in reading order. Small loose parts (a hat feather, steam) go to the nearest figure. */
export const split = async ({data, width, height}: Raw): Promise<Piece[]> => {
  const step = Math.max(1, Math.round(Math.max(width, height) / 600)), w = Math.ceil(width / step), h = Math.ceil(height / step), solid = new Uint8Array(w * h), full = new Uint8Array(w * h), id = new Int32Array(w * h);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const a = data[(y * width + x) * 4 + 3], c = Math.floor(y / step) * w + Math.floor(x / step); if (a > 60) solid[c] = 1; if (a > 220) full[c] = 1; }
  type Blob = {ids: number[]; n: number; full: number; x0: number; y0: number; x1: number; y1: number};
  const blobs: Blob[] = [];
  for (let start = 0; start < solid.length; start++) {
    if (!solid[start] || id[start]) continue;
    const b: Blob = {ids: [blobs.length + 1], n: 0, full: 0, x0: w, y0: h, x1: 0, y1: 0}, stack = [start];
    id[start] = b.ids[0];
    while (stack.length) {
      const p = stack.pop()!, x = p % w, y = Math.floor(p / w);
      b.n++; b.full += full[p]; b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
      for (const [i, j] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]]) if (i >= 0 && j >= 0 && i < w && j < h) { const q = j * w + i; if (solid[q] && !id[q]) { id[q] = b.ids[0]; stack.push(q); } }
    }
    blobs.push(b);
  }
  if (!blobs.length) throw new Error('The picture is empty');
  const biggest = Math.max(...blobs.map((b) => b.n)), main = blobs.filter((b) => b.n > biggest * 0.12);
  const gap = (a: Blob, b: Blob) => Math.hypot(Math.max(0, a.x0 - b.x1, b.x0 - a.x1), Math.max(0, a.y0 - b.y1, b.y0 - a.y1));
  for (const b of blobs) if (!main.includes(b) && b.n > 3 && b.full) { // a loose part that is see-through all over is a mark on the background, not part of a figure
    const near = main.reduce((x, y) => (gap(b, y) < gap(b, x) ? y : x));
    if (gap(b, near) < Math.max(w, h) * 0.05) { near.ids.push(...b.ids); near.x0 = Math.min(near.x0, b.x0); near.y0 = Math.min(near.y0, b.y0); near.x1 = Math.max(near.x1, b.x1); near.y1 = Math.max(near.y1, b.y1); }
  }
  // Rows first: a figure belongs to a row when its middle lies within the row's first figure.
  const rows: Blob[][] = [];
  for (const b of [...main].sort((a, z) => a.y0 + a.y1 - z.y0 - z.y1)) { const row = rows.at(-1), mid = (b.y0 + b.y1) / 2; if (row && mid >= row[0].y0 && mid <= row[0].y1) row.push(b); else rows.push([b]); }
  return Promise.all(rows.flatMap((r) => r.sort((a, z) => a.x0 - z.x0)).map(async (b) => {
    const mine = new Set(b.ids), x0 = Math.max(0, (b.x0 - 1) * step), y0 = Math.max(0, (b.y0 - 1) * step), cw = Math.min(width, (b.x1 + 2) * step) - x0, ch = Math.min(height, (b.y1 + 2) * step) - y0, out = Buffer.alloc(cw * ch * 4);
    // Soft edge pixels lie in cells beside the figure, so a cell counts when it or a neighbour is the figure's.
    const near = (x: number, y: number) => { let own = false; for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (i >= 0 && j >= 0 && i < w && j < h && mine.has(id[j * w + i])) own = true; const here = id[y * w + x]; return own && (!here || mine.has(here)); };
    const cells = new Map<number, boolean>();
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const cx = Math.floor((x + x0) / step), cy = Math.floor((y + y0) / step), c = cy * w + cx;
      if (!cells.has(c)) cells.set(c, near(cx, cy));
      if (cells.get(c)) data.copy(out, (y * cw + x) * 4, ((y + y0) * width + x + x0) * 4, ((y + y0) * width + x + x0) * 4 + 4);
    }
    const {data: png, info} = await sharp(out, {raw: {width: cw, height: ch, channels: 4}}).trim({threshold: 1}).png().toBuffer({resolveWithObject: true});
    return {png, width: info.width, height: info.height};
  }));
};

/**
 * Takes a white sticker border off, up to the drawn outline. White areas shut in by the outline stay, because they may be a coat or a sail.
 * Where they are gaps (between ropes, spokes, an arm and the body) pass `gaps`: areas at least that bright go too. The border is 253, painted white mostly 243-249.
 */
export const unborder = async (png: Buffer, gaps?: number): Promise<Piece & {bordered: boolean}> => {
  const {data, info: {width: w, height: h}} = await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject: true}), n = w * h, RIM = 5;
  const min = (p: number) => Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]), max = (p: number) => Math.max(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
  const beside = (p: number) => { const x = p % w; return [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p >= w ? p - w : -1, p < n - w ? p + w : -1]; };
  // Distance to the see-through outside, up to a few pixels.
  const far = new Uint8Array(n).fill(255); let ring: number[] = [];
  for (let p = 0; p < n; p++) { const x = p % w, y = Math.floor(p / w); if (data[p * 4 + 3] < 128) { far[p] = 0; ring.push(p); } else if (!x || !y || x === w - 1 || y === h - 1) { far[p] = 1; ring.push(p); } }
  for (let d = 1; d <= RIM + 2; d++) { const next: number[] = []; for (const p of ring) for (const q of beside(p)) if (q >= 0 && far[q] === 255) { far[q] = d; next.push(q); } ring = next; }
  let white = 0, all = 0;
  for (let p = 0; p < n; p++) if (far[p] === RIM + 1) { all++; if (min(p) > 235) white++; }
  if (!all || white / all < 0.9) return {png, width: w, height: h, bordered: false};
  const pale = (p: number) => min(p) > 236 && max(p) - min(p) < 12, gone = new Uint8Array(n);
  const flood = (from: number[]) => { const stack = from; while (stack.length) for (const q of beside(stack.pop()!)) if (q >= 0 && !gone[q] && pale(q)) { gone[q] = 1; stack.push(q); } };
  const start: number[] = [];
  for (let p = 0; p < n; p++) if (far[p] <= RIM) { gone[p] = 1; start.push(p); }
  flood(start);
  const areas = (inside: (p: number) => boolean) => {
    const seen = new Uint8Array(n), found: number[][] = [];
    for (let s = 0; s < n; s++) if (!seen[s] && inside(s)) {
      const list = [s]; seen[s] = 1;
      for (let i = 0; i < list.length; i++) for (const q of beside(list[i])) if (q >= 0 && !seen[q] && inside(q)) { seen[q] = 1; list.push(q); }
      found.push(list);
    }
    return found;
  };
  if (gaps !== undefined) for (const list of areas((p) => !gone[p] && pale(p))) if (list.length >= 12 && list.reduce((a, p) => a + min(p), 0) / list.length >= gaps - 1) for (const p of list) gone[p] = 1;
  // Crumbs left in the border.
  for (const list of areas((p) => !gone[p])) if (list.length < 90) for (const p of list) gone[p] = 1;
  // The outline's soft edge is ink mixed with white: take the white out and keep the ink, so no pale line is left.
  const out = Buffer.from(data), reach = 3;
  for (let p = 0; p < n; p++) {
    if (gone[p]) { out[p * 4 + 3] = 0; continue; }
    const x = p % w, y = Math.floor(p / w); let edge = false, ink = p;
    for (let j = Math.max(0, y - reach); j <= Math.min(h - 1, y + reach); j++) for (let i = Math.max(0, x - reach); i <= Math.min(w - 1, x + reach); i++) {
      const q = j * w + i; if (gone[q]) { if (Math.hypot(i - x, j - y) <= 2.3) edge = true; } else if (max(q) < max(ink)) ink = q;
    }
    if (!edge) continue;
    const light = (q: number) => data[q * 4] * 0.3 + data[q * 4 + 1] * 0.59 + data[q * 4 + 2] * 0.11, k = Math.max(0, Math.min(1, (252 - light(p)) / Math.max(30, 252 - light(ink))));
    if (k < 0.97) { for (let c = 0; c < 3; c++) out[p * 4 + c] = data[ink * 4 + c]; out[p * 4 + 3] = Math.round(255 * k); }
  }
  const {data: cut, info} = await sharp(out, {raw: {width: w, height: h, channels: 4}}).trim({threshold: 1}).png().toBuffer({resolveWithObject: true});
  return {png: cut, width: info.width, height: info.height, bordered: true};
};
