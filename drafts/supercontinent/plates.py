"""Writes public/drift/plates.json: where every plate stands at each key moment, as unit quaternions [x,y,z,w].
Past (120 names = million years ago): finite rotations of Torsvik et al. 2008 as shipped with PmagPy (frp.py, BSD), Africa placed on the paleomagnetic latitude ("saf").
Future: read off the maps of Davies, Green & Duarte 2018 (via The Conversation / EarthSky, CC BY-ND): landmarks were measured on the maps, and the best rigid turn fitted.
Aurica: no map was at hand, laid out after the text of the same authors. Approximate, for illustration."""
import json, numpy as np, frp
from scipy.spatial.transform import Rotation as R
root = __file__.rsplit('/drafts/', 1)[0]
N = 'sam nam grn eur afr ara mad ind aus ant eas wan'.split()
v = lambda lat, lon: np.array([np.cos(np.radians(lat)) * np.cos(np.radians(lon)), np.cos(np.radians(lat)) * np.sin(np.radians(lon)), np.sin(np.radians(lat))])
rot = lambda p: R.from_rotvec(v(p[0], p[1]) * np.radians(p[2]))
KEY = dict(sam='sac', nam='nam', grn='grn', eur='eur', afr=None, ara=None, mad='mad', ind='ind', aus='aus', ant='eant', eas='eur', wan='eant')
def past(age):
    a = R.identity() if age == 0 else rot(frp.get_pole('saf', age))
    return {n: a * (R.identity() if (k is None or age == 0) else rot(frp.get_pole(k, age))) for n, k in KEY.items()}
def moll(px, c, hw, hh, shift):
    x = (px[0] - c[0]) / hw * 2 * 2 ** .5; y = (c[1] - px[1]) / hh * 2 ** .5
    th = np.arcsin(np.clip(y / 2 ** .5, -1, 1)); lat = np.arcsin(np.clip((2 * th + np.sin(2 * th)) / np.pi, -1, 1))
    lon = np.pi * x / (2 * 2 ** .5 * max(np.cos(th), 1e-3)); return np.degrees(lat), np.degrees(lon) + shift
L = dict(cape=(-34, 20), dakar=(15, -17), horn=(11.5, 51), egypt=(31, 32), iran=(27, 57), chuk=(66, -172), norcap=(71, 25), iberia=(40, -6), tip=(8, 77.5), karachi=(25, 67), kolkata=(22, 88),
  singa=(1.3, 104), shanghai=(31, 121), korea=(37, 127), darwin=(-12, 131), brisbane=(-27, 153), perth=(-32, 116), melb=(-38, 145), patag=(-54, -68), colomb=(10, -75), recife=(-8, -35), rio=(-23, -43),
  alaska=(65, -165), newf=(47, -53), florida=(25, -81), mexico=(16, -95), calif=(34, -120), ea1=(-75, 90), ea2=(-70, 0), ea3=(-67, 140), wa1=(-80, -110), wa2=(-64, -58), aus0=(-25, 134))
def fit(maps, c, hw, hh, shift, base):
    out = {}
    maps = dict(maps); block = {**maps.pop('ind'), **maps.pop('eas')}; maps['ind'] = maps['eas'] = block
    for n, pts in maps.items():
        A = np.array([v(*L[k]) for k in pts]); B = np.array([v(*moll(p, c, hw, hh, shift)) for p in pts.values()])
        out[n], err = R.align_vectors(B, A); print(n, 'misfit', round(np.degrees(err / len(pts) ** .5), 1), 'deg')
    for n, m in base.items(): out[n] = out[m]
    return out
