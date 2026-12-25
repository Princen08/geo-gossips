"""Shapes for imports-stop from Natural Earth 1:10m (India's viewpoint). Usage: python3 scripts/shapes/imports-stop.py .cache/ne_10m_admin_0_countries_ind.geojson
imports-europe: Europe without the two big gas sellers, Russia and Norway. imports-world: every country except Taiwan and Antarctica."""
import json, os, sys

src = json.load(open(sys.argv[1]))
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/shapes')

def simplify(pts, tol):
    keep = {0, len(pts) - 1}; stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a][:2], pts[b][:2]
        dx, dy = bx - ax, by - ay; ln = dx * dx + dy * dy; best, idx = 0, -1
        for i in range(a + 1, b):
            x, y = pts[i][:2]
            t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / ln)) if ln else 0
            d = ((x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2) ** .5
            if d > best: best, idx = d, i
        if best > tol: keep.add(idx); stack += [(a, idx), (idx, b)]
    return [[round(pts[i][0], 3), round(pts[i][1], 3)] for i in sorted(keep)]

def parts(f):
    g = f['geometry']
    return [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']

def save(name, polys, tol, least):
    done = []
    for p in polys:
        xs = [q[0] for q in p[0]]; ys = [q[1] for q in p[0]]
        if (max(xs) - min(xs)) * (max(ys) - min(ys)) < least: continue
        rings = [r for r in (simplify(r, tol) for r in p) if len(r) > 3]
        if rings: done.append(rings)
    file = f'{out}/{name}.geojson'
    json.dump({'type': 'Feature', 'properties': {'NAME': name}, 'geometry': {'type': 'MultiPolygon', 'coordinates': done}}, open(file, 'w'), separators=(',', ':'))
    print(name, len(done), 'polygons', os.path.getsize(file) // 1024, 'KB')

europe = []
for f in src['features']:
    p = f['properties']
    if (p['CONTINENT'] != 'Europe' and p['ADM0_A3'] not in ('CYP', 'CYN', 'MLT')) or p['ADM0_A3'] in ('RUS', 'NOR'): continue
    for poly in parts(f):
        xs = [q[0] for q in poly[0]]; ys = [q[1] for q in poly[0]]
        if min(xs) > -26 and max(xs) < 46 and min(ys) > 34 and max(ys) < 72: europe.append(poly)
save('imports-europe', europe, .015, .02)
save('imports-world', [q for f in src['features'] if f['properties']['ADM0_A3'] not in ('TWN', 'ATA') for q in parts(f)], .06, .5)
