"""public/drift/: satellite world + plate map for the drifting-continents globe (components/drift.tsx).
land.jpg  Blue Marble 8k equirect.   plates.png  R: plate id * 16 (nearest land for sea), G: signed distance to the coast (128 = coast, 1 step = 4 km, land above), B: 255 inside India (Natural Earth, Indian viewpoint)."""
import json, numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
from scipy import ndimage
Image.MAX_IMAGE_PIXELS = None
W, H = 4096, 2048
root = __file__.rsplit('/drafts/', 1)[0]
PL = dict(sam=1, nam=2, grn=3, eur=4, afr=5, ara=6, mad=7, ind=8, aus=9, ant=10, eas=11, wan=12)
F = json.load(open(root + '/.cache/ne_10m_admin_0_countries_ind.geojson'))['features']
ASIA_E = 'CHN MNG PRK KOR JPN TWN HKG MAC VNM LAO KHM THA MMR MYS SGP IDN PHL BRN TLS'.split()
IND = 'IND PAK BGD NPL BTN LKA MDV KAS'.split()
ARA = 'SAU YEM OMN ARE QAT BHR KWT IRQ SYR JOR ISR PSX LBN'.split()
def plate(p):
    a, c = p['ADM0_A3'], p['CONTINENT']
    if a in IND: return 'ind'
    if a in ASIA_E: return 'eas'
    if a in ARA: return 'ara'
    if a == 'GRL': return 'grn'
    if a == 'MDG': return 'mad'
    if a == 'ATA': return 'ant'
    return {'South America': 'sam', 'North America': 'nam', 'Africa': 'afr', 'Oceania': 'aus', 'Europe': 'eur', 'Asia': 'eur'}.get(c, None)
ids = Image.new('L', (W, H), 0); india = Image.new('L', (W, H), 0); d, di = ImageDraw.Draw(ids), ImageDraw.Draw(india)
px = lambda r: [((x + 180) / 360 * W, (90 - y) / 180 * H) for x, y, *_ in r]
for f in F:
    n = plate(f['properties'])
    if not n: continue
    g = f['geometry']; polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    for p in polys:
        q = px(p[0]); xs = [a for a, _ in q]; ys = [b for _, b in q]
        lon = (min(xs) + max(xs)) / 2 / W * 360 - 180; lat = 90 - (min(ys) + max(ys)) / 2 / H * 180
        k = n
        if n == 'aus' and lon < -100: continue                      # small Pacific islands ride with nothing
        if f['properties']['ADM0_A3'] in ('FRA',) and lon < -20: k = 'sam'
        if f['properties']['ADM0_A3'] == 'USA' and lat < 23.5: continue
        if len(q) > 2: d.polygon(q, fill=PL[k])
        if f['properties']['ADM0_A3'] == 'IND' and len(q) > 2: di.polygon(q, fill=255)
ids = np.array(ids)
lat = 90 - (np.arange(H) + .5) / H * 180; lon = (np.arange(W) + .5) / W * 360 - 180
LON, LAT = np.meshgrid(lon, lat)
ids[(LAT < -89.5)] = PL['ant']; ids[(LAT < -86) & (ids == 0)] = PL['ant']
ids[(ids == PL['ant']) & ((LON < -30) | (LON > 170)) & (LAT < -60)] = PL['wan']
# New Guinea, both halves, belongs to Australia; Papua is part of Indonesia on the map
ids[(ids == PL['eas']) & (LON > 130.5) & (LAT < 0.3)] = PL['aus']
# north-east Siberia stays with Eurasia; specks are dropped
lab, n = ndimage.label(ids > 0); size = ndimage.sum(ids > 0, lab, np.arange(n + 1)); ids[size[lab] < 40] = 0
land = ids > 0
a, b = np.radians(LAT), np.radians(LON)
xyz = np.stack([np.cos(a) * np.cos(b), np.cos(a) * np.sin(b), np.sin(a)], -1)
edge = land ^ ndimage.binary_erosion(land, border_value=1); shore = xyz[edge]
t = cKDTree(shore); dist = np.zeros((H, W)); near = np.zeros((H, W), int)
dd, ii = t.query(xyz.reshape(-1, 3), workers=-1); dist = (dd * 6371).reshape(H, W); near = ids[edge][ii].reshape(H, W)
sd = np.where(land, dist, -dist)
out = np.zeros((H, W, 3), np.uint8)
out[..., 0] = np.where(land, ids, near) * 16; out[..., 1] = np.clip(128 + sd / 4, 0, 255); out[..., 2] = np.array(india)
Image.fromarray(out).save(root + '/public/drift/plates.png')
import shutil; shutil.copy(root + '/.cache/bluemarble-8k.jpg', root + '/public/drift/land.jpg')
print(np.unique(ids, return_counts=True))
