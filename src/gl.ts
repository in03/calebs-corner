// Just enough WebGL to hang one shader on one canvas. Draws only while it's on screen, at about 30fps.
//
// These shaders are heavy, and on the wrong machine they can take the whole browser down with them. So everyone
// starts with a picture. The real thing warms up out of sight, one at a time, and only takes over once it has
// proved it can keep up. If it struggles later on, the picture comes back.
export const still = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };

// A note to self for the next visit: '' (fine), 'trying' (in the middle of something risky) or 'off' (it crashed), with
// when and how many times. Being slow is never written down, because slow today can just mean running on battery.
const KEY = 'live-3d-2', HOUR = 36e5;
const read = () => { try { const [state = '', when = 0, times = 0] = (localStorage.getItem(KEY) ?? '').split(' '); return { state, when: +when, times: +times || 0 }; } catch { return { state: '', when: 0, times: 0 }; } };
const write = (state: string, times: number) => { try { state || times ? localStorage.setItem(KEY, `${state || 'ok'} ${Date.now()} ${times}`) : localStorage.removeItem(KEY); } catch { /* private window */ } };
const crashed = () => write('off', read().times + 1);
if (read().state === 'trying') crashed(); // the last attempt never finished, so the tab or the browser died
/** True if 3D has crashed here lately: an hour off for the first time, a week if it keeps happening. The footer offers a way out. */
export const burned = () => { const { state, when, times } = read(); return state === 'off' && Date.now() - when < (times > 1 ? 168 : 1) * HOUR; };
export const forgive = () => write('', 0);

// Phones take the graphics away from pages in the background, and often only say so once you're back. That's not a crash.
let back = -1e9;
const returned = () => { if (!document.hidden) back = performance.now(); };
document.addEventListener('visibilitychange', returned); addEventListener('pageshow', (e) => { if (e.persisted) returned(); });
const wasAway = () => document.hidden || performance.now() - back < 5000;

let risks = 0;
const risky = () => { risks++; write('trying', read().times); };
const safe = () => { if (risks) risks--; if (!risks && read().state === 'trying') write('', read().times); };
const left = () => { if (read().state === 'trying') write('', read().times); }; // leaving isn't crashing
addEventListener('pagehide', left); document.addEventListener('visibilitychange', () => { if (document.hidden) left(); });

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const frame = () => new Promise<number>((r) => requestAnimationFrame(r));
const settled = new Promise<void>((r) => { const go = () => setTimeout(r, 200); document.readyState === 'complete' ? go() : addEventListener('load', go); });
let queue: Promise<unknown> = settled; // one at a time, and not until the page itself has loaded
/** For 3D with its own setup: waits its turn, and leaves the same note in case it takes the browser down. */
export const careful = <T>(fn: () => Promise<T>): Promise<T> => {
  const turn = queue.then(async () => { if (burned()) throw new Error('3D is off after a crash'); risky(); try { return await fn(); } finally { safe(); } });
  queue = turn.catch(() => {}); return turn;
};
/** Waits for a shader without holding up the page. Asking for the result too early freezes everything until it's done. */
export const linked = async (g: WebGLRenderingContext, pr: WebGLProgram) => {
  const wait = g.getExtension('KHR_parallel_shader_compile');
  for (let i = 0; wait && !g.isContextLost() && !g.getProgramParameter(pr, wait.COMPLETION_STATUS_KHR); i++) { if (i > 600) return false; await sleep(100); }
  return !!g.getProgramParameter(pr, g.LINK_STATUS);
};

