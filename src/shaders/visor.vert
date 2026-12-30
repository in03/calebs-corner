attribute vec2 p;varying vec2 at0; // at0: where on the picture the sun shows up
// The one spot on the glass that bounces the sun straight at us. Guess, see how far off the glass is facing, and nudge
void main(){
 vec3 h=normalize(SUN*sky()+vec3(0.,0.,1.)),m=h,l;
 for(int i=0;i<14;i++){l=normalize(vec3(dot(m,X)*A,dot(m,F)*B,dot(m,G)*B));m=normalize(m+.5*(h-facing(l)));}
 vec3 o=X*l.x*A+F*l.y*B+G*l.z*B;at0=vec2(C.x+o.x,C.y-o.y);
 gl_Position=vec4(p,0.,1.);}
