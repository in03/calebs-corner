// Sets up the picture and the shader for Caleb's helmet. The interesting part is shaders/visor.frag.
import shape from './shaders/shape.glsl?raw';
import vert from './shaders/visor.vert?raw';
import frag from './shaders/visor.frag?raw';
import { linked } from './gl';
import sky from './shaders/sky.frag?raw';
import { turntable } from './helmet3d';
export const W = 933, H = 994;

async function program(g: WebGLRenderingContext, frag: string, vert = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', names = ['p']) {
  const pr = g.createProgram(); if (!pr) return null;
  names.forEach((n, i) => g.bindAttribLocation(pr, i, n));
  for (const [type, src] of [[g.VERTEX_SHADER, vert], [g.FRAGMENT_SHADER, frag]] as const) {
    const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s); g.deleteShader(s);
  }
  g.linkProgram(pr);
  if (!(await linked(g, pr))) return null;
  g.useProgram(pr);
  return pr;
}

export type Program = typeof program;

// Paints the sky onto the six sides of a box, once. After that the reflection is a single lookup.
const SIDES = [[0, 0, -1, 0, -1, 0, 1, 0, 0], [0, 0, 1, 0, -1, 0, -1, 0, 0], [1, 0, 0, 0, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, -1, 0, -1, 0], [1, 0, 0, 0, -1, 0, 0, 0, 1], [-1, 0, 0, 0, -1, 0, 0, 0, -1]];
async function paintSky(g: WebGLRenderingContext, size = 512) {
  const pr = await program(g, sky); if (!pr) return false;
  const box = g.createTexture(), D = g.getUniformLocation(pr, 'D'), fb = g.createFramebuffer();
  g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_CUBE_MAP, box); g.bindFramebuffer(g.FRAMEBUFFER, fb);
  g.uniform1f(g.getUniformLocation(pr, 'Z'), size); g.viewport(0, 0, size, size);
  for (const i of SIDES.keys()) g.texImage2D(g.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, g.RGBA, size, size, 0, g.RGBA, g.UNSIGNED_BYTE, null);
  for (const [i, side] of SIDES.entries()) {
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_CUBE_MAP_POSITIVE_X + i, box, 0);
    g.uniformMatrix3fv(D, false, side); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); g.deleteProgram(pr);
  g.generateMipmap(g.TEXTURE_CUBE_MAP); g.texParameteri(g.TEXTURE_CUBE_MAP, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); // smaller copies, for where it bunches up at the edges
  return true;
}

export async function helmet(canvas: HTMLCanvasElement, shell: TexImageSource, hole: TexImageSource) {
  const g = canvas.getContext('webgl', { premultipliedAlpha: true });
  if (!g) return null;
  const flat = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, flat); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  if (!(await paintSky(g))) return null;
  const pr = await program(g, shape + frag, shape + vert); if (!pr) return null;
  g.viewport(0, 0, canvas.width, canvas.height); g.uniform1i(g.getUniformLocation(pr, 'K'), 2);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  for (const [i, picture] of [shell, hole].entries()) {
    g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, picture);
    for (const [k, w] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, w);
    g.uniform1i(g.getUniformLocation(pr, 'SI'[i]), i);
  }
  const [R, T, N, M] = ['R', 'T', 'N', 'M'].map((n) => g.getUniformLocation(pr, n));
  const fit = () => {
    const s = Math.min(devicePixelRatio || 1, 2, W / (canvas.clientWidth || W)), w = Math.round(canvas.clientWidth * s), h = Math.round((w * H) / W);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; g.viewport(0, 0, w, h); }
    return [w, h] as const;
  };
  let turned: ((yaw: number) => void) | null = null;
  return {
    // visor: 0 shut, 1 up. Eyebrows: 0 where they were, 1 raised. Tip: how far the helmet has rolled, in radians
    // Over: less than 1 lays it over what's already there, for swapping back from the 3D one
    draw(visor: number, left = 0, right = 0, tip = 0, over = 1) {
      const [w, h] = fit();
      g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, flat); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      g.uniform2f(R, w, h); g.uniform1f(T, visor); g.uniform2f(N, left, right); g.uniform1f(M, tip);
      if (over < 1) { g.enable(g.BLEND); g.blendColor(0, 0, 0, over); g.blendFunc(g.CONSTANT_ALPHA, g.ONE_MINUS_CONSTANT_ALPHA); }
      g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND);
    },
    /** Loads the 3D helmet. Until this has finished, it can't turn. */
    ready: async () => { turned = await turntable(g, program); },
    canTurn: () => !!turned,
    /** The 3D helmet, visor shut, turned by so many radians. */
    turn(yaw: number) { fit(); turned!(yaw); },
  };
}
