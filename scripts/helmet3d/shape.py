# Works out the 3D helmet from the drawing in public/media/helmet-shell.webp. Only needed if the drawing changes.
# pip install numpy scipy opencv-python-headless numba pillow, then: python3 bake.py && python3 paint.py && python3 pack.py
# shape.py: the shell, ring, ears and side bits, fitted to the drawing. bake.py: lifts the paint off it. paint.py: tidies that
# and makes up the back, which the drawing never shows. pack.py: writes public/media/helmet-3d.bin, helmet-paint.webp and helmet-seen.webp
import numpy as np,cv2,json,os,tempfile
MEDIA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/media/');TMP=os.path.join(tempfile.gettempdir(),'helmet3d-');DRAWING=cv2.imread(MEDIA+'helmet-shell.webp',-1)
from numba import njit
from scipy.ndimage import distance_transform_edt,gaussian_filter
C=np.array([471.9955,448.0731]);M=np.array([[.7711,-.0584,-.6340],[.6311,-.0619,.7732],[.0844,.9964,.0109]])  # rows X,F,G in picture axes
A,B=380.6432,359.0781
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def scr(P):Q=P@M;return np.stack([C[0]+Q[...,0],C[1]-Q[...,1],Q[...,2]],-1)
def closed(pts,n,k=1):
  from scipy.interpolate import interp1d
  p=np.array(pts,float);t=p[:,0];return lambda q:np.interp(q,np.r_[t-360,t,t+360],np.tile(p[:,1],3))
# ---- collar frame
a,b=np.radians([28.13,-5.456]);U=np.array([np.sin(b),np.cos(b)*np.sin(a),np.cos(b)*np.cos(a)]);Ac=np.array([np.cos(b),-np.sin(b)*np.sin(a),-np.sin(b)*np.cos(a)]);Bc=np.cross(U,Ac);OY=49.9
parts=[]
def normals(P,wrap):
  du=(np.roll(P,-1,1)-np.roll(P,1,1)) if wrap else np.gradient(P,axis=1)
  dv=np.gradient(P,axis=0);n=np.cross(du,dv);return n/np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-9)
def add(name,fn,nv,nu,tv,tu,wrap=True,flip=False):parts.append(dict(name=name,fn=fn,nv=nv,nu=nu,tv=tv,tu=tu,wrap=wrap,flip=flip))
def dense(prof,n,pw=.0):
  p=np.array(prof,float);l=np.r_[0,np.cumsum(np.maximum(np.linalg.norm(np.diff(p,axis=0),axis=1),6)**.75)];l/=l[-1]
  return lambda v:np.stack([np.interp(v,l,p[:,0]),np.interp(v,l,p[:,1])],-1),l
COL=[(-174,255),(-177,292),(-182,308),(-185,318),(-187,322),(-190,327),(-203,329),(-206,326),(-209,328),(-214,336),(-220,338),(-227,337),(-236,334),(-262,335),(-264,341),(-262,346),(-248,346),(-244,349),(-243,354),(-243,371),(-246,376),(-251,378),(-276,379),(-280,376),(-282,373),(-285,373),(-287,376),(-291,380),(-314,381),(-320,378),(-323,372),(-324,350),(-321,343),(-314,339),(-262,322),(-244,285),(-238,200),(-236,0)]
cf,cl=dense(COL,0)
def collar(u,v):
  p=cf(v);al=u*2*np.pi;return Ac*(p[...,1:]*np.cos(al)[...,None])+Bc*(OY+p[...,1:]*np.sin(al)[...,None])+U*p[...,:1]
EAR=[(280,121),(334,120),(340,117),(341,106),(344,103),(374,103.5),(380,101),(383,96),(383,89),(380,86),(378,84),(378,80),(381,77),(388,72),(396,58),(401,44),(402,38),(404,36),(408,24),(409,15),(406,12),(400,11),(400,0)]
ef,el=dense(EAR,0)
EO=np.array([0,-36,42.])
def ear(side):
  def f(u,v):
    p=ef(v);al=u*2*np.pi;return np.stack([side*p[...,0],-36+p[...,1]*np.cos(al)*1,42+p[...,1]*np.sin(al)],-1)
  return f