FUT = {}
print('novopangea'); FUT['novo'] = fit(dict(
  afr=dict(cape=(215, 250), dakar=(228, 97), horn=(318, 178), egypt=(355, 105)), eur=dict(iran=(338, 180), chuk=(520, 62), norcap=(430, 24), iberia=(366, 50)),
  ind=dict(tip=(380, 278), karachi=(372, 190), kolkata=(413, 228)), eas=dict(singa=(415, 295), shanghai=(480, 172), korea=(500, 160)),
  aus=dict(darwin=(515, 165), brisbane=(580, 220), perth=(492, 245), melb=(560, 265)), ant=dict(ea1=(480, 290), ea2=(500, 345), ea3=(485, 240)), wan=dict(wa1=(545, 295), wa2=(555, 335)),
  sam=dict(patag=(538, 402), recife=(655, 312), colomb=(602, 216)), nam=dict(alaska=(526, 78), newf=(634, 95), florida=(668, 180), mexico=(615, 218))),
  (523, 234), 445, 221, 110, dict(ara='afr', mad='afr', grn='nam'))
print('ultima'); FUT['ultima'] = fit(dict(
  afr=dict(cape=(330, 770), dakar=(316, 612), horn=(432, 695), egypt=(442, 592)), eur=dict(iran=(452, 703), chuk=(615, 585), norcap=(480, 536), iberia=(420, 556)),
  ind=dict(tip=(485, 775), karachi=(481, 692), kolkata=(520, 745)), eas=dict(singa=(528, 795), shanghai=(610, 690), korea=(626, 645)),
  aus=dict(darwin=(565, 715), brisbane=(638, 770), perth=(543, 802), melb=(612, 812)), ant=dict(ea1=(490, 862), ea2=(445, 830), ea3=(540, 885)), wan=dict(wa1=(610, 830), wa2=(572, 862)),
  sam=dict(patag=(470, 908), recife=(402, 756), colomb=(290, 770)), nam=dict(alaska=(188, 652), newf=(325, 615), florida=(318, 710), mexico=(285, 758), calif=(233, 700))),
  (500, 732), 445, 221, 60, dict(ara='afr', mad='afr', grn='nam'))
print('amasia'); FUT['amasia'] = fit(dict(
  afr=dict(cape=(565, 1273), dakar=(478, 1130), horn=(640, 1147), egypt=(598, 1070)), eur=dict(iran=(650, 1098), norcap=(530, 1008), iberia=(500, 1060)),
  ind=dict(tip=(708, 1152), karachi=(657, 1108), kolkata=(742, 1118)), eas=dict(singa=(775, 1185), shanghai=(810, 1112)),
  aus=dict(aus0=(190, 1077), darwin=(235, 1052), melb=(145, 1130)), sam=dict(patag=(220, 1175), recife=(425, 1085), colomb=(245, 1108), rio=(330, 1187)),
  nam=dict(alaska=(262, 1070), newf=(462, 1032), florida=(415, 1062), mexico=(262, 1100))),
  (508, 1216), 445, 221, 0, dict(ara='afr', mad='afr', grn='nam'))
FUT['amasia']['ant'] = FUT['amasia']['wan'] = R.identity()
def place(frm, to, turn):  # frm lat/lon goes to `to`, then turns clockwise by `turn` degrees around it
    def frame(p): u = v(*p); e = np.array([-np.sin(np.radians(p[1])), np.cos(np.radians(p[1])), 0]); return np.stack([e, np.cross(u, e), u], 1)
    return R.from_rotvec(v(*to) * -np.radians(turn)) * R.from_matrix(frame(to) @ frame(frm).T)
eas = place((25, 105), (14, 97), 8)
FUT['aurica'] = dict(aus=place((-25, 134), (-12, 134), 0), eas=eas, ind=eas, ant=place((-80, 90), (-54, 130), 0), wan=place((-80, 90), (-54, 130), 0),
  nam=place((45, -100), (36, 174), 25), grn=place((45, -100), (36, 174), 25), sam=place((-15, -58), (-20, 179), -8), afr=place((5, 20), (0, -131), 10), ara=place((5, 20), (0, -131), 10), mad=place((5, 20), (0, -131), 10), eur=place((55, 50), (50, -98), 14))
P = {str(a): past(a) for a in [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200]}
P.update(FUT)
json.dump({k: [[round(float(q), 5) for q in d[n].as_quat()] for n in N] for k, d in P.items()}, open(root + '/public/drift/plates.json', 'w'))
