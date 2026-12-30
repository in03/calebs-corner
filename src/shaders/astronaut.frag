precision highp float;
uniform vec2 R;uniform float T,Y,W;
float h3(vec3 p){p=fract(p*.3183099+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float seg(vec3 p,vec3 a,vec3 b,float ra,float rb,out float h){vec3 pa=p-a,ba=b-a;h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float ring(vec3 p,vec3 c,vec3 ax,float r,float t){vec3 q=p-c;float y=dot(q,ax);return length(vec2(length(q-ax*y)-r,y))-t;}
void U(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}
void arm(vec3 p,vec3 s,vec3 e,vec3 w,float ts,inout vec2 r){
 float h1,h2;
 float a=seg(p,s,e,.26,.2,h1),b=seg(p,e,w,.2,.165,h2);
 a+=sin(h1*52.)*.016*smoothstep(.62,.95,h1);
 b+=sin(h2*52.)*.016*smoothstep(.4,.05,h2);
 float m=1.;if(a<b&&h1>.38&&h1<.54)m=6.;
 U(r,smin(a,b,.07),m);
 U(r,length(p-s)-.285,1.);
 vec3 ax=normalize(w-e);
 U(r,ring(p,w-ax*.02,ax,.165,.05),4.);
 vec3 sd=normalize(cross(ax,vec3(0.,0.,1.))),fr=cross(sd,ax);
 vec3 q=vec3(dot(p-w,sd),dot(p-w,ax),dot(p-w,fr));
 if(length(q-vec3(0.,.25,0.))>.45){U(r,length(q-vec3(0.,.25,0.))-.36,8.);return;}
 float g=box(q-vec3(0.,.16,0.),vec3(.15,.13,.085),.08);
 float hh;
 for(int i=0;i<4;i++){float x=(float(i)-1.5)*.076;
  g=smin(g,seg(q,vec3(x,.25,0.),vec3(x*1.3,.43-abs(x)*.35,.03),.044,.038,hh),.018);}
 g=smin(g,seg(q,vec3(ts*.11,.1,.02),vec3(ts*.25,.27,.06),.06,.042,hh),.03);
 U(r,g,q.y>.36||(q.z>.06&&q.y<.24&&q.y>.1&&abs(q.x)<.09)?5.:8.);
}
void leg(vec3 p,vec3 a,vec3 k,vec3 f,inout vec2 r){
 float h1,h2;
 float u=seg(p,a,k,.265,.21,h1),l=seg(p,k,f,.215,.175,h2);
 u+=sin(h1*46.)*.015*smoothstep(.65,.95,h1);
 l+=sin(h2*46.)*.015*smoothstep(.35,.05,h2);
 float m=1.;if(l<u&&h2>.45&&h2<.56)m=6.;
 U(r,smin(u,l,.07),m);
 U(r,ring(p,f,normalize(f-k),.18,.05),4.);
 vec3 q=p-f;
 float boot=box(q-vec3(0.,-.17,.09),vec3(.2,.17,.3),.13);
 U(r,boot,q.y<-.26?5.:3.);
}
vec3 gW,gE;
vec2 map(vec3 p){
 vec2 r=vec2(9.,0.);
 vec3 hc=vec3(0.,1.43,.03);
 float bd=length(p-hc)-.62;
 if(bd<r.x){
  float s=length(p-hc)-.5;
  vec3 n=normalize(p-hc);
  float v=n.z<0.?9.:pow(pow(abs(n.x)/.84,3.)+pow(abs(n.y+.0)/.66,3.),1./3.);
  float m=v<1.?2.:(v<1.13?5.:3.);
  if(m>4.&&m<6.)s-=.018;
  U(r,s,m);
  vec3 q=vec3(abs(p.x),p.y,p.z)-vec3(.49,1.42,0.);
  U(r,max(length(q.yz)-.17,abs(q.x)-.06)-.02,4.);
  U(r,box(vec3(abs(p.x),p.y,p.z)-vec3(.36,1.8,.2),vec3(.07,.05,.11),.03),3.);
 }else r=vec2(bd,3.);
 U(r,ring(p,vec3(0.,.98,.02),vec3(0.,1.,0.),.37,.075),4.);
 float t=box(p-vec3(0.,.48,0.),vec3(.47,.52,.31),.26);
 t=smin(t,box(p-vec3(0.,-.12,0.),vec3(.39,.25,.27),.18),.09);
 t+=(n3(p*9.)-.5)*.014;
 U(r,t,1.);
 U(r,length(vec2(length(p.xz*vec2(1.,1.45))-.44,p.y-.03))-.05,4.);
 U(r,box(p-vec3(0.,.6,-.43),vec3(.53,.68,.23),.11),3.);
 U(r,box(p-vec3(0.,.44,.33),vec3(.24,.17,.09),.045),7.);
 float hh;
 U(r,seg(p,vec3(.2,.34,.38),vec3(.43,.14,.14),.035,.035,hh),5.);
 U(r,seg(p,vec3(-.2,.34,.38),vec3(-.43,.14,.14),.035,.035,hh),4.);
 arm(p,vec3(.6,.76,0.),gE,gW,-1.,r);
 arm(p,vec3(-.6,.76,0.),vec3(-1.0,.27,.08),vec3(-1.14,-.24,.24),1.,r);
 bd=length(p-vec3(0.,-1.05,.1))-1.15;
 if(bd<r.x){
  leg(p,vec3(.23,-.27,0.),vec3(.37,-.9,.16),vec3(.4,-1.55,-.02),r);
  leg(p,vec3(-.23,-.27,0.),vec3(-.36,-.83,.36),vec3(-.48,-1.4,.08),r);
 }else U(r,bd+.05,1.);
 return r;}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 env(vec3 d){
 vec3 c=mix(vec3(.02,.03,.1),vec3(.12,.24,.85),smoothstep(-.5,.1,d.y));
 c=mix(c,vec3(.55,.7,1.),smoothstep(.25,.95,d.y));
 vec2 a=vec2(d.x+.5,d.y-.45);
 c+=vec3(3.2)*smoothstep(.04,.0,max(abs(a.x)-.16,abs(a.y)-.22))*step(0.,d.z);
 c+=vec3(1.6,1.3,.9)*smoothstep(.03,.0,max(abs(d.x-.66)-.05,abs(d.y-.1)-.4))*step(0.,d.z);
 c+=vec3(1.)*step(.985,h3(floor(d*38.)))*step(.2,d.y);
 return c;}
void main(){
 float sc=min(R.y,R.x/.84);
 vec2 uv=(gl_FragCoord.xy-.5*R)/sc;
 float px=4.35/sc/9.;
 vec3 ro=vec3(.08,.02,9.),rd=normalize(vec3(uv*4.35,-9.));
 float yaw=Y,roll=-.09+sin(T*.5)*.04;
 ro.y+=sin(T*.9)*.05;
 ro.xy=rot(roll)*ro.xy;rd.xy=rot(roll)*rd.xy;
 ro.xz=rot(yaw)*ro.xz;rd.xz=rot(yaw)*rd.xz;
 float a=.12+.46*sin(T*4.4)*W;
 gE=vec3(1.12,.84,.08);
 gW=gE+normalize(vec3(sin(a),cos(a),.12))*.6;
 float b=dot(ro,rd),h=b*b-dot(ro,ro)+6.6;
 if(h<0.){gl_FragColor=vec4(0.);return;}
 float t=-b-sqrt(h),end=-b+sqrt(h),best=9.,bt=0.,hit=-1.,al=1.;
 // One loop that uses the model once, as in asteroid.frag. "job": 0 finding him, 1 what he's made of,
 // 2-5 which way he faces, 6 the shadow, 7-8 the crevices
 vec3 K=normalize(vec3(-.55,.62,.56)),F=normalize(vec3(.85,.05,-.35)),v=-rd,p=ro,n=vec3(0.),at;
 K.xy=rot(roll)*K.xy;K.xz=rot(yaw)*K.xz;F.xz=rot(yaw)*F.xz;
 float m=1.,sh=1.,s=.04,ao=1.,job=0.,look=0.;
 for(int i=0;i<119;i++){
  vec3 e=job<2.5?vec3(1.,-1.,-1.):job<3.5?vec3(-1.,-1.,1.):job<4.5?vec3(-1.,1.,-1.):vec3(1.);
  at=job<.5?ro+rd*t:job<1.5?p:job<5.5?p+e*.004:p+n*(job<6.5?.012:job<7.5?.12:.35)+(job<6.5?K*s:vec3(0.));
  vec2 a=map(at);float d=a.x;
  if(job<.5){
   float k=d/(t*px);if(k<best){best=k;bt=t;}
   if(d<t*px*.25)hit=t;else t+=d*.85;
   look+=1.;
   if(hit>=0.||t>end||look>89.5){
    if(hit<0.){if(best>1.4)break;hit=bt;al=1.-smoothstep(.2,1.4,best);}
    p=ro+rd*hit;job=1.;}
  }else if(job<1.5){m=a.y;job=2.;}
  else if(job<5.5){n+=e*d;job+=1.;if(job>5.5){n=normalize(n);look=0.;}}
  else if(job<6.5){sh=min(sh,9.*d/s);s+=clamp(d,.035,.22);look+=1.;if(sh<.02||s>2.2||look>21.5)job=7.;}
  else if(job<7.5){ao=clamp(.35+.65*d/.12,0.,1.);job=8.;}
  else{ao*=clamp(.6+.4*d/.35,0.,1.);break;}
 }
 if(hit<0.){gl_FragColor=vec4(0.);return;}
 sh=clamp(sh,0.,1.);float dif=max(dot(n,K),0.);
 vec3 wn=n;wn.xz=rot(-yaw)*wn.xz;
 vec3 wr=reflect(rd,n);wr.xz=rot(-yaw)*wr.xz;wr.xy=rot(-roll)*wr.xy;
 float fr=pow(1.-max(dot(n,v),0.),3.5);
 float spec=pow(max(dot(reflect(rd,n),K),0.),45.)*sh;
 vec3 alb=vec3(.76,.75,.73);float gl=.12,met=0.;
 if(m>2.5&&m<3.5){alb=vec3(.72,.73,.76);gl=.75;}
 if(m>3.5&&m<4.5){alb=vec3(.3,.33,.4);gl=1.;met=.6;}
 if(m>4.5&&m<5.5){alb=vec3(.035,.038,.05);gl=.3;}
 if(m>5.5&&m<6.5){alb=vec3(.9,.23,.025);gl=.2;}
 if(m>6.5&&m<7.5){alb=vec3(.28,.3,.35);gl=.6;}
 if(m>7.5){alb=vec3(.46,.48,.53);gl=.2;}
 if(m<1.5||m>5.5&&m<6.5)alb*=.93+.07*step(.12,fract(p.x*16.))*step(.12,fract(p.y*16.))+(n3(p*26.)-.5)*.09;
 if(m<1.5&&p.z>.1&&abs(p.x+.24)<.1&&abs(p.y-.77)<.065)alb=vec3(.9,.23,.025);
 if(m>2.5&&m<3.5&&p.z<-.2&&abs(abs(p.x)-.34)<.045)alb=vec3(.9,.23,.025);
 vec3 col=alb*(dif*sh*vec3(1.,.93,.83)*2.1+mix(vec3(.07,.11,.34),vec3(.42,.45,.55),wn.y*.5+.5)*.8)*ao;
 col+=vec3(.25,.45,1.3)*pow(max(dot(n,F),0.),1.5)*.75*ao*(.4+fr);
 col+=spec*(gl*1.6+.05)*vec3(1.,.96,.9);
 col=mix(col,col*.5+env(wr)*alb*.9,met);
 col+=env(wr)*(.02+fr*.55)*gl*ao;
 if(m>6.5&&m<7.5&&p.z>.3){vec2 g=p.xy-vec2(0.,.44);
  if(length(g-vec2(-.14,.07))<.032)col=vec3(1.8,.25,.05);
  if(length(g-vec2(-.05,.07))<.032)col=vec3(2.,1.2,.05);
  if(abs(g.x-.11)<.075&&abs(g.y-.06)<.04)col=vec3(.1,.9,1.4)*(.6+.4*step(.5,n3(vec3(g.x*80.+T*3.,g.y*60.,0.))));
  if(abs(g.y+.075)<.022&&abs(g.x)<.17)col*=.3+1.2*step(.5,fract(g.x*22.));}
 if(m>1.5&&m<2.5){
  vec3 e=env(normalize(wr));
  col=e*mix(vec3(1.,.6,.18),vec3(1.),fr)*1.05+vec3(.09,.04,.004)+spec*vec3(1.,.85,.6)*1.5;
  col+=vec3(.5,.22,.02)*smoothstep(.2,-.5,wn.y);}
 col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
 col=pow(clamp(col,0.,1.),vec3(.4545));
 gl_FragColor=vec4(col*al,al);}
