"""Joins the pieces of record.py into one recording.   python join.py <folder> <out.wav>
Silence at both ends of a piece is cut to a short breath, pieces are brought to one loudness, pauses: 0.4 s, 1.0 s between chapters."""
import json, sys
import numpy as np, soundfile as sf
folder, out = sys.argv[1:3]
groups, parts, last = json.load(open(f'{folder}/groups.json', encoding='utf8')), [], None
for i, g in enumerate(groups):
    x, sr = sf.read(f'{folder}/{i:03d}.wav')
    hop = sr // 100
    level = np.array([np.sqrt(np.mean(x[k:k + hop] ** 2)) for k in range(0, len(x) - hop, hop)])
    loud = np.flatnonzero(level > level.max() * 0.03)
    x = x[max(0, loud[0] * hop - sr // 20):min(len(x), (loud[-1] + 1) * hop + sr // 8)].copy()
    voiced = level[level > level.max() * 0.1]
    x *= 0.09 / np.sqrt(np.mean(voiced ** 2))
    n = sr // 100; x[:n] *= np.linspace(0, 1, n); x[-n * 5:] *= np.linspace(1, 0, n * 5)
    if last is not None: parts.append(np.zeros(int(sr * (0.4 if g['ch'] == last else 1.0))))
    parts.append(x); last = g['ch']
y = np.concatenate(parts); y *= min(1, 0.95 / np.abs(y).max())
sf.write(out, y, sr); print(f'{len(groups)} pieces, {len(y) / sr:.1f} s')