# ---- the shell. A grid that starts at the edge of the window and wraps round to the back
brim=[(280,362),(320,343),(350,325),(400,297),(450,270),(500,250),(550,234),(600,225),(680,224),(740,240)]
lip=[(286,372),(288,440),(293,500),(310,560),(340,610),(380,658),(420,692),(480,728),(540,752),(600,762)]
def hit(p,k):
  D=np.array([A,B,B])*k;s=np.array([p[0]-C[0],C[1]-p[1],0])@M.T;d=M[:,2];x=s/D;e=d/D;q=e@e;w=x@e;c=x@x-1;return s+(-w+max(w*w-q*c,0)**.5)/q*d
AX=np.array([0,np.cos(-.12),np.sin(-.12)]);AY=np.array([0,-np.sin(-.12),np.cos(-.12)])
def polar(P):
  P=P/np.linalg.norm(P,axis=-1,keepdims=True);return np.degrees(np.arctan2(P[...,0],P@AY)),np.arccos(np.clip(P@AX,-1,1))  # 0 at the top, + to his left (picture right)
E1=[(hit(p,1.045)) for p in brim];E2=[hit(p,1.02) for p in lip]
Wp=np.array(E1[::1]+E2);ps,th=polar(Wp);rad=np.linalg.norm(Wp,axis=-1)
# mirror the near side
keep=ps<=2;ps,th,rad=ps[keep],th[keep],rad[keep]
o=np.argsort(ps);ps,th,rad=ps[o],th[o],rad[o]
PS=np.r_[ps,-ps[::-1]];TH=np.r_[th,th[::-1]];RA=np.r_[rad,rad[::-1]]
o=np.argsort(PS,kind='stable');PS,TH,RA=PS[o],TH[o],RA[o]
from scipy.interpolate import PchipInterpolator
g=np.linspace(-180,180,1441)
def per(Y,sg):
  y=np.interp(g,np.r_[PS[-3:]-360,PS,PS[:3]+360],np.r_[Y[-3:],Y,Y[:3]]);return gaussian_filter(y,sg,mode='wrap')
gt,gr=per(TH,6),per(RA,6)
DC=np.array([0,-2,52.]);DD=np.array([353,350,368.])
def base(d):
  def ell(O,D):
    x=-O/D;e=d/D;q=(e*e).sum(-1);w=(x*e).sum(-1);c=(x*x).sum(-1)-1;return (-w+np.sqrt(np.maximum(w*w-q*c,0)))/q
  r1=ell(DC,DD)
  x,y,z=d@Ac,d@Bc,d@U;R=317.;q=x*x+y*y+1e-9;w=-y*OY;c=OY*OY-R*R;r2=(-w+np.sqrt(w*w-q*c))/q
  r2=np.minimum(r2,np.where(z<-1e-3,-205/np.minimum(z,-1e-3),1e9));r2=np.where(z>.02,np.minimum(r2,1e9*(z<0)),r2)
  k=18.;m=np.maximum(r1,r2);h=np.clip(1-np.abs(r1-r2)/k,0,1);m=m+h*h*k*.25;return np.where(z<-1e-3,np.minimum(m,230/np.maximum(-z,1e-3)),m)
def squash(P):
  P=P.copy();x=P[...,0];P[...,0]=np.where(x>250,250+(x-250)*.72,x);return P
def shell(u,v):
  psi=u*360-180;t0=np.interp(psi,g,gt);r0=np.interp(psi,g,gr);s=np.clip((v-.045)/.955,0,1)
  s2=s**1.25;tt=t0+(np.pi-t0)*s2;pr=np.radians(psi)
  def D(t):return np.sin(t)[...,None]*(np.sin(pr)[...,None]*np.array([1,0,0])+np.cos(pr)[...,None]*AY)+np.cos(t)[...,None]*AX
  d=D(tt);b=base(d);b0=base(D(t0));up=smooth(100,60,np.abs(psi));dist=(tt-t0)*350
  lipw=np.where(True,0,0)+1
  f=up*np.exp(-(dist/75)**2)+(1-up)*np.exp(-(dist/60)**2)
  r=b+(r0-b0)*f
  # the step where the brow band meets the dome, and the raised lip round the lower window
  r+=up*4*smooth(58,50,dist)+(1-up)*3*smooth(16,11,dist)
  r-=6*smooth(9,0,dist)**2
  iv=np.clip(v/.045,0,1);r-= (1-iv)*34
  du_=d@U;r=np.where(du_<-1e-3,np.minimum(r,(186+44*smooth(95,25,dist))/np.maximum(-du_,1e-3)),r)
  P=d*r[...,None];rho=np.hypot(P[...,1]+36,P[...,2]-42);x=np.abs(P[...,0]);lim=320+110*smooth(100,210,rho)
  P[...,0]=np.sign(P[...,0])*np.where(rho<210,-10*np.logaddexp(-x/10,-lim/10),x)
  return squash(P)
