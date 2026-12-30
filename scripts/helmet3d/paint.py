import numpy as np,cv2,pickle
from shape import TMP,MEDIA
from scipy.ndimage import gaussian_filter,gaussian_filter1d
atl=np.load(TMP+'atl.npy');wt=np.load(TMP+'wt.npy');D=pickle.load(open(TMP+'data.pkl','rb'));from PIL import Image,ImageDraw,ImageFont
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
TINT=np.array([1.,1.,1.])*.98
rng=np.random.default_rng(4)
out=atl.copy()
gf=lambda im,s,m='wrap':np.stack([gaussian_filter(im[...,i],s,mode=('nearest',m)) for i in range(3)],-1) if im.ndim==3 else gaussian_filter(im,s,mode=('nearest',m))
# ---- shell
a=atl[:896].copy();w=wt[:896].copy()
P=D['shell']['P'];x,f,g=P[...,0],P[...,1],P[...,2]
w=np.minimum(w,smooth(.0,.0001,w)*w);lum=a.mean(-1)
good=w*(np.clip((lum-.6)/.2,0,1));s=45
low=(gf(a*good[...,None],s)+TINT*.02)/(gf(good,s)+.02)[...,None]
flat=a/low*TINT;flat=np.clip(flat,0,1.35)
g_=flat.mean(-1,keepdims=True);flat=g_+(flat-g_)*.6
# ---- the back, painted flat from behind and then wrapped on. One pixel is half a unit
Q=2;BW,BH=900*Q,900*Q;big=Image.new('L',(BW,BH),255);dr=ImageDraw.Draw(big);bx=lambda X,G_:((450-X)*Q,(450-G_)*Q)  # seen from behind, so left and right swap
def ln(pts,wd=2.6,c=95):dr.line([bx(*p) for p in pts],fill=c,width=int(wd*Q),joint='curve')

arc=lambda x0,y0,ym,n=60:[(x,ym+(y0-ym)*(x/x0)**2) for x in np.linspace(-x0,x0,n)]
ln(arc(258,266,292));ln([(-150,275),(-150,112)]);ln([(150,275),(150,112)]);ln(arc(360,96,112))
ln(arc(118,300,302)[:1]*2);ln([(-118,290),(-118,400)]);ln([(118,290),(118,400)])
dr.rounded_rectangle([*bx(-105,86),*bx(105,-8)][:0] or [bx(105,86)[0],bx(105,86)[1],bx(-105,-8)[0],bx(-105,-8)[1]],radius=16*Q,outline=90,width=5)
for k in range(4):dr.rounded_rectangle([bx(80,0)[0],bx(0,72-k*20)[1],bx(-80,0)[0],bx(0,62-k*20)[1]],radius=5*Q,fill=45)
for X_,G_ in ((-205,235),(205,235),(-175,60),(175,60),(-250,20),(250,20)):
  dr.ellipse([bx(X_,0)[0]-7*Q,bx(0,G_)[1]-7*Q,bx(X_,0)[0]+7*Q,bx(0,G_)[1]+7*Q],fill=120);dr.ellipse([bx(X_,0)[0]-4*Q,bx(0,G_)[1]-4*Q,bx(X_,0)[0]+4*Q,bx(0,G_)[1]+4*Q],fill=200)
