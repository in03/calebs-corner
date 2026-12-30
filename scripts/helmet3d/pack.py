# Writes helmet-3d.bin: u32 header length, JSON, then int16 x,y,z (64ths) and dx,dy (64ths) for every grid point
import numpy as np,json,struct
from shape import *
import cv2
TW,TH=2048,1664
T={'shell':(0,0,2048,896),'collar':(0,896,2048,512),'ear':(0,1408,1024,256),'ear2':(0,1408,1024,256),'plate':(1024,1408,512,256),'plate2':(1024,1408,512,256),'arm':(1536,1408,512,256),'arm2':(1536,1408,512,256)}
nu={'shell':128,'collar':112,'ear':52,'ear2':52}
sol=np.load(TMP+'sh.npy');head=dict(light=[[round(float(v),4) for v in r[::-1]] for r in sol],parts=[]);body=[]
for p in parts+[Gp]:
  q=dict(p);q['nu']=nu.get(p['name'],p['nu'])
  if p['name']=='shell':q['nv']=74
  if p['name']=='glass':q['nv'],q['nu']=30,72
  P,v=pgrid(q) if not (p['name'][:3] in('col','ear')) else (None,None)
  if P is None:
    L=cl if p['name']=='collar' else el;v=np.unique(np.r_[L,(L[:-1]+L[1:])/2]);uu,vv=np.meshgrid(np.arange(q['nu'])/q['nu'],v);P=p['fn'](uu,vv)
  s=scr(P).reshape(-1,3);w_=nudge(p['name'],P);d=(w_-s)[:,:2];
  tx,ty,tw,th=T.get(p['name'],(0,0,1,1));pad=.5
  # which way is out, so the light lands on the right side
  n=normals(P,True);c=P.mean((0,1));out=np.sign((n*(P-c)).sum(-1)).sum()
  if p['name'] in('shell','glass'):out=np.sign((n*P).sum())
  if p['name']=='collar':  # its outside faces away from its axis
    i=len(v)//3;r=P[i]-P[i].mean(0);out=np.sign((n[np.argmin(abs(cf(v)[:,0]+262)+abs(cf(v)[:,1]-379)*0)]*r).sum());j=np.argmin(np.abs(cf(v)[:,0]+300));out=np.sign((n[j]*(P[j]-P[j].mean(0))).sum())
  if p['name'].startswith('ear'):out=np.sign((n[-6:-2]*np.array([-1 if p['name']=='ear' else 1,0,0])).sum())
  if p['name'][:3] in('pla','arm'):
    o=P[3].mean(0)*np.array([1,.2,.2]);out=np.sign((n[3:5]*o).sum())
  head['parts'].append([p['name'],int(q['nu']),int(out),[tx/TW,ty/TH,tw/TW,th/TH],[round(float(x),4) for x in v]])
  body.append(np.c_[P.reshape(-1,3),d]);
b=(np.concatenate(body)*64).round();assert abs(b).max()<32767,abs(b).max()
j=json.dumps(head,separators=(',',':'));j+=' '*(len(j)%2)
open(MEDIA+'helmet-3d.bin','wb').write(struct.pack('<I',len(j))+j.encode()+b.astype('<i2').tobytes());print(len(b),'points')