add('shell',shell,150,208,896,2048)
add('collar',collar,108,144,512,2048)
add('ear',ear(-1),66,56,320,1024);add('ear2',ear(1),66,56,320,1024,flip=True)
# ---- bits stuck on the side: drawn on the picture, lifted off the shell
def raster_grid(P,wrap=True):
  nv,nu=P.shape[:2];i=np.arange(nv*nu).reshape(nv,nu);j=np.roll(i,-1,1) if wrap else i[:,1:]
  a=i if wrap else i[:,:-1];a,b_,c,d=a[:-1],j[:-1],a[1:],j[1:]
  return np.stack([np.stack([a,c,b_],-1),np.stack([b_,c,d],-1)],2).reshape(-1,3)
@njit(cache=True)
def zbuf(V,T,ids,W,H,Z,I):
  for k in range(len(T)):
    p,q,r=V[T[k,0]],V[T[k,1]],V[T[k,2]]
    ar=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    if abs(ar)<1e-9:continue
    x0=max(int(np.floor(min(p[0],q[0],r[0]))),0);x1=min(int(np.ceil(max(p[0],q[0],r[0]))),W-1);y0=max(int(np.floor(min(p[1],q[1],r[1]))),0);y1=min(int(np.ceil(max(p[1],q[1],r[1]))),H-1)
    for y in range(y0,y1+1):
      for x in range(x0,x1+1):
        w0=((q[0]-x)*(r[1]-y)-(q[1]-y)*(r[0]-x))/ar;w1=((r[0]-x)*(p[1]-y)-(r[1]-y)*(p[0]-x))/ar;w2=1-w0-w1
        if w0<-1e-6 or w1<-1e-6 or w2<-1e-6:continue
        z=w0*p[2]+w1*q[2]+w2*r[2]
        if z>Z[y,x]:Z[y,x]=z;I[y,x]=ids[k]
def grid(p,nv,nu,tex=False):
  v=(np.arange(nv)+(.5 if tex else 0))/(nv if tex else nv-1);u=(np.arange(nu)+(.5 if tex else 0))/nu if p['wrap'] or tex else np.arange(nu)/(nu-1)
  uu,vv=np.meshgrid(u,v);return p['fn'](uu,vv)
S=2;W,H=int(933*S),int(994*S)
def depth(ps):
  Z=np.full((H,W),-1e9);I=np.full((H,W),-1)
  for k,p in ps:
    P=grid(p,p['nv']*3,p['nu']*3);V=scr(P).reshape(-1,3).copy();V[:,:2]*=S;T=raster_grid(P,p['wrap']);zbuf(V,T,np.full(len(T),k),W,H,Z,I)
  return Z,I
Z0,_=depth([(0,parts[0])])
def lift(poly,shift,dz,nseg,round_=.0):
  poly=np.array(poly,float);n=len(poly);c=poly.mean(0)
  q=np.concatenate([poly[i]+(poly[(i+1)%n]-poly[i])*np.linspace(0,1,nseg,endpoint=False)[:,None] for i in range(n)])
  def at(p):
    z=np.array([Z0[int(np.clip(y*S,0,H-1)),int(np.clip(x*S,0,W-1))] for x,y in p]);ok=z>-1e8;z=np.where(ok,z,np.median(z[ok]) if ok.any() else 0);return z
  Zb=at(q);A3=np.c_[q,np.ones(len(q))];co=np.linalg.lstsq(A3,Zb,rcond=None)[0];zb=A3@co  # a flat plate, laid on the shell
  def world(p,z):Q=np.stack([p[...,0]-C[0],C[1]-p[...,1],z],-1);return Q@M.T
  base_=world(q,np.minimum(zb,Zb)-14);top=world(q+shift,zb+dz);ctr=top.mean(0)
  inner=ctr+(top-ctr)*.955;nrm=np.cross(top[nseg]-top[0],top[2*nseg]-top[0]);nrm/=np.linalg.norm(nrm);nrm*=np.sign(nrm@M[:,2])
  R=[base_,top-nrm*3,top*.6+inner*.4-nrm*.6,inner,ctr+(inner-ctr)*.5,ctr+(inner-ctr)*0]
  L=np.array([0,.42,.46,.5,.75,1.]);R=np.stack(R)
  def f(u,v):
    uu=u*len(q);i=np.floor(uu).astype(int)%len(q);fu=(uu-np.floor(uu))[...,None];k=np.clip(np.searchsorted(L,v,side='right')-1,0,len(L)-2);fv=((v-L[k])/(L[k+1]-L[k]))[...,None]
    g_=lambda k_:R[k_,i]*(1-fu)+R[k_,(i+1)%len(q)]*fu
    return g_(k)*(1-fv)+g_(k+1)*fv
  f.levels=L;f.n=len(q);return f
