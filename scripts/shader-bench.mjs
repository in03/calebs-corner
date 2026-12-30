// How long does each big shader take to build and draw on this machine? Diagnosis only, not part of the site.
// Each case gets its own hidden Chrome with a throwaway profile, so your real browser and its cache are left alone.
// node scripts/shader-bench.mjs [path to chrome] [extra chrome flags...]
import { spawn, execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [given, ...flags] = process.argv.slice(2), LIMIT = 45000;
const chrome = given ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(existsSync);
const src = (n) => readFileSync(new URL(`../src/shaders/${n}.frag`, import.meta.url), 'utf8');
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('shader changed: ' + a); return s.replace(a, b); };
const rock = src('asteroid'), MORPH = /if\(M>\.001\)\{vec2 b=shape\(B,q\);.*\}\n/;
if (!MORPH.test(rock)) throw new Error('shader changed: morph');
const plain = rock.replace(MORPH, '\n');
const cases = {
  satellite: [src('satellite'), { T: .5, Y: .5 }, 320000], astronaut: [src('astronaut'), { T: 2, Y: .1, W: 1 }, 420000],
  visor: [src('visor'), { T: .5 }, 206000],
  asteroid: [rock, { A: 2, B: 2, Y: -.55, P: .2, O: 1 }, 250000],
  'asteroid, no morph': [plain, { A: 2, Y: -.55, P: .2, O: 1 }, 250000],
  'asteroid, one shape': [swap(plain, 'vec2 a=shape(A,q);', 'vec2 a=vec2(egg(q+(n3(q*1.3+4.)-.5)*.35,vec3(1.28,1.,1.05)),1.);'), { A: 0, Y: -.55, P: .2, O: 1 }, 250000],
};
const page = ([frag, uni, px]) => `<!doctype html><canvas></canvas><script>
const say=(k,v)=>fetch('/say',{method:'POST',body:JSON.stringify([k,v])}),t0=performance.now(),now=()=>Math.round(performance.now()-t0),sleep=(m)=>new Promise(r=>setTimeout(r,m));
(async()=>{const c=document.querySelector('canvas'),g=c.getContext('webgl');if(!g)return say('done','no webgl');
const x=g.getExtension('WEBGL_debug_renderer_info');await say('gpu',g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER));
c.addEventListener('webglcontextlost',()=>say('done','CONTEXT LOST at '+now()));
const w=g.getExtension('KHR_parallel_shader_compile'),pr=g.createProgram();let t=now();
for(const [k,s] of [[g.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,${JSON.stringify(frag)}]]){const h=g.createShader(k);g.shaderSource(h,s);g.compileShader(h);g.attachShader(pr,h)}
g.linkProgram(pr);await say('stage','linking');while(w&&!g.getProgramParameter(pr,w.COMPLETION_STATUS_KHR))await sleep(20);
if(!g.getProgramParameter(pr,g.LINK_STATUS))return say('done','LINK FAILED '+g.getProgramInfoLog(pr));
await say('build ms',now()-t);g.useProgram(pr);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
const a=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([200,200,200,255]));
for(const [k,v] of Object.entries(${JSON.stringify(uni)}))g.uniform1f(g.getUniformLocation(pr,k),v);
const draw=(s)=>{c.width=c.height=s;g.viewport(0,0,s,s);g.uniform2f(g.getUniformLocation(pr,'R'),s,s);const t=performance.now();g.drawArrays(g.TRIANGLES,0,3);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));return Math.round(performance.now()-t)};
await say('stage','first draw');await say('first draw ms',draw(64));const full=Math.round(Math.sqrt(${px}));
await say('stage','full size');draw(full);await say('full size frame ms',Math.min(draw(full),draw(full),draw(full)));await say('done','ok')})()</script>`;
const kill = (p) => { try { process.platform === 'win32' ? execSync(`taskkill /pid ${p.pid} /t /f`, { stdio: 'ignore' }) : process.kill(-p.pid, 'SIGKILL'); } catch {} };
for (const [name, c] of Object.entries(cases)) {
  const dir = mkdtempSync(join(tmpdir(), 'shader-bench-')), out = {}; let finish; const over = new Promise((r) => { finish = r; });
  const server = createServer((q, s) => { if (q.url !== '/say') { s.setHeader('content-type', 'text/html'); return s.end(q.url === '/' ? page(c) : ''); }
    let b = ''; q.on('data', (d) => b += d).on('end', () => { const [k, v] = JSON.parse(b); out[k] = v; s.end(); if (k === 'done') finish(); }); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const p = spawn(chrome, ['--headless=new', `--user-data-dir=${dir}`, '--no-first-run', '--disable-extensions', ...flags, `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore', detached: process.platform !== 'win32' });
  const timer = setTimeout(() => { out.done = `GAVE UP after ${LIMIT / 1000}s`; finish(); }, LIMIT);
  await over; clearTimeout(timer); kill(p); server.closeAllConnections(); server.close();
  if (out.done === 'ok') delete out.stage;
  console.log(name, JSON.stringify(out));
  await new Promise((r) => setTimeout(r, 1500)); try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
}
