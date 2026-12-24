"""Draws the globe of any age: every plate is turned back to where the rotation model puts it, with today's satellite picture on it."""
import os, sys
import numpy as np
import numba as nb
import pygplates as pg
root = os.path.abspath(__file__).rsplit('/scripts/', 1)[0]
D = root + '/.cache/drift'
_r = np.load(D + ('/now/rasters.npz' if os.environ.get('DRIFT_NOW') else '/rasters.npz'))  # now: with the floating ice shelves, for globes of today
# colour + land share one array: one memory access per sample
TEX = np.dstack([_r['colour'], _r['land']]); INDEX, AGE, INDIA, SHELF, IDS = _r['index'], _r['age'], _r['india'], _r['shelf'], _r['ids']
H, W = INDEX.shape
RAD = RADS = np.pi / 180
OCEAN = np.array([8., 62., 80.])

def unit(lat, lon):
    lat, lon = np.asarray(lat) * RAD, np.asarray(lon) * RAD
    return np.stack([np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)], -1)

def caps():
    """Centre and radius of every plate, so far away ones are skipped."""
    out = []
    for k in range(len(IDS)):
        y, x = np.nonzero(INDEX[::8, ::8] == k + 1)
        if not len(y): y, x = np.nonzero(INDEX == k + 1); y, x = y // 8, x // 8
        v = unit(90 - (y * 8 + 4) / H * 180, (x * 8 + 4) / W * 360 - 180); c = v.mean(0); c /= np.linalg.norm(c)
        out.append([*c, np.cos(min(np.pi, np.arccos(np.clip((v @ c).min(), -1, 1)) + .03))])
    return np.array(out)
CAPS = caps()

class Model:
    def __init__(self, folder): self.r = pg.RotationModel(folder + '/CombinedRotations.rot')
    def matrix(self, plate, t):
        """Rotation from today to the age t (millions of years), as a matrix. Between whole steps the model interpolates itself."""
        rot = self.r.get_rotation(float(t), int(plate))
        return np.array([(rot * pg.PointOnSphere(e)).to_xyz() for e in ((1., 0., 0.), (0., 1., 0.), (0., 0., 1.))]).T
    def all(self, t): return np.array([self.matrix(i, t) for i in IDS])

@nb.njit(cache=True)
def grain(x, y):
    h = np.sin(x * 127.1 + y * 311.7) * 43758.5453
    return h - np.floor(h)
@nb.njit(cache=True)
def noise(x, y):
    ix, iy = np.floor(x), np.floor(y); fx, fy = x - ix, y - iy; fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a = grain(ix, iy) * (1 - fx) + grain(ix + 1, iy) * fx; b = grain(ix, iy + 1) * (1 - fx) + grain(ix + 1, iy + 1) * fx
    return a * (1 - fy) + b * fy
@nb.njit(cache=True)
def smooth(a, b, x):
    x = max(0., min(1., (x - a) / (b - a))); return x * x * (3 - 2 * x)

TILE = 40
@nb.njit(cache=True)
def choose(w, h, view, cx, cy, R, mats, caps, extra):
    """Which plates can be seen in every tile of the picture."""
    tw, th = (w + TILE - 1) // TILE, (h + TILE - 1) // TILE; n = len(mats)
    count = np.zeros((th, tw), np.int32); which = np.zeros((th, tw, n), np.int32)
    for ty in range(th):
        for tx in range(tw):
            x, y = ((tx + .5) * TILE - cx) / R, (cy - (ty + .5) * TILE) / R; rr = np.sqrt(x * x + y * y); size = TILE * .72 / R
            if rr - size > 1: continue
            if rr > .999: x, y = x / rr * .999, y / rr * .999; rr = .999
            zz = np.sqrt(1 - rr * rr)
            # angle a tile spans, wide towards the edge of the planet
            inner = max(0., rr - size); outer = min(1., rr + size)
            reach = max(np.arcsin(outer) - np.arcsin(rr), np.arcsin(rr) - np.arcsin(inner), size) * 1.5 + .01
            v = view[0] * x + view[1] * y + view[2] * zz
            for k in range(n):
                c = mats[k] @ caps[k, :3]; ang = np.arccos(max(-1., min(1., v @ c)))
                if ang < np.arccos(caps[k, 3]) + reach + (.35 if k == extra[0] or k == extra[1] else 0.): which[ty, tx, count[ty, tx]] = k; count[ty, tx] += 1
    return count, which

