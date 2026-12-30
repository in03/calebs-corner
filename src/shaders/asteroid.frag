precision highp float;
// One lump of rock, six ideas. A and B are the shapes it's turning from and to, M is how far along it is.
uniform vec2 R;uniform float A,B,M,Y,P,O,L; // L: 1 on a light page, where the holes need some light in them too
float h3(vec3 p){p=fract(p*.3183099+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,c=b-a;float h=clamp(dot(q,c)/dot(c,c),0.,1.);return length(q-c*h)-mix(r,s,h);}
float egg(vec3 p,vec3 r){float k=length(p/r);return k<.001?-min(r.x,min(r.y,r.z)):k*(k-1.)/length(p/(r*r));}
float slab(float d,float z,float t,float r){vec2 w=vec2(d+r,abs(z)-t+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
// x: distance, y: material (1 rock, 2 glowing, 3 orange, 4 dark, 5 white)
vec2 shape(float s,vec3 p){
 if(s<.5)return vec2(egg(p+(n3(p*1.3+4.)-.5)*.35,vec3(1.28,1.,1.05)),1.);
 if(s<1.5){ // a cog
  float r=length(p.xy),a=atan(p.y,p.x);
  float d=(r-.98-.17*smoothstep(-.35,.35,cos(a*8.)))*.8;
  return vec2(smax(slab(d,p.z,.36,.09),slab(.4-r,0.,1.,.0),.08),1.);}
 if(s<2.5){ // a face, onto something: eyes up, one eyebrow raised, half a smile
  float d=egg(p,vec3(1.1,1.08,1.05));
  float w=min(length(p-vec3(-.36,.2,.88)),length(p-vec3(.36,.2,.88)))-.235;
  float k=min(egg(p-vec3(-.29,.28,1.06),vec3(.115,.125,.08)),egg(p-vec3(.43,.28,1.045),vec3(.115,.125,.08)));
  k=min(k,cap(p,vec3(-.62,.5,.84),vec3(-.16,.5,1.),.055,.075));
  k=min(k,min(cap(p,vec3(.14,.66,.88),vec3(.38,.76,.8),.07,.075),cap(p,vec3(.38,.76,.8),vec3(.64,.64,.72),.075,.05)));
  k=min(k,min(cap(p,vec3(-.16,-.33,1.05),vec3(.12,-.35,1.05),.045,.05),cap(p,vec3(.12,-.35,1.05),vec3(.36,-.2,1.),.05,.045)));
  float f=egg(p-vec3(-.42,-1.,.8),vec3(.4,.3,.3));
  f=smin(f,cap(p,vec3(-.3,-.82,.98),vec3(.4,-.68,1.),.15,.12),.06);
  f=smin(f,cap(p,vec3(-.62,-.9,.84),vec3(-.7,-.42,.92),.15,.12),.06);
  if(k<d&&k<f&&k<w)return vec2(k,4.);
  if(w<d&&w<f)return vec2(w,5.);
  return f<d?vec2(f,3.):vec2(d,1.);}
 if(s<3.5){ // a robot
  vec3 q=vec3(abs(p.x),p.yz);
  vec2 w=abs(p.xy-vec2(0.,-.18))-vec2(.98,.76)+.26;
  float d=slab(length(max(w,0.))+min(max(w.x,w.y),0.)-.26,p.z,.62,.14);
  d=min(d,slab(length(p.yz-vec2(-.18,0.))-.32,q.x-1.05,.17,.06));
  d=min(d,cap(p,vec3(0.,.5,0.),vec3(0.,1.12,0.),.08,.06));
  float o=length(p-vec3(0.,1.24,0.))-.17,e=egg(q-vec3(.4,.04,.62),vec3(.2,.2,.12));
  vec2 m=abs(p.xy-vec2(0.,-.56))-vec2(.44,.09)+.05;
  float k=slab(length(max(m,0.))+min(max(m.x,m.y),0.)-.05,p.z-.62,.06,.02);
  if(o<d&&o<e)return vec2(o,3.);
  if(e<d&&e<k)return vec2(e,2.);
  return k<d?vec2(k,4.):vec2(d,1.);}
 if(s<4.5){ // a quill, in curly braces
  vec3 q=vec3(abs(p.x),abs(p.y),p.z);
  float d=cap(q,vec3(.86,1.,0.),vec3(1.07,.84,0.),.13,.15);
  d=smin(d,cap(q,vec3(1.07,.84,0.),vec3(1.07,.28,0.),.15,.15),.06);
  d=smin(d,cap(q,vec3(1.07,.28,0.),vec3(1.36,.0,0.),.15,.13),.06);
  vec3 f=p;f.xy=rot(.36)*f.xy;f.x+=.16*f.y*f.y-.06;
  float side=.3*smoothstep(-.62,-.1,f.y)*(1.-.75*smoothstep(.5,1.25,f.y));
  float b=slab(max(abs(f.x)-side+.03*abs(sin(f.y*4.+1.)),max(-f.y-.6,f.y-1.12)),f.z,.075+.018*sin((f.y-abs(f.x)*1.3)*30.),.03)*.6;
  b=min(b,cap(f,vec3(0.,-.95,0.),vec3(0.,1.,0.),.045,.02));
  float k=cap(f,vec3(0.,-1.28,0.),vec3(0.,-.92,0.),.015,.075);
  if(k<d&&k<b)return vec2(k,4.);
  return b<d?vec2(b,3.):vec2(d,1.);}
 // a goat
 vec3 q=vec3(abs(p.x),p.yz);
 float d=egg(p-vec3(0.,.12,-.08),vec3(.5,.58,.55));
 d=smin(d,egg(p-vec3(0.,-.36,.3),vec3(.31,.42,.4)),.2);
 d=smin(d,cap(p,vec3(0.,-.72,.32),vec3(0.,-1.16,.24),.15,.03),.12);
 vec3 e=q-vec3(.45,.24,-.08);e.xy=rot(.35)*e.xy;
 d=smin(d,egg(e-vec3(.32,0.,0.),vec3(.36,.13,.09)),.08);
 float h=cap(q,vec3(.2,.55,.05),vec3(.36,.98,-.1),.16,.135);
 h=smin(h,cap(q,vec3(.36,.98,-.1),vec3(.64,1.17,-.36),.135,.095),.05);
 h=smin(h,cap(q,vec3(.64,1.17,-.36),vec3(.93,.98,-.6),.095,.03),.05);
 d=smin(d,h+sin(length(q-vec3(.2,.5,.05))*34.)*.012,.05);
 float y=length(q-vec3(.31,.14,.37))-.1;
 float m=min(y,egg(q-vec3(.1,-.4,.68),vec3(.045,.07,.05)));
 return m<d?vec2(m,4.):vec2(d,1.);}
float craters(vec3 p,float d,float s,float k){
 vec3 g=p*s+7.3,i=floor(g);float c=9.;
 vec3 o=vec3(h3(i),h3(i+5.1),h3(i+9.7));
 if(o.z<s*.17)return d;
 float r=mix(.16,.44,o.x*o.y+.2*o.z);
 c=length(g-i-mix(vec3(r),vec3(1.-r),o))-r;
 return smax(d,-c/s*k-(1.-k)*.12,.05);}
// everything after the bare shape: the rock's surface, then the bits that fell off
vec2 dress(vec3 p,vec3 q,vec2 a){
 if(a.x<.3&&a.y<1.5){
  float l=mix(A<.5?1.:0.,B<.5?1.:0.,M),d=a.x;
  d+=(n3(q*2.1)-.5)*mix(.07,.2,l)+(n3(q*5.3)-.5)*mix(.045,.07,l);
  d=craters(q,d,1.35,mix(.5,1.,l));d=craters(q+3.,d,2.9,mix(.75,1.,l));
  a.x=d+(n3(q*13.)-.5)*.022;}
 for(int i=0;i<4;i++){float f=float(i),t=O*(.5+f*.13)+f*1.9,w=1.5+f*.04;
  vec3 c=vec3(cos(t)*w,sin(t*.7+f*2.)*.5+(f-1.5)*.35,sin(t)*w);
  float r=.05+.035*h3(vec3(f,2.,5.)),d=length(p-c)-r;
  if(d<.1)d+=(n3(p*14.+f)-.5)*.05;
  if(d<a.x)a=vec2(d,1.);}
 return a;}
void main(){
 float sc=min(R.x,R.y);
 vec2 uv=(gl_FragCoord.xy-.5*R)/sc;
 float px=3.5/sc/9.;
 vec3 ro=vec3(0.,0.,9.),rd=normalize(vec3(uv*3.5,-9.));
 float b=dot(ro,rd),h=b*b-81.+3.5;
 if(h<0.){gl_FragColor=vec4(0.);return;}
 float t=-b-sqrt(h),end=-b+sqrt(h),best=9.,bt=0.,hit=-1.,al=1.;
 // Windows pastes the whole model in again everywhere it's used, and nine copies froze whole browsers while it built.
 // So there's one loop that uses it once, and "job" says what for: 0 finding the rock, 1 what it's made of,
 // 2-5 which way it faces, 6 the shadow, 7-8 the crevices. Halfway through a morph, each look takes two goes.
 vec3 K=normalize(vec3(-.6,.62,.5)),F=normalize(vec3(.9,-.1,-.3)),v=-rd,p=ro,n=vec3(0.),at;
 float m=1.,sh=1.,s=.05,ao=1.,job=0.,look=0.;vec2 first=vec2(0.);bool second=false;
 for(int i=0;i<206;i++){
  vec3 e=job<2.5?vec3(1.,-1.,-1.):job<3.5?vec3(-1.,-1.,1.):job<4.5?vec3(-1.,1.,-1.):vec3(1.);
  at=job<.5?ro+rd*t:job<1.5?p:job<5.5?p+e*.006:p+n*(job<6.5?.015:job<7.5?.14:.4)+(job<6.5?K*s:vec3(0.));
  vec3 q=at;q.yz=rot(P)*q.yz;q.xz=rot(Y)*q.xz;
  vec2 a=shape(second?B:A,q);
  if(M>.001){
   if(!second){first=a;second=true;continue;}
   second=false;a=vec2(mix(first.x,a.x,M)-.12*sin(M*3.14159),M<.5?first.y:a.y);}
  a=dress(at,q,a);float d=a.x;
  if(job<.5){
   float k=d/(t*px);if(k<best){best=k;bt=t;}
   if(d<t*px*.3)hit=t;else t+=d*.72;
   look+=1.;
   if(hit>=0.||t>end||look>79.5){
    if(hit<0.){if(best>1.4)break;hit=bt;al=1.-smoothstep(.2,1.4,best);}
    p=ro+rd*hit;job=1.;}
  }else if(job<1.5){m=a.y;job=2.;}
  else if(job<5.5){n+=e*d;job+=1.;if(job>5.5){n=normalize(n);look=0.;}}
  else if(job<6.5){sh=min(sh,8.*d/s);s+=clamp(d,.05,.28);look+=1.;if(sh<.02||s>2.2||look>15.5)job=7.;}
  else if(job<7.5){ao=clamp(.3+.7*d/.14,0.,1.);job=8.;}
  else{ao*=clamp(.55+.45*d/.4,0.,1.);break;}
 }
 if(hit<0.){gl_FragColor=vec4(0.);return;}
 float dif=max(dot(n,K),0.);
 sh=clamp(sh,0.,1.);
 sh=mix(sh,.3+.7*sh,L);ao=mix(ao,.62+.38*ao,L);
 float fr=pow(1.-max(dot(n,v),0.),3.);
 vec3 q=p;q.yz=rot(P)*q.yz;q.xz=rot(Y)*q.xz;
 float g=n3(q*3.1+2.)*.6+n3(q*11.)*.4;
 vec3 alb=mix(vec3(.11,.09,.088),vec3(.4,.325,.28),g);
 alb=mix(alb,vec3(.6,.27,.1),smoothstep(.62,.8,n3(q*2.3+9.))*.55);
 alb*=.75+.5*step(.5,n3(q*42.))*.4;
 float sp=pow(max(dot(reflect(rd,n),K),0.),60.);
 if(m>2.5&&m<3.5)alb=vec3(1.,.25,.03);
 if(m>3.5)alb=m>4.5?vec3(.8,.78,.72):vec3(.02,.022,.03);
 vec3 col=alb*(dif*sh*vec3(1.,.92,.8)*2.6+mix(mix(vec3(.08,.12,.34),vec3(.62,.6,.66),L),mix(vec3(.4,.44,.56),vec3(.95,.94,.92),L),n.y*.5+.5)*.72)*ao;
 col+=vec3(.25,.45,1.3)*pow(max(dot(n,F),0.),1.5)*mix(.6,.22,L)*ao*(.35+fr);
 if(m>3.5)col+=sp*(m>4.5?.5:1.6);
 if(m>1.5&&m<2.5)col=vec3(.25,1.1,1.5)*(.55+.9*max(dot(n,v),0.))+sp; // robot eyes are always on
 col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
 col=pow(clamp(col,0.,1.),vec3(.4545));
 gl_FragColor=vec4(col*al,al);}
