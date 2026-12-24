"""Areas for the video old-empires. Needs shapely. python old-empires.py <natural-earth countries> <natural-earth states> <UN population wikitext> <out folder>
Each present-day country goes to ONE former ruler (the last or longest). The United States is cut along:
Mississippi (state borders), the Adams-Onis line of 1819, the continental divide. Simplified, see notes."""
import json, re, sys
from shapely.geometry import shape, mapping, Polygon, LineString, box
from shapely.ops import unary_union
ne, st, pop, out = sys.argv[1:5]
E = {
 'portugal': 'PRT BRA AGO MOZ GNB CPV STP TLS',
 'spain': 'ESP MEX GTM HND SLV NIC CRI PAN COL VEN ECU PER BOL CHL ARG PRY URY CUB USG DOM PRI PHL GNQ',
 'france': 'FRA DZA MAR TUN MRT SEN MLI GIN CIV BFA BEN NER TCD CAF CMR GAB COG TGO DJI MDG COM VNM LAO KHM SYR LBN HTI NCL PYF',
 'britain': 'GBR IRL CAN AUS NZL IND PAK BGD LKA MMR MYS SGP BRN MDV NGA GHA SLE GMB ZAF LSO SWZ BWA ZWE ZMB MWI KEN UGA TZA SDN SDS EGY ESB WSB CYP MLT IRQ JOR PSX ISR KWT BHR QAT ARE PNG FJI SLB BLZ GUY JAM TTO BHS BRB GRD VCT LCA ATG DMA KNA MUS SYC TON KIR TUV FLK',
}
C = {f['properties']['ADM0_A3']: f for f in json.load(open(ne))['features']}
G = lambda a: shape(C[a]['geometry']).buffer(0)
P = {m[0]: int(m[1].replace(',', '')) for m in re.findall(r'section begin="(\w{3})_1" ?/>([\d,]+)<', open(pop).read())}
ALIAS = {'SDS': 'SSD', 'PSX': 'PSE'}
MS_W = Polygon([(-95.15,49.6),(-95.15,49),(-95.2,47.2),(-94.9,47.5),(-93.6,47.0),(-94.3,46.4),(-94.2,45.6),(-93.2,45.0),(-92.75,44.75),(-92.7,44.7),(-92.7,43),(-130,43),(-130,49.6)])
states = {f['properties']['postal']: shape(f['geometry']).buffer(0) for f in json.load(open(st))['features'] if f['properties'].get('adm0_a3') == 'USA'}
u = lambda s: unary_union([states[x].buffer(1e-4) for x in s.split()])
east = u('ME NH VT MA RI CT NY NJ PA DE MD DC VA WV NC SC GA AL MS TN KY OH IN IL MI WI')
mid = u('LA AR MO IA ND SD NE KS OK MN MT WY CO')
east = unary_union([east, states['MN'].difference(MS_W)])
# Adams-Onis: Sabine and Red River are today's state borders; then 100 W up to the Arkansas River, along it to its source, north to 42 N
onis = Polygon([(-100,30),(-100,37.75),(-101.0,37.95),(-102.1,38.05),(-103.2,38.07),(-104.6,38.26),(-105.24,38.44),(-106.0,38.53),(-106.1,38.85),(-106.35,39.25),(-106.35,42),(-130,42),(-130,30)])
divide = Polygon([(-106.35,42),(-107.4,42.0),(-109.0,42.7),(-110.0,43.8),(-111.05,44.5),(-113.0,44.45),(-113.9,45.7),(-112.6,46.2),(-112.4,46.8),(-113.0,47.9),(-113.8,49.2),(-130,49.2),(-130,42)])
france_us = mid.intersection(unary_union([MS_W, box(-130,25,-60,43.0), box(-130,43,-96.6,49.6)])).difference(onis).difference(divide)
spain_us = unary_union([u('TX NM AZ CA NV UT FL'), mid.intersection(onis)]).difference(france_us)
us = {'britain': east, 'france': france_us, 'spain': spain_us}
AREA = dict(PRT=92.2, BRA=8510.3, AGO=1246.7, MOZ=799.4, GNB=36.1, CPV=4.0, STP=1.0, TLS=14.9)
def save(name, g, tol=.01):
    g = g.simplify(tol).buffer(0)
    ps = [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > .0015]
    json.dump({'type': 'Feature', 'properties': {'NAME': name}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[[[round(x,3), round(y,3)] for x, y in r.coords] for r in [q.exterior, *q.interiors]] for q in ps]}}, open(f'{out}/old-{name}.geojson', 'w'))
for k, v in E.items():
    c = [a for a in v.split() if a in C]
    miss = [a for a in v.split() if a not in C]
    g = unary_union([G(a).buffer(.003) for a in c] + ([us[k]] if k in us else []))
    save(k, g)
    codes = [ALIAS.get(a, a) for a in v.split()]
    nop = [a for a in codes if a not in P]
    print(k, len(c), 'countries', round(sum(P.get(a, 0) for a in codes) / 1e6), 'M (2023, without US parts); not on map', miss, 'no population', nop)
for k, g in us.items(): save('us-' + k, g, .006)
save('france-africa', unary_union([G(a).buffer(.003) for a in E['france'].split() if C.get(a, {}).get('properties', {}).get('CONTINENT') == 'Africa' and a not in ('COM', 'MDG')]))
save('spain-america', unary_union([G(a).buffer(.003) for a in E['spain'].split() if a in C and a not in ('ESP', 'PHL', 'GNQ', 'CUB', 'USG', 'DOM', 'PRI')]))
save('us-48', G('USA').intersection(box(-130,24,-60,50)))
b = sum(P.get(ALIAS.get(a, a), 0) for a in E['britain'].split())
print('Portugal times', round(sum(AREA.values()) / AREA['PRT'], 1))
print({a: P.get(a) for a in 'GBR IND PAK BGD NGA CAN AUS SDN SSD'.split()})
print('Britain', b/1e6, 'UK %', round(P['GBR']/b*100, 2), 'India %', round(P['IND']/b*100, 1) if 'IND' in P else None)
af = [f for f in C.values() if f['properties'].get('CONTINENT') == 'Africa']
import math
def km2(g):
    t = 0
    for q in getattr(g, 'geoms', [g]):
        for s, r in [(1, q.exterior)] + [(-1, i) for i in q.interiors]:
            c = list(r.coords); t += s * abs(sum(math.radians(x2-x1)*(2+math.sin(math.radians(y1))+math.sin(math.radians(y2))) for (x1,y1),(x2,y2) in zip(c, c[1:])) * 6371**2 / 2)
    return t
A = sum(km2(shape(f['geometry'])) for f in af); F = sum(km2(shape(C[a]['geometry'])) for a in E['france'].split() if C.get(a, {}).get('properties', {}).get('CONTINENT') == 'Africa')
print('France in Africa', round(F/1e6, 2), 'of', round(A/1e6, 2), 'M km2 =', round(F/A*100), '%')
print('US parts km2', {k: round(km2(g)/1e6, 2) for k, g in us.items()})
