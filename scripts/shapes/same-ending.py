"""Pieces for src/videos/same-ending.ts: exact Natural Earth outlines (Indian viewpoint), and the places where the true-size copies touch.
Needs shapely and numpy. Run `npm run geo -- same-ending` once before (it downloads Natural Earth into .cache).
   python3 scripts/shapes/same-ending.py          writes public/shapes/same-*.geojson and src/videos/same-ending.layout.json"""
import json, math
from shapely.geometry import shape, mapping, MultiPolygon, Polygon
from shapely.ops import transform
from shapely.affinity import translate
import numpy as np
from multiprocessing import Pool

R = 6371.0088
D = json.load(open('.cache/ne_10m_admin_0_countries_ind.geojson'))['features']
polys = lambda g: list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]

def country(code, box=None):
    out = []
    for f in D:
        if f['properties']['ADM0_A3'] != code: continue
        for p in polys(shape(f['geometry']).buffer(0)):
            if code == 'RUS' and p.bounds[0] < -100: p = translate(p, 360)
            c = p.centroid
            if box and not (box[0] < c.x < box[2] and box[1] < c.y < box[3]): continue
            p = p.simplify(0.015)
            if p.area > 0.004: out.append(p)
    return MultiPolygon(out)

def offset(p, km, brg):
    d, la = km / R, np.radians(p[1])
    la2 = np.arcsin(np.sin(la) * np.cos(d) + np.cos(la) * np.sin(d) * np.cos(brg))
    return p[0] + np.degrees(np.arctan2(np.sin(brg) * np.sin(d) * np.cos(la), np.cos(d) - np.sin(la) * np.sin(la2))), np.degrees(la2)
def polar(a, x, y):
    la, lb, dl = np.radians(a[1]), np.radians(y), np.radians(x - a[0])
    h = np.sin((lb - la) / 2) ** 2 + np.cos(la) * np.cos(lb) * np.sin(dl / 2) ** 2
    return 2 * R * np.arcsin(np.sqrt(h)), np.arctan2(np.sin(dl) * np.cos(lb), np.cos(la) * np.sin(lb) - np.sin(la) * np.cos(lb) * np.cos(dl))
merc = lambda y: np.degrees(np.log(np.tan(np.pi / 4 + np.radians(y) / 2)))
def centre(g):
    b = g.bounds
    return ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
def moved(g, to):
    """What the copy covers on the flat map once it lies at `to`, at true size."""
    c = centre(g)
    def f(x, y, z=None):
        d, b = polar(c, np.asarray(x), np.asarray(y)); X, Y = offset(to, d, b); return X, merc(Y)
    return transform(f, g).buffer(0)

def pack(names, at, gap=0.12, south=()):
    """Biggest first; every next one is pushed towards `at` from all sides until it touches, the closest place wins. south: only from below."""
    order = sorted(names, key=lambda n: -moved(G[n].simplify(0.1), at).area)
    placed, spots = None, {}
    for n in order:
        g = G[n].simplify(0.08)
        if placed is None: spots[n] = at; placed = moved(g, at); continue
        best = None
        for a in np.linspace(*((math.pi * 0.6, math.pi * 1.4, 21) if n in south else (0, 2 * math.pi, 48)), endpoint=n in south):
            free = lambda km: placed.distance(moved(g, tuple(float(v) for v in offset(at, km, a)))) > gap
            lo, hi = 0.0, 7000.0
            for _ in range(11):
                m = (lo + hi) / 2
                if free(m): hi = m
                else: lo = m
            to = tuple(float(v) for v in offset(at, hi, a)); both = placed.union(moved(g, to)); b = both.bounds
            score = both.convex_hull.area + 0.25 * max(b[2] - b[0], b[3] - b[1]) ** 2
            if best is None or score < best[0]: best = (score, to)
        spots[n] = best[1]; placed = placed.union(moved(g, best[1]))
    b = placed.bounds
    print(names, 'box', [round(v, 1) for v in b[:4:2]], 'lat', [round(math.degrees(2 * math.atan(math.exp(math.radians(b[i])) ) - math.pi / 2), 1) for i in (1, 3)])
    return spots

G = {
    'isl': country('ISL'), 'irl': country('IRL'), 'fin': country('FIN'), 'pol': country('POL'), 'che': country('CHE'), 'tha': country('THA'), 'nzl': country('NZL', (166, -48, 179, -34)),
    'kaz': MultiPolygon(sum((list(country(c).geoms) for c in ['KAZ', 'KAB']), [])), 'uzb': country('UZB'), 'afg': country('AFG'), 'pak': country('PAK'), 'kgz': country('KGZ'), 'tjk': country('TJK'), 'tkm': country('TKM'),
    'usa': country('USA', (-126, 24, -66, 50)), 'usx': country('USA', (-180, 15, -126, 75)), 'gbr': country('GBR'), 'are': country('ARE'),
    'gin': country('GIN'), 'gnb': country('GNB'), 'gnq': country('GNQ'), 'png': country('PNG'),
    'ind': country('IND'), 'rus': country('RUS'), 'aus': country('AUS', (112, -44.5, 154.5, -9)), 'idn': country('IDN'), 'nga': country('NGA'),
}
for n, g in G.items():
    assert len(g.geoms), n
    json.dump({'type': 'Feature', 'properties': {'name': n, 'source': 'Natural Earth 1:10m, Indian viewpoint, public domain'}, 'geometry': mapping(transform(lambda x, y: (np.round(x, 3), np.round(y, 3)), g))}, open(f'public/shapes/same-{n}.geojson', 'w'))
# The 48 states stay where they are, the two others land in the Atlantic beside them.
with Pool(2) as pool:
    a, b = pool.starmap(pack, [(['isl', 'irl', 'fin', 'pol', 'che', 'tha', 'nzl'], (78, -28)), (['ind', 'rus', 'aus', 'idn', 'nga'], (92, 24), 0.12, ('aus', 'ind', 'nga', 'idn'))])
layout = {**a, **b}
json.dump({k: [round(v[0], 2), round(v[1], 2)] for k, v in layout.items()}, open('src/videos/same-ending.layout.json', 'w'), indent=1)
