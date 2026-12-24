"""Shapes for the polar map (world: 'polar'), written in its coordinates (src/core/polar.ts): public/shapes/ant-*.geojson.
Natural Earth 1:10m land and ice shelves joined, cut along the meridians of the claims. India upright at true size.
  python3 scripts/shapes/antarctica.py      needs: pip install shapely pyproj
"""
import json, math, os, urllib.request
from pyproj import Geod, Transformer
from shapely.geometry import MultiPolygon, Point, Polygon, mapping, shape
from shapely.ops import transform, unary_union
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
def load(name):
    f = f'{ROOT}/.cache/{name}.geojson'
    if not os.path.exists(f): os.makedirs(f'{ROOT}/.cache', exist_ok=True); urllib.request.urlretrieve(NE + name + '.geojson', f)
    return json.load(open(f, encoding='utf8'))['features']
to = Transformer.from_crs(4326, 3031, always_xy=True).transform
SPAN, X0, Y0 = 238810.81335399998 * 256, -33699550.99203, 33699551.01703
def plane(ring):  # long edges become arcs, so they are filled with points first; the pole line -90 becomes one point
    out = []
    for (x, y), (u, v) in zip(ring, ring[1:]):
        n = max(1, math.ceil(max(abs(u - x), abs(v - y)) / 0.25))
        out += [(x + (u - x) * k / n, max(-89.9999, y + (v - y) * k / n)) for k in range(n)]
    X, Y = to(*zip(*out)); return list(zip(X, Y))
def flat(g):
    polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    return unary_union([Polygon(plane(p[0]), [plane(h) for h in p[1:]]).buffer(0) for p in polys])
land = flat(next(f for f in load('ne_10m_admin_0_countries_ind') if f['properties']['ADM0_A3'] == 'ATA')['geometry'])
shelves = unary_union([flat(f['geometry']) for f in load('ne_10m_antarctic_ice_shelves_polys')])
ice = unary_union([land, shelves]).buffer(1500).buffer(-1500)  # closes hairline gaps between land and shelf
def sector(*spans):
    out = []
    for w, e in spans: out.append(Polygon([(0, 0)] + [(9e6 * math.sin(math.radians(w + (e - w) * k / 60)), 9e6 * math.cos(math.radians(w + (e - w) * k / 60))) for k in range(61)]))
    return unary_union([o.buffer(1) for o in out])
def save(name, g):
    g = g.simplify(700); parts = sorted(g.geoms if hasattr(g, 'geoms') else [g], key=lambda p: -p.area)[:14]
    g = MultiPolygon([Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > 4e8]) for p in parts if p.area > 1e8])
    fake = transform(lambda x, y: (round((x - X0) / SPAN * 360 - 180, 5), round(math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (Y0 - y) / SPAN)))), 5)), g)
    json.dump({'type': 'Feature', 'properties': {'name': name}, 'geometry': mapping(fake)}, open(f'{ROOT}/public/shapes/ant-{name}.geojson', 'w'))
    print(name, len(g.geoms), 'parts', round(g.area / 1e12, 2), 'million km2 on the map')
geod = Geod(ellps='WGS84'); back = Transformer.from_crs(3031, 4326, always_xy=True)
CLAIMS = {'ata': [(-180, 0), (0, 180)], 'free': [(-150, -90)], 'gbr': [(-80, -20)], 'chl': [(-90, -53)], 'arg': [(-74, -25)], 'shared': [(-74, -53)], 'nor': [(-20, 45)], 'aus': [(45, 136), (142, 160)], 'fra': [(136, 142)], 'nzl': [(160, 210)]}
total = 0
for name, spans in CLAIMS.items():
    g = ice if name == 'ata' else ice.intersection(sector(*spans)); save(name, g)
    real = abs(sum(geod.geometry_area_perimeter(transform(back.transform, p))[0] for p in (g.geoms if hasattr(g, 'geoms') else [g]))) if name != 'ata' else 0
    if real: print('   true area', round(real / 1e12, 2), 'million km2')
india = shape(next(f for f in load('ne_10m_admin_0_countries_ind') if f['properties']['ADM0_A3'] == 'IND')['geometry'])
own = transform(Transformer.from_crs(4326, '+proj=laea +lat_0=22.8 +lon_0=82.7 +datum=WGS84', always_xy=True).transform, india)
for name, (lng, lat) in {'indsea': (-125, -58.5), 'indice': (75, -81)}.items():
    x, y = to(lng, lat); k = (1 + math.sin(math.radians(71))) / (1 + math.sin(math.radians(-lat)))  # scale of the polar map there
    save(name, transform(lambda a, b: (a * k + x, b * k + y), own))
