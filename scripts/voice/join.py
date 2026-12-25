"""python scripts/voice/join.py <folder of record.py> <out.wav>
Trims the silence around every piece, evens out the loudness and joins them: 0.32 s between pieces, 0.75 s between chapters.
Writes starts.json (second at which each piece begins) into the folder."""
import json, os, sys
import numpy as np, soundfile as sf
folder, out = sys.argv[1:3]
groups = json.load(open(os.path.join(folder, 'groups.json')))
parts, starts, at, rate = [], [], 0, None
for i, g in enumerate(groups):
    x, sr = sf.read(os.path.join(folder, f'{i:03d}.wav'), dtype='float32')
    x = x if x.ndim == 1 else x.mean(1); assert rate in (None, sr); rate = sr
    n = sr // 100; rms = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1))
    loud = np.where(rms > max(0.004, rms.max() * 0.02))[0]
    x = x[max(0, (loud[0] - 5) * n):(loud[-1] + 13) * n].copy()
    r = np.sqrt((x ** 2).mean()); x *= 0.08 / r
    f = sr // 50; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    if i:
        gap = np.zeros(int(sr * (0.75 if g['ch'] != groups[i - 1]['ch'] else 0.32) - sr * 0.12), 'float32'); parts.append(gap); at += len(gap)
    starts.append(round(at / sr, 2)); parts.append(x); at += len(x)
y = np.concatenate(parts); y *= min(1, 0.95 / np.abs(y).max())
sf.write(out, y, rate); json.dump(starts, open(os.path.join(folder, 'starts.json'), 'w')); print(f'{at / rate:.1f} s, {len(groups)} pieces')
