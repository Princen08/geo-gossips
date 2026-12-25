import math,io,json,os,urllib.request,numpy as np
from PIL import Image
from shapely.geometry import LineString,Polygon,Point,mapping,shape
from shapely.ops import unary_union
from skimage import measure
from scipy import ndimage as nd
import xml.etree.ElementTree as T
z=13; n=2**z
def t(lon,lat): return (lon+180)/360*n*256,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n*256
def ll(x,y): return x/256/n*360-180, math.degrees(math.atan(math.sinh(math.pi*(1-2*y/256/n))))
a,b=t(10.19,6.55),t(10.41,6.40); X0,Y0,X1,Y1=int(a[0]//256),int(a[1]//256),int(b[0]//256),int(b[1]//256)
D=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256))
for x in range(X0,X1+1):
  for y in range(Y0,Y1+1):
    f=f'd{x}_{y}.png'
    if not os.path.exists(f): open(f,'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png').read())
    i=np.asarray(Image.open(f).convert('RGB')).astype(float); D[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=i[...,0]*256+i[...,1]+i[...,2]/256-32768
px=lambda lon,lat:(t(lon,lat)[0]-X0*256,t(lon,lat)[1]-Y0*256)
H=lambda lon,lat:D[int(px(lon,lat)[1]),int(px(lon,lat)[0])]
r=T.parse('m10.25,6.40,10.35,6.52.osm').getroot(); N={q.get('id'):(float(q.get('lon')),float(q.get('lat'))) for q in r.iter('node')}
lake=[[N[c.get('ref')] for c in w.findall('nd')] for w in r.iter('way') if w.get('id')=='23126844'][0]
json.dump({'type':'Feature','properties':{},'geometry':{'type':'Polygon','coordinates':[lake]}},open('nyos-lake.json','w'))
MPP=156543.03*math.cos(math.radians(6.46))/n
print('m/px',MPP,'lake level',H(10.298,6.438),'nyos valley',H(10.288,6.463),'kam',H(10.2949,6.458),'subum',H(10.361,6.5104),'cha',H(10.229,6.478))
out=[(10.2945,6.4455),(10.2925,6.450),(10.290,6.456),(10.288,6.4635)]
west=[(10.288,6.4635),(10.272,6.457),(10.264,6.457),(10.250,6.467),(10.239,6.472),(10.229,6.478)]
east=[(10.288,6.4635),(10.300,6.470),(10.312,6.476),(10.327,6.483),(10.336,6.486),(10.349,6.493),(10.358,6.501),(10.361,6.511)]
yy,xx=np.mgrid[0:D.shape[0],0:D.shape[1]]
def dense(line,k=80):
    L=LineString([px(*p) for p in line]); return [L.interpolate(i/k,normalized=True).coords[0] for i in range(k+1)]
def floor(p): # lowest ground within 250 m: the stream, not the road beside it
    q=250/MPP; x,y=p; s=D[int(max(0,y-q)):int(y+q),int(max(0,x-q)):int(x+q)]; return s.min()
def corridor(line,thick,wide):
    best=np.full(D.shape,1e9); lev=np.zeros(D.shape)
    for p in dense(line):
        d=np.hypot(xx-p[0],yy-p[1])*MPP; m=d<best; best[m]=d[m]; lev[m]=floor(p)
    return (best<wide)&(D<lev+thick)
def poly(mask,seed):
    mask=nd.binary_closing(nd.binary_opening(mask,iterations=2),iterations=5); lab,_=nd.label(mask); q=px(*seed)
    ids=lab[int(q[1])-12:int(q[1])+12,int(q[0])-12:int(q[0])+12]; ids=ids[ids>0]; m=nd.binary_fill_holes(lab==np.bincount(ids).argmax())
    g=nd.gaussian_filter(m.astype(float),4); c=max(measure.find_contours(np.pad(g,1),.5),key=len)-1
    P=Polygon([ll(x+X0*256,y+Y0*256) for y,x in c]).simplify(.00012).buffer(0); return max(P.geoms,key=lambda g:g.area) if P.geom_type!='Polygon' else P
LP=Polygon([px(*p) for p in lake]); 
from PIL import ImageDraw
im=Image.new('1',(D.shape[1],D.shape[0])); ImageDraw.Draw(im).polygon(list(LP.exterior.coords),fill=1); lk=np.asarray(im)
bowl=(nd.distance_transform_edt(~lk)*MPP<650)&(D<H(10.298,6.438)+75)|lk
o=corridor(out,70,750); 
cut=lambda line,f: LineString(line)and [LineString(line).interpolate(i/20*f,normalized=True).coords[0] for i in range(21)]
stages=[bowl]
S1=bowl|o; stages.append(S1)
for f,h in ((.33,52),(.67,48),(1,45)): stages.append(stages[-1]|corridor(cut(west,f),h,900)|corridor(cut(east,f),h,900))
res=[]
for i,m in enumerate(stages):
    p=poly(m,(10.298,6.438)); res.append(p); json.dump({'type':'Feature','properties':{'note':'illustrative: low ground along the valleys from terrain data'},'geometry':mapping(p)},open(f'nyos-gas-{i}.json','w')); print(i,len(p.exterior.coords),round(p.area*111.3*111.3*.9937,1),'km2')
M=Image.open('mosaic.png').convert('RGB'); 
ov=Image.new('RGBA',M.size); d=ImageDraw.Draw(ov); ox,oy=(4328*256-0),(3947*256)
for p,c in zip(res[::-1],[(255,255,255,70)]*5): d.polygon([(t(*q)[0]-ox,t(*q)[1]-oy) for q in p.exterior.coords],fill=c,outline=(255,220,60,255))
M.paste(Image.alpha_composite(M.convert('RGBA'),ov).convert('RGB')); M.save('gas.png')

# second step: soft rim
import json
from shapely.geometry import shape,mapping,MultiPolygon
from shapely import affinity
# metres on a flat local plane, ten nested outlines: drawn over each other they fade out like mist
K=111320*.99365
for i in range(5):
    f=f'nyos-gas-{i}.json'; p=affinity.scale(shape(json.load(open(f))['geometry']),K,110600,origin=(0,0)); p=p.buffer(120).buffer(-200).buffer(80)
    out=[]
    for k in range(10):
        q=p.buffer(230-k*42,quad_segs=10).simplify(6); q=affinity.scale(q,1/K,1/110600,origin=(0,0)); out+=[g for g in (q.geoms if hasattr(q,'geoms') else [q]) if not g.is_empty]
    json.dump({'type':'Feature','properties':{'note':'illustrative: low ground along the valleys from terrain data, soft rim'},'geometry':mapping(MultiPolygon(out))},open(f'/home/user/geo-gossips/public/shapes/killer-lake/{f}','w')); print(f,len(out))
