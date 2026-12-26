"""Areas for the video empires-return. Needs shapely.
python empires-return.py <natural-earth states> <folder with historical-basemaps world_*.geojson> <folder with AWMC files> <public/shapes> <areas.json of the video (modern borders, for India)>
Sources: github.com/aourednik/historical-basemaps (GPL-3.0): world_1279 Mongol Empire, world_bc200 Maurya, world_1000 Chola and Srivijaya, world_1650 Ottoman.
github.com/AWMC/geodata (ODbL 1.0): Roman Empire in 117, Persian Empire. The colonial shapes come from old-empires.py. All ancient borders are approximate."""
import json, math, sys
from shapely.geometry import shape, box, Point
from shapely.ops import unary_union
ne, hist, awmc, out, geo = sys.argv[1:6]
def km2(g):
    t = 0
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type != 'Polygon': continue
        for s, r in [(1, q.exterior)] + [(-1, i) for i in q.interiors]:
            c = list(r.coords); t += s * abs(sum(math.radians(b[0]-a[0]) * (2 + math.sin(math.radians(a[1])) + math.sin(math.radians(b[1]))) for a, b in zip(c, c[1:])) * 6371**2 / 2)
    return t / 1e6
def close(g, d=.05): return g.buffer(d).buffer(-d)  # hairline gaps between neighbouring source polygons
def hb(y, *names): return close(unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(f'{hist}/world_{y}.geojson'))['features'] if f['geometry'] and (f['properties'].get('NAME') in names or f['properties'].get('SUBJECTO') in names)]))
def aw(n): return close(unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(f'{awmc}/{n}.geojson'))['features']]))
def old(n): return shape(json.load(open(f'{out}/old-{n}.geojson'))['geometry']).buffer(0)
def save(name, g, tol=.02, least=.02):
    g = g.simplify(tol).buffer(0)
    ps = sorted([q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > least], key=lambda q: -q.area)
    json.dump({'type': 'Feature', 'properties': {'NAME': name}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[[[round(x, 3), round(y, 3)] for x, y in r.coords] for r in [q.exterior, *[i for i in q.interiors if box(*i.bounds).area > .05]]] for q in ps]}}, open(f'{out}/back-{name}.geojson', 'w'))
    print(f'{name:14s} {km2(g):6.2f} M km2  {[round(v, 1) for v in g.bounds]}')
india = shape(json.load(open(geo))['ind']).buffer(0)
mongol = hb(1279, 'Mongol Empire')
print('Mongol shape inside today\'s official India:', round(km2(mongol.intersection(india)), 3), 'M km2, taken out')
mongol = mongol.difference(india)
rome, persia, ottoman = aw('roman_empire_ce_117_extent'), aw('extent_of_the_persian_empire'), hb(1650, 'Ottoman Empire')
maurya, chola, sriv = hb('bc200', 'Mauryan Empire'), hb(1000, 'Chola Empire'), hb(1000, 'Srivijaya Empire')
britain, us = old('britain'), old('us-48')
# The source stops at the Hindu Kush, but Seleucus ceded Paropamisadae, Arachosia and Gedrosia about 303 BC, and Ashoka's edicts stand in Kandahar and near Kabul.
# These lands are added along today's provinces, because no exact border is known.
want = 'Kabul Kapisa Parwan Panjshir Laghman Nangarhar Kunar Logar Wardak Maydan-Wardak Ghazni Paktya Paktia Paktika Khost Zabul Kandahar Hilmand Helmand Uruzgan Oruzgan'.split()
prov = [f for f in json.load(open(ne))['features'] if (f['properties']['adm0_a3'] == 'AFG' and any(w.lower() in str(f['properties']['name']).lower() for w in want)) or (f['properties']['adm0_a3'] == 'PAK' and f['properties']['name'] in ('Baluchistan', 'Balochistan', 'Sind', 'Sindh', 'F.A.T.A.', 'K.P.', 'Khyber Pakhtunkhwa', 'N.W.F.P.', 'Punjab'))]
print('added to Maurya:', [f['properties']['name'] for f in prov])
maurya = close(unary_union([maurya, *[shape(f['geometry']).buffer(.02) for f in prov]]), .25)
b1920 = britain.difference(old('us-britain').buffer(.02))
oregon = us.difference(unary_union([old('us-britain'), old('us-france'), old('us-spain')]).buffer(.03))
oregon = max(oregon.geoms, key=lambda q: q.area) if hasattr(oregon, 'geoms') else oregon
five = unary_union([q for q in [mongol.intersection(rome).intersection(persia).intersection(ottoman).intersection(britain)]])
for n, g in dict(mongol=mongol, rome=rome, persia=persia, ottoman=ottoman, maurya=maurya, chola=chola, srivijaya=sriv, britain=b1920, oregon=oregon, five=five).items(): save(n, g, .004 if n == 'five' else .02, .001 if n == 'five' else .02)
both = close(unary_union([india, maurya, chola]), .1)
save('india-both', both)
save('britain-rest', b1920.difference(both.buffer(.02)))  # where India has its own empire back, its flag is alone
print('Mosul in the five:', five.contains(Point(43.13, 36.34)), ' Kabul, Kandahar in Maurya:', maurya.contains(Point(69.2, 34.5)), maurya.contains(Point(65.7, 31.6)))
ural = shape({'type': 'Polygon', 'coordinates': [[[60, 85], [60, 55], [51, 51], [51, 46], [48, 42], [40, 43], [36, 45], [29, 41], [26, 40], [26, 35], [32, 31], [180, -12], [180, 85], [60, 85]]]})
print('Mongol part in Asia', round(km2(mongol.intersection(ural)), 1), 'of 44.6 M km2')
