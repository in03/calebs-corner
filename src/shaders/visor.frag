precision highp float;
// Caleb's helmet. The helmet and face are a picture, but the visor is a real shape: a slice of an ellipsoid that turns
// about the line between his ears, fitted to the one in the original picture. It slides up inside the shell, so it only
// ever shows through the window, or in front of its right side, where the glass bulges out past the frame. Its lower edge is shaped to match the top of that window once it's all the way up.
// Every pixel works out where it hits that shape, then looks through it, bounces off it, or finds the rim.
uniform vec2 R;uniform float T;uniform vec2 N,M;uniform sampler2D S,I;uniform samplerCube K; // S: the helmet. I: how far inside the part of the picture it can cover. K: the sky, from sky.frag
 // T: 0 shut, 1 up. N: eyebrows. M: how far round the sky has turned
const vec2 C=vec2(471.9955,448.0731);const float A=380.6432,B=359.0781;
const vec3 X=vec3(0.7711,-0.0584,-0.6340),F=vec3(0.6311,-0.0619,0.7732),G=vec3(0.0844,0.9964,0.0109);
const float LIFT=1.7938,RIM=15.;
vec4 at(vec2 p){return texture2D(S,p/vec2(921.,994.));}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*p.y*13.);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float near(vec2 d,vec2 w){return smoothstep(-w.x-45.,-w.x,d.x)*smoothstep(w.y+32.,w.y,d.x)*smoothstep(-84.,-22.,d.y)*smoothstep(43.,8.,d.y);}
vec4 head(vec2 p){vec2 m=p;m.y+=18.*(N.x*near(p-vec2(531.,336.),vec2(68.,62.))+N.y*near(p-vec2(700.,356.),vec2(30.,34.)));return m.x>920.?vec4(0.):at(m);}
// where a straight line into the picture first meets the visor's shape. xyz: hinge-ways, forwards, up, each -1 to 1. w: depth
float hit(vec2 p,out vec3 l,out float z){
 vec3 o=vec3(p.x-C.x,C.y-p.y,0.);
 vec3 a=vec3(dot(o,X)/A,dot(o,F)/B,dot(o,G)/B),d=vec3(X.z/A,F.z/B,G.z/B);
 float q=dot(d,d),b=dot(a,d),c=dot(a,a)-1.,k=b*b-q*c;
 z=(-b+sqrt(max(k,0.)))/q;l=a+d*z;return k/(q*q*B*2.);} // roughly how many pixels in from its outline

// how far above the visor's lower edge a point on that shape is, in picture pixels. Below it is the rim, then nothing
float inside(vec3 l,float turn){
 float q=atan(l.z,l.y)-turn;q=mod(q+4.6,6.28318)-4.6;
 float c=clamp(l.x,-0.926,0.617),r=B*sqrt(1.-c*c),e=(((((((3.7787*c+4.6558)*c-0.3965)*c-2.1151)*c-0.2071)*c+0.1114)*c+0.0242)*c-1.0879),k=((((((26.4510*c+27.9345)*c-1.9826)*c-8.4602)*c-0.6213)*c+0.2229)*c+0.0242);
 float over=max(l.x-c,0.);e+=over*1.3;if(over>0.)k=1.3; // round the far side it climbs, up under the brow
 return (q-e)*r/sqrt(1.+pow(k*r/A,2.));}
