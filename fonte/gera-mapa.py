import numpy as np, sys, json
from PIL import Image
from scipy import ndimage as nd
src, out = sys.argv[1], sys.argv[2]
im=np.asarray(Image.open(src).convert('RGB')).astype(float)
H,W,_=im.shape
bg=np.array([251.,243.,228.]); ink=np.array([86.,88.,53.])
lum=im.mean(2); bl=bg.mean(); il=ink.mean()
alpha=np.clip((bl-lum)/(bl-il),0,1)
alpha[alpha<0.04]=0
core=lum<(bl+il)/2
lab,n=nd.label(core)
# nearest label for every pixel
_,(iy,ix)=nd.distance_transform_edt(lab==0,return_indices=True)
near=lab[iy,ix]
objs=nd.find_objects(lab)
sizes=nd.sum(core,lab,range(1,n+1))
info={}
for i,s in enumerate(objs):
    info[i+1]=dict(x0=s[1].start,x1=s[1].stop,y0=s[0].start,y1=s[0].stop,size=int(sizes[i]))
def lab_where(cond):
    return [k for k,v in info.items() if cond(v)]
INF=lab_where(lambda v:v['size']>20000)[0]
olives=sorted(lab_where(lambda v:3000<v['size']<4500 and 1100<v['x0']<1360), key=lambda k:info[k]['x0'])
L=lab_where(lambda v:v['x0']>1380 and v['x0']<1450 and v['size']>9000)[0]
E=lab_where(lambda v:1500<v['x0']<1520 and v['size']>9000)[0]
A=lab_where(lambda v:v['x0']>1700 and v['size']>9000)[0]
print('inf',INF,'olives',olives,'l e a',L,E,A)
# crop
X0,X1,Y0,Y1=236,1966,186,476
T=np.full((H,W),-1.0)
yy,xx=np.mgrid[0:H,0:W].astype(float)
# Estudio letters: groups by x ranges
letters=[(240,340),(345,430),(440,520),(530,620),(635,740),(765,800),(820,925)]
nl=len(letters)
A_START,A_END=0.0,0.30
for k,(a,b) in enumerate(letters):
    sel=(alpha>0)&(xx>=a)&(xx<b)&(xx<940)&~np.isin(near,[INF,*olives,L,E,A])
    t0=A_START+(A_END-A_START)*k/nl*0.92
    t1=t0+(A_END-A_START)/nl*1.6
    # wipe: left->right with slight top->bottom
    u=(xx-a)/(b-a)*0.8+(yy-300)/120*0.2
    T[sel]=t0+(t1-t0)*np.clip(u[sel],0,1)
# infinity
infm=(near==INF)&(alpha>0)&(xx>960)&(xx<1400)
filled=nd.binary_fill_holes(lab==INF)
holes=filled&~(lab==INF)
hl,hn=nd.label(holes)
hs=nd.sum(holes,hl,range(1,hn+1))
big=np.argsort(hs)[::-1][:2]+1
cents=[nd.center_of_mass(hl==k) for k in big]
cents=sorted(cents,key=lambda c:c[1])
(cyL,cxL),(cyR,cxR)=cents
print('centers',cents)
dL=nd.distance_transform_edt(~(hl==big[0] if cents[0]==nd.center_of_mass(hl==big[0]) else hl==big[1]))
# recompute properly
maskL=hl==[k for k in big if abs(nd.center_of_mass(hl==k)[1]-cxL)<1][0]
maskR=hl==[k for k in big if abs(nd.center_of_mass(hl==k)[1]-cxR)<1][0]
dL=nd.distance_transform_edt(~maskL); dR=nd.distance_transform_edt(~maskR)
isL=dL<dR
thL=np.arctan2(-(yy-cyL),xx-cxL)
tl=np.mod(thL,2*np.pi)/(2*np.pi)
thR=np.arctan2(-(yy-cyR),xx-cxR)
tr=np.mod(np.pi-thR,2*np.pi)/(2*np.pi)
wL=maskL.sum()**0.5; wR=maskR.sum()**0.5
fl=wL/(wL+wR)
B_START,B_END=0.32,0.72
tinf=np.where(isL,tl*fl,fl+tr*(1-fl))
T[infm]=B_START+(B_END-B_START)*tinf[infm]
# lea
C_START,C_END=0.72,0.92
for k,lb in enumerate([L,E,A]):
    v=info[lb]
    sel=(near==lb)&(alpha>0)
    t0=C_START+(C_END-C_START)*k/3*0.85; t1=t0+(C_END-C_START)/3*1.5
    if lb==L: u=(yy-v['y0'])/(v['y1']-v['y0'])
    else: u=(xx-v['x0'])/(v['x1']-v['x0'])
    T[sel]=t0+(t1-t0)*np.clip(u[sel],0,1)
