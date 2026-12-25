"""python join.py <folder of record.py> <out.wav>   Puts the pieces in a row: silence at their ends is cut, then 0.42 s between pieces and 1 s before a chapter."""
import json, sys
import numpy as np, soundfile as sf
folder, out = sys.argv[1:3]
pieces, parts, chapter = json.load(open(f'{folder}/groups.json')), [], None
for i, p in enumerate(pieces):
    w, sr = sf.read(f'{folder}/{i:03d}.wav')
    w = w if w.ndim == 1 else w.mean(1)
    n = sr // 50; rms = np.sqrt(np.add.reduceat(w ** 2, np.arange(0, len(w), n)) / n); loud = np.flatnonzero(rms > max(0.006, rms.max() * 0.03))
    a, b = max(0, (loud[0] - 3) * n), min(len(w), (loud[-1] + 8) * n)
    w = w[a:b].copy(); f = sr // 100; w[:f] *= np.linspace(0, 1, f); w[-f * 4:] *= np.linspace(1, 0, f * 4)
    if chapter is not None: parts.append(np.zeros(int(sr * (0.42 if p['ch'] == chapter else 1.0))))
    chapter = p['ch']; parts.append(w)
sf.write(out, np.concatenate(parts), sr); print(round(sum(map(len, parts)) / sr, 1), 's')
