"""Distance of every place to its own country's border, for the video border-shrink. Needs numpy, scipy, shapely, pillow.
   python scripts/shapes/border-shrink.py stats          what is left of every country after 100 km
Distances are great-circle distances on a sphere to border points at most 1 km apart (error under 0.6 %)."""
import json, sys
import numpy as np, shapely
from scipy.spatial import cKDTree
from shapely.geometry import shape

R, KM = 6371.0088, 100
NE = '.cache/ne_10m_admin_0_countries_ind.geojson'
F = {}
for f in json.load(open(NE))['features']:
    F[f['properties']['ADM0_A3']] = (f['properties']['NAME'], f['properties']['TYPE'], shapely.make_valid(shape(f['geometry'])))

def xyz(lon, lat):
    lo, la = np.radians(lon), np.radians(lat)
    return np.column_stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)])

def border_points(g, step=1.0):
    """The outline every `step` km. The cut along the 180th meridian (Russia, Fiji) is no border."""
    out = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon': continue
        for r in [p.exterior, *p.interiors]:
            c = np.asarray(r.coords)[:, :2]
            a, b = c[:-1], c[1:]
            real = ~((np.abs(np.abs(a[:, 0]) - 180) < 1e-3) & (np.abs(np.abs(b[:, 0]) - 180) < 1e-3))
            a, b = a[real], b[real]
            d = np.hypot((b[:, 0] - a[:, 0]) * np.cos(np.radians(a[:, 1])), b[:, 1] - a[:, 1]) * 111.2
            n = np.maximum(1, np.ceil(d / step).astype(int))
            i = np.repeat(np.arange(len(a)), n)
            t = (np.arange(n.sum()) - np.repeat(np.cumsum(n) - n, n)) / np.repeat(n, n)
            out.append(a[i] + (b[i] - a[i]) * t[:, None])
    return np.concatenate(out)

def distance(tree, lon, lat):
    chord, _ = tree.query(xyz(lon, lat), workers=1)
    return 2 * R * np.arcsin(np.minimum(1, chord / 2))

def tree_of(code):
    p = border_points(F[code][2])
    return cKDTree(xyz(p[:, 0], p[:, 1]))

def inside(g, lon, lat):
    shapely.prepare(g)
    return shapely.contains_xy(g, lon, lat)

def area(g):
    """km2 of a polygon on the sphere (cylindrical equal-area)."""
    return shapely.transform(g, lambda c: np.column_stack([np.radians(c[:, 0]) * R, np.sin(np.radians(c[:, 1])) * R])).area

def left(code):
    """Share of the country farther than 100 km from its border. Pieces narrower than 200 km cannot keep anything."""
    name, kind, g = F[code]
    parts = [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']
    total, keep, deepest, where, tree = sum(map(area, parts)), 0, 0, None, None
    for p in parts:
        w, s, e, n = p.bounds
        if min((n - s) * 111.2, (e - w) * 111.4 * np.cos(np.radians(0 if s < 0 < n else min(abs(s), abs(n))))) < 200: continue
        if tree is None: tree = tree_of(code)
        ys, yn = np.sin(np.radians([s, n])); N = 260
        X, Y = np.meshgrid(w + (np.arange(N) + .5) / N * (e - w), np.degrees(np.arcsin(ys + (np.arange(N) + .5) / N * (yn - ys))))
        X, Y = X.ravel(), Y.ravel(); m = inside(p, X, Y); X, Y = X[m], Y[m]
        d = distance(tree, X, Y); i = d.argmax()
        keep += area(p) * (d > KM).mean()
        if d[i] > deepest: deepest, where = d[i], (round(float(X[i]), 2), round(float(Y[i]), 2))
    return 100 * keep / total, deepest, total, code, name, kind, where

if __name__ == '__main__' and sys.argv[1] == 'stats':
    from multiprocessing import Pool
    with Pool(4) as pool: rows = pool.map(left, [c for c in F if c != 'ATA'], chunksize=4)
    for r in sorted(rows): print('%5.1f%% left  deepest %5.0f km  %9.0f km2  %s %s [%s] %s' % r)
    t = sum(r[2] for r in rows); print('world land left: %.1f%%' % (sum(r[0] * r[2] for r in rows) / t))

# --- pictures for the `shrink` element -------------------------------------------------------------------------------
# One pixel: red = km to the own border x 2 (127.5 and more = 255), green = number of the country in `flags` (0: any other), blue = share of land.
FIELDS = {  # west, south, east, north, width in pixels, countries that can show their flag
    'world': (-180, -58, 180, 83.7, 2400, ['RUS', 'CAN', 'IND']),
    'samerica': (-104, -58, -18, 46, 2200, ['CHL', 'ARG', 'BRA', 'PER', 'BOL', 'PRY', 'URY', 'ECU', 'COL', 'VEN', 'GUY', 'SUR']),
    'chile-mid': (-78, -38, -62, -23, 1500, ['CHL']),
    'europe': (-17, 24, 30, 68, 2000, ['GBR', 'BEL', 'NLD', 'DNK']),
    'japan': (115, 2, 161, 58, 1700, ['JPN']),
    'india': (53, -27, 109, 54, 2000, ['IND']),
}
merc = lambda lat: np.degrees(np.log(np.tan(np.pi / 4 + np.radians(lat) / 2)))
unmerc = lambda y: np.degrees(2 * np.arctan(np.exp(np.radians(y))) - np.pi / 2)

def one(job):
    """Pixels of one country in one field: (index, km)."""
    name, code = job
    w, s, e, n, W, _ = FIELDS[name]; g = F[code][2]
    H = round(W * (merc(n) - merc(s)) / (e - w)); k = W / (e - w)
    a, b, c, d = g.bounds
    if c < w or a > e or d < s or b > n: return None
    x0, x1 = max(0, int((a - w) * k)), min(W, int((c - w) * k) + 2)
    y0, y1 = max(0, int((merc(n) - merc(min(d, 84.9))) * k)), min(H, int((merc(n) - merc(max(b, -84))) * k) + 2)
    X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); X, Y = X.ravel(), Y.ravel()
    lon, lat = w + (X + .5) / k, unmerc(merc(n) - (Y + .5) / k)
    m = inside(g, lon, lat); X, Y, lon, lat = X[m], Y[m], lon[m], lat[m]
    if not len(X): return None
    p = border_points(g, 1.5)
    return code, Y * W + X, distance(cKDTree(xyz(p[:, 0], p[:, 1])), lon, lat)

