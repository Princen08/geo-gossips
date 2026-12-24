"""Rasters for the drifting-continents globe. Run once:  python scripts/drift/prepare.py <model folder> [out folder, default .cache/drift]

<model folder>: static_polygons.shp and CombinedRotations.rot of Zahirovic et al. 2022 (EarthByte), as shipped in the PyPI package
pybacktrack (pybacktrack/bundle_data/reconstruction/Z22). Needs: pip install pygplates numpy pillow scipy numba pyshp
Colour is the project's own world map (public/basemap/world), so the globe matches the flat satellite sheet."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import pygplates as pg
Image.MAX_IMAGE_PIXELS = None
root = os.path.abspath(__file__).rsplit('/scripts/', 1)[0]
model, out = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else root + '/.cache/drift')
os.makedirs(out, exist_ok=True)
W, H = 8192, 4096
lat = 90 - (np.arange(H) + .5) / H * 180

# 1. Colour: the mercator tiles back to a plain longitude-latitude picture; the poles from Blue Marble.
z, n = 5, 32
sheet = np.zeros((n * 256, n * 256, 3), np.uint8)
for x in range(n):
    for y in range(n):
        sheet[y * 256:y * 256 + 256, x * 256:x * 256 + 256] = np.asarray(Image.open(f'{root}/public/basemap/world/{z}/{x}/{y}.jpg').convert('RGB'))
my = (1 - np.arcsinh(np.tan(np.radians(np.clip(lat, -85, 85)))) / np.pi) / 2 * n * 256 - .5
y0 = np.clip(np.floor(my).astype(int), 0, n * 256 - 2); f = (my - y0)[:, None, None]
colour = sheet[y0] * (1 - f) + sheet[y0 + 1] * f
marble = np.asarray(Image.open(root + '/.cache/bluemarble-8k.jpg').convert('RGB').resize((W, H)), float)
pole = np.clip((np.abs(lat) - 83) / 1.5, 0, 1)[:, None, None]
colour = colour * (1 - pole) + marble * pole

def rings(geom):
    polys = [geom['coordinates']] if geom['type'] == 'Polygon' else geom['coordinates'] if geom['type'] == 'MultiPolygon' else []
    return polys
def draw(d, poly, fill, hole=0):
    for i, ring in enumerate(poly):
        d.polygon([((a + 180) / 360 * W, (90 - b) / 180 * H) for a, b, *_ in ring], fill=fill if i == 0 else hole)

# 2. Land from Natural Earth.
land = Image.new('L', (W, H)); d = ImageDraw.Draw(land)
for ft in json.load(open(sys.argv[3] if len(sys.argv) > 3 else root + '/.cache/ne_10m_land.geojson'))['features']:
    for p in rings(ft['geometry']): draw(d, p, 255)
land = np.asarray(land)

# 3. Which plate every pixel rides on, and since when it exists.
plate = Image.new('I', (W, H)); age = Image.new('L', (W, H)); dp, da = ImageDraw.Draw(plate), ImageDraw.Draw(age)
feats = list(pg.FeatureCollection(model + '/static_polygons.shp'))
for ft in sorted(feats, key=lambda f: f.get_valid_time()[0]):
    begin = ft.get_valid_time()[0]
    for g in ft.get_geometries():
        # Cut at the date line, so no polygon is smeared across the whole picture.
        for part in pg.DateLineWrapper(0.0).wrap(g):
            pts = [((q.get_longitude() + 180) / 360 * W, (90 - q.get_latitude()) / 180 * H) for q in part.get_exterior_points()]
            dp.polygon(pts, fill=ft.get_reconstruction_plate_id()); da.polygon(pts, fill=int(min(250, begin if begin < 1e6 else 250)))
plate, age = np.array(plate), np.array(age)

# 4. India inside its official outline travels as one piece, so viewers recognise it. North of the suture that is a simplification.
india = Image.new('L', (W, H)); di = ImageDraw.Draw(india)
geo = json.load(open(root + '/public/geo/india-island/areas.json'))['india']
geo = geo.get('geometry', geo)
for p in rings(geo):
    xs = [q[0] for q in p[0]]
    if max(xs) < 90 or max(xs) - min(xs) > 5: draw(di, p, 255)      # without the Andaman and Nicobar islands, which rode elsewhere
india = np.asarray(india)
plate[india > 0] = 501; age[india > 0] = 250
near = nd.distance_transform_edt(land == 0, sampling=1) * 180 / H   # degrees from land, good enough for a glow on the shelf
plate[land == 0] = np.where(near[land == 0] < 3, plate[land == 0], 0)
ids = [int(i) for i in np.unique(plate[(land > 0) & (age > 5)]) if i > 0]
size = {i: int(((plate == i) & (land > 0)).sum()) for i in ids}
# Splinters travel with their nearest large neighbour; that keeps the drawing fast and changes nothing one could see.
keep = [i for i in ids if size[i] > 4000 or i in (501, 702, 704)]
where = nd.distance_transform_edt(~(np.isin(plate, keep) & (land > 0)), return_distances=False, return_indices=True)
small = (plate > 0) & ~np.isin(plate, keep)
plate[small] = plate[where[0][small], where[1][small]]; ids = keep
index = np.zeros(plate.shape, np.uint8)
assert len(ids) < 255
for k, i in enumerate(ids): index[plate == i] = k + 1
shelf = np.clip(np.exp(-near / .55) * 255, 0, 255).astype(np.uint8)
np.savez(out + '/rasters.npz', colour=colour.astype(np.uint8), land=land, index=index, age=age, india=india, shelf=shelf, ids=np.array(ids))
print(len(ids), 'plates with land', sorted(size.items(), key=lambda x: -x[1])[:12])
