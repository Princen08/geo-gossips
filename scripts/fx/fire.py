"""Simulates an eruption (hot gas, flames, smoke, sparks) and writes transparent frames to public/fx/fire/0000.webp ...
Needs numpy, scipy, pillow.  python scripts/fx/fire.py [out-dir] [frames] [every n-th frame only]
The last LOOP frames repeat without a jump, so the fire can burn as long as a scene needs."""
import os, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.fft import dctn, idctn
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '../../public/fx/fire')
N = int(sys.argv[2]) if len(sys.argv) > 2 else 240
STEP = int(sys.argv[3]) if len(sys.argv) > 3 else 1
LOOP, BLEND = 120, 36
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
    up = min(1, .3 + t / .2)
    pulse = .82 + .18 * np.sin(t * 11) + .14 * np.sin(t * 23 + 1)
    row = (n * 1.7) % 399
    wob = noise[0][int(row)] * .35 + noise[1][int(row)] * .3
    src = np.exp(-((X - mx) / 17) ** 2 - ((Y - my) / 5) ** 2) * up
    T = np.maximum(T, np.clip(src * (1.15 + wob[None]) * pulse, 0, 1.4))
    S = np.minimum(S + src * .10, 1.6)
    v = v * (1 - .55 * src) - .55 * src * (3.3 + 1.3 * wob[None]) * pulse
    u = u + src * noise[1][int((row + 90) % 399)][None] * .22
    # hot gas rises, wind leans the plume to the right
    v -= .068 * T + .013 * S
    u += .0022 * (1 - Y / H) * (S > .02)
    wz = np.gradient(v, axis=1) - np.gradient(u, axis=0)
    gy, gx = np.gradient(np.abs(wz)); m = np.hypot(gx, gy) + 1e-4
    u += .13 * gy / m * wz; v -= .13 * gx / m * wz
    div = np.gradient(u, axis=1) + np.gradient(v, axis=0)
    p = idctn(dctn(div, type=2) / lap, type=2); p -= p.mean()
    gy, gx = np.gradient(p); u -= gx; v -= gy
    u *= .994; v *= .994
    fast = np.maximum(1, np.hypot(u, v) / 5.5); u /= fast; v /= fast
    u = gaussian_filter(u, .55); v = gaussian_filter(v, .55)
    with ThreadPoolExecutor(4) as ex:
        nu, nv, nT, nS = ex.map(lambda q: q[1](q[0], u, v), ((u, plain), (v, plain), (T, sharp), (S, sharp)))
    u, v = nu.astype(np.float32), nv.astype(np.float32)
    burnt = np.clip(nT - .018 - .012 * nT ** 2, 0, None)
    S = (nS + .34 * np.clip(nT - burnt, 0, None) * (nT < .6)) * .9945
    T = burnt * .988

STOPS = np.array([0, .10, .24, .42, .62, .85, 1.2])
RGB = np.array([[0, 0, 0], [70, 8, 0], [190, 38, 2], [255, 96, 8], [255, 168, 34], [255, 226, 120], [255, 250, 220]]) / 255
sparks = [dict(b=rng.uniform(.1, N / 60), x=mx + rng.normal(0, 9), vx=rng.normal(0, 42), vy=-rng.uniform(120, 245), life=rng.uniform(.5, 1.25), r=rng.uniform(.7, 1.5), p=rng.uniform(0, 6)) for _ in range(int(N * 1.1))]
def puff(seed, size=200):
    """One soft cloud, lit from the upper left."""
    r = np.random.default_rng(seed); y, x = np.mgrid[0:size, 0:size] / size * 2 - 1
    n = sum(gaussian_filter(r.standard_normal((size, size)), c) * c * k for c, k in ((22, 1), (11, .75), (5.5, .5), (2.8, .3)))
    n = n / n.std()
    d = np.clip(1.05 - np.hypot(x, y) * 1.25 + .17 * n, 0, 1); d = d * d * (3 - 2 * d)
    gy, gx = np.gradient(gaussian_filter(d + .10 * n, 4))
    lit = np.clip(.60 + 13 * (gy * .8 + gx * .45) + .05 * n, .30, 1)
    c = np.stack([lit * .62, lit * .575, lit * .54], -1)
    return Image.fromarray((np.dstack([c, d * .88]) * 255).astype(np.uint8), 'RGBA')
PUFFS = [puff(k) for k in range(8)]
flow = [dict(b=.12 + i * .034, k=i % 8, x=rng.normal(0, 9), dx=rng.normal(0, 13), turn=rng.uniform(-50, 50), a0=rng.uniform(0, 360), life=rng.uniform(1.5, 2.1), up=rng.uniform(.88, 1.12)) for i in range(int(N / 60 / .034))]

