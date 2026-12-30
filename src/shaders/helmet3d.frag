precision highp float;
// The shell. Its paint has had the drawing's light taken out, and this puts it back, so the light stays still while the
// helmet turns. As it comes round to its usual pose it fades into the drawing itself, which is why the swap back doesn't show.
varying vec3 m,l;varying vec2 uv,pic;uniform sampler2D S,P,O;uniform float N;uniform vec3 L[9]; // S: the drawing. P: the paint. O: which bits the drawing can see
void main(){
 vec3 n=normalize(m);n.z=max(n.z,0.);vec4 a=texture2D(P,uv);
 vec3 c=L[0]+L[1]*n.x+L[2]*n.y+L[3]*n.z+L[4]*n.x*n.y+L[5]*n.y*n.z+L[6]*n.x*n.z+L[7]*(n.x*n.x-n.y*n.y)+L[8]*(3.*n.z*n.z-1.);
 c=max(c,.1)*a.rgb*1.3;c+=.1*pow(max(dot(n,normalize(vec3(-.4,.5,.9))),0.),24.)*a.g;
 vec4 d=texture2D(S,pic); // see-through past the edge of the drawing, so the paint has to cover there
 gl_FragColor=vec4(mix(c,d.rgb/max(d.a,.01),max(texture2D(O,uv).r,smoothstep(.95,1.,N))*N*smoothstep(.6,1.,d.a)),1.);}
