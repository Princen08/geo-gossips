"""Writes src/videos/russia-ocean.lines.ts: real courses from Natural Earth (rivers and lake centrelines, 1:10m), in the direction the water flows.
Needs .cache/ne_10m_rivers_lake_centerlines.geojson (github.com/nvkelso/natural-earth-vector)."""
import json
root = __file__.rsplit('/drafts/', 1)[0]
data = json.load(open(root + '/.cache/ne_10m_rivers_lake_centerlines.geojson'))
def parts(nums):
    for f in data['features']:
        if f['geometry'] and f['properties']['rivernum'] in nums:
            g = f['geometry']
            for l in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']): yield [p[:2] for p in l]
def course(nums, start, end, gap=1.0):
    """Walks from the piece nearest to start to the piece nearest to end."""
    left, at, out = list(parts(nums)), start, []
    d = lambda a, b: ((a[0]-b[0])**2 + (a[1]-b[1])**2) ** .5
    while left and (not out or d(out[-1], end) > 0.05):
        best = min(((d(at, l[0]), i, 0) for i, l in enumerate(left)), default=None); back = min((d(at, l[-1]), i, 1) for i, l in enumerate(left))
        k, i, r = min(best, back)
        if k > gap: break
        l = left.pop(i); l = l[::-1] if r else l
        out += l; at = l[-1]
    step = max(1, len(out) // 160)
    return [[round(x, 3), round(y, 3)] for x, y in out[::step] + [out[-1]]]
lines = {'OB': course([114, 24], [85.056, 52.434], [68.965, 66.81]), 'YENISEI': course([145, 113], [94.46, 51.73], [83.18, 70.08]),
         'LENA': course([12], [107.98, 54.0], [126.69, 72.29]), 'VOLGA': course([68], [32.6, 57.25], [47.556, 45.766])}
with open(root + '/src/videos/russia-ocean.lines.ts', 'w') as f:
    f.write("import type {LngLat} from '../core/types.ts';\n\n// Made by drafts/russia-ocean/rivers.py from Natural Earth, 1:10m.\n")
    for n, l in lines.items(): print(n, len(l), l[0], l[-1]); f.write(f'export const {n}: LngLat[] = {json.dumps(l)};\n')
