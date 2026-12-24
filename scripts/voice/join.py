"""Joins the pieces of record.py into one voice: python join.py <folder> <out.wav>
Silence at the ends of a piece is trimmed; 0.32 s stay between pieces, 0.85 s between chapters."""
import json, sys
import numpy as np
import soundfile as sf

folder, out = sys.argv[1:3]
pieces, parts, before = json.load(open(f'{folder}/groups.json')), [], None
for i, p in enumerate(pieces):
    wave, sr = sf.read(f'{folder}/{i:03d}.wav', dtype='float32')
    frame = sr // 100
    level = np.sqrt((wave[:len(wave) // frame * frame].reshape(-1, frame) ** 2).mean(1))
    loud = np.where(level > max(level.max() * 0.02, 0.002))[0]
    wave = wave[max(0, loud[0] - 4) * frame:(loud[-1] + 9) * frame].copy()
    fade = sr // 50
    wave[:fade] *= np.linspace(0, 1, fade); wave[-fade:] *= np.linspace(1, 0, fade)
    if before is not None:
        parts.append(np.zeros(int(sr * (0.32 if p['ch'] == before else 0.85)), 'float32'))
    parts.append(wave); before = p['ch']
sf.write(out, np.concatenate(parts), sr)
print(len(pieces), 'pieces', round(sum(map(len, parts)) / sr, 1), 's')
