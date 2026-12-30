// A very small renderer for the Clackbox model: flat shading, printed-part edges, straight-on projection.
import { still, ease, burned, careful, linked } from './gl';

// colour (from the F1b viewer) and how far each part travels, in mm, when fully apart
const PARTS: Record<string, [string, number]> = {
  base: ['6f8fae', 0],
  clamp: ['5aa78a', 40], bb: ['cfd6da', 40], bb_bumps: ['f2c14e', 40], pico: ['1f8a70', 40], pico_pins: ['2b2b2f', 40],
  driver: ['2c63c7', 40], terminals: ['1e9bf0', 40], dac: ['4a4a52', 40], jst: ['f1f1ee', 40], cap: ['2e7d32', 40], usb: ['9aa0a6', 40],
  sol: ['b9bec6', 66], f_plate: ['f2f2f2', 66], f_tab: ['ffd54f', 66], f_sheaves: ['ff9800', 66], f_hw: ['c9ccd1', 66], f_line: ['00e5ff', 66],
  spk_mag: ['8d6e63', 84], spk_body: ['66bb6a', 84], spk_lip: ['4caf50', 84],
  retainer: ['9a82c4', 100], lid: ['e0b15a', 112],
  key_blue: ['2f86c9', 145], key_dark: ['55555c', 145], key_acc: ['4fae7b', 145], key_ivory: ['efe9d4', 145],
};
const TALL = 117, KEY = 145, TILT = 0.5;

const VERT = `attribute vec3 p;uniform mat3 R;uniform vec3 C;uniform vec2 S,O;varying vec3 v;
void main(){vec3 q=p*.01;q.z+=mix(O.x,O.y,clamp((q.z-30.)/55.,0.,1.));v=R*(q-C);gl_Position=vec4(v.xy*S,-v.z*.002,1.);}`;
const FRAG = `#extension GL_OES_standard_derivatives : enable
precision highp float;uniform vec4 K;uniform float L;varying vec3 v;
void main(){if(L>.5){gl_FragColor=K;return;}vec3 n=normalize(cross(dFdx(v),dFdy(v)));if(n.z<0.)n=-n;
float l=.4+.18*(n.y*.5+.5)+.56*max(dot(n,normalize(vec3(.35,.55,.75))),0.);gl_FragColor=vec4(K.rgb*l,1.);}`;

export const box = (el: HTMLElement) => { el.classList.add('flat'); return careful(() => { el.classList.remove('flat'); return build(el); }); }; // the still, until it's this one's turn

async function build(el: HTMLElement) {
  if (burned()) throw new Error('not on this machine');
  const canvas = el.querySelector('canvas')!;
  const g = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: true });
  if (!g || !g.getExtension('OES_standard_derivatives')) throw new Error('no WebGL');
  const res = await fetch('/media/clackbox/f1b.bin');
  if (!res.ok) throw new Error('no model');
  const bin = await res.arrayBuffer();

  // Phones take the graphics away from pages in the background. Show the picture until they're back, then start over
  const over = new AbortController(), { signal } = over; let raf = 0;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); over.abort(); cancelAnimationFrame(raf); el.classList.add('flat'); }, { signal });
  canvas.addEventListener('webglcontextrestored', () => { box(el).catch(() => el.classList.add('flat')); }, { once: true });

  const pr = g.createProgram()!;
  for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) {
    const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s);
  }
  g.linkProgram(pr);
  if (!(await linked(g, pr))) throw new Error('no shader');
  g.useProgram(pr);
  const at = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(at);
  const [R, C, S, O, K, L] = ['R', 'C', 'S', 'O', 'K', 'L'].map((n) => g.getUniformLocation(pr, n));

  const size = new DataView(bin).getUint32(0, true);
  let offset = 4 + size;
  const buffer = (target: number, bytes: number) => {
    const b = g.createBuffer()!; g.bindBuffer(target, b); g.bufferData(target, new Uint8Array(bin, offset, bytes), g.STATIC_DRAW);
    offset += bytes; return b;
  };
  const head: [string, number, number, number][] = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, size)));
  const parts = head.map(([id, points, tris, lines]) => {
    const [hex, travel] = PARTS[id] ?? ['888888', 0];
    const colour = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return {
      colour, travel, tris, lines, line: id === 'f_line',
      p: buffer(g.ARRAY_BUFFER, points * 6), t: buffer(g.ELEMENT_ARRAY_BUFFER, tris * 2), e: buffer(g.ELEMENT_ARRAY_BUFFER, lines * 2),
    };
  });

  g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1, 1);

  const draw = (apart: number, turn: number) => {
    const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    g.viewport(0, 0, w, h); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const ca = Math.cos(turn), sa = Math.sin(turn), ce = Math.cos(TILT), se = Math.sin(TILT);
    g.uniformMatrix3fv(R, false, [ca, -sa * se, sa * ce, sa, ca * se, -ca * ce, 0, ce, se]);
    // zoom out as it grows, so the whole stack always fits
    const tall = TALL + KEY * apart, scale = Math.min((cw * 0.94) / 200, (ch * 0.95) / (tall * ce + 170 * se));
    g.uniform3f(C, 49, 87.5, tall / 2);
    g.uniform2f(S, (2 * scale) / cw, (2 * scale) / ch);
    for (const part of parts) {
      // the fishing line stays tied: its bottom travels with the pulleys and its top with the key
      g.uniform2f(O, part.travel * apart, (part.line ? KEY : part.travel) * apart);
      g.bindBuffer(g.ARRAY_BUFFER, part.p); g.vertexAttribPointer(at, 3, g.SHORT, false, 0, 0);
      g.uniform1f(L, 0); g.uniform4f(K, part.colour[0], part.colour[1], part.colour[2], 1);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, part.t); g.drawElements(g.TRIANGLES, part.tris, g.UNSIGNED_SHORT, 0);
      g.uniform1f(L, 1); g.uniform4f(K, 0, 0, 0, 0.35);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, part.e); g.drawElements(g.LINES, part.lines, g.UNSIGNED_SHORT, 0);
    }
    el.classList.add('up');
  };

  // Where the scroll is up to: assembled as it arrives, fully apart once it's comfortably on screen
  const scrolled = () => {
    const r = el.getBoundingClientRect(), vh = innerHeight, from = Math.min(vh * 0.75, r.top + scrollY), to = Math.min(vh * 0.15, from - 260);
    return [ease((from - r.top) / (from - to)), -0.65 + ((from - r.top) / vh) * 3.2];
  };

  if (still.matches) { const once = () => draw(0.6, -0.65); once(); addEventListener('resize', once, { signal }); return; }
  let [apart, turn] = scrolled(), last = 0;
  const frame = (ms: number) => {
    const [a, t] = scrolled(), k = 1 - Math.pow(0.001, Math.min(ms - last, 60) / 1000); last = ms;
    apart += (a - apart) * k; turn += (t - turn) * k;
    const done = Math.abs(a - apart) + Math.abs(t - turn) < 0.002; if (done) { apart = a; turn = t; }
    draw(apart, turn);
    raf = done ? 0 : requestAnimationFrame(frame);
  };
  const wake = () => {
    const r = el.getBoundingClientRect();
    if (!raf && r.bottom > -200 && r.top < innerHeight + 200) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };
  addEventListener('scroll', wake, { passive: true, signal }); addEventListener('resize', wake, { signal });
  draw(apart, turn); wake();
}
