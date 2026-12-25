// Just enough WebGL to hang one shader on one canvas. Draws only while it's on screen, at about 30fps,
// and drops resolution if the device is struggling.
export const still = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };

export function shader(canvas: HTMLCanvasElement, frag: string, names: string[], maxPixels = 320000) {
  const g = canvas.getContext('webgl', { premultipliedAlpha: true });
  const pr = g?.createProgram();
  if (!g || !pr) return null;
  for (const [type, src] of [[g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, frag]] as const) {
    const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s);
  }
  g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
  g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const at = (n: string) => g.getUniformLocation(pr, n);
  const R = at('R'), u = names.map(at);
  let quality = 1;

  const draw = (...values: number[]) => {
    const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw) return;
    const s = Math.min(devicePixelRatio || 1, 2, Math.sqrt(maxPixels / (cw * ch))) * quality;
    const w = Math.round(cw * s), h = Math.round(ch * s);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; g.viewport(0, 0, w, h); }
    g.uniform2f(R, w, h); values.forEach((v, i) => g.uniform1f(u[i], v));
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  const loop = (watch: Element, fn: (ms: number, gap: number) => void) => {
    let raf = 0, last = 0;
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      const gap = ms - last; if (gap < 30) return; last = ms;
      if (gap > 70 && gap < 500 && quality > 0.5) quality *= 0.95;
      fn(ms, Math.min(gap, 100));
    };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }, { rootMargin: '80px' }).observe(watch);
  };
  return { draw, loop };
}
