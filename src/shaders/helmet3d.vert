// Turns the 3D helmet. p: where a point is, measured from the visor's hinge. d: a nudge that lines it up with the drawing
attribute vec3 p,n;attribute vec2 d,t;uniform vec2 Y;uniform float N; // Y: how far it's turned, as cos and sin. N: 1 facing its usual way, 0 turned away
varying vec3 m,l;varying vec2 uv,pic;
void main(){
 vec3 q=X*p.x+F*p.y+G*p.z,k=X*n.x+F*n.y+G*n.z;
 pic=(vec2(C.x+q.x,C.y-q.y)+d)/vec2(921.,994.);uv=t;
 q.xz-=PIVOT;m=vec3(k.x*Y.x+k.z*Y.y,k.y,k.z*Y.x-k.x*Y.y);q=vec3(q.x*Y.x+q.z*Y.y,q.y,q.z*Y.x-q.x*Y.y);q.xz+=PIVOT;
 l=vec3(p.x>250.?250.+(p.x-250.)/.72:p.x,p.yz)/vec3(A,B,B); // the glass is squeezed in a little on his left. This undoes it
 q.xy+=vec2(d.x,-d.y)*N;
 gl_Position=vec4((C.x+q.x)/466.5-1.,1.-(C.y-q.y)/497.,-q.z/900.,1.);}
