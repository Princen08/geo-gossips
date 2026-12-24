"""Flights around Mount Everest as mp4: real heights (Terrain Tiles on AWS), snow, rock, light and haze computed on top.
  python everest.py <folder with d<x>_<y>.png, zoom 12> <out folder> [--small] [--still=name:seconds:file.png] [--only=name]"""
import sys, os, subprocess, time, math
import numpy as np, scipy.ndimage as nd
from PIL import Image
from numba import njit, prange, set_num_threads
src, out = sys.argv[1:3]; small = '--small' in sys.argv; opt = {a[2:].split('=')[0]: a.split('=', 1)[1] for a in sys.argv if a.startswith('--') and '=' in a}
X0, Y0, N, M = 3031, 1710, 13, 33.76                       # tiles, metres per height pixel at 28 degrees north
D = np.zeros((N * 256, N * 256), np.float32)
for i in range(N):
    for j in range(N):
        a = np.asarray(Image.open(f'{src}/d{X0 + i}_{Y0 + j}.png').convert('RGB')).astype(np.float32)
        D[j * 256:j * 256 + 256, i * 256:i * 256 + 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
px = (86.925 + 180) / 360 * 4096 * 256 - X0 * 256; py = (1 - math.asinh(math.tan(math.radians(27.988))) / math.pi) / 2 * 4096 * 256 - Y0 * 256
w = D[int(py) - 12:int(py) + 13, int(px) - 12:int(px) + 13]; q = np.unravel_index(w.argmax(), w.shape); SY, SX = int(py) - 12 + q[0], int(px) - 12 + q[1]
print('summit', D[SY, SX], 'offset', q)
# Fine grid around the summit: heights smoothed up four times, broken rock added on steep faces so near slopes are not blurred.
R, U = 460, 4; cut = D[SY - R:SY + R, SX - R:SX + R]; F = nd.zoom(cut, U, order=3, grid_mode=True, mode='nearest').astype(np.float32); K = F.shape[0]
rng = np.random.default_rng(3)
def noise(cell):
    n = K // cell + 3; return nd.zoom(rng.random((n, n)).astype(np.float32), cell, order=3)[:K, :K] * 2 - 1
gy, gx = np.gradient(F, M / U); steep = np.clip((np.hypot(gx, gy) - .45) / .8, 0, 1)
rough = sum(-np.abs(noise(c)) * a for c, a in ((24, 26), (12, 20), (6, 13), (3, 7)))
yy, xx = np.mgrid[0:K, 0:K]; rim = np.clip((K / 2 - np.maximum(abs(xx - K / 2), abs(yy - K / 2))) / 200, 0, 1); top = np.clip(np.hypot(xx - K / 2, yy - K / 2) / 60, .15, 1)
F += (rough * (.12 + steep) * rim * top).astype(np.float32)

@njit(fastmath=True, cache=True)
def bil(A, x, y):
    n = A.shape[0]; x = min(max(x, 0.), n - 1.001); y = min(max(y, 0.), n - 1.001); i, j = int(x), int(y); u, v = x - i, y - j
    return (A[j, i] * (1 - u) + A[j, i + 1] * u) * (1 - v) + (A[j + 1, i] * (1 - u) + A[j + 1, i + 1] * u) * v

@njit(fastmath=True, cache=True)
def height(D, F, x, y, sx, sy, R, U, M):
    """x east, y north in metres from the summit."""
    a, b = x / M, -y / M
    if abs(a) < R - 2 and abs(b) < R - 2: return bil(F, (a + R + .5) * U - .5, (b + R + .5) * U - .5)
    return bil(D, sx + a, sy + b)

@njit(parallel=True, fastmath=True, cache=True)
def shade_grid(A, step, sun):
    """How much sunlight reaches every point, with soft edges."""
    n = A.shape[0]; S = np.ones((n, n), np.float32); l = math.hypot(sun[0], sun[1]); dx, dy, dz = sun[0] / l, -sun[1] / l, sun[2] / l * step
    for j in prange(n):
        for i in range(n):
            h = A[j, i]; lit = 1.
            for k in range(1, 420):
                f = k * (1 + k * .004); x, y = i + dx * f, j + dy * f
                if x < 1 or y < 1 or x > n - 2 or y > n - 2: break
                c = (h + dz * f - bil(A, x, y)) / (step * f) * 22 + .5
                if c < lit: lit = c
                if lit <= 0: lit = 0.; break
            S[j, i] = lit
    return S

@njit(parallel=True, fastmath=True, cache=True)
def draw(img, D, F, SD, SF, AO, cam, fw, rt, up, foc, sun, sx, sy, R, U, M, G):
    h, w = img.shape[:2]
    for r in prange(h):
        for c in range(w):
            a, b = (c + .5 - w / 2) / foc, -(r + .5 - h / 2) / foc
            dx, dy, dz = fw[0] + rt[0] * a + up[0] * b, fw[1] + rt[1] * a + up[1] * b, fw[2] + up[2] * b
            l = math.sqrt(dx * dx + dy * dy + dz * dz); dx /= l; dy /= l; dz /= l
            e = max(0., min(1., dz * 2.6 + .12)); s0 = max(0., dx * sun[0] + dy * sun[1] + dz * sun[2])
            kr, kg, kb = .66 - .56 * e, .79 - .50 * e, .92 - .32 * e; g = .35 * s0 ** 6; kr += g; kg += g * .85; kb += g * .6
            t = 120.; last = t; hit = False
            while t < 62000.:
                x, y = cam[0] + dx * t, cam[1] + dy * t; z = cam[2] + dz * t
                if z > 9050 and dz >= 0: break
                gap = z - height(D, F, x, y, sx, sy, R, U, M) + t * t / 14.8e6
                if gap < 0: hit = True; break
                last = t; t += max(5. + t * .0007, gap * .33)
            if not hit: img[r, c, 0], img[r, c, 1], img[r, c, 2] = kr, kg, kb; continue
            for _ in range(8):
                m = (last + t) / 2; gap = cam[2] + dz * m - height(D, F, cam[0] + dx * m, cam[1] + dy * m, sx, sy, R, U, M) + m * m / 14.8e6
                if gap < 0: t = m
                else: last = m
            x, y = cam[0] + dx * t, cam[1] + dy * t; H = height(D, F, x, y, sx, sy, R, U, M); d = max(9., t * .0012)
            nx = (height(D, F, x - d, y, sx, sy, R, U, M) - height(D, F, x + d, y, sx, sy, R, U, M)) / (2 * d); ny = (height(D, F, x, y - d, sx, sy, R, U, M) - height(D, F, x, y + d, sx, sy, R, U, M)) / (2 * d)
            q = 1 / math.sqrt(nx * nx + ny * ny + 1); nx *= q; ny *= q
            pa, pb = x / M, -y / M
            if abs(pa) < R - 3 and abs(pb) < R - 3: lit, oc = bil(SF, (pa + R) * U, (pb + R) * U), bil(AO, (pa + R) * U, (pb + R) * U)
            else: lit, oc = bil(SD, sx + pa, sy + pb), 0.
            n1 = bil(G, (x * .021) % 1000, (y * .021) % 1000); n2 = bil(G, (x * .0043 + 300) % 1000, (y * .0043 + 90) % 1000); n3 = bil(G, (x * .0012 + 11) % 1000, (H * .02 + n2 * 3) % 1000)
            # Snow lies on gentle ground above the snow line and is blown off steep rock. Shady northern slopes keep more.
            line = 5500 + 500 * (n2 - .5) - 250 * ny; cold = min(1., max(0., (H - line) / 420.)); flat = min(1., max(0., (q - .50 - .16 * (n1 - .5) - .22 * (n2 - .5) + .035 * min(1., max(0., (H - 6500) / 1500)) ) / .13)); 
            f1 = bil(G, (x * .09) % 1000, (y * .09 + H * .05) % 1000); f2 = bil(G, (x * .27 + 50) % 1000, (y * .27 + H * .2) % 1000)
            ledge = bil(G, (x * .003 + y * .002 + 500) % 1000, (H * .045 + n2 * 2) % 1000); fine = bil(G, (x * .006 + y * .004 + 200) % 1000, (H * .16 + f1) % 1000)
            q0 = q
            if abs(pa) < R - 6 and abs(pb) < R - 6:   # slope of the unbroken face, from the height data itself
                g1 = (bil(D, sx + pa + 1.5, sy + pb) - bil(D, sx + pa - 1.5, sy + pb)) / (3 * M); g2 = (bil(D, sx + pa, sy + pb + 1.5) - bil(D, sx + pa, sy + pb - 1.5)) / (3 * M); q0 = .5 / math.sqrt(g1 * g1 + g2 * g2 + 1) + .5 * q
            flat = min(1., max(0., (q0 - .745 + .15 * (ledge - .5) + .12 * (fine - .5) + .10 * (n2 - .5) + .07 * (f1 - .5)) / .055)); dust = .30 * min(1., max(0., (q0 - .60) / .2)) * f2
            snow = cold * max(flat, dust)
            band = .62 + .34 * ledge + .30 * fine + .22 * (f2 - .5)
            rr, rg, rb = .235 * band, .205 * band, .19 * band
            yb = max(0., 1 - abs(H - 8420 - 60 * (n2 - .5)) / 190.); rr += yb * .15; rg += yb * .105; rb += yb * .03   # the Yellow Band, limestone under the summit
            low = min(1., max(0., (5200 - H) / 900.)); rr = rr * (1 - low) + .36 * low * band; rg = rg * (1 - low) + .31 * low * band; rb = rb * (1 - low) + .24 * low * band
            rr += (.80 - rr) * snow; rg += (.825 - rg) * snow; rb += (.87 - rb) * snow
            sl = max(0., nx * sun[0] + ny * sun[1] + q * sun[2]) * lit; am = (.26 + .16 * q) * (1 + max(-.55, min(.3, oc)))
            cr, cg, cb = rr * (sl * 1.12 + am * .78), rg * (sl * 1.0 + am * .95), rb * (sl * .84 + am * 1.26)
            fog = 1 - math.exp(-t / 42000. * math.exp(-max(0., (cam[2] + H) / 2 - 5200) / 4200.)); fr, fg, fb = .62 + .2 * s0 ** 4, .75 + .1 * s0 ** 4, .90
            img[r, c, 0], img[r, c, 1], img[r, c, 2] = cr + (fr - cr) * fog, cg + (fg - cg) * fog, cb + (fb - cb) * fog

el, az = math.radians(27), math.radians(285)                 # afternoon sun in the west-north-west lights the north face from the side
sun = np.array([math.cos(el) * math.sin(az), math.cos(el) * math.cos(az), math.sin(el)])
SF = nd.gaussian_filter(shade_grid(F, M / U, sun), 1.2); SD = shade_grid(D, M, sun); AO = ((F - nd.gaussian_filter(F, 26)) / 190).astype(np.float32); G = nd.gaussian_filter(rng.random((1002, 1002)), .8); G = ((G - G.min()) / (G.max() - G.min())).astype(np.float32)
# name: seconds, then (time share, compass direction of the camera seen from the summit, distance km, height m, height looked at m)
FLIGHTS = {
    'ev1': (10.4, [(0, 318, 11.5, 7900, 7650), (1, 352, 7.6, 8500, 8020)]),
    'ev2': (9.6, [(0, 300, 8.5, 8300, 7950), (1, 330, 6.2, 8650, 8200)]),
    'ev3': (8.6, [(0, 338, 6.0, 8500, 8200), (1, 306, 16.5, 9300, 7300)]),
}
W2, H2 = (640, 360) if small else (1920, 1080)
def picture(name, t):
    secs, k = FLIGHTS[name]; u = min(1, max(0, t / secs)); u = u + math.sin(2 * math.pi * u) * -.07; a = [k[0][i] + (k[1][i] - k[0][i]) * u for i in range(1, 5)]
    th = math.radians(a[0]); cam = np.array([math.sin(th) * a[1] * 1000, math.cos(th) * a[1] * 1000, a[2]]); ground = height(D, F, cam[0], cam[1], SX, SY, R, U, M); cam[2] = max(cam[2], ground + 350)
    f = np.array([0., 0., a[3]]) - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 0, 1]); r /= np.linalg.norm(r); up = np.cross(r, f)
    img = np.zeros((H2, W2, 3), np.float32); draw(img, D, F, SD, SF, AO, cam, f, r, up, W2 * 1.18, sun, SX, SY, R, U, M, G)
    x = np.clip(img, 0, 4); x = x * (1 + x / 2.2) / (1 + x) * 1.26; x = np.clip(x, 0, 1); return (x * x * (3 - 2 * x) * 255 * .55 + x * 255 * .45).astype(np.uint8)
if 'still' in opt:
    for s in opt['still'].split(','):
        n, t, file = s.split(':'); b = time.time(); Image.fromarray(picture(n, float(t))).save(file); print(file, round(time.time() - b, 1), 's')
    sys.exit()
fps = 15 if small else 60; os.makedirs(out, exist_ok=True)
for n, (secs, _) in FLIGHTS.items():
    if 'only' in opt and n not in opt['only'].split(','): continue
    b = time.time(); file = f'{out}/{n}.mp4'
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W2}x{H2}', '-r', str(fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-g', '30', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', file + '.part.mp4'], stdin=subprocess.PIPE)
    for i in range(int(secs * fps)): ff.stdin.write(picture(n, i / fps).tobytes())
    ff.stdin.close()
    if ff.wait(): sys.exit('ffmpeg failed')
    os.replace(file + '.part.mp4', file); print(n, round(time.time() - b), 's', flush=True)