if __name__ == '__main__' and sys.argv[1] == 'fields':
    import os
    from multiprocessing import Pool
    from PIL import Image, ImageFilter
    out = 'public/shapes/shrink'; os.makedirs(out, exist_ok=True)
    names = sys.argv[2:] or list(FIELDS); meta = json.load(open(f'{out}/fields.json')) if os.path.exists(f'{out}/fields.json') else {}
    with Pool(4) as pool:
        for name in names:
            w, s, e, n, W, flags = FIELDS[name]; H = round(W * (merc(n) - merc(s)) / (e - w))
            km, who, land = np.zeros(W * H), np.zeros(W * H, np.uint8), np.zeros(W * H, np.uint8)
            for r in pool.imap_unordered(one, [(name, c) for c in F if c != 'ATA'], chunksize=2):
                if r is None: continue
                code, i, d = r
                km[i] = d; land[i] = 255; who[i] = flags.index(code) + 1 if code in flags else 0
            soft = np.asarray(Image.fromarray(land.reshape(H, W)).filter(ImageFilter.GaussianBlur(.8)))
            rgb = np.dstack([np.clip(np.round(km * 2), 0, 255).astype(np.uint8).reshape(H, W), who.reshape(H, W), soft])
            Image.fromarray(rgb, 'RGB').save(f'{out}/{name}.png', optimize=True)
            meta[name] = {'box': [w, s, e, n], 'flags': flags}
            print(name, W, H, os.path.getsize(f'{out}/{name}.png') // 1024, 'KB', flush=True)
    json.dump(meta, open(f'{out}/fields.json', 'w'))

if __name__ == '__main__' and sys.argv[1] == 'gone':
    # The countries (193 UN members, Vatican, Palestine) of which nothing is left, as one shape.
    from multiprocessing import Pool
    UN = open('scripts/shapes/small-countries.py').read().split('UN="')[1].split('"')[0].split()
    alias = {'SSD': 'SDS', 'PSE': 'PSX'}; codes = [alias.get(c, c) for c in UN]
    print(len(codes), 'countries, not in the data:', [c for c in codes if c not in F])
    with Pool(4) as pool: rows = pool.map(left, [c for c in codes if c in F], chunksize=4)
    gone = [r[3] for r in rows if r[1] <= KM]
    print(len(gone), 'gone:', ' '.join(sorted(gone))); print('nearly:', sorted([(round(r[0], 1), r[3]) for r in rows if r[1] > KM])[:12])
    g = shapely.unary_union([F[c][2].simplify(.01) for c in gone])
    ps = [q for q in g.geoms if q.geom_type == 'Polygon' and q.area > .0004]
    json.dump({'type': 'Feature', 'properties': {'NAME': 'gone'}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[[[round(x, 3), round(y, 3)] for x, y in r.coords] for r in [q.exterior, *q.interiors]] for q in ps]}}, open('public/shapes/shrink-gone.geojson', 'w'))

if __name__ == '__main__' and sys.argv[1] == 'points':
    for label, code, lon, lat in [('Mumbai', 'IND', 72.88, 19.08), ('Goa (Panaji)', 'IND', 73.83, 15.49), ('Chennai', 'IND', 80.27, 13.08), ('Kolkata', 'IND', 88.36, 22.57), ('Delhi', 'IND', 77.21, 28.61),
                                  ('Bengaluru', 'IND', 77.59, 12.97), ('Jaipur', 'IND', 75.79, 26.91), ('Hyderabad', 'IND', 78.48, 17.38), ('Santiago', 'CHL', -70.65, -33.45), ('Moscow', 'RUS', 37.62, 55.75), ('Ottawa', 'CAN', -75.70, 45.42)]:
        print('%-14s %4.0f km from the border' % (label, distance(tree_of(code), np.array([lon]), np.array([lat]))[0]))
