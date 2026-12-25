import json,sys,numpy as np
from PIL import Image
from scipy.spatial.transform import Rotation as R
P=json.load(open('public/drift/plates.json'));land=np.array(Image.open('public/drift/land.jpg'));pl=np.array(Image.open('public/drift/plates.png'))
def draw(key,w=900,shift=0):
    h=w//2; X,Y=np.meshgrid(np.linspace(-1,1,w),np.linspace(1,-1,h)); th=np.arcsin(Y); lat=np.arcsin(np.clip((2*th+np.sin(2*th))/np.pi,-1,1)); lon=np.pi*X/np.maximum(np.cos(th),1e-3); ok=np.abs(lon)<=np.pi; lon=lon+np.radians(shift)
    p=np.stack([np.cos(lat)*np.cos(lon),np.cos(lat)*np.sin(lon),np.sin(lat)],-1).reshape(-1,3); best=np.full(len(p),-999.); col=np.zeros((len(p),3)); ind=np.zeros(len(p))
    for i,q in enumerate(P[key]):
        s=R.from_quat(q).inv().apply(p); u=((np.degrees(np.arctan2(s[:,1],s[:,0]))+180)/360*4096).astype(int)%4096; vv=np.clip(((90-np.degrees(np.arcsin(np.clip(s[:,2],-1,1))))/180*2048).astype(int),0,2047)
        t=pl[vv,u]; on=(t[:,0]//16)==i+1; sd=np.where(on,(t[:,1].astype(float)-128)*4,-999); m=sd>best; best[m]=sd[m]; col[m]=land[vv,u][m]; ind[m]=t[m,2]
    sea=np.array([10,45,80])+np.clip(1+best/250,0,1)[:,None]*np.array([20,60,60]); out=np.where((best>0)[:,None],col,sea); g=(best>0)&(ind>0); out[g]=out[g]*.4+np.array([255,140,0])*.6; out[~ok.reshape(-1)]=255
    return Image.fromarray(out.reshape(h,w,3).clip(0,255).astype(np.uint8))
ks=[('200',0),('120',0),('80',0),('50',0),('novo',110),('ultima',60),('amasia',0),('aurica',150)]
o=Image.new('RGB',(1810,4*455))
for i,(k,s) in enumerate(ks): o.paste(draw(k,900,s),((i%2)*910,(i//2)*455))
o.save(sys.argv[1])
