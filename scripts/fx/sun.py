"""Burning red sun for flag-world: python sun.py <out folder>. Disc in the red of the Japanese flag, and a corona of noise that the video turns in two layers."""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
rng = np.random.default_rng(7); N = 1400
def noise(shape, scales, wrap=('reflect', 'wrap')):
    t = np.zeros(shape)
    for s, a in scales:
        n = gaussian_filter(rng.standard_normal(shape), s, mode=wrap); t += a * n / n.std()
    return t
y, x = np.mgrid[0:N, 0:N]; dx, dy = (x - N/2) / (N/2), (y - N/2) / (N/2); r = np.hypot(dx, dy); a = np.arctan2(dy, dx) / (2*np.pi) % 1
R = 0.5
g = noise((N, N), [(26, .5), (11, .45), (4, .3)], 'wrap'); veins = np.exp(-np.abs(g) * 2.2)
limb = np.sqrt(np.clip(1 - (r / R) ** 2, 0, 1))
heat = np.clip(.25 + .45 * limb + .5 * (veins - .4) * (.4 + limb), 0, 1)[..., None]
col = np.array([150, 0, 24]) * (1 - heat) + np.array([255, 62, 34]) * heat
edge = np.clip((r / R - .86) / .14, 0, 1)[..., None] ** 2; col = col * (1 - .6 * edge) + np.array([255, 120, 50]) * .6 * edge
Image.fromarray(np.dstack([col, 255 * np.clip((R - r) * N / 3, 0, 1)]).clip(0, 255).astype('uint8')).save(sys.argv[1] + '/sun-disc.png')
for k in (1, 2):
    # Long tongues: noise fine around the rim, stretched outwards
    H, A = 300, 1800
    t = noise((H, A), [((34, 26), .6), ((20, 11), .5), ((10, 5), .35)])
    p = map_coordinates(t, [np.clip((r - R) / (1 - R), 0, 1) * (H - 1), a * A], order=1, mode='grid-wrap')
    d = np.clip((r - R * .96) / (.44 * (1 + .45 * np.tanh(p))), 0, 2)
    f = np.clip(1 - d, 0, 1) ** 1.5 * np.clip(.75 + .4 * p, .15, 1.2) * np.clip((1 - r) / .12, 0, 1)
    c = np.array([210, 20, 20]) * (1 - f[..., None]) + np.array([255, 170, 70]) * f[..., None]
    Image.fromarray(np.dstack([c, 235 * np.clip(f * 1.5, 0, 1)]).clip(0, 255).astype('uint8')).save(f'{sys.argv[1]}/sun-corona-{k}.png')