const vec3 SUN=vec3(.5636,.6361,.5269);
// The sun, and a photographer's glint. The sun belongs to the sky, so it squashes near the edges like everything else.
// The glint happens in the camera, so it keeps its shape and just sits wherever the sun shows up in the visor.
vec3 sun(vec3 r,vec2 p,mat3 sky){
 vec3 to=SUN*sky,h=normalize(to+vec3(0.,0.,1.)),l=normalize(vec3(dot(h,X)*A,dot(h,F)*B,dot(h,G)*B)),o=X*l.x*A+F*l.y*B+G*l.z*B; // the one spot that bounces the sun straight at us
 float s=acos(clamp(dot(r,to),-1.,1.));vec2 e=mat2(.94,.34,-.34,.94)*vec2(p.x-C.x-o.x,C.y-p.y-o.y)/285.;
 return vec3(7.,6.4,5.4)*smoothstep(.1,.075,s)+vec3(1.5,1.15,.75)*exp(-s*7.)+vec3(.5,.32,.16)*exp(-s*2.1)
  +vec3(1.6,1.35,1.)*(exp(-abs(e.x)*70.-abs(e.y)*5.)+exp(-abs(e.y)*70.-abs(e.x)*5.));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*933./R.x;float px=933./R.x,turn=T*LIFT;
 vec4 o=head(p);
 float hole=(texture2D(I,p/vec2(920.,994.)).r*255.-128.)/3.; // positive inside the window
 vec3 l,l2,n=vec3(0.,0.,1.),r=n,deep=vec3(0.);float z,in1=0.;
 float a=cos(M.x),b=sin(M.x),c1=cos(M.y),s1=sin(M.y);mat3 sky=mat3(1.,0.,0.,0.,c1,s1,0.,-s1,c1)*mat3(a,0.,b,0.,1.,0.,-b,0.,a);
 // a true mirror: find the glass, see which way it faces, and look where that bounces to. The graphics chip compares
 // neighbouring pixels to decide how sharp the sky should be, so this goes a little way past the window on every side
 if(hole>-12.){in1=hit(p,l,z);n=normalize(X*l.x/A+F*l.y/B+G*l.z/B);r=reflect(vec3(0.,0.,-1.),n);deep=textureCube(K,sky*r,-.8).rgb;deep*=deep*3.;}
 if(hole>-2.*px&&p.x<920.){
  float open=smoothstep(-.7*px,.7*px,hole);
  // its shadow on whatever's just below it
  float k2=hit(p+vec2(-7.,-20.),l2,z);vec3 under=o.rgb*(1.-.5*smoothstep(4.,40.,k2)*smoothstep(-RIM-26.,-RIM+12.,inside(l2,turn)));
  float edge=smoothstep(0.,1.6*px,in1),d=inside(l,turn),e1=.75;
  vec3 col=under;float solid=0.;
  if(d>-RIM*4.){
   vec3 lx,ly;
   hit(p+vec2(e1,0.),lx,z);hit(p-vec2(0.,e1),ly,z);vec2 gd=vec2(inside(lx,turn)-d,inside(ly,turn)-d)/e1;float fw=max(length(gd),.05);gd/=fw;float flat1=min(fw,1.6);d/=flat1; // the rim keeps its width face on, and narrows as it turns away
   float w=min(.8*px*fw/flat1,3.),glass=smoothstep(-w,w,d),body=smoothstep(-RIM-w,-RIM+w,d)*edge*mix(smoothstep(3.,10.,in1),1.,glass);
   vec2 loc=vec2(l.x*3.,atan(l.z,l.y)-turn);
   float away=1.-clamp(n.z,0.,1.),fr=.8+.2*pow(away,3.);
   vec3 gold=mix(vec3(1.,.7,.31),vec3(1.,.9,.72),pow(away,4.));
   float worn=.93+.07*n2(loc*vec2(9.,60.))+.05*n2(loc*vec2(70.,6.));
   vec3 c=(deep+sun(r,p,sky))*mix(gold,vec3(1.),.42)*fr*worn;
   c+=gold*gold*(.05+.2*smoothstep(.75,-.35,n.x+n.y*.35)+.1*pow(away,1.5)+.55*exp(-pow((away-.5)*7.5,2.))*smoothstep(.3,.85,n.x)*smoothstep(.75,.2,abs(n.y+.05))+.5*exp(-pow((away-.17)*16.,2.))*smoothstep(-.3,-.5,n.x)*smoothstep(.55,.1,abs(n.y-.05))); // the coating itself, catching light off the helmet
   c=1.-exp(-c*1.25);
   c+=vec3(.3,.34,.36)*pow(away,4.); // a little light creeping round the outline
   vec3 face=c*(.4+.6*smoothstep(0.,16.,d));
   // rim: a rounded strip of the same worn white plastic as the helmet
   float t=clamp(-d/RIM,0.,1.);
   vec3 m=normalize(n+vec3(gd.x,gd.y,0.)*(1.-2.*t)*1.1);
   float key=max(dot(m,normalize(vec3(-.55,.6,.6))),0.),cool=max(dot(m,normalize(vec3(.9,-.1,.35))),0.);
   vec3 rim=vec3(.86,.83,.78)*(.24+.86*key*vec3(1.,.93,.82)+.34*cool*vec3(.78,.95,1.05))*(.95+.07*n2(loc*vec2(7.,9.)));
   rim*=mix(.35,1.,smoothstep(0.,.16,t))*mix(.55,1.,smoothstep(1.,.86,t));
   col=mix(under,mix(rim,face,glass),body);
   // it sits a little way back from the shell, so the shell shades it
   float top=smoothstep(520.,300.,p.y);
   col*=mix(1.,mix(.55,.22,top)+mix(.45,.78,top)*smoothstep(-1.,mix(9.,20.,top),hole),body);
   solid=body;
  }
  o=vec4(mix(o.rgb,col,open),mix(o.a,1.,solid*open));
 }
 gl_FragColor=o;}
