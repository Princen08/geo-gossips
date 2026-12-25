"""Areas for the video same-language. Needs shapely.
python scripts/shapes/same-language.py <natural-earth countries (ind)> <disputed areas> <natural-earth states> <out folder> <outline file>
Prints the land sums quoted in the video's facts."""
import json, math, sys
from shapely.geometry import shape, box
from shapely.ops import unary_union
ne, dis, st, out, outline = sys.argv[1:6]
C = {f['properties']['ADM0_A3']: f for f in json.load(open(ne))['features']}
G = lambda a: shape(C[a]['geometry']).buffer(0)
S = {f['properties']['iso_3166_2']: shape(f['geometry']).buffer(0) for f in json.load(open(st))['features'] if f['properties']['adm0_a3'] == 'IND'}
def km2(g):
    t = 0
    for q in getattr(g, 'geoms', [g]):
        for s, r in [(1, q.exterior)] + [(-1, i) for i in q.interiors]:
            c = list(r.coords); t += s * abs(sum(math.radians(x2-x1)*(2+math.sin(math.radians(y1))+math.sin(math.radians(y2))) for (x1,y1),(x2,y2) in zip(c, c[1:])) * 6371.0072**2 / 2)
    return t
def save(name, g, tol=.012, small=.0015):
    g = g.simplify(tol).buffer(0)
    ps = [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > small]
    json.dump({'type': 'Feature', 'properties': {'NAME': name}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[[[round(x,3), round(y,3)] for x, y in r.coords] for r in [q.exterior, *q.interiors]] for q in ps]}}, open(f'{out}/lang-{name}.geojson', 'w'))
join = lambda codes: unary_union([G(a).buffer(.003) for a in codes.split()])
SOUTH = 'ARG BOL CHL COL ECU PRY PER URY VEN'
save('spanish-south', join(SOUTH))
save('spanish', join(SOUTH + ' ESP MEX GTM HND SLV NIC CRI PAN CUB DOM GNQ'))
save('portuguese', join('PRT BRA AGO MOZ GNB CPV STP TLS'))
MID = 'SAU YEM OMN ARE QAT BHR KWT IRQ SYR LBN JOR PSX'
AFR = 'EGY SDN LBY TUN DZA MAR MRT DJI SOM COM'
sahara = [shape(f['geometry']).buffer(0) for f in json.load(open(dis))['features'] if 'Sahara' in str(f['properties'].get('BRK_NAME'))]
extra = ['SAH'] if 'SAH' in C else []
somaliland = ['SOL'] if 'SOL' in C else []
afr = unary_union([join(' '.join(AFR.split() + extra + somaliland)), *[g.buffer(.003) for g in sahara]])
save('arab-east', join(MID)); save('arab-africa', afr); save('arab', unary_union([join(MID), afr]))
save('english', unary_union([G(a).buffer(.003) for a in 'USA GBR IRL CAN AUS NZL'.split()]).intersection(box(-179.9, -60, 179.9, 84)), .02, .01)
save('us-48', G('USA').intersection(box(-130, 24, -60, 50))); save('alaska', G('USA').intersection(box(-179.9, 50, -128, 73)), .02, .01)
# Each state in its official (or most used) language. Jammu, Kashmir and Ladakh: what remains of the country, so the outline is India's own.
L = {'hindi': 'UP BR MP RJ HR DL UT HP JH CT CH AN', 'punjabi': 'PB', 'gujarati': 'GJ DH', 'marathi': 'MH', 'konkani': 'GA', 'kannada': 'KA', 'malayalam': 'KL LD', 'tamil': 'TN PY',
     'telugu': 'AP TG', 'odia': 'OR', 'bengali': 'WB TR', 'assamese': 'AS', 'manipuri': 'MN', 'nepali': 'SK', 'others': 'AR NL MZ ML'}
ind = G('IND'); done = []
for n, c in L.items():
    g = unary_union([S['IN-' + x].buffer(.004) for x in c.split()]).intersection(ind.buffer(.01)).difference(unary_union(done) if done else box(0,0,0,0))
    done.append(g); save('in-' + n, g)
north = ind.intersection(box(72, 32.2, 81, 38)).difference(unary_union(done).buffer(.02))
save('in-north', max(north.geoms, key=lambda q: q.area) if hasattr(north, 'geoms') else north)
A = {a: km2(G(a)) / 1e6 for a in 'BRA PRT CAN CHN USA RUS'.split()}
print({a: round(v, 3) for a, v in A.items()}, 'BRA/PRT', round(A['BRA'] / A['PRT'], 1), 'disputed used', len(sahara), extra, somaliland)
sa = [f for f in C.values() if f['properties'].get('CONTINENT') == 'South America']; whole = sum(km2(shape(f['geometry'])) for f in sa) / 1e6 + .0835
print('Spanish South America', round(km2(join(SOUTH)) / 1e6, 2), 'of', round(whole, 2)); print('Arabic', round(km2(unary_union([G(a) for a in (MID + ' ' + AFR).split() + somaliland])) / 1e6, 2), 'without Western Sahara', round(sum(km2(g) for g in sahara)/1e6, 2))
# Outlines for the drawn characters: real shapes, straightened for their latitude, fitted into 1000 x 1000.
def figure(parts, keep):
    gs = [max(getattr(G(a), 'geoms', [G(a)]), key=lambda q: q.area) if keep == 1 else sorted(G(a).geoms, key=lambda q: -q.area)[:keep] for a in parts]
    gs = [g if isinstance(g, list) else [g] for g in gs]
    w, s, e, n = unary_union([q for g in gs for q in g]).bounds; f = math.cos(math.radians((s + n) / 2)); k = 1000 / max((e - w) * f, n - s)
    size = [round((e - w) * f * k), round((n - s) * k)]
    def path(q):
        c = list(q.simplify(1.6 / k).exterior.coords); return 'M' + 'L'.join(f'{(x - w) * f * k:.0f} {(n - y) * k:.0f}' for x, y in c[:-1]) + 'Z'
    def bounds(g):
        b = unary_union(g).bounds; return [round((b[0] - w) * f * k), round((n - b[3]) * k), round((b[2] - w) * f * k), round((n - b[1]) * k)]
    return {'size': size, 'parts': [{'d': ''.join(path(q) for q in g), 'box': bounds(g)} for g in gs]}
F = {'brazil': figure(['BRA'], 1), 'portugal': figure(['PRT'], 1), 'japan': figure(['JPN'], 4), 'korea': figure(['PRK', 'KOR'], 1), 'hungary': figure(['HUN'], 1)}
open(outline, 'w').write('/** Real outlines from Natural Earth, made by scripts/shapes/same-language.py. */\nexport type Outline = {size: number[]; parts: {d: string; box: number[]}[]};\nexport const outlines: Record<string, Outline> = ' + json.dumps(F) + ';\n')
print({k: v['size'] for k, v in F.items()})
