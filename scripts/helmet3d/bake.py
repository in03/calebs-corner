from shape import *
Zh=np.full((H,W),-1e9);Ih=np.full((H,W),-1)
for k,p in enumerate(parts):
  P=grid(p,p['nv']*3,p['nu']*3);V=nudge(p['name'],P);V[:,:2]*=S;T=raster_grid(P);zbuf(V,T,np.full(len(T),k),W,H,Zh,Ih)
src=DRAWING[...,:3].astype(np.float32)/255;src=cv2.resize(src,(921,994),interpolation=cv2.INTER_CUBIC);al=cv2.resize(DRAWING[...,3],(921,994)).astype(np.float32)/255
hole=cv2.resize(cv2.imread(MEDIA+'helmet-window.png',0),(920,994)).astype(np.float32);hole=(hole-128)/3
def sample(im,x,y):return cv2.remap(im,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def Y(n):
  x,y,z=n[...,0],n[...,1],n[...,2];return np.stack([1+0*x,x,y,z,x*y,y*z,x*z,x*x-y*y,3*z*z-1],-1)
tiles=[('shell',0,0,2048,896),('collar',0,896,2048,512),('ear',0,1408,1024,256),('plate',1024,1408,512,256),('arm',1536,1408,512,256)]
TW,TH=2048,1664
P_={p['name']:(k,p) for k,p in enumerate(parts)}
data={}
for nm,x,y,w,h in tiles:
  k,p=P_[nm];P=grid(p,h,w,tex=True);wrapn=p['wrap'];n=normals(P,wrapn)
  ctr=np.array([0,0,0.]);
  V=nudge(nm,P).reshape(h,w,3)
  # which way is out: compare with a sample known to face out
  nv=n@M;sg=1
  vis_f=(V[...,2]>=0)
  Zs=cv2.remap(Zh.astype(np.float32),(V[...,0]*S).astype(np.float32),(V[...,1]*S).astype(np.float32),cv2.INTER_NEAREST,borderValue=-1e9)
  near_=np.abs(V[...,2]-Zs)<5
  if ((n*P).sum() if nm=='shell' else (near_*nv[...,2]).sum())<0:n=-n;nv=-nv
  data[nm]=dict(P=P,n=nv,V=V,near=near_)
# visibility, with a margin so nothing in front leaks onto what's behind
Zd=cv2.dilate(Zh.astype(np.float32),np.ones((7,7)))
for nm,*_ in tiles:
  d=data[nm];V=d['V'];x,y=V[...,0],V[...,1];rm=lambda im,s=1:cv2.remap(im,(x*s).astype(np.float32),(y*s).astype(np.float32),cv2.INTER_LINEAR,borderValue=0)
  zd=cv2.remap(Zd,(x*S).astype(np.float32),(y*S).astype(np.float32),cv2.INTER_NEAREST,borderValue=1e9)
  slope=np.sqrt(np.maximum(1-d['n'][...,2]**2,0))/np.maximum(d['n'][...,2],.05)
  vis=(zd-V[...,2]<8+4*slope).astype(np.float32)*smooth(.1,.3,d['n'][...,2])*smooth(.9,.99,rm(al))*smooth(2,-1,rm(np.pad(hole,((0,0),(0,1)),mode='edge').astype(np.float32)))
  if nm=='shell':vis*=np.where((x>765)&(y>300)&(y<720),0,1)
  d['w']=vis.astype(np.float32);d['c']=sample(src,x,y)
# the light in the drawing, worked out from the plain white parts, so it can stay put while the helmet turns
Ys,Cs,Ws=[],[],[]
for nm in('shell','ear','plate'):
  d=data[nm];m=d['w']>.9;m[::2]=0;m[:,::2]=0;c=d['c'][m];y=Y(d['n'][m]);ok=c.min(1)>.28;Ys.append(y[ok]);Cs.append(c[ok])
d=data['collar'];v=(np.arange(512)+.5)/512;prof=cf(v);band=(prof[:,0]<-244)&(prof[:,1]>347);m=(d['w']>.9)&band[:,None];m[:,::2]=0;Ys.append(Y(d['n'][m]));Cs.append(d['c'][m])
Ys=np.concatenate(Ys);Cs=np.concatenate(Cs)
w=np.ones(len(Ys));lam=np.diag([0,1,1,1,4,4,4,4,4])*len(Ys)*.004
for _ in range(8):
  sol=np.linalg.solve(Ys.T@(Ys*w[:,None])+lam,Ys.T@(Cs*w[:,None]));r=(Ys@sol-Cs).mean(1);w=1/(1+(np.where(r>0,r*1.4,r)/.05)**2)
print('light',np.round(sol.T,3).tolist(),'resid',np.abs(r).mean())
np.save(TMP+'sh.npy',sol)
atl=np.zeros((TH,TW,3),np.float32);wt=np.zeros((TH,TW),np.float32)
for nm,x,y,tw,th in tiles:
  d=data[nm];L=np.maximum(Y(d['n'])@sol,.12);a=d['c']/L;w=d['w']
  if nm=='shell':
    a2,w2=a[:,::-1],w[:,::-1]
  elif nm=='collar': # turn it round: the back is the front again
    v_=M[:,2];ang=np.arctan2(v_@Bc,v_@Ac)/(2*np.pi);j=(np.round(2*ang*tw+tw)-np.arange(tw)-1)  # reflect across the plane facing us
    j=(np.round((ang*2+.5)*tw)-np.arange(tw)).astype(int)%tw;a2,w2=a[:,j],w[:,j]
  elif nm=='ear':j=(np.arange(tw)+tw//2)%tw;a2,w2=a[:,j],w[:,j]
  else:a2,w2=a,w*0
  w2=w2*(1-w);d['tot']=w+w2;atl[y:y+th,x:x+tw]=(a*w[...,None]+a2*w2[...,None])/np.maximum(w+w2,1e-4)[...,None];wt[y:y+th,x:x+tw]=w+w2
own=np.zeros((TH,TW),np.float32)
for nm,x,y,tw,th in tiles:own[y:y+th,x:x+tw]=data[nm]['w']
np.save(TMP+'own.npy',own);np.save(TMP+'atl.npy',atl);np.save(TMP+'wt.npy',wt)
import pickle;pickle.dump({k:dict(P=v['P'],n=v['n']) for k,v in data.items()},open(TMP+'data.pkl','wb'))
