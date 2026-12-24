"""Joins the pieces of record.py: silence at both ends trimmed to a breath, 0.38 s between pieces, 0.95 s between chapters.
  python join.py <folder> <out.wav>
"""
import json, sys
import numpy as np, soundfile as sf
folder, out = sys.argv[1:3]
pieces, parts, at, spans = json.load(open(f'{folder}/groups.json')), [], 0, []
for i, p in enumerate(pieces):
    x, sr = sf.read(f'{folder}/{i:03d}.wav', dtype='float32')
    x = x if x.ndim == 1 else x.mean(1)
    n = int(sr * 0.02); level = np.sqrt(np.mean(x[:len(x) // n * n].reshape(-1, n) ** 2, 1))
    loud = np.flatnonzero(level > max(level.max() * 0.02, 0.002))
    a, b = max(0, loud[0] * n - int(0.05 * sr)), min(len(x), (loud[-1] + 1) * n + int(0.12 * sr))
    x = x[a:b].copy(); f = int(0.012 * sr); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    if i:
        gap = np.zeros(int(sr * (0.95 if p['ch'] != pieces[i - 1]['ch'] else 0.38)), 'float32'); parts.append(gap); at += len(gap)
    parts.append(x); spans.append([at / sr, (at + len(x)) / sr]); at += len(x)
y = np.concatenate(parts); sf.write(out, y, sr); json.dump(spans, open(f'{folder}/spans.json', 'w')); print(len(pieces), 'pieces', round(len(y) / sr, 1), 's')
