// The visor on the turning helmet: the same mirror as visor.frag, always shut, with the sky left where it is
varying vec3 m,l;varying vec2 uv,pic;uniform samplerCube K;uniform vec2 Y,at0;uniform vec2 R; // at0: where the sun shows up, in the drawing's pixels
vec3 turn(vec3 v){return vec3(v.x*Y.x+v.z*Y.y,v.y,v.z*Y.x-v.x*Y.y);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*933./R.x;vec3 e=normalize(l);
 vec3 n=turn(normalize(X*e.x/A+F*e.y/B+G*e.z/B)),r=reflect(vec3(0.,0.,-1.),turn(facing(e)));
 vec3 deep=textureCube(K,r,-.8).rgb;deep*=deep*3.;
 float s=acos(clamp(dot(r,SUN),-1.,1.)),away=1.-clamp(n.z,0.,1.);vec2 q=mat2(.94,.34,-.34,.94)*vec2(p.x-at0.x,at0.y-p.y)/285.;
 vec3 sun=vec3(7.,6.4,5.4)*smoothstep(.1,.075,s)+vec3(1.5,1.15,.75)*exp(-s*7.)+vec3(.5,.32,.16)*exp(-s*2.1)+vec3(1.6,1.35,1.)*(exp(-abs(q.x)*70.-abs(q.y)*5.)+exp(-abs(q.y)*70.-abs(q.x)*5.));
 vec3 gold=mix(vec3(1.,.7,.31),vec3(1.,.9,.72),pow(away,4.)),c=(deep+sun)*mix(gold,vec3(1.),.42)*(.8+.2*pow(away,3.));
 c+=gold*gold*(.05+.2*smoothstep(.75,-.35,n.x+n.y*.35)+.1*pow(away,1.5)+.55*exp(-pow((away-.5)*7.5,2.))*smoothstep(.3,.85,n.x)*smoothstep(.75,.2,abs(n.y+.05))+.5*exp(-pow((away-.17)*16.,2.))*smoothstep(-.3,-.5,n.x)*smoothstep(.55,.1,abs(n.y-.05)));
 c=1.-exp(-c*1.25);c+=vec3(.3,.34,.36)*pow(away,4.);
 float top=smoothstep(-.1,.4,e.z),edge=(.943-uv.y)*380.;
 c*=mix(.55,.22,top)+mix(.45,.78,top)*smoothstep(-1.,mix(9.,20.,top),edge);
 gl_FragColor=vec4(c,1.);}