# olives: excluded from map; collect model
oliv=[]
for ob in olives:
    m=lab==ob
    f=nd.binary_fill_holes(m)
    hole=f&~m
    def ell(mm):
        ys,xs=np.nonzero(mm); cx,cy=xs.mean(),ys.mean()
        c=np.cov(np.vstack([xs-cx,ys-cy])); ev,evec=np.linalg.eigh(c)
        ang=np.degrees(np.arctan2(evec[1,1],evec[0,1]))
        return dict(cx=float(cx-X0),cy=float(cy-Y0),rx=float(2*np.sqrt(ev[1])),ry=float(2*np.sqrt(ev[0])),ang=float(ang))
    oliv.append(dict(body=ell(f),shine=ell(hole)))
    # body image: filled olive with soft edge, from alpha plus filled hole
    near_o=(near==ob)
oliv_mask=np.isin(near,olives)
# check unassigned ink
un=(alpha>0)&(T<0)&~oliv_mask
print('unassigned ink px',int(un.sum()), 'outside crop', int(((alpha>0)&~((xx>=X0)&(xx<X1)&(yy>=Y0)&(yy<Y1))).sum()))
T[un]=0.95
# map image
cropA=alpha[Y0:Y1,X0:X1]; cropT=T[Y0:Y1,X0:X1]; om=oliv_mask[Y0:Y1,X0:X1]
R=(cropA*255).round().astype(np.uint8); R[om]=0
G=(np.clip(cropT,0,1)*255).round().astype(np.uint8)
rgb=np.dstack([R,G,np.zeros_like(R)])
Image.fromarray(rgb,'RGB').save(out+'/logo-mapa.png',optimize=True)
# olive body images (filled, alpha) cropped to own boxes
bodies=[]
for i,ob in enumerate(olives):
    m=(near==ob)
    f=nd.binary_fill_holes(lab==ob)
    a=np.where(f,1.0,alpha)*m
    ys,xs=np.nonzero(a>0); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    rgba=np.zeros((y1-y0,x1-x0,4),np.uint8); rgba[...,0:3]=ink.astype(np.uint8); rgba[...,3]=(a[y0:y1,x0:x1]*255).round()
    Image.fromarray(rgba,'RGBA').save(f'{out}/azeitona-{i}.png',optimize=True)
    bodies.append(dict(x=int(x0-X0),y=int(y0-Y0),w=int(x1-x0),h=int(y1-y0)))
# full transparent logo (static)
rgba=np.zeros((Y1-Y0,X1-X0,4),np.uint8); rgba[...,0:3]=ink.astype(np.uint8); rgba[...,3]=(cropA*255).round()
Image.fromarray(rgba,'RGBA').save(out+'/logo.png',optimize=True)
json.dump(dict(w=X1-X0,h=Y1-Y0,olives=oliv,bodies=bodies),open(out+'/logo-dados.json','w'),indent=1)
print(json.dumps(dict(olives=oliv,bodies=bodies),indent=1))
