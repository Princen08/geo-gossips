"""Real shapes for the Egypt film, all measured, none drawn:
 public/shapes/egypt-strip.geojson  green Nile valley, delta and Fayoum, from the colour of Esri World Imagery (zoom 8) pixels
 public/shapes/egypt-empty.geojson  Egypt minus that strip
 drafts/egypt/nile.json             course of the Nile, Natural Earth 10 m rivers
Needs: numpy pillow shapely scipy opencv-python-headless."""
import io, json, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np, cv2
from PIL import Image
from shapely.geometry import shape, Polygon, mapping, box
from shapely.ops import unary_union
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'geo-video/1.0'}), timeout=60).read()
Z = 8; n = 2 ** Z; tx = lambda lng: (lng + 180) / 360 * n; ty = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
def nile_lines():
    return [(f['properties']['name'], shape(f['geometry'])) for f in RIVERS if f['geometry']]
RIVERS = [f for f in json.loads(get(NE + 'ne_10m_rivers_lake_centerlines.geojson'))['features'] if 'nile' in str(f['properties'].get('name_en') or f['properties'].get('name') or '').lower()]
x0, x1, y0, y1 = int(tx(24.6)), int(tx(37)), int(ty(31.8)), int(ty(21.9))
def tile(k):
    return k, np.array(Image.open(io.BytesIO(get(f'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{Z}/{k[1]}/{k[0]}'))).convert('RGB'))
img = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256, 3), np.uint8)
with ThreadPoolExecutor(8) as ex:
    for (x, y), t in ex.map(tile, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]): img[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = t
r, g, b = [cv2.GaussianBlur(img, (0, 0), 1.2)[..., i].astype(int) for i in range(3)]
mask = ((g - r > -6) & (g > b + 6) & (r + g + b < 420)).astype(np.uint8)
# The upper valley looks olive brown at this zoom: accept darker, less green pixels close to the river line only.
river = np.zeros(mask.shape, np.uint8)
for l in (g2 for _, g2 in nile_lines()):
    for part in getattr(l, 'geoms', [l]): cv2.polylines(river, [np.array([[(tx(a) - x0) * 256, (ty(b) - y0) * 256] for a, b in part.coords], np.int32)], False, 1, 1)
close = cv2.dilate(river, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (39, 39)))
mask |= (((r + g + b < 335) & (g > b + 14) & (r - g < 34)) & (close > 0)).astype(np.uint8)
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
def ll(px, py):
    X, Y = x0 + px / 256, y0 + py / 256
    return X / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * Y / n))))
polys = []
for c in cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
    if len(c) > 12 and cv2.contourArea(c) > 25: polys.append(Polygon([ll(*p[0]) for p in c]).buffer(0))
eg = next(shape(f['geometry']) for f in json.loads(get(NE + 'ne_10m_admin_0_countries_ind.geojson'))['features'] if f['properties']['ADM0_A3'] == 'EGY')
lines = nile_lines()
near = unary_union([l for _, l in lines]).intersection(box(24, 24.03, 37, 32)).buffer(0.45).intersection(box(24, 24.03, 37, 32))
near = unary_union([near, box(29.6, 30.0, 32.4, 31.7), box(30.3, 29.1, 31.1, 29.6)])
strip = unary_union([p for p in polys if p.intersects(near)]).intersection(near).intersection(eg).buffer(0.008).simplify(0.006)
strip = unary_union([p for p in getattr(strip, 'geoms', [strip]) if p.area > 0.004])
km2 = lambda s: sum(abs(sum(math.radians(a[0] - c[0]) * (2 + math.sin(math.radians(a[1])) + math.sin(math.radians(c[1]))) for a, c in zip(p.exterior.coords, list(p.exterior.coords)[1:])) * 6371 ** 2 / 2) - 0 for p in getattr(s, 'geoms', [s]))
print('strip km2', round(km2(strip)), 'egypt', round(km2(eg)), 'share', round(100 * km2(strip) / km2(eg), 2), 'parts', len(getattr(strip, 'geoms', [1])))
def prev(im, s):
    im = im.copy()
    for p in getattr(s, 'geoms', [s]): cv2.polylines(im, [np.array([[(tx(a) - x0) * 256, (ty(b) - y0) * 256] for a, b in p.exterior.coords], np.int32)], True, (255, 0, 80), 5)
    return Image.fromarray(im)
def save(name, s):
    j = json.loads(json.dumps(mapping(s)), parse_float=lambda v: round(float(v), 4)); json.dump({'type': 'Feature', 'properties': {'name': name}, 'geometry': j}, open(f'{root}/public/shapes/{name}.geojson', 'w'), separators=(',', ':'))
save('egypt-strip', strip); save('egypt-empty', eg.difference(strip).buffer(0))
json.dump([[a, mapping(l.simplify(0.02))] for a, l in lines], open(f'{root}/drafts/egypt/nile.json', 'w'))
if len(sys.argv) > 1: prev(img, strip).resize((900, int(900 * img.shape[0] / img.shape[1]))).save(sys.argv[1])
