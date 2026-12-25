// Caleb's helmet: three cut-outs in one picture (helmet with the visor off, visor shut, visor up) and a
// strip of triangles that swings from one visor to the other about the ear. All points are in picture pixels.
type P = [number, number];
export const W = 933, H = 994;
const SHEET = [1583, 994], SHUT = [933 - 242, 0 - 205], UP = [933 - 200, 565 - 34]; // where the visors sit in the sheet
const pts = (s: string) => s.split(' ').map((p) => p.split(',').map(Number) as P);
// Four edges, left to right: top of the frame, top of the glass, bottom of the glass, bottom of the frame
const shut = [
  '302,338 316,328 345,308 400,274 500,236 600,218 700,219 770,245 815,290 832,338 839,385 841,405 841,425',
  '303,352 325,352 350,324 400,291 500,251 600,233 700,234 770,261 810,300 831,345 839,385 841,405 841,425',
  '302,490 312,500 340,576 400,645 500,711 600,733 700,722 765,680 805,600 830,515 839,465 841,445 841,425',
  '302,505 306,545 332,598 388,665 492,735 600,766 700,757 768,705 800,622 832,515 841,465 841,445 841,425',
].map(pts);
const up = [
  '258,214 274,172 301,134 349,92 429,55 510,39 591,43 702,92 793,180 828,248 851,318 838,366 796,402',
  '266,226 279,203 304,170 350,123 430,76 510,56 590,61 700,104 788,188 822,256 845,322 832,362 796,402',
  '296,330 313,291 345,281 400,255 500,216 580,198 680,194 750,208 800,240 822,278 830,330 815,366 796,402',
  '262,378 300,341 345,311 400,283 500,243 600,224 680,224 750,240 788,264 800,298 799,345 797,375 796,402',
].map(pts);
const plate: P[][] = [[[246, 336], [306, 336], [300, 503], [238, 480]], [[204, 272], [246, 214], [304, 322], [252, 358]]];
const EAR: P = [150, 385], FAR: P = [800, 440], F: P = [0.57, 0.12], G: P = [0.05, -0.98]; // hinge ends, and "forwards" and "up" as the camera sees them

const curve = (c: P[], t: number): P => {
  const n = c.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, at = (k: number) => c[Math.max(0, Math.min(n, k))];
  return [0, 1].map((d) => {
    const [a, b, e, g] = [at(i - 1)[d], at(i)[d], at(i + 1)[d], at(i + 2)[d]];
    return b + 0.5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - g + f * (3 * (b - e) + g - a)));
  }) as P;
};
const D = F[0] * G[1] - F[1] * G[0];
const polar = (p: P, c: P): P => { // picture point to radius and angle about the hinge
  const x = p[0] - c[0], y = p[1] - c[1], a = (x * G[1] - y * G[0]) / D, b = (y * F[0] - x * F[1]) / D;
  return [Math.hypot(a, b), Math.atan2(b, a)];
};
const flat = ([r, q]: P, c: P): P => [c[0] + r * (F[0] * Math.cos(q) + G[0] * Math.sin(q)), c[1] + r * (F[1] * Math.cos(q) + G[1] * Math.sin(q))];
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// each corner: hinge x y, shut radius and angle, raised radius and angle, shut x y, raised x y, edge softness
function build() {
  const v: number[] = [], tri: number[] = [];
  const corner = (c: P, a: P, b: P, e: number) => { v.push(...c, ...a, ...b, ...flat(a, c), ...flat(b, c), e); return v.length / 11 - 1; };
  const grid = (cols: number, rows: number, at: (i: number, j: number) => number) => {
    const id = Array.from({ length: cols + 1 }, (_, i) => Array.from({ length: rows + 1 }, (_, j) => at(i, j)));
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const [a, b, c, d] = [id[i][j], id[i + 1][j], id[i][j + 1], id[i + 1][j + 1]]; tri.push(a, b, c, b, d, c); }
  };
  const N = 72, M = 14;
  grid(N, M, (i, j) => {
    const u = i / N, a = shut.map((c) => curve(c, u)), b = up.map((c) => curve(c, u));
    const c = mix(EAR, FAR, Math.max(0, Math.min(1, ((a[0][0] + a[3][0]) / 2 - 300) / 540)));
    const row = (s: P[]) => { const p = s.map((q) => polar(q, c)); return j < 2 ? mix(p[0], p[1], j / 2) : j > M - 2 ? mix(p[2], p[3], (j - M + 2) / 2) : mix(p[1], p[2], (j - 2) / (M - 4)); };
    return corner(c, row(a), row(b), j === 0 || j === M ? 0 : 1);
  });
  grid(4, 8, (i, j) => {
    const at = (q: P[]) => polar(mix(mix(q[0], q[1], i / 4), mix(q[3], q[2], i / 4), j / 8), EAR);
    return corner(EAR, at(plate[0]), at(plate[1]), i === 0 || i === 4 || j === 0 || j === 8 ? 0 : 1);
  });
  return { v: new Float32Array(v), tri: new Uint16Array(tri) };
}

