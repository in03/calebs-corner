precision highp float;
// Caleb's helmet. The helmet and face are a picture, but the visor is a real shape: a slice of an ellipsoid that turns
// about the line between his ears. It was fitted to the visor in the original picture, to within a couple of pixels.
// Every pixel works out where it hits that shape, then looks through it, bounces off it, or finds the rim.
uniform vec2 R;uniform float T;uniform vec2 N,M;uniform sampler2D S; // T: 0 shut, 1 up. N: eyebrows. M: where the pointer is
const vec2 C=vec2(471.9955,448.0731);const float A=380.6432,B=359.0781;
const vec3 X=vec3(0.7711,-0.0584,-0.6340),F=vec3(0.6311,-0.0619,0.7732),G=vec3(0.0844,0.9964,0.0109);
const float SM=0.9183,Q0=0.2556,QT=0.4476,QB=1.0999,E1=4.1865,E2=3.3792,LIFT=1.36,RIM=21.;
vec4 at(vec2 p){return texture2D(S,p/vec2(1583.,994.));}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*p.y*13.);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float near(vec2 d,vec2 w){return smoothstep(-w.x-45.,-w.x,d.x)*smoothstep(w.y+32.,w.y,d.x)*smoothstep(-84.,-22.,d.y)*smoothstep(43.,8.,d.y);}
vec4 head(vec2 p){vec2 m=p;m.y+=18.*(N.x*near(p-vec2(531.,336.),vec2(68.,62.))+N.y*near(p-vec2(700.,356.),vec2(30.,34.)));return m.x>918.?vec4(0.):at(m);}
// where a straight line into the picture first meets the visor's shape. xyz: hinge-ways, forwards, up, each -1 to 1. w: depth
float hit(vec2 p,out vec3 l,out float z){
 vec3 o=vec3(p.x-C.x,C.y-p.y,0.);
 vec3 a=vec3(dot(o,X)/A,dot(o,F)/B,dot(o,G)/B),d=vec3(X.z/A,F.z/B,G.z/B);
 float q=dot(d,d),b=dot(a,d),c=dot(a,a)-1.,k=b*b-q*c;
 z=(-b+sqrt(max(k,0.)))/q;l=a+d*z;return k/(q*q*B*2.);} // roughly how many pixels in from its outline

float shapeOf(float s){return pow(max(1.-pow(min(abs(s)/SM,1.),E1),0.),1./E2);}
// how far inside the glass a point on that shape is, in picture pixels. Negative is the rim, then nothing
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float inside(vec3 l,float turn){
 float q=atan(l.z,l.y)-turn;q=mod(q+3.14159,6.28318)-3.14159;
 float s=abs(l.x),c=smin(s,SM*.965,.09),r=B*max(sqrt(1.-c*c),.4),e=shapeOf(c),k=(shapeOf(c+.01)-shapeOf(c-.01))/.02;
 float t=(Q0+QT*e-q)*r/sqrt(1.+pow(QT*k*r/A,2.)),b=(q-Q0+QB*e)*r/sqrt(1.+pow(QB*k*r/A,2.));
 return smin(smin(t,b,14.),(SM-s)*A*sqrt(1.+s*s/max(1.-s*s,.05)),34.);} // the last part squares off the ends
