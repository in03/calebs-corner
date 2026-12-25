precision highp float;
uniform vec2 R;uniform float T,Y;
float h3(vec3 p){p=fract(p*.3183099+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.))-r;}
void U(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}
// 1 foil, 2 cells, 3 white, 4 metal, 5 dark, 6 light, 7 orange
vec3 turn(vec3 p){p.xy=rot(-.38)*p.xy;p.yz=rot(.3)*p.yz;p.xz=rot(Y)*p.xz;return p;}
vec2 map(vec3 p){
 p=turn(p);vec2 r=vec2(9.,0.);vec3 q=vec3(abs(p.x),p.yz);
 U(r,box(p,vec3(.42,.52,.42),.05),1.);
 U(r,box(p-vec3(0.,.54,0.),vec3(.45,.05,.45),.02),3.);
 U(r,box(p+vec3(0.,.54,0.),vec3(.45,.05,.45),.02),3.);
 U(r,box(p-vec3(0.,-.1,.43),vec3(.26,.2,.03),.02),7.);
 // wings
 U(r,cap(q,vec3(.4,0.,0.),vec3(.72,0.,0.),.045),4.);
 U(r,box(q-vec3(1.34,0.,0.),vec3(.64,.44,.02),.01),2.);
 U(r,box(q-vec3(1.34,0.,0.),vec3(.67,.03,.035),.01),4.);
 U(r,box(vec3(q.x-1.34,abs(p.y)-.45,p.z),vec3(.67,.022,.034),.01),4.);
 U(r,box(vec3(abs(q.x-1.34)-.66,p.yz),vec3(.022,.46,.034),.01),4.);
 // dish
 vec3 d=p-vec3(0.,.86,.12);d.yz=rot(-.75)*d.yz;
 float s=length(d-vec3(0.,.62,0.));
 U(r,max(abs(s-.86)-.018,d.y-.12),3.);
 U(r,cap(p,vec3(0.,.55,0.),vec3(0.,.72,.02),.07),4.);
 float a=atan(d.x,d.z);a=mod(a+1.0472,2.0944)-1.0472;float l=length(d.xz);vec3 e=vec3(sin(a)*l,d.y,cos(a)*l);
 U(r,cap(e,vec3(0.,.02,.5),vec3(0.,.5,.03),.014),4.);
 U(r,length(d-vec3(0.,.5,0.))-.075,7.);
 // bits and bobs
 U(r,cap(p,vec3(.25,-.55,.2),vec3(.42,-1.02,.34),.014),4.);
 U(r,length(p-vec3(.42,-1.02,.34))-.045,6.);
 U(r,cap(p,vec3(-.2,-.55,0.),vec3(-.2,-.78,0.),.09),5.);
 return r;}
// crinkled foil: every little facet leans its own way
vec3 foil(vec3 p,float s){p=p*s+3.;vec3 i=floor(p),id=i;float d=9.;
 for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=i+vec3(x,y,z);
  float l=length(g+vec3(h3(g),h3(g+3.7),h3(g+8.3))-p);if(l<d){d=l;id=g;}}
 return vec3(h3(id+1.3),h3(id+5.9),h3(id+11.1))-.5;}
vec3 nrm(vec3 p){vec2 e=vec2(.003,-.003);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec3 env(vec3 d){
 vec3 c=mix(vec3(.03,.04,.12),vec3(.14,.25,.8),smoothstep(-.6,.2,d.y));
 c=mix(c,vec3(.7,.8,1.),smoothstep(.2,.95,d.y));
 return c+vec3(2.6,2.3,1.9)*smoothstep(.75,.97,dot(d,normalize(vec3(-.6,.6,.5))));}
void main(){
 float sc=min(R.y,R.x/1.2);
 vec2 uv=(gl_FragCoord.xy-.5*R)/sc;
 float px=3.9/sc/9.;
 vec3 ro=vec3(0.,.1,9.),rd=normalize(vec3(uv*3.9,-9.));
 float b=dot(ro,rd),h=b*b-dot(ro,ro)+5.2;
 if(h<0.){gl_FragColor=vec4(0.);return;}
 float t=-b-sqrt(h),end=-b+sqrt(h),best=9.,bt=0.,hit=-1.,al=1.;
 for(int i=0;i<90;i++){float d=map(ro+rd*t).x,k=d/(t*px);
  if(k<best){best=k;bt=t;}
  if(d<t*px*.25){hit=t;break;}
  t+=d*.9;if(t>end)break;}
 if(hit<0.){if(best>1.4){gl_FragColor=vec4(0.);return;}hit=bt;al=1.-smoothstep(.2,1.4,best);}
 vec3 p=ro+rd*hit;float m=map(p).y;vec3 n=nrm(p),v=-rd,q=turn(p);
 if(m<1.5){n=normalize(n+foil(q,6.5)*.85+foil(q+4.,14.)*.4);}
 vec3 K=normalize(vec3(-.6,.62,.5)),F=normalize(vec3(.9,-.1,-.3));
 float dif=max(dot(n,K),0.),sh=1.,s=.04;
 for(int i=0;i<22;i++){float d=map(p+n*.012+K*s).x;sh=min(sh,10.*d/s);s+=clamp(d,.03,.22);if(sh<.02||s>2.4)break;}
 sh=clamp(sh,0.,1.);
 float ao=clamp(.35+.65*map(p+n*.12).x/.12,0.,1.);
 float fr=pow(1.-max(dot(n,v),0.),3.5);
 vec3 rf=env(reflect(rd,n)),alb=vec3(.8,.79,.77);float gl=.15,met=0.;
 if(m<1.5){alb=vec3(.95,.5,.1);gl=.2;met=.9;}
 else if(m<2.5){
  vec2 c=vec2((abs(q.x)-.7)*4.7,(q.y+.44)*4.55),f=abs(fract(c)-.5);
  float id=h3(vec3(floor(c),sign(q.x)));
  alb=mix(vec3(.02,.05,.24),vec3(.04,.1,.42),id);
  alb=mix(alb,vec3(.5,.56,.66),smoothstep(.455,.475,max(f.x,f.y)));
  alb+=.05*step(.44,abs(fract(c.x*4.)-.5));gl=.8;}
 else if(m>3.5&&m<4.5){alb=vec3(.5,.52,.57);gl=.7;met=.5;}
 else if(m>4.5&&m<5.5){alb=vec3(.04,.042,.05);gl=.4;}
 else if(m>6.5){alb=vec3(1.,.26,.04);gl=.3;}
 vec3 col=alb*(dif*sh*vec3(1.,.93,.83)*2.1+mix(vec3(.08,.12,.34),vec3(.42,.46,.58),n.y*.5+.5)*.8)*ao;
 col=mix(col,(vec3(.1)+min(rf,vec3(2.2))*.8)*alb*(.45+.55*sh)*ao+col*.12,met);
 col+=rf*(.03+fr*.6)*gl*ao;
 col+=vec3(.25,.45,1.3)*pow(max(dot(n,F),0.),1.5)*.6*ao*(.35+fr);
 if(m>5.5&&m<6.5)col=vec3(3.,.18,.05)*(.25+smoothstep(.75,.95,sin(T*3.)));
 col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
 col=pow(clamp(col,0.,1.),vec3(.4545));
 gl_FragColor=vec4(col*al,al);}
