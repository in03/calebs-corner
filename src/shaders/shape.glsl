precision highp float;
// The shape of the visor's glass, shared by visor.vert and visor.frag. T: 0 shut, 1 up. M: how far the helmet is tipped over
uniform float T,M;
const vec2 C=vec2(471.9955,448.0731);const float A=380.6432,B=359.0781,LIFT=1.7938;
const vec3 X=vec3(0.7711,-0.0584,-0.6340),F=vec3(0.6311,-0.0619,0.7732),G=vec3(0.0844,0.9964,0.0109),SUN=vec3(.5636,.6361,.5269);
// The ellipsoid is perfectly round about its hinge, so on its own it could spin all day and the reflection would never
// move. Real visors stick out most in the middle and flatten off towards the edges, so this leans the glass the way a
// bulge there would. The bulge belongs to the visor, so it goes up with it and drags the reflection along.
const float PUFF=.36,MID=-.2,TALL=.8,WIDE=.85;
vec3 facing(vec3 l){
 float f=atan(l.z,l.y),v=f-T*LIFT-MID;v=mod(v+3.14159,6.28318)-3.14159;
 float h=2.*PUFF*exp(-v*v/(TALL*TALL)-l.x*l.x/(WIDE*WIDE));
 return normalize(normalize(X*l.x/A+F*l.y/B+G*l.z/B)+h*(X*l.x/(WIDE*WIDE)+(G*cos(f)-F*sin(f))*v/(TALL*TALL)));}
// The sky stays put while the helmet rolls in, so from the helmet's side it's the sky that turns
mat3 sky(){float c=cos(M),s=sin(M);return mat3(c,-s,0.,s,c,0.,0.,0.,1.);}
const vec2 PIVOT=vec2(-22.,-20.); // the upright line the whole helmet turns about, across and forwards from the hinge