@nb.njit(parallel=True, fastmath=True, cache=True)
def paint(out, w, h, view, cx, cy, R, mats, count, which, t, tex, index, age, india, shelf, ind, tib, flag, flagk, greater, ocean, lava, hot):
    """view: rows = right, up, towards the eye. flagk: strength of the flag, greater: of the lost northern margin, lava: glow of the Deccan."""
    H, W = index.shape; fh, fw = flag.shape[0], flag.shape[1]
    for py in nb.prange(h):
        for px in range(w):
            x, y = (px + .5 - cx) / R, (cy - py - .5) / R
            rr = x * x + y * y
            if rr > 1.12:
                g = 0.
                out[py, px, 0], out[py, px, 1], out[py, px, 2] = 4, 10, 20
                continue
            if rr >= 1:
                g = np.exp(-(np.sqrt(rr) - 1) * 42)
                out[py, px, 0], out[py, px, 1], out[py, px, 2] = 4 + 70 * g, 10 + 145 * g, 20 + 190 * g
                continue
            zz = np.sqrt(1 - rr)
            vx = view[0, 0] * x + view[1, 0] * y + view[2, 0] * zz
            vy = view[0, 1] * x + view[1, 1] * y + view[2, 1] * zz
            vz = view[0, 2] * x + view[1, 2] * y + view[2, 2] * zz
            # deep water with a slow, broad variation, no sea floor of today
            q = .5 + .5 * np.sin(vx * 5.1 + 1.3 * np.sin(vy * 4.3)) * np.sin(vz * 6.1 + 1.1 * np.sin(vx * 3.7 + vy * 2.9))
            r, g, b = ocean[0] * (.86 + .28 * q), ocean[1] * (.86 + .28 * q), ocean[2] * (.86 + .28 * q)
            wet, near = 0., 0.
            lr, lg, lb, la = 0., 0., 0., 0.
            ur, ug, ub, ua = 0., 0., 0., 0.
            for j in range(count[py // TILE, px // TILE]):
                k = which[py // TILE, px // TILE, j]; m = mats[k]
                # turn the view point back to today's position of this plate
                ax = m[0, 0] * vx + m[1, 0] * vy + m[2, 0] * vz
                ay = m[0, 1] * vx + m[1, 1] * vy + m[2, 1] * vz
                az = m[0, 2] * vx + m[1, 2] * vy + m[2, 2] * vz
                mine = k == ind
                u = (np.arctan2(ay, ax) / (2 * np.pi) + .5) * W - .5
                v = (.5 - np.arcsin(max(-1., min(1., az))) / np.pi) * H - .5
                u0, v0 = int(np.floor(u)), max(0, min(H - 2, int(np.floor(v))))
                fu, fv = u - u0, v - v0
                a, cr, cg, cb, sh, fl = 0., 0., 0., 0., 0., 0.
                for dv in range(2):
                    for du in range(2):
                        yy, xx = v0 + dv, (u0 + du) % W
                        if index[yy, xx] != k + 1: continue
                        f = (fu if du else 1 - fu) * (fv if dv else 1 - fv)
                        sh += f * shelf[yy, xx] / 255.
                        if age[yy, xx] < t: continue
                        s = f * tex[yy, xx, 3] / 255.
                        a += s; cr += s * tex[yy, xx, 0]; cg += s * tex[yy, xx, 1]; cb += s * tex[yy, xx, 2]
                        if mine: fl += f * india[yy, xx] / 255.
                if k == tib and a < .5 and t > 1:
                    # Tibet was wider before the crash squeezed it: the ground behind the southern strip fills the gap of the rigid pieces.
                    lo, la_ = (u + .5) / W * 360 - 180, 90 - (v + .5) / H * 180
                    e = smooth(76.5, 83.5, lo + 3 * (noise(lo, la_) - .5)) * (1 - smooth(96., 101., lo)) * smooth(29.5, 31., la_) * (1 - smooth(43., 50., la_ + 3 * (noise(lo * .7, la_ * .7) - .5)))
                    if e > ua:
                        yy, xx = int(v + .5), int(u + .5) % W
                        ur, ug, ub, ua = tex[yy, xx, 0], tex[yy, xx, 1], tex[yy, xx, 2], e
                if mine:
                    lo, la_ = (u + .5) / W * 360 - 180, 90 - (v + .5) / H * 180
                    if greater > 0 and a < .5:
                        # The drowned northern margin, some 1400 km beyond today's mountain front. Its true size is debated.
                        front = 27.6 + .031 * (lo - 87.) ** 2 if lo < 87 else 27.6 + .02 * (lo - 87.) ** 2
                        ragged = 2.2 * (noise(lo * .35, 3.) - .5) + .9 * (noise(lo * 1.1, 9.) - .5)
                        ed = smooth(70., 75.5, lo) * (1 - smooth(88., 97.5, lo + 5 * (noise(3., la_ * .4) - .5))) * (1 - smooth(front + 9.5 + ragged, front + 13. + ragged, la_)) * smooth(front - 6., front - 3., la_)
                        wet = max(wet, greater * ed * (.72 + .28 * noise(lo * .9, la_ * .9)))
                    if a > 0 and fl > 0 and flagk > 0:
                        # The flag keeps its proportions (3:2) and covers the country from 6.5 to 37.1 degrees north.
                        hgt = 30.6; wid = hgt * 1.5 / np.cos(22.5 * RADS)
                        iy, ix = int(max(0, min(fh - 1, (37.1 - la_) / hgt * fh))), int(max(0, min(fw - 1, ((lo - 80.) / wid + .5) * fw)))
                        kf = flagk * min(1., fl / a); lum = (cr * .3 + cg * .59 + cb * .11) / (a * 105.); sha = .72 + .28 * min(1.6, lum)
                        cr += kf * (flag[iy, ix, 0] * sha * a - cr); cg += kf * (flag[iy, ix, 1] * sha * a - cg); cb += kf * (flag[iy, ix, 2] * sha * a - cb)
                    if a > 0 and lava > 0:
                        # Lava from fissures over roughly the area the Deccan lavas cover today; the pattern is a drawing.
                        dx, dy = (lo - 75.9) / 4.0, (la_ - 20.3) / 3.7
                        e = np.sqrt(dx * dx + dy * dy) + .55 * (noise(lo * .9, la_ * .9) - .5) + .22 * (noise(lo * 3.1, la_ * 3.1) - .5)
                        body = (1 - smooth(lava - .1, lava + .02, e)) if lava < 1 else 1 - smooth(.9, 1.02, e)
                        if body > 0:
                            wx, wy = lo + 1.1 * noise(lo * 1.3, la_ * 1.3 + 7) + .02 * hot, la_ + 1.1 * noise(lo * 1.3 + 31, la_ * 1.3)
                            v1 = 1 - abs(2 * noise(wx * 1.9, wy * 1.9) - 1); v2 = 1 - abs(2 * noise(wx * 4.7 + 5, wy * 4.7) - 1)
                            glow = min(1., v1 ** 9 * 1.0 + v2 ** 10 * .5 * v1) * (.82 + .18 * np.sin(hot * 2.3 + lo * 2 + la_ * 3)); crust = .7 + .6 * noise(lo * 7, la_ * 7)
                            rim = max(0., 1 - abs(e - min(lava, .96)) * 9) * .55; glow = min(1., glow + rim)
                            cr += body * ((38 * crust + 225 * glow) * a - cr); cg += body * ((26 * crust + 150 * glow ** 1.7) * a - cg); cb += body * ((24 * crust + 60 * glow ** 3.5) * a - cb)
                near = max(near, sh)
                if a > la: lr, lg, lb, la = cr / a, cg / a, cb / a, a
            sh = max(near * .85, wet)
            r += sh * (43 - r); g += sh * (121 - g); b += sh * (135 - b)
            un = ua * (1 - la); r += un * (ur - r); g += un * (ug - g); b += un * (ub - b)
            r += la * (lr - r); g += la * (lg - g); b += la * (lb - b)
            # light from the upper left, darker towards the edge, a blue veil of air
            li = .60 + .46 * max(0., -.38 * x + .42 * y + .82 * zz)
            air = (1 - zz) ** 3 * .62
            r, g, b = r * li, g * li, b * li
            r += air * (92 - r); g += air * (170 - g); b += air * (214 - b)
            edge = min(1., (1 - np.sqrt(rr)) * R)
            out[py, px, 0] = max(0, min(255, r * edge + 74 * (1 - edge))); out[py, px, 1] = max(0, min(255, g * edge + 155 * (1 - edge))); out[py, px, 2] = max(0, min(255, b * edge + 210 * (1 - edge)))

def look(lat, lon, roll=0):
    """Rows: right, up, towards the eye, for a view straight down on lat, lon."""
    e = unit(lat, lon); right = np.cross([0, 0, 1.], e); right /= np.linalg.norm(right); up = np.cross(e, right)
    a = roll * RAD
    return np.array([np.cos(a) * right + np.sin(a) * up, -np.sin(a) * right + np.cos(a) * up, e])

TIB = list(IDS).index(606)
def frame(out, w, h, view, cx, cy, R, mats, age, ind, flag, flagk, greater, lava, hot):
    count, which = choose(w, h, view, cx, cy, R, mats, CAPS, np.array([ind, TIB]))
    paint(out, w, h, view, float(cx), float(cy), float(R), mats, count, which, float(age), TEX, INDEX, AGE, INDIA, SHELF, ind, TIB, flag, float(flagk), float(greater), OCEAN, float(lava), float(hot))