float win(vec2 p,vec2 c,vec2 s,float f){vec2 d=abs(p-c)-s;return smoothstep(f,-f,max(d.x,d.y));}
// the room it reflects: a big window, a strip light either side, and a floor
vec3 room(vec3 d){
 d.xz=mat2(cos(M.x),sin(M.x),-sin(M.x),cos(M.x))*d.xz;d.yz=mat2(cos(M.y),sin(M.y),-sin(M.y),cos(M.y))*d.yz;
 vec2 p=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)));float up=smoothstep(1.3,.75,abs(p.y));
 // dark walls, a warm floor, a lighter ceiling and a doorway straight ahead
 vec3 c=vec3(.055,.045,.04)+vec3(.2,.17,.13)*smoothstep(.25,1.3,p.y)+vec3(.34,.25,.15)*smoothstep(-.22,-.95,p.y);
 c+=vec3(.12,.09,.06)*exp(-pow((p.y+.24)*9.,2.));
 c*=1.-.6*win(p,vec2(-.06,-.04),vec2(.1,.2),.05);
 c+=vec3(.05,.045,.04)*win(p,vec2(-.42,.06),vec2(.1,.34),.09);
 vec2 w=p-vec2(.66,.62);w.x+=w.y*.2;
 float f=win(w,vec2(0.),vec2(.34,.36),.03)*(1.-.75*win(w,vec2(.02,0.),vec2(.011,.5),.012))*(1.-.75*win(w,vec2(0.,.03),vec2(.5,.011),.012));
 c+=vec3(4.6,4.2,3.6)*f*(.7+.3*smoothstep(-.4,.4,w.y))+vec3(.62,.5,.36)*exp(-dot(w,w)*2.6);
 c+=up*(vec3(1.9,2.05,2.)*win(p,vec2(1.52,.3),vec2(.12,.7),.1)+vec3(.3,.3,.28)*exp(-pow((p.x-1.52)*2.6,2.)));
 c+=up*(vec3(3.6,2.5,1.3)*win(p,vec2(-1.02,.08),vec2(.1,.5),.14)+vec3(.45,.3,.16)*exp(-pow((p.x+1.02)*3.,2.)));
 return c;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*933./R.x;float px=933./R.x;
 float turn=T*LIFT;
 vec4 o=head(p);
 vec3 l,l2;float z,z2;
 float k2=hit(p+vec2(-9.,-16.),l2,z2),near2=inside(l2,turn)+RIM;
 float shade=smoothstep(0.,40.,k2)*smoothstep(-26.,14.,near2);
 o.rgb*=1.-.42*shade;
 float k=hit(p,l,z),edge=smoothstep(0.,1.6*px,k),d=inside(l,turn);
 // the bracket that joins it to the ear, straight from the picture and carried round on the same shape
 float ct=cos(turn),st=sin(turn);vec3 b0=vec3(l.x,l.y*ct+l.z*st,l.z*ct-l.y*st),w0=X*b0.x*A+F*b0.y*B+G*b0.z*B;vec2 p0=vec2(C.x+w0.x,C.y-w0.y);
 if(k>0.&&w0.z>0.){float m=smoothstep(0.,3.,p0.x-mix(246.,238.,(p0.y-336.)/150.))*smoothstep(0.,3.,318.-p0.x)*smoothstep(0.,3.,p0.y-336.)*smoothstep(0.,3.,mix(480.,503.,(p0.x-238.)/62.)-p0.y);
  vec4 c=at(p0+vec2(691.,-205.))*m;o=o*(1.-c.a)+c;}
 if(k>0.&&d>-RIM-3.){
  vec3 n=normalize(X*l.x/A+F*l.y/B+G*l.z/B);
  vec2 loc=vec2(l.x*3.,atan(l.z,l.y)-turn);
  vec3 lx,ly;float zx,e1=.75;hit(p+vec2(e1,0.),lx,zx);hit(p-vec2(0.,e1),ly,zx);vec2 gd=vec2(inside(lx,turn)-d,inside(ly,turn)-d)/e1;float fw=max(length(gd),.05);
  float glass=smoothstep(-.8*px,.8*px,d),body=smoothstep(-RIM-.8*px,-RIM+.8*px,d)*edge;
  // glass
  vec3 g=normalize(n+.02*vec3(sin(loc.x*2.1+loc.y*3.),cos(loc.y*2.7-loc.x),0.));
  vec3 r=reflect(vec3(0.,0.,-1.),g);
  float fr=.62+.38*pow(1.-clamp(g.z,0.,1.),3.);
  vec3 gold=mix(vec3(1.,.7,.31),vec3(1.,.9,.72),pow(1.-clamp(g.z,0.,1.),4.));
  float worn=.93+.07*n2(loc*vec2(9.,60.))+.05*n2(loc*vec2(70.,6.));
  vec3 c=room(r)*gold*fr*worn+vec3(.03,.017,.005);
  c*=.45+.55*smoothstep(-2.,26.,d); // the rim shades its edge
  c=1.-exp(-c*1.25);
  vec3 through=o.rgb*vec3(.74,.5,.2)*(1.-fr)*.95;
  vec3 col=c+through;
  // rim: a rounded strip of the same worn white plastic as the helmet
  float t=clamp(-d/RIM,0.,1.);gd/=fw;
  vec3 m=normalize(n+vec3(gd.x,gd.y,0.)*(1.-2.*t)*1.1*vec3(1.,1.,1.));
  float key=max(dot(m,normalize(vec3(-.55,.6,.6))),0.),cool=max(dot(m,normalize(vec3(.9,-.1,.35))),0.);
  vec3 rim=vec3(.86,.83,.78)*(.24+.86*key*vec3(1.,.93,.82)+.34*cool*vec3(.78,.95,1.05));
  rim*=.95+.07*n2(loc*vec2(7.,9.));
  rim*=mix(.35,1.,smoothstep(0.,.16,t))*mix(.55,1.,smoothstep(1.,.86,t));
  col=mix(rim,col,glass);
  o=mix(o,vec4(col,1.),body);
 }
 {vec2 e=(p-vec2(173.,384.))/vec2(78.,110.);vec4 c=at(p)*smoothstep(1.02,.99,length(e));o=o*(1.-c.a)+c;}
 gl_FragColor=o;}
