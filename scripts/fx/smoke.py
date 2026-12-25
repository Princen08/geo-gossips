"""The eight soft smoke clouds of fire.py without any fire, for chimneys. Writes public/fx/smoke/0.webp ...
Needs numpy, scipy, pillow.  python scripts/fx/smoke.py"""
import os
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/fx/smoke')
os.makedirs(out, exist_ok=True)
for seed in range(8):
    size = 200
    r = np.random.default_rng(seed); y, x = np.mgrid[0:size, 0:size] / size * 2 - 1
    n = sum(gaussian_filter(r.standard_normal((size, size)), c) * c * k for c, k in ((22, 1), (11, .75), (5.5, .5), (2.8, .3)))
    n = n / n.std()
    d = np.clip(1.05 - np.hypot(x, y) * 1.25 + .17 * n, 0, 1); d = d * d * (3 - 2 * d)
    gy, gx = np.gradient(gaussian_filter(d + .10 * n, 4))
    lit = np.clip(.60 + 13 * (gy * .8 + gx * .45) + .05 * n, .30, 1)
    c = np.stack([lit * .62, lit * .575, lit * .54], -1)
    Image.fromarray((np.dstack([c, d * .88]) * 255).astype(np.uint8), 'RGBA').save(f'{out}/{seed}.webp', quality=88)
