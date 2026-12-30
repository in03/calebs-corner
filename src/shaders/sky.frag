precision highp float;
// The deep space his visor reflects: stars and the Milky Way. It's painted once, onto the inside of a box around him,
// so the visor only has to look things up in it. Every direction gets the same amount of sky, so nothing stretches as it turns.
uniform mat3 D;uniform float Z; // D: which way this side of the box faces. Z: its size
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 o=vec2(0,1);
 return mix(mix(mix(h3(i),h3(i+o.yxx),f.x),mix(h3(i+o.xyx),h3(i+o.yyx),f.x),f.y),mix(mix(h3(i+o.xxy),h3(i+o.yxy),f.x),mix(h3(i+o.xyy),h3(i+1.),f.x),f.y),f.z);}
float fbm(vec3 p){p+=20.;float a=n3(p)*.5;p=p.yzx*2.03+3.1;a+=n3(p)*.25;p=p.yzx*2.01+1.7;a+=n3(p)*.125;p=p.yzx*2.02+5.3;return a+n3(p)*.0625;}
// a star or nothing in each square of a grid. They never touch the sides, so they never get cut off where two sides of the box meet
float stars(vec2 a,float size,float few,float side){
 vec2 g=a*size,i=floor(g),f=fract(g)-.5;vec3 k=vec3(i+60.,side);vec2 o=vec2(h3(k+3.),h3(k+11.))-.5;
 return smoothstep(few,1.,h3(k+27.))*smoothstep(.13,.02,length(f-o*.72));}
void main(){
 vec2 u=gl_FragCoord.xy/Z*2.-1.,a=atan(u)*1.27324;vec3 d=normalize(D*vec3(u,1.));float side=dot(D[2],vec3(1.,2.,3.))*7.+40.;
 float cut=dot(d,vec3(.51,.36,-.781))+.07*sin(d.y*3.+d.x*2.),band=exp(-cut*cut*20.);
 vec3 c=vec3(.012,.012,.02)+band*(vec3(1.25,.98,.8)*pow(fbm(d*2.1+4.)*1.35,2.4)+vec3(.42,.2,.4)*pow(fbm(d*1.4+9.)*1.3,2.)+vec3(.14,.11,.1));
 c*=1.-.8*band*smoothstep(.42,.62,fbm(d*2.8+30.))*smoothstep(.24,.0,abs(cut)); // dust lanes
 c+=vec3(1.,.95,.86)*stars(a,11.,.83,side)*4.+vec3(.8,.88,1.)*stars(a,20.,.73,side+90.)*(1.6+2.*band);
 gl_FragColor=vec4(sqrt(c/3.),1.);} // squashed to fit. visor.frag undoes it
