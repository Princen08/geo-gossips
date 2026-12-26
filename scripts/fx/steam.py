"""Simulates steam over a hot drink and writes transparent white frames to public/fx/steam/0000.webp ... Same gas solver as fire.py, without flames.
Needs numpy, scipy, pillow.  python scripts/fx/steam.py [out-dir] [frames] [every n-th frame only]
Only the steady part is kept: LOOP frames that repeat without a jump."""
import os, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.fft import dctn, idctn
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '../../public/fx/steam')
N = int(sys.argv[2]) if len(sys.argv) > 2 else 420
STEP = int(sys.argv[3]) if len(sys.argv) > 3 else 1
LOOP, BLEND = 120, 50
W, H, SUB = 224, 336, 2          # grid cells, steps per frame
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(11)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)  # row 0 is the top
u = np.zeros((H, W), np.float32); v = u.copy(); T = u.copy(); S = u.copy()
kx, ky = np.meshgrid(np.arange(W), np.arange(H))
lap = 2 * np.cos(np.pi * kx / W) + 2 * np.cos(np.pi * ky / H) - 4
lap[0, 0] = 1
mx, my = W * .5, H - 7
noise = [gaussian_filter(rng.standard_normal((400, W)), (5, s)) for s in (5, 12)]
noise = [n / n.std() for n in noise]

def adv(q, x, y): return map_coordinates(q, [y, x], order=1, mode='nearest')
def sharp(q, dx, dy):
    """MacCormack: keeps the curls crisp."""
    a = adv(q, X - dx, Y - dy); b = adv(a, X + dx, Y + dy)
    r = a + .5 * (q - b)
    x0 = np.clip((X - dx).astype(int), 0, W - 2); y0 = np.clip((Y - dy).astype(int), 0, H - 2)
    c = np.stack([q[y0, x0], q[y0 + 1, x0], q[y0, x0 + 1], q[y0 + 1, x0 + 1]])
    return np.clip(r, c.min(0), c.max(0))

def plain(q, dx, dy): return adv(q, X - dx, Y - dy)

def step(n):
    global u, v, T, S
    t = n / SUB / 60
    row = (n % (LOOP * SUB)) * .9  # every push repeats after LOOP frames, so the end meets the beginning
    # Three thin wisps that come and go, instead of one jet: a jet looks like an explosion.
    src = sum(np.exp(-((X - mx - x0 - 5 * np.sin(t * w + p)) / 7) ** 2 - ((Y - my) / 5) ** 2) * (.55 + .45 * np.sin(t * w + p * 2)) for x0, w, p in ((-34, np.pi, 0), (2, np.pi, 2), (36, 2 * np.pi, 4)))
    T = np.maximum(T, src * .5)
    S = np.minimum(S + src * .05, .8)
    v = v * (1 - .3 * src) - .3 * src * 1.5
    u = u + (noise[1][int(row)][None] * .004 + .005 * np.sin(t * np.pi + Y / 38)) * (S > .01)
    # hot gas rises, wind leans the plume to the right
    v -= .022 * T + .006 * S
    u += .0022 * (1 - Y / H) * (S > .02)
    wz = np.gradient(v, axis=1) - np.gradient(u, axis=0)
    gy, gx = np.gradient(np.abs(wz)); m = np.hypot(gx, gy) + 1e-4
    u += .05 * gy / m * wz; v -= .05 * gx / m * wz
    div = np.gradient(u, axis=1) + np.gradient(v, axis=0)
    p = idctn(dctn(div, type=2) / lap, type=2); p -= p.mean()
    gy, gx = np.gradient(p); u -= gx; v -= gy
    u *= .994; v *= .994
    fast = np.maximum(1, np.hypot(u, v) / 5.5); u /= fast; v /= fast
    u = gaussian_filter(u, .55); v = gaussian_filter(v, .55)
    with ThreadPoolExecutor(4) as ex:
        nu, nv, nT, nS = ex.map(lambda q: q[1](q[0], u, v - .55), ((u, plain), (v, plain), (T, sharp), (S, sharp)))
    u, v = nu.astype(np.float32), nv.astype(np.float32)
    burnt = np.clip(nT - .018 - .012 * nT ** 2, 0, None)
    S = (nS + .34 * np.clip(nT - burnt, 0, None) * (nT < .6)) * .991
    T = burnt * .988

K = 1.7  # picture pixels per cell

def picture(S, T):
    d = np.clip(zoom(gaussian_filter(S, 1.5), K, order=3), 0, None)
    h, w = d.shape
    gy, gx = np.gradient(gaussian_filter(d, 2.5))
    lit = np.clip(.95 + 1.5 * (gy * .8 + gx * .5), .8, 1)          # lit from the upper left
    a = 1 - np.exp(-1.9 * d)
    yy, xx = np.mgrid[0:h, 0:w]                              # nothing is cut off at the frame
    edge = np.clip(yy / (h * .3), 0, 1) * np.clip(np.minimum(xx, w - 1 - xx) / (w * .14), 0, 1) * np.clip((h - 1 - yy) / (h * .13), 0, 1)
    a = a * edge * edge * (3 - 2 * edge) * .92
    return np.dstack([lit * a, lit * .985 * a, lit * .96 * a, a])

def save(i, q):
    a = np.clip(q[..., 3:], 0, 1); c = np.where(a > .003, q[..., :3] / np.maximum(a, .003), 1)
    im = (np.clip(np.dstack([c, a]), 0, 1) * 255).round().astype(np.uint8)
    Image.fromarray(im, 'RGBA').save(os.path.join(out, f'{i:04d}.webp'), quality=70, method=2)

states = []
for i in range(N):
    for s in range(SUB): step(i * SUB + s)
    states.append((S.copy(), T.copy()))
def job(i):
    if i < N - LOOP or i % STEP: return
    q = picture(*states[i])
    k = i - (N - BLEND)                                # melt the end into what comes before the loop starts
    if k >= 0 and i - LOOP >= 0:
        o = (k + 1) / BLEND; q = q * (1 - o) + picture(*states[i - LOOP]) * o
    save(i - (N - LOOP), q)
with ThreadPoolExecutor(4) as ex: list(ex.map(job, range(N)))
print('frames', N, 'steam', round(float(S.max()), 2))