export type Scene = { draw: (...values: number[]) => void; loop: (fn: (ms: number, gap: number) => void) => void };
type Options = {
  watch: Element; canvas: HTMLCanvasElement; frag: string; names: string[]; maxPixels: number;
  /** a typical frame, for timing */ sample: number[];
  /** show the picture: called straight away, and again if the live one has to stop */ flat: () => void;
  /** the live one is ready to take over */ live: (s: Scene) => void;
};
export function scene({ watch, canvas, frag, names, maxPixels, sample, flat, live }: Options) {
  flat();
  if (still.matches || burned()) return;
  const name = canvas.parentElement!.className, say = (what: string) => console.info(`3D ${name}: ${what}`);
  const img = canvas.parentElement!.querySelector<HTMLImageElement>('img.art')!;
  let g: WebGLRenderingContext | null = null, dead = false, run = 0, tries = 0, quality = 0.15;
  let R: WebGLUniformLocation | null, u: (WebGLUniformLocation | null)[] = [];

  /** Back to the picture. */
  const stop = (why: string) => { run++; say(why); flat(); };
  const paint = (values: number[]) => {
    const cw = canvas.clientWidth || img.clientWidth, ch = canvas.clientHeight || img.clientHeight; if (!cw || !g) return;
    const s = Math.min(devicePixelRatio || 1, 2, Math.sqrt(maxPixels / (cw * ch))) * quality;
    const w = Math.max(1, Math.round(cw * s)), h = Math.max(1, Math.round(ch * s));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; g.viewport(0, 0, w, h); }
    g.uniform2f(R, w, h); values.forEach((v, i) => g!.uniform1f(u[i], v));
    g.drawArrays(g.TRIANGLES, 0, 3);
  };

  /** Build the shader in the background. The picture is up, so there's no rush. */
  const build = async () => {
    g = canvas.getContext('webgl', { premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
    if (!g) return false;
    const chip = String(g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? g.RENDERER));
    if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(chip)) return false; // no graphics chip at all
    const pr = g.createProgram(); if (!pr) return false;
    for (const [type, src] of [[g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, frag]] as const) {
      const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s);
    }
    g.linkProgram(pr);
    if (!(await linked(g, pr)) || dead) return false;
    g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    R = g.getUniformLocation(pr, 'R'); u = names.map((n) => g!.getUniformLocation(pr, n));
    return true;
  };

  /** Draw a few frames nobody sees, tiny at first, to find the sharpest it can go without dropping below 30fps. */
  const warm = async () => {
    const px = new Uint8Array(4); let steady = 0; quality = 0.15;
    for (let i = 0; i < 60 && steady < 4; i++) {
      do await frame(); while (document.hidden);
      if (dead) return false;
      const t = performance.now(); paint(sample); g!.readPixels(0, 0, 1, 1, g!.RGBA, g!.UNSIGNED_BYTE, px); const took = performance.now() - t;
      if (i < 2) { if (took > 3000) return false; continue; } // the first ones are always slow
      if (took > 26) { quality *= 0.85; steady = 0; if (quality < 0.08) return false; }
      else if (took < 13 && quality < 1) { quality = Math.min(1, quality * 1.4); steady = 0; }
      else steady++;
    }
    return steady >= 4 && quality >= 0.5; // any blurrier and the picture looks better
  };

  const loopFor = (mine: number) => (fn: (ms: number, gap: number) => void) => {
    let last = 0, raf = 0, late = 0, good = 0, most = 1;
    const step = (ms: number) => {
      if (mine !== run) return;
      raf = requestAnimationFrame(step);
      const gap = ms - last; if (gap < 30) return; last = ms;
      if (gap > 70) { quality = most = Math.max(0.4, quality * 0.92); good = 0; if ((late += gap > 250 ? 6 : 1) > 40) { stop('struggling, so back to the picture'); again(20000); return; } }
      else { late = Math.max(0, late - 0.5); if (gap < 45 && ++good % 10 === 0) quality = Math.min(most, quality + 0.1); }
      fn(ms, Math.min(gap, 100));
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (mine !== run) io.disconnect(); else if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(step); }
    }, { rootMargin: '80px' });
    io.observe(watch);
  };

  let built: boolean | undefined, playing = -1;
  const attempt = () => { queue = queue.then(async () => {
    if (dead || built === false || playing === run || burned()) return;
    tries++; risky();
    try {
      built ??= await build();
      if (!built) return dead || say('not available here');
      if (!(await warm())) { if (!dead) { say('too slow for now'); again(20000); } return; }
      const mine = playing = ++run; say(`live at ${Math.round(quality * 100)}%`);
      setTimeout(() => { if (mine === run && read().state === 'ok') forgive(); }, 20000); // running happily, so old crashes don't count
      live({ draw: (...values) => { if (mine === run) paint(values); }, loop: loopFor(mine) });
    } catch { built = false; } finally { safe(); }
  }); };
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); // or it never comes back
    if (dead) return;
    dead = true; const away = wasAway(); if (!away) crashed();
    stop(away ? 'lost while away, so starting over' : 'the graphics gave out');
  });
  canvas.addEventListener('webglcontextrestored', () => { if (!dead || burned()) return; dead = false; built = undefined; attempt(); });
  /** One more go in a little while, in case the machine was just busy. */
  const again = (ms: number) => { if (tries < 2) setTimeout(attempt, ms); };
  // plugging in a laptop often doubles its speed, so that's worth another go too
  (navigator as any).getBattery?.().then((b: any) => b.addEventListener('chargingchange', () => { if (b.charging && tries && tries < 5) setTimeout(attempt, 1500); })).catch(() => {});
  new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); setTimeout(attempt, e[0].boundingClientRect.top < innerHeight / 2 ? 0 : 400); } }, { rootMargin: '900px' }) // whatever's on screen goes first
    .observe(watch);
}

/** Show the picture instead of the canvas. */
export function picture(canvas: HTMLCanvasElement, src: string) {
  const img = canvas.parentElement!.querySelector<HTMLImageElement>('img.art')!;
  img.src = src; img.hidden = false; canvas.hidden = true;
  return img;
}
