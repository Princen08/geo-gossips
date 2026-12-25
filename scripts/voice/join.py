"""python join.py <folder of pieces> <out.wav>   Joins the pieces of record.py: silence trimmed, 0.38 s between sentences, 0.95 s between chapters."""
import json, sys
import numpy as np, soundfile as sf
folder, out = sys.argv[1:3]
parts, last = [], None
for i, p in enumerate(json.load(open(f'{folder}/groups.json'))):
    w, sr = sf.read(f'{folder}/{i:03d}.wav'); n = sr // 100
    e = np.sqrt(np.convolve(w ** 2, np.ones(n) / n, 'same')); on = np.where(e > 0.012 * max(1e-6, e.max() / 0.3))[0]
    w = w[max(0, on[0] - n * 5):on[-1] + n * 12]; f = np.linspace(0, 1, n * 2); w[:n * 2] *= f; w[-n * 2:] *= f[::-1]
    parts += [np.zeros(int(sr * (0.25 if last is None else 0.95 if p['ch'] != last else 0.38))), w]; last = p['ch']
sf.write(out, np.concatenate(parts + [np.zeros(sr // 2)]), sr); print(round(sum(map(len, parts)) / sr, 1), 's')
