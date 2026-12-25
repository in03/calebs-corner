// Just enough WebGL to hang one shader on one canvas. Draws only while it's on screen, at about 30fps,
// and drops resolution if the device is struggling.
//
// These shaders are heavy, and on the wrong machine they can take the whole browser down with them. So nothing
// starts until it's nearly on screen, anything doubtful gets a picture instead, and if it ever goes wrong the
// browser remembers and doesn't try again.
export const still = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };

const KEY = 'live-3d', MONTH = 2592e6;
const recall = () => { try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; } };
const note = (v: string) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { /* private window */ } };
/** Remember that live 3D went badly here, for a month. */
const swearOff = () => note(`off ${Date.now()}`);

const build = (g: WebGLRenderingContext, frag: string) => {
  const pr = g.createProgram(); if (!pr) return null;
  for (const [type, src] of [[g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, frag]] as const) {
    const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s);
  }
  g.linkProgram(pr);
  return pr;
};
const ready = (g: WebGLRenderingContext, pr: WebGLProgram) => {
  g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
};

// A tiny, harmless shader, timed. If this is slow, the real ones would be a disaster.
const TEST = `precision highp float;uniform float N;float h(vec3 p){p=fract(p*.318+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 p=vec3(gl_FragCoord.xy*.01,N);float s=0.;for(int i=0;i<160;i++){vec3 f=floor(p);s+=mix(h(f),h(f+1.),fract(p.x));p+=.013+s*.0001;}gl_FragColor=vec4(fract(s));}`;
function brisk() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('webgl', { failIfMajorPerformanceCaveat: true }); if (!g) return false;
  const chip = String(g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? g.RENDERER));
  // Windows translates shaders to Direct3D first, which can take minutes for ones like these, and Intel's built-in graphics can't keep up anyway
  if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(chip) || (/intel/i.test(chip) && /direct3d|d3d/i.test(chip))) return false;
  const pr = build(g, TEST); if (!pr || !g.getProgramParameter(pr, g.LINK_STATUS)) return false;
  ready(g, pr); g.viewport(0, 0, 128, 128);
  const N = g.getUniformLocation(pr, 'N'), px = new Uint8Array(4); let best = 1e9;
  for (let i = 0; i < 4; i++) { const t = performance.now(); g.uniform1f(N, i); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); best = Math.min(best, performance.now() - t); }
  g.getExtension('WEBGL_lose_context')?.loseContext();
  return best < 8;
}
let answer: boolean | undefined;
/** Whether this machine should be drawing any of this live. */
export function capable() {
  if (answer !== undefined) return answer;
  const [state, when] = recall().split(' ');
  if (state === 'trying') { swearOff(); return (answer = false); } // the last attempt never finished: the tab or the browser died
  if (state === 'off') { if (Date.now() - +when < MONTH) return (answer = false); note(''); }
  try { answer = !still.matches && brisk(); } catch { answer = false; }
  return answer;
}

export type Scene = { draw: (...values: number[]) => void; loop: (fn: (ms: number, gap: number) => void) => void };
let trying = 0;
const settle = () => { if (trying && !--trying && recall().startsWith('trying')) note(''); };
const left = () => { if (recall().startsWith('trying')) note(''); }; // leaving isn't crashing
addEventListener('pagehide', left); document.addEventListener('visibilitychange', () => { if (document.hidden) left(); });
/** True if 3D has already gone badly here, for the lighter models that otherwise run anywhere. */
export const burned = () => recall().startsWith('off') && !capable();

/** Waits until `watch` is nearly on screen, then calls `live`. If it can't, or it stops coping, calls `instead` once. */
export function scene(watch: Element, canvas: HTMLCanvasElement, frag: string, names: string[], maxPixels: number, live: (s: Scene) => void, instead: () => void) {
  let over = false, raf = 0;
  const giveUp = (remember: boolean) => {
    if (over) return; over = true; cancelAnimationFrame(raf); if (remember) { answer = false; trying = 0; swearOff(); } instead();
  };
  const begin = async () => {
    if (!capable()) return giveUp(false);
    const g = canvas.getContext('webgl', { premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
    if (!g) return giveUp(false);
    canvas.addEventListener('webglcontextlost', () => giveUp(true));
    let counted = false;
    const risky = () => { counted = true; trying++; note(`trying ${Date.now()}`); }, fine = () => { if (counted) { counted = false; settle(); } };
    risky();
    const wait = g.getExtension('KHR_parallel_shader_compile'), pr = build(g, frag);
    if (!pr) { fine(); return giveUp(false); }
    // let it build in the background if it can, but not forever
    for (let i = 0; wait && !g.getProgramParameter(pr, wait.COMPLETION_STATUS_KHR); i++) {
      if (over) return; if (i > 80) return giveUp(true);
      await new Promise((r) => setTimeout(r, 50));
    }
    if (over) return;
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) { fine(); return giveUp(false); }
    ready(g, pr); fine();
    const at = (n: string) => g.getUniformLocation(pr, n), R = at('R'), u = names.map(at), px = new Uint8Array(4);
    let quality = 0.4, most = 1, frames = 0, late = 0, good = 0; // starts small and earns its resolution

    const draw = (...values: number[]) => {
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || over) return;
      const s = Math.min(devicePixelRatio || 1, 2, Math.sqrt(maxPixels / (cw * ch))) * quality;
      const w = Math.round(cw * s), h = Math.round(ch * s);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; g.viewport(0, 0, w, h); }
      if (!frames) risky(); // some machines put the hard work off until the first frame
      const t = performance.now();
      g.uniform2f(R, w, h); values.forEach((v, i) => g.uniform1f(u[i], v));
      g.drawArrays(g.TRIANGLES, 0, 3);
      if (frames < 6) { // for the first few, wait and see how long it really took
        g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); const took = performance.now() - t;
        if (frames > 1) { if (took > 120) return giveUp(true); if (took < 12) quality = Math.min(1, quality + 0.2); }
      }
      if (++frames === 20) fine();
    };
    const loop = (fn: (ms: number, gap: number) => void) => {
      let last = 0;
      const frame = (ms: number) => {
        if (over) return;
        raf = requestAnimationFrame(frame);
        const gap = ms - last; if (gap < 30) return; last = ms;
        if (gap > 70) { quality = most = Math.max(0.35, quality * 0.92); good = 0; if ((late += gap > 250 ? 6 : 1) > 40) return giveUp(true); } else { late = Math.max(0, late - 0.5); if (gap < 45 && ++good % 10 === 0) quality = Math.min(most, quality + 0.12); }
        fn(ms, Math.min(gap, 100));
      };
      new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting && !over) { last = performance.now(); raf = requestAnimationFrame(frame); }
      }, { rootMargin: '80px' }).observe(watch);
    };
    live({ draw, loop });
  };
  new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); begin().catch(() => giveUp(false)); } }, { rootMargin: '500px' }).observe(watch);
}

/** Swap the canvas for its picture. */
export function picture(canvas: HTMLCanvasElement, src: string) {
  const img = canvas.parentElement!.querySelector<HTMLImageElement>('img.art')!;
  img.src = src; img.hidden = false; canvas.hidden = true;
  return img;
}
