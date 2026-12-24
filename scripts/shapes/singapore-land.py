"""Areas for the video singapore-land.
python singapore-land.py <GADM SGP json> <GADM IND states json> <OSM relation 2270216 full json (Pulau Tekong)> <out folder>"""
import json, sys
from shapely.geometry import shape, LineString
from shapely.ops import unary_union, polygonize
def save(name, g, tol):
    g = g.simplify(tol).buffer(0)
    ps = [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon']
    json.dump({'type': 'Feature', 'properties': {'NAME': name}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[[[round(x, 5), round(y, 5)] for x, y in r.coords] for r in [q.exterior, *q.interiors]] for q in ps]}}, open(f'{sys.argv[4]}/{name}.geojson', 'w'))
e = json.load(open(sys.argv[3]))['elements']
n = {x['id']: (x['lon'], x['lat']) for x in e if x['type'] == 'node'}
w = {x['id']: x['nodes'] for x in e if x['type'] == 'way'}
r = [x for x in e if x['type'] == 'relation'][0]
tekong = unary_union(list(polygonize(unary_union([LineString([n[i] for i in w[m['ref']]]) for m in r['members'] if m['type'] == 'way' and m['role'] == 'outer']))))
sgp = unary_union([shape(x['geometry']).buffer(0) for x in json.load(open(sys.argv[1]))['features']])
save('tekong', tekong, .0001); save('singapore', unary_union([sgp, tekong]), .0003)
save('chandigarh', [shape(x['geometry']) for x in json.load(open(sys.argv[2]))['features'] if x['properties']['NAME_1'] == 'Chandigarh'][0], .0005)
