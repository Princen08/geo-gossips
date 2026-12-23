#!/usr/bin/env python3
"""Compare a rendered Short with the reference style: python3 measure.py video.mp4

Needs ffmpeg and: pip install opencv-python-headless numpy
Camera numbers come from tracking the map between frames; big overlays can disturb them.
"""
import re
import subprocess
import sys

import cv2
import numpy as np

path = sys.argv[1] if len(sys.argv) == 2 else sys.exit(__doc__)
cap = cv2.VideoCapture(path)
fps = cap.get(cv2.CAP_PROP_FPS) or sys.exit(f'Cannot read {path}')
step = max(1, round(fps / 30))  # always analysed at about 30 frames a second
rate = fps / step
prev, rows, light, n = None, [], [], 0
while True:
    ok, frame = cap.read()
    if not ok:
        break
    n += 1
    if (n - 1) % step:
        continue
    g = cv2.cvtColor(cv2.resize(frame, (360, 640), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    light.append(g.mean())
    if prev is not None:
        row = [np.nan] * 4
        mask = np.full(g.shape, 255, np.uint8)
        mask[435:475] = 0  # captions do not move with the map
        p = cv2.goodFeaturesToTrack(prev, 500, 0.004, 7, mask=mask)
        if p is not None and len(p) > 12:
            q, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p, None, winSize=(31, 31), maxLevel=4)
            k = st[:, 0] == 1
            A = cv2.estimateAffinePartial2D(p[k], q[k], method=cv2.RANSAC, ransacReprojThreshold=1.5)[0] if k.sum() > 12 else None
            if A is not None:
                s = max(1e-3, np.hypot(A[0, 0], A[1, 0]))
                d = A @ [180, 300, 1] - [180, 300]
                row = [np.log2(s) * rate, np.degrees(np.arctan2(A[1, 0], A[0, 0])) * rate, d[0] * rate / 360, d[1] * rate / 640]
        rows.append(row)
    prev = g
a = np.array(rows)
for c in range(4):
    bad = np.isnan(a[:, c])
    a[bad, c] = np.interp(np.flatnonzero(bad), np.flatnonzero(~bad), a[~bad, c])
    pad = np.pad(a[:, c], 2, mode='edge')
    a[:, c] = np.median(np.lib.stride_tricks.sliding_window_view(pad, 5), axis=1)
zoom = np.convolve(a[:, 0], np.ones(5) / 5, 'same')
pan = np.hypot(a[:, 2], a[:, 3])
moving = (np.abs(zoom) > 0.6) | (pan > 0.35)
moves, i = [], 0
while i < len(moving):
    if not moving[i]:
        i += 1
        continue
    j, gap = i, 0
    while j < len(moving) and gap < 4:
        gap = 0 if moving[j] else gap + 1
        j += 1
    j -= gap
    if j - i >= 8:
        speed = np.abs(zoom[i:j]) + pan[i:j]
        moves.append(((j - i) / rate, speed.argmax() / (j - i)))
    i = j + 1
still = best = 0
for x in (np.abs(zoom) < 0.01) & (pan < 0.004) & (np.abs(a[:, 1]) < 0.05):
    still = still + 1 if x else 0
    best = max(best, still)

log = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
last = lambda name: (re.findall(rf'{name}:\s+(-?[\d.]+)', log) or [None])[-1]
seconds = len(a) / rate
report = [
    ('Length', f'{seconds:.1f} s', '45-60 s (user), 62-81 s (reference)'),
    ('Camera moves per 10 s', f'{len(moves) / seconds * 10:.1f}', '3.1-3.6'),
    ('Time spent moving', f'{moving.mean() * 100:.0f}%', '28-37%'),
    ('Typical move', f'{np.median([m[0] for m in moves]):.2f} s' if moves else '-', '0.6-1.3 s'),
    ('Fastest point of a move', f'{np.median([m[1] for m in moves]) * 100:.0f}%' if moves else '-', '38-47%'),
    ('Turning between moves', f'{np.median(np.abs(a[~moving, 1])):.1f} deg/s' if (~moving).any() else '-', '2.6-3.8'),
    ('Longest frozen picture', f'{best / rate:.2f} s', 'under 0.3 s (user)'),
    ('Mean brightness', f'{np.mean(light):.0f} of 255', '77-118'),
    ('Loudness', f'{last("I")} LUFS', '-14.0 (reference -14.3 to -14.7)'),
    ('True peak', f'{last("Peak")} dB', '-1 or lower'),
]
print(f'{"":26}{"this video":>14}   target')
for name, value, target in report:
    print(f'{name:26}{value:>14}   {target}')