import glob
font=ImageFont.truetype((glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)+glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True))[0],27*Q)
sten=Image.new('L',(BW,BH),0);ds=ImageDraw.Draw(sten);ds.text(bx(0,150),'THIS WAY UP',font=font,fill=255,anchor='mm')
c0=bx(0,0)[0];ds.polygon([(c0,bx(0,236)[1]),(c0-20*Q,bx(0,206)[1]),(c0+20*Q,bx(0,206)[1])],fill=255);ds.rectangle([c0-8*Q,bx(0,208)[1],c0+8*Q,bx(0,176)[1]],fill=255)
n1=gaussian_filter(rng.standard_normal((BH,BW)),2.2);n1/=n1.std();sten=gaussian_filter(np.array(sten)/255.,1.1)*smooth(-1.7,-1.1,n1)
b=gaussian_filter(np.array(big)/255.,1.);hi=np.roll(1-b,(3,1),(0,1))*.16;b=np.minimum(b+hi,1.1)
n2=gaussian_filter(rng.standard_normal((BH,BW)),30);n2/=n2.std();n3=gaussian_filter(rng.standard_normal((BH,BW)),(1.,9));n3/=n3.std();b=b*(1+.018*n2-.05*smooth(2.4,3.2,n3))
back=b[...,None]*TINT*(1-sten[...,None]*np.array([.84,.66,.14])[None,None])  # BGR: a worn orange-red
mx=((450-x)*Q).astype(np.float32);my=((450-g)*Q).astype(np.float32)
bk=cv2.remap(back.astype(np.float32),mx,my,cv2.INTER_AREA if 0 else cv2.INTER_LINEAR)
turned=smooth(-60,-150,f)[...,None];fill=bk*turned+TINT*(1-turned)
W_=smooth(.05,.75,gf(np.minimum(cv2.erode((w>.35).astype(np.float32),np.ones((9,9))),1),5))[...,None]
W_=np.minimum(W_,smooth(.02,.3,w)[...,None])
sh=flat*W_+fill*(1-W_)
v=(np.arange(896)+.5)/896;inn=smooth(.05,.03,v)[:,None,None];sh=sh*(1-inn)+np.array([.17,.17,.16])*inn
# shade where the shell tucks under the ears and into the collar
sh*=((1-.45*smooth(150,112,np.hypot(f+36,g-42)))*(1-.42*(1-W_[...,0])*smooth(235,150,np.hypot(f+36,g-42))*smooth(-20,40,f)))[...,None]
from shape import U as Uax
hu=P@Uax;sh*=(1-.5*smooth(-162,-182,hu))[...,None]
out[:896]=sh
# ---- things turned on a lathe: every ring keeps its own colour all the way round
def rows(name,y0,h,keep):
  xo={'collar':0,'ear':0}[name];tw={'collar':2048,'ear':1024}[name];a=atl[y0:y0+h,xo:xo+tw];w=wt[y0:y0+h,xo:xo+tw];med=np.zeros((h,3));ok=np.zeros(h,bool)
  for i in range(h):
    m=w[i]>.8
    if m.sum()>tw*.08:med[i]=np.percentile(a[i][m],55,axis=0);ok[i]=1
  idx=np.arange(h);med=np.stack([np.interp(idx,idx[ok],med[ok,c]) for c in range(3)],-1)
  lo=np.stack([gaussian_filter1d(a[...,c]*(w>.8),70,axis=1,mode='wrap') for c in range(3)],-1)/(gaussian_filter1d((w>.8)*1.,70,axis=1,mode='wrap')[...,None]+1e-3)
  det=np.where((w>.8)[...,None],a/np.maximum(lo,.05),1);det=np.clip(det.mean(-1,keepdims=True),.6,1.4)**keep
  gry=med.mean(-1,keepdims=True);med=gry+(med-gry)*.4
  return med[:,None]*det,med
from shape import cf,ef
c,med=rows('collar',896,512,.7);v=(np.arange(512)+.5)/512;p=cf(v)
last=np.where(p[:,0]<=-315)[0][0];c[last:]=c[last-6].mean(0)
c*=np.where((np.arange(512)>=last)&(p[:,1]<372),1,1)[:,None,None]
inside=(np.arange(512)>last)&(p[:,1]<352);c[inside]=np.array([.2,.2,.2])*(smooth(-420,-300,-p[inside,0]*-1)[:,None,None]*0+1)
deep=np.where(inside,smooth(-318,-240,p[:,0]),0);c*=(1-.75*deep)[:,None,None]
out[896:1408]=c
e,med=rows('ear',1408,256,0);out[1408:1664,:1024]=e
for x0 in(1024,1536):
  a=atl[1408:,x0:x0+512];m=(wt[1408:,x0:x0+512]<.5).astype(np.uint8);t8=(np.clip(a/1.5,0,1)*255).astype(np.uint8)
  t8=cv2.inpaint(t8,cv2.dilate(m,np.ones((5,5))),6,cv2.INPAINT_TELEA);q=t8/255.*1.5;gq=q.mean(-1,keepdims=True);q=gq+(q-gq)*.3;wl=smooth(.44,.40,(np.arange(256)+.5)/256)[:,None,None];out[1408:,x0:x0+512]=q*(1-wl)+np.array([.74,.74,.74])*(.55+.45*(np.arange(256)/108.).clip(0,1))[:,None,None]*wl
seen=np.load(TMP+'own.npy')
cv2.imwrite(MEDIA+'helmet-paint.webp',(np.clip(out/1.3,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite(MEDIA+'helmet-seen.webp',cv2.resize((smooth(.5,.95,seen)*255).astype(np.uint8),(1024,832),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,70])