def mir(f):
  h=lambda u,v:squash(f(u,v)*np.array([-1,1,1]));h.levels=f.levels;h.n=f.n;return h
plate=lift([(222,540),(278,582),(302,628),(306,660),(292,686),(240,672),(205,640),(192,590)],np.array([-24,13.])*.95,22,6)
arm=lift([(158,486),(208,492),(209,545),(190,600),(178,598),(160,560),(152,535),(156,508)],np.array([-10,2.]),16,5)
for nm,f in (('plate',plate),('arm',arm)):
  add(nm,f,6,f.n,256,512);add(nm+'2',mir(f),6,f.n,256,512,flip=True)
def pgrid(p):  # the mesh that ships
  if hasattr(p['fn'],'levels'):
    v=p['fn'].levels-np.array([0]*(p['nv']-1)+[1e-6]);u=np.arange(p['nu'])/p['nu'];uu,vv=np.meshgrid(u,v);return p['fn'](uu,vv),v
  if p['name'].startswith('collar'):v=np.unique(np.r_[cl,(cl[:-1]*2+cl[1:])/3,(cl[:-1]+cl[1:]*2)/3])
  elif p['name'].startswith('ear'):v=np.unique(np.r_[el,(el[:-1]*2+el[1:])/3,(el[:-1]+el[1:]*2)/3])
  elif p['name']=='shell':v=np.r_[0,.03,.045,.045+.955*np.linspace(0,1,p['nv'])[1:]**1.35]
  else:v=np.linspace(0,1,p['nv'])
  u=np.arange(p['nu'])/p['nu'];uu,vv=np.meshgrid(u,v);return p['fn'](uu,vv),v

def glass(u,v):
  psi=u*360-180;t=np.interp(psi,g,gt)*1.06*v;pr=np.radians(psi)
  d=np.sin(t)[...,None]*(np.sin(pr)[...,None]*np.array([1,0,0])+np.cos(pr)[...,None]*AY)+np.cos(t)[...,None]*AX
  return d/np.sqrt((d[...,:1]/A)**2+(d[...,1:2]/B)**2+(d[...,2:]/B)**2)
def pane(u,v):
  P=squash(glass(u,v));rho=np.hypot(P[...,1]+36,P[...,2]-42);P[...,0]=np.sign(P[...,0])*np.minimum(np.abs(P[...,0]),306+110*smooth(100,210,rho));return P
