"""python drafts/monsoon/join.py <folder of pieces> <out.wav>   Joins the recorded pieces: 0.42 s between pieces, 0.95 s between chapters (as measured in the Greenland voice)."""
import json, sys
import numpy as np, soundfile as sf
folder, out = sys.argv[1:3]
pieces = json.load(open(f'{folder}/groups.json')); parts = []; at = 0; sr = None
for i, p in enumerate(pieces):
    x, sr = sf.read(f'{folder}/{i:03d}.wav')
    win = int(sr * 0.01); level = np.sqrt([np.mean(x[k:k + win] ** 2) for k in range(0, len(x) - win, win)])
    loud = np.where(level > max(0.006, level.max() * 0.03))[0]
    a, b = max(0, loud[0] * win - int(sr * 0.05)), min(len(x), (loud[-1] + 1) * win + int(sr * 0.12))
    x = x[a:b] * (0.075 / np.sqrt(np.mean(x[a:b][np.abs(x[a:b]) > 0.01] ** 2)))
    n = int(sr * 0.01); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    gap = 0.0 if i == 0 else 0.95 if p['ch'] != pieces[i - 1]['ch'] else 0.42
    parts += [np.zeros(int(sr * gap)), x]; print(f'{i:3d} ch{p["ch"]} {at + gap:7.2f} {len(x) / sr:5.1f}s {len(p["text"]) / (len(x) / sr):4.1f} letters/s'); at += gap + len(x) / sr
sf.write(out, np.concatenate(parts + [np.zeros(int(sr * 0.6))]), sr); print(round(at, 1), 's')
