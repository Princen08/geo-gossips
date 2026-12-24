"""Draws the globe clips of a video:  python scripts/drift/render.py <video-id> <model folder> [--small] [--only=a,b]
Reads .cache/drift/plan-<id>.json (npx tsx scripts/drift/plan.ts <id>), writes public/drift/<id>/<name>.mp4 (60 fps, 1920x1080; --small 640x360, 15 fps, for the storyboard)
and src/assets/drift-tracks.json, the screen places of the lettering. A clip whose plan has not changed is kept."""
import hashlib, io, json, subprocess, sys, time
import cairosvg
from PIL import Image
from globe import *
vid, model = sys.argv[1], Model(sys.argv[2])
small = '--small' in sys.argv; only = next((a[7:].split(',') for a in sys.argv if a.startswith('--only=')), None)
W2, H2, FPS, K = (640, 360, 15, 1 / 3) if small else (1920, 1080, 60, 1.)
plan = json.load(open(f'{D}/plan-{vid}.json')); folder = f'{root}/public/drift/{vid}'; os.makedirs(folder, exist_ok=True)
flag = np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(url=root + '/public/flags/in.svg', output_width=1500))).convert('RGB'))
india = list(IDS).index(501)
BASE = dict(age=0, lat=20, lon=78, R=500, x=960, y=540, flag=0, lava=0, margin=0)

def ease(t, kind):
    t = min(1., max(0., t))
    if kind == 'linear': return t
    if kind == 'soft': return t * t * (3 - 2 * t)
    x = t ** .82; return x ** 3 * (x * (x * 6 - 15) + 10)
def state(keys, t):
    s = dict(BASE)
    for i, k in enumerate(keys):
        p = 1. if i == 0 else ease((t - k['at']) / max(.01, k.get('duration', 2)), k.get('ease', 'glide'))
        if p <= 0: continue
        for n in s:
            if n in k: s[n] = (s[n] * (k[n] / s[n]) ** p) if n == 'R' else s[n] + (k[n] - s[n]) * p
    return s

tfile = root + '/src/assets/drift-tracks.json'; tracks = json.load(open(tfile)); mine = {}
for c in plan['clips']:
    # Lettering: two places a second would do for still shots, but moving names need 30
    for r in c['riders']:
        got = {}
        for q in r['points']:
            v0 = unit(q[1], q[0]); rows = []
            for i in range(int((r['to'] - r['from']) * 30) + 3):
                s = state(c['keys'], r['from'] + i / 30); m = model.matrix(r['plate'], s['age']) if r['plate'] else np.eye(3)
                p = look(s['lat'], s['lon']) @ (m @ v0)
                rows.append([round(float(s['x'] + p[0] * s['R']), 1), round(float(s['y'] - p[1] * s['R']), 1), int(p[2] > .12)])
            got[f'{q[0]:g},{q[1]:g}'] = rows
        mine[r['id']] = got
tracks[vid] = mine
json.dump(tracks, open(tfile, 'w'), separators=(',', ':'))
if '--tracks' in sys.argv: sys.exit()

began = time.time()
now = {c['name'] for c in plan['clips'] if all(k.get('age', 0) == 0 for k in c['keys'])} if os.path.exists(D + '/now/rasters.npz') else set()
if now and not os.environ.get('DRIFT_NOW') and (not only or now & set(only)):   # globes of today only: drawn with the ice shelves
    subprocess.run([sys.executable, __file__, *sys.argv[1:]], env={**os.environ, 'DRIFT_NOW': '1'}, check=True)
for c in plan['clips']:
    if only and c['name'] not in only or (c['name'] in now) != bool(os.environ.get('DRIFT_NOW')): continue
    code = open(root + '/scripts/drift/globe.py').read()
    sign = hashlib.md5(json.dumps([c['seconds'], c['keys'], small, code]).encode()).hexdigest(); note = f"{D}/{vid}-{c['name']}.sign"; file = f"{folder}/{c['name']}.mp4"
    if os.path.exists(file) and os.path.exists(note) and open(note).read() == sign: continue
    n = int(c['seconds'] * FPS) + FPS // 2
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W2}x{H2}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-g', '30',
        '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', file + '.part.mp4'], stdin=subprocess.PIPE)
    out = np.zeros((H2, W2, 3), np.uint8); last = None; mats = None; age = None
    for i in range(n):
        t = i / FPS; s = state(c['keys'], t); now = tuple(s.values())
        # A resting globe is drawn once, unless lava is moving on it
        if now != last or s['lava'] > 0:
            if s['age'] != age: age = s['age']; mats = model.all(age)
            frame(out, W2, H2, look(s['lat'], s['lon']), s['x'] * K, s['y'] * K, s['R'] * K, mats, age, india, flag, s['flag'], s['margin'], s['lava'], t)
            last = now
        ff.stdin.write(out.tobytes())
    ff.stdin.close()
    if ff.wait(): sys.exit('ffmpeg failed')
    os.replace(file + '.part.mp4', file); open(note, 'w').write(sign)
    print(c['name'], n, 'frames', round(time.time() - began), 's', flush=True)
print('globe clips ready')
