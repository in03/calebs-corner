// The helmet as a real 3D shape, for spinning. It only exists while it's turning: at rest helmet.ts draws the picture,
// and this lines up with it closely enough that you can't see the swap. scripts/helmet3d makes the shape and its paint from the drawing.
import shape from './shaders/shape.glsl?raw';
import vert from './shaders/helmet3d.vert?raw';
import shellFrag from './shaders/helmet3d.frag?raw';
import glassFrag from './shaders/glass3d.frag?raw';
import { clamp, ease } from './gl';
import type { Program } from './helmet';

type Part = [name: string, around: number, out: number, tile: number[], rows: number[]];
type V = [number, number, number];
const TAU = Math.PI * 2, NAMES = ['p', 'n', 'd', 't'], SIZE = [3, 3, 2, 2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Every part is a grid that wraps round on itself, so the file only holds points. The triangles and the way each bit faces come from the grid
function unpack(bin: ArrayBuffer) {
  const size = new DataView(bin).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, size))) as { light: number[][]; parts: Part[] };
  const raw = new Int16Array(bin, 4 + size), data: number[] = [], index: number[] = []; let from = 0, glass = 0;
  for (const [name, nu, out, [tx, ty, tw, th], rows] of head.parts) {
    const nv = rows.length, first = data.length / 10, at = (v: number, u: number) => from + (v * nu + ((u + nu) % nu)) * 5;
    const gap = (a: number, b: number): V => [raw[b] - raw[a], raw[b + 1] - raw[a + 1], raw[b + 2] - raw[a + 2]];
    if (name === 'glass') glass = index.length;
    for (let v = 0; v < nv; v++) for (let u = 0; u <= nu; u++) {
      const i = at(v, u), n = cross(gap(at(v, u - 1), at(v, u + 1)), gap(at(Math.max(v - 1, 0), u), at(Math.min(v + 1, nv - 1), u))), k = out / (Math.hypot(...n) || 1);
      data.push(raw[i] / 64, raw[i + 1] / 64, raw[i + 2] / 64, n[0] * k, n[1] * k, n[2] * k, raw[i + 3] / 64, raw[i + 4] / 64, tx + (u / nu) * tw, ty + rows[v] * th);
      if (v && u) { const c = first + v * (nu + 1) + u, b = c - nu - 1; index.push(b - 1, b, c, b - 1, c, c - 1); }
    }
    from += nv * nu * 5;
  }
  return { data: new Float32Array(data), index: new Uint16Array(index), glass, light: head.light.flat() };
}

// The spot on the glass that bounces the sun straight at us. The same search as visor.vert, for a visor that's turned
const A = 380.6432, B = 359.0781, X: V = [0.7711, -0.0584, -0.634], F: V = [0.6311, -0.0619, 0.7732], G: V = [0.0844, 0.9964, 0.0109], SUN: V = [0.5636, 0.6361, 0.5269];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (x: number, f: number, g: number): V => [0, 1, 2].map((i) => X[i] * x + F[i] * f + G[i] * g) as V;
const facing = (l: V): V => {
  const f = Math.atan2(l[2], l[1]), v = f + 0.2, h = 0.72 * Math.exp(-(v * v) / 0.64 - (l[0] * l[0]) / 0.7225), n = unit(mix(l[0] / A, l[1] / B, l[2] / B));
  const b = mix(l[0] / 0.7225, (-Math.sin(f) * v) / 0.64, (Math.cos(f) * v) / 0.64); return unit([n[0] + h * b[0], n[1] + h * b[1], n[2] + h * b[2]]);
};
const PIVOT = [-22, -20];
function sunspot(c: number, s: number) {
  const h0 = unit([SUN[0], SUN[1], SUN[2] + 1]), h: V = [h0[0] * c - h0[2] * s, h0[1], h0[2] * c + h0[0] * s]; let m = h, l = h;
  for (let i = 0; i < 14; i++) { l = unit([dot(m, X) * A, dot(m, F) * B, dot(m, G) * B]); const f = facing(l); m = unit([m[0] + (h[0] - f[0]) / 2, m[1] + (h[1] - f[1]) / 2, m[2] + (h[2] - f[2]) / 2]); }
  const o = mix(l[0] * A, l[1] * B, l[2] * B), x = o[0] - PIVOT[0], z = o[2] - PIVOT[1];
  return [471.9955 + x * c + z * s + PIVOT[0], 448.0731 - o[1]];
}

/** Gets the 3D helmet ready on a canvas that helmet.ts has already set up. Returns a function that draws it, turned by so many radians. */
export async function turntable(g: WebGLRenderingContext, program: Program) {
  const picture = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), no); i.onerror = no; i.src = src; });
  const [bin, ...pictures] = await Promise.all([
    fetch('/media/helmet-3d.bin').then((r) => { if (!r.ok) throw new Error('no model'); return r.arrayBuffer(); }),
    picture('/media/helmet-paint.webp'), picture('/media/helmet-seen.webp'),
  ]);
  const shell = await program(g, shellFrag, shape + vert, NAMES), glass = shell && (await program(g, shape + glassFrag, shape + vert, NAMES));
  if (!shell || !glass) return null;
  const { data, index, glass: split, light } = unpack(bin), points = g.createBuffer(), order = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, points); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, order); g.bufferData(g.ELEMENT_ARRAY_BUFFER, index, g.STATIC_DRAW);
  for (const [i, p] of pictures.entries()) {
    g.activeTexture(g.TEXTURE3 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, p);
    for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR);
    for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
  }
  const at = (pr: WebGLProgram) => (n: string) => g.getUniformLocation(pr, n), s = at(shell), v = at(glass);
  g.useProgram(shell); g.uniform1i(s('S'), 0); g.uniform1i(s('P'), 3); g.uniform1i(s('O'), 4); g.uniform3fv(s('L'), light);
  g.useProgram(glass); g.uniform1i(v('K'), 2);
  const [sY, sN, vY, vN, vAt, vR] = [s('Y'), s('N'), v('Y'), v('N'), v('at0'), v('R')];
  return (yaw: number) => {
    const c = Math.cos(yaw), k = Math.sin(yaw), off = Math.abs(yaw - TAU * Math.round(yaw / TAU)), near = 1 - ease(clamp((off - 0.02) / 0.9));
    g.enable(g.DEPTH_TEST); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.bindBuffer(g.ARRAY_BUFFER, points); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, order);
    for (let i = 0, o = 0; i < 4; o += SIZE[i++] * 4) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, SIZE[i], g.FLOAT, false, 40, o); }
    g.useProgram(shell); g.uniform2f(sY, c, k); g.uniform1f(sN, near); g.drawElements(g.TRIANGLES, split, g.UNSIGNED_SHORT, 0);
    g.useProgram(glass); g.uniform2f(vY, c, k); g.uniform1f(vN, near); g.uniform2fv(vAt, sunspot(c, k)); g.uniform2f(vR, g.drawingBufferWidth, g.drawingBufferHeight);
    g.drawElements(g.TRIANGLES, index.length - split, g.UNSIGNED_SHORT, split * 2);
    g.disable(g.DEPTH_TEST); for (let i = 1; i < 4; i++) g.disableVertexAttribArray(i);
  };
}
