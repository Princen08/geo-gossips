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
    if (hue === 'green') data[i + 1] = Math.min(g, Math.max(r, b)); else if (Math.min(r, b) > g) { data[i] = Math.min(r, g + Math.max(0, r - b)); data[i + 2] = Math.min(b, g + Math.max(0, b - r)); }
  }
  return {data, width, height};
};

/** Finds the separate figures on a sheet, in reading order. Small loose parts (a hat feather, steam) go to the nearest figure. */
export const split = async ({data, width, height}: Raw): Promise<Piece[]> => {
  const step = Math.max(1, Math.round(Math.max(width, height) / 600)), w = Math.ceil(width / step), h = Math.ceil(height / step), solid = new Uint8Array(w * h), id = new Int32Array(w * h);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 60) solid[Math.floor(y / step) * w + Math.floor(x / step)] = 1;
  type Blob = {ids: number[]; n: number; x0: number; y0: number; x1: number; y1: number};
  const blobs: Blob[] = [];
  for (let start = 0; start < solid.length; start++) {
    if (!solid[start] || id[start]) continue;
    const b: Blob = {ids: [blobs.length + 1], n: 0, x0: w, y0: h, x1: 0, y1: 0}, stack = [start];
    id[start] = b.ids[0];
    while (stack.length) {
      const p = stack.pop()!, x = p % w, y = Math.floor(p / w);
      b.n++; b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
      for (const [i, j] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]]) if (i >= 0 && j >= 0 && i < w && j < h) { const q = j * w + i; if (solid[q] && !id[q]) { id[q] = b.ids[0]; stack.push(q); } }
    }
    blobs.push(b);
  }
  if (!blobs.length) throw new Error('The picture is empty');
  const biggest = Math.max(...blobs.map((b) => b.n)), main = blobs.filter((b) => b.n > biggest * 0.12);
  const gap = (a: Blob, b: Blob) => Math.hypot(Math.max(0, a.x0 - b.x1, b.x0 - a.x1), Math.max(0, a.y0 - b.y1, b.y0 - a.y1));
  for (const b of blobs) if (!main.includes(b) && b.n > 3) {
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