def smoke_layer(t, w, h):
    im = Image.new('RGBA', (w, h))
    for q in flow:
        a = t - q['b']
        if not 0 < a < q['life']: continue
        f = a / q['life']
        size = int((24 + 92 * f ** .75) * K); rise = q['up'] * (150 * a - 17 * a * a) + 16
        x = (mx + q['x'] * (1 + f) + q['dx'] * a + 15 * a * a + 5 * np.sin(a * 3 + q['a0'])) * K; y = (my - rise) * K
        sp = PUFFS[q['k']].resize((size, size), Image.BILINEAR).rotate(q['a0'] + q['turn'] * a, Image.BILINEAR)
        o = min(1, a / .22) * (1 - f) ** 1.1
        sp.putalpha(sp.getchannel('A').point(lambda v: int(v * o)))
        im.paste(Image.alpha_composite(im.crop((int(x - size / 2), int(y - size / 2), int(x - size / 2) + size, int(y - size / 2) + size)), sp), (int(x - size / 2), int(y - size / 2)))
    z = np.asarray(im).astype(np.float32) / 255
    return z[..., :3], z[..., 3]

K = 2.9  # picture pixels per cell

def picture(T, S, t):
    big = lambda q: np.clip(zoom(q, K, order=3), 0, None)
    Tb = big(gaussian_filter(T, .6))
    h, w = Tb.shape
    smoke, sa = smoke_layer(t, w, h)
    smoke = smoke.copy()
    glow = gaussian_filter(Tb, 20)                     # fire lights the smoke from inside
    smoke += np.stack([glow * 1.25, glow * .42, glow * .08], -1)
    fire = np.stack([np.interp(Tb, STOPS, RGB[:, i]) for i in range(3)], -1)
    fa = np.clip(fire.max(-1) * 1.25, 0, 1) ** .9
    spark = np.zeros((h, w))
    for s in sparks:
        a = t - s['b']
        if not 0 < a < s['life']: continue
        for j in range(4):                             # a short, thin trail
            aa = max(0, a - j * .006)
            x = (s['x'] + s['vx'] * aa + 5 * np.sin(aa * 9 + s['p'])) * K; y = (my + s['vy'] * aa + 150 * aa * aa) * K
            i0, j0 = int(y), int(x)
            if 4 < i0 < h - 5 and 4 < j0 < w - 5:
                yy, xx = np.mgrid[i0 - 4:i0 + 5, j0 - 4:j0 + 5]
                spark[i0 - 4:i0 + 5, j0 - 4:j0 + 5] += np.exp(-((yy - y) ** 2 + (xx - x) ** 2) / (2 * s['r'] ** 2)) * (1 - a / s['life']) * (1 - j * .2)
    spark = np.clip(spark, 0, 1)
    rgb = smoke * sa[..., None] * (1 - fa[..., None]) + fire      # premultiplied
    a = sa * (1 - fa) + fa
    sc = np.array([1, .72, .28])
    rgb = rgb * (1 - spark[..., None]) + sc * spark[..., None]; a = a * (1 - spark) + spark
    # nothing is cut off at the frame
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.clip(yy / (h * .16), 0, 1) * np.clip(np.minimum(xx, w - 1 - xx) / (w * .1), 0, 1)
    edge = edge * edge * (3 - 2 * edge)
    return np.dstack([rgb, a]) * edge[..., None]

def save(i, q):
    a = np.clip(q[..., 3:], 0, 1); c = np.where(a > .003, q[..., :3] / np.maximum(a, .003), 0)
    im = (np.clip(np.dstack([c, a]), 0, 1) * 255).round().astype(np.uint8)
    Image.fromarray(im, 'RGBA').save(os.path.join(out, f'{i:04d}.webp'), quality=80, method=2)

states = []
for i in range(N):
    for s in range(SUB): step(i * SUB + s)
    states.append((T.copy(), S.copy()))
def job(i):
    if i % STEP: return
    q = picture(*states[i], i / 60)
    k = i - (N - BLEND)                                # melt the end into what comes before the loop starts
    if k >= 0 and i - LOOP >= 0:
        o = (k + 1) / BLEND; q = q * (1 - o) + picture(*states[i - LOOP], (i - LOOP) / 60) * o
    save(i, q)
with ThreadPoolExecutor(4) as ex: list(ex.map(job, range(N)))
print('frames', N, 'max heat', round(float(T.max()), 2), 'smoke', round(float(S.max()), 2))
