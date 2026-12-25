"""Areas for the video flag-world. Needs shapely and svgpathtools. python flag-world.py <natural-earth countries (ind)> <folder with flag svgs> <out folder>
plain: countries whose national flag carries no object, only stripes, crosses or triangles (own look at every flag, December 2026).
Costa Rica, Bolivia and Peru (arms on the state flag only) and Georgia (small crosses) are left out."""
import json, math, re, sys
from shapely import affinity
from shapely.geometry import MultiPolygon, Polygon, box, shape
from shapely.ops import unary_union
from svgpathtools import parse_path
ne, svg, out = sys.argv[1:4]
EUROPE = 'FRA ITA DEU IRL BEL NLD LUX AUT HUN POL CZE UKR ROU BGR LTU LVA EST DNK NOR SWE FIN ISL CHE GBR GRC MCO ARM'.split()
FAR = 'NGA CIV GIN MLI TCD GAB SLE MDG BEN COG GMB MUS SDN BWA TZA SYC ZAF THA IDN YEM ARE KWT QAT BHR COL BHS JAM TTO GUY'.split()
C = {f['properties']['ADM0_A3']: shape(f['geometry']).buffer(0) for f in json.load(open(ne))['features']}
print('missing', [a for a in EUROPE + FAR + ['RUS'] if a not in C], 'countries', len(EUROPE + FAR) + 1)
def km2(g):
    t = 0
    for q in getattr(g, 'geoms', [g]):
        for s, r in [(1, q.exterior)] + [(-1, i) for i in q.interiors]:
            c = list(r.coords); t += s * abs(sum(math.radians(x2-x1)*(2+math.sin(math.radians(y1))+math.sin(math.radians(y2))) for (x1,y1),(x2,y2) in zip(c, c[1:])) * 6371**2 / 2)
    return t
land = sum(km2(g) for a, g in C.items() if a != 'ATA')
print('share of land without Antarctica, %', round(100 * sum(km2(C[a]) for a in EUROPE + FAR + ['RUS']) / land, 1))
def save(name, g, tol=.01, least=.0008):
    g = g.simplify(tol).buffer(0)
    ps = sorted([q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > least], key=lambda q: -q.area)
    json.dump({'type': 'Feature', 'properties': {'NAME': name}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[[[round(x, 3), round(y, 3)] for x, y in r.coords] for r in [q.exterior, *q.interiors]] for q in ps]}}, open(f'{out}/flag-{name}.geojson', 'w'))
near = box(-26, 34, 52, 84)
main = lambda a: C[a].intersection(near)
join = lambda l: unary_union([g.buffer(.004) for g in l])
save('france', main('FRA')); save('italy', C['ITA']); save('germany', C['DEU'])
save('russia', C['RUS'].intersection(box(0, -90, 180, 90)))
save('europe', join([main(a) for a in EUROPE if a not in ('FRA', 'ITA', 'DEU')]), .012)
rest = [C[a].difference(near) for a in ('FRA', 'NOR', 'NLD', 'GBR')]
save('far', join([C[a] for a in FAR] + rest), .012)
# The leaf of the real flag, in Mercator so that it keeps its shape on the map
d = re.search(r'd="(M2400 0.*?)"', open(f'{svg}/ca.svg').read()).group(1)
leaf = parse_path(d).continuous_subpaths()[1]
pts = [leaf.point(i / 1600) for i in range(1600)]
g = Polygon([(p.real, -p.imag) for p in pts]).buffer(0)
x0, y0, x1, y1 = g.bounds
my = lambda la: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(la) / 2)))
inv = lambda y: math.degrees(2 * math.atan(math.exp(math.radians(y))) - math.pi / 2)
W, S, N = -127.5, 49.4, 69.0
k = (my(N) - my(S)) / (y1 - y0)
g = affinity.translate(affinity.scale(g, k, k, origin=(x0, y0)), W - x0, my(S) - y0)
print('leaf lng', g.bounds[0], g.bounds[2])
g = Polygon([(x, inv(y)) for x, y in g.exterior.coords])
print('leaf on land, %', round(100 * g.intersection(C['CAN']).area / g.area, 1))
save('leaf', g, .004); save('canada-rest', C['CAN'].difference(g), .012)