const VS = `attribute vec2 c,a,b,p,q;attribute float e;uniform float T;varying vec2 A,B;varying float E;
void main(){vec2 h=mix(a,b,T);vec2 s=c+h.x*(vec2(${F})*cos(h.y)+vec2(${G})*sin(h.y));
A=p;B=q;E=e;if(e>1.5){s=p;}gl_Position=vec4(s.x/${W}.*2.-1.,1.-s.y/${H}.*2.,0.,1.);}`;
const FS = `precision highp float;varying vec2 A,B;varying float E;uniform float T;uniform vec2 N;uniform sampler2D S;
// how much of an eyebrow's lift reaches this point: all of it on the brow, none by the eyelid, the padding or the other eye
float near(vec2 d,vec2 w){return smoothstep(-w.x-45.,-w.x,d.x)*smoothstep(w.y+32.,w.y,d.x)*smoothstep(-84.,-22.,d.y)*smoothstep(43.,8.,d.y);}
vec4 at(vec2 p){return texture2D(S,p/vec2(${SHEET}.));}
void main(){
 if(E>1.5){vec2 m=A;if(E<2.5)m.y+=18.*(N.x*near(A-vec2(531.,336.),vec2(68.,62.))+N.y*near(A-vec2(700.,356.),vec2(30.,34.)));vec4 c=at(m);if(E>2.5){vec2 d=(A-vec2(173.,384.))/vec2(78.,110.);c*=smoothstep(1.02,.99,length(d));}gl_FragColor=c;return;}
 vec4 k=at(A+vec2(${SHUT}.)),o=at(B+vec2(${UP}.));float w=1.-smoothstep(.3,.95,T);
 vec4 c=mix(o*(1.-w),o*(1.-w*k.a),smoothstep(.02,.2,T))+k*w; // where the shut picture runs out round the far side, use the raised one
 gl_FragColor=c*smoothstep(0.,.35,E);}`.replace(/(-?\d+),(-?\d+)\.\)/g, '$1.,$2.)');

export function helmet(canvas: HTMLCanvasElement, sheet: TexImageSource) {
  const g = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: true }), pr = g?.createProgram();
  if (!g || !pr) return null;
  for (const [type, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) {
    const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s);
  }
  g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
  g.useProgram(pr);
  const { v, tri } = build(), first = v.length / 11, n = tri.length;
  const quad = (e: number) => [[0, 0], [W - 12, 0], [0, H], [W - 12, H]].flatMap(([x, y]) => [0, 0, 0, 0, 0, 0, x, y, 0, 0, e]);
  const all = new Float32Array([...v, ...quad(2), ...quad(3)]), idx = new Uint16Array([...tri, ...[0, 4].flatMap((k) => [0, 1, 2, 1, 3, 2].map((i) => first + k + i))]);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, all, g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW);
  ['c', 'a', 'b', 'p', 'q', 'e'].forEach((name, i) => { const l = g.getAttribLocation(pr, name); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, i < 5 ? 2 : 1, g.FLOAT, false, 44, i * 8); });
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, sheet);
  for (const [k, w] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, w);
  const T = g.getUniformLocation(pr, 'T'), N = g.getUniformLocation(pr, 'N');
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  return (t: number, left = 0, right = 0) => { // visor: 0 shut, 1 up. Eyebrows: 0 where they were, 1 raised
    const s = Math.min(devicePixelRatio || 1, 2, W / (canvas.clientWidth || W)), w = Math.round(canvas.clientWidth * s), h = Math.round((w * H) / W);
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform1f(T, t); g.uniform2f(N, left, right);
    const part = (from: number, count: number) => g.drawElements(g.TRIANGLES, count, g.UNSIGNED_SHORT, from * 2);
    part(n, 6); part(0, n); part(n + 6, 6); // helmet, visor, then the ear cap over the hinge
  };
}
