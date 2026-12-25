"""Shapes for the city-countries video: five cities, and their countries without them.
   python3 scripts/shapes/city-countries.py <folder with the downloaded files>
Needs shapely and, in that folder:
  ne_10m_admin_1_states_provinces.geojson, ne_10m_admin_0_countries_ind.geojson, ne_10m_populated_places_simple.geojson  (Natural Earth, public domain)
  boroughs.geojson  (New York City borough boundaries, github.com/dwillis/nyc-maps)
  nuts1.json        (UK regions, ONS, Open Government Licence, github.com/martinjc/UK-GeoJSON)
"""
import json, os, sys
from shapely.geometry import MultiPolygon, mapping, shape
from shapely.ops import unary_union
D, OUT = sys.argv[1], os.path.join(os.path.dirname(__file__), '../../public/shapes')
load = lambda n: json.load(open(os.path.join(D, n)))['features']
multi = lambda g: g if g.geom_type == 'MultiPolygon' else MultiPolygon([p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon'])
clean = lambda g: g if g.is_valid else g.buffer(0)
def save(name, g, least=0.0):
    g = multi(clean(g)); g = MultiPolygon([p for p in g.geoms if p.area > least])
    b = [round(x, 2) for x in g.bounds]; r = lambda c: [[round(x, 4), round(y, 4)] for x, y in c]
    json.dump({'type': 'Feature', 'properties': {'name': name}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[r(p.exterior.coords)] + [r(i.coords) for i in p.interiors] for p in g.geoms]}}, open(f'{OUT}/{name}.geojson', 'w'))
    print(name, len(g.geoms), 'parts', b)
countries = {f['properties']['ADM0_A3']: clean(shape(f['geometry'])) for f in load('ne_10m_admin_0_countries_ind.geojson') if f['properties']['ADM0_A3'] in ('GBR', 'USA', 'TUR', 'JPN')}
states = {f['properties']['iso_3166_2']: clean(shape(f['geometry'])) for f in load('ne_10m_admin_1_states_provinces.geojson') if f['properties']['iso_3166_2'] in ('TR-34', 'JP-11', 'JP-12', 'JP-13', 'JP-14')}
biggest = lambda g: max(multi(g).geoms, key=lambda p: p.area)
london = next(clean(shape(f['geometry'])) for f in load('nuts1.json') if f['properties']['NUTS112NM'] == 'London').simplify(0.0008)
nyc = unary_union([clean(shape(f['geometry'])) for f in load('boroughs.geojson')]).simplify(0.0004)
istanbul = states['TR-34']
# Greater Tokyo: Tokyo, Kanagawa, Saitama, Chiba. Remote islands stay behind; the piece is the mainland part.
tokyo = biggest(unary_union([states[k].buffer(0.002) for k in ('JP-11', 'JP-12', 'JP-13', 'JP-14')]).buffer(-0.002))
save('city-london', biggest(london)); save('city-newyork', nyc, 0.00002); save('city-istanbul', istanbul, 0.0005); save('city-tokyo', tokyo)
save('rest-uk', countries['GBR'].difference(london)); save('rest-us', countries['USA'].difference(nyc.buffer(0.012)).simplify(0.0005), 0.02)
save('rest-turkey', countries['TUR'].difference(istanbul.buffer(0.004)), 0.0005); save('rest-japan', countries['JPN'].difference(tokyo.buffer(0.004)), 0.0005)
# The largest city of every country, for the glowing dots of the first scene
best = {}
for f in load('ne_10m_populated_places_simple.geojson'):
    p = f['properties']; a = p['adm0_a3']
    if p['adm0cap'] is not None and p['pop_max'] > best.get(a, {'pop_max': 300000})['pop_max']: best[a] = p
json.dump([[round(p['longitude'], 2), round(p['latitude'], 2)] for p in best.values()], open('/tmp/biggest.json', 'w'))
print({a: best[a]['name'] for a in ('GBR', 'USA', 'TUR', 'JPN', 'IND', 'SGP')}, len(best))