Gp=dict(name='glass',fn=pane,nv=40,nu=96,wrap=True,flip=False)
# ---- a gentle nudge that makes the 3D outline land exactly on the drawing when it's at rest
art=DRAWING[...,3];art=cv2.resize(art,(921,994));art=np.pad(art,((0,0),(0,12)))
flat=lambda P:scr(P)
from scipy.interpolate import RBFInterpolator
def outline(m):
  c=max(cv2.findContours((m>0).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0].astype(float);return c
def silhouettes(warp):
  global S,W,H
  Z=np.full((994,933),-1e9);I=np.full((994,933),-1)
  for k,p in enumerate(parts+[Gp]):
    P=grid(p,p['nv']*2,p['nu']*2);V=warp(scr(P).reshape(-1,3));T=raster_grid(P);zbuf(V,T,np.full(len(T),k),933,994,Z,I)
  return I
e=np.array([*np.meshgrid(np.arange(933),np.arange(994))]).transpose(1,2,0)
X_=M[:,0];th_=np.linspace(0,2*np.pi,720,endpoint=False);dirs=np.stack([np.cos(th_),np.sin(th_)],-1)@np.stack([M[:,0],M[:,1]]);D_=np.array([A,B,B]);Pe=dirs*D_*D_;Pe/=np.linalg.norm(dirs*D_,axis=-1)[:,None]
ell=np.zeros((994,933),np.uint8);cv2.fillPoly(ell,[np.int32(np.round(scr(Pe)[:,:2]))],255)
want=np.where((e[...,0]>700)&(e[...,1]>300)&(e[...,1]<690),np.maximum(ell,(art>128)*0),0);tgt=((art>128)&~((e[...,0]>775)&(e[...,1]>332)&(e[...,1]<700)))|(want>0)
warps=[]
def warp(V):
  V=V.copy()
  for f in warps:V[:,:2]+=f(V[:,:2])
  return V
from scipy.spatial import cKDTree
for it in range(3):
  I=silhouettes(warp);m=(I>=0);a_=outline(m)[::14];t_=outline(tgt);tr=cKDTree(t_)
  # match along the outline, preferring points that face the same way
  def nrm(c):q=np.roll(c,-4,0)-np.roll(c,4,0);q=q/np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-6);return q
  fa=nrm(outline(m))[::14];ft=nrm(t_);cost=np.linalg.norm(a_[:,None]-t_[None],axis=-1)+25*(1-(fa[:,None]*ft[None]).sum(-1));j=cost.argmin(1);dl=t_[j]-a_
  print('outline off by',np.round([np.abs(np.linalg.norm(dl,axis=1)).mean(),np.linalg.norm(dl,axis=1).max()],1))
  ok=np.linalg.norm(dl,axis=1)<45
  wp=scr(np.array(E1+E2)*1.0)[:,:2];tw=np.array(brim+lip,float);cur=warp(np.c_[wp,wp[:,0]*0])[:,:2]
  pin=np.array([(158,383),(420,600),(300,640),(450,150),(300,250),(430,840),(600,870)],float)
  pts=np.r_[a_[ok],cur,pin];dv=np.r_[dl[ok],tw-cur,pin*0]
  _,un=np.unique(np.round(pts),axis=0,return_index=True);warps.append(RBFInterpolator(pts[un],dv[un],smoothing=60,kernel='thin_plate_spline'))

# looking the nudge up in a table is much quicker than working it out for every pixel of paint
_gx,_gy=np.arange(-160,1120,5.),np.arange(-160,1160,5.);_t=np.stack(np.meshgrid(_gx,_gy),-1).reshape(-1,2);_t=(warp(np.c_[_t,_t[:,0]*0])[:,:2]-_t).reshape(len(_gy),len(_gx),2).astype(np.float32)
def warp(V):
  V=np.array(V,float);n=len(V);x=((V[:,0]+160)/5).astype(np.float32);y=((V[:,1]+160)/5).astype(np.float32);k=30000;pad=(-n)%k
  o=cv2.remap(_t,np.r_[x,np.zeros(pad,np.float32)].reshape(-1,k),np.r_[y,np.zeros(pad,np.float32)].reshape(-1,k),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(-1,2)[:n];V[:,:2]+=o;return V
# the ring is nudged as one smooth hoop, so it doesn't look melted part way round
_u=np.arange(256)/256;_P=collar(_u[None].repeat(3,0),np.interp([376,379,381],[0,400],[0,0])[:,None].repeat(256,1)*0+np.interp([-262,-290,-310],-np.arange(0),[]) if 0 else np.array([cl[COL.index(q)] for q in((-251,378),(-276,379),(-314,381))])[:,None].repeat(256,1))
_s=scr(_P).reshape(-1,3);_d=(warp(_s)-_s)[:,:2].reshape(3,256,2).mean(0);_f=np.fft.fft(_d,axis=0);_f[4:-3]=0;_hoop=np.fft.ifft(_f,axis=0).real
def nudge(name,P):
  V=scr(P).reshape(-1,3)
  if name!='collar':return warp(V)
  q=P.reshape(-1,3);al=(np.arctan2(q@Bc-OY,q@Ac)/(2*np.pi))%1*256;i=np.floor(al).astype(int)%256;t=(al-np.floor(al))[:,None];V=V.copy();V[:,:2]+=_hoop[i]*(1-t)+_hoop[(i+1)%256]*t;return V
