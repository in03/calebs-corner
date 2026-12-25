// Sets up the picture and the shader for Caleb's helmet. The interesting part is shaders/visor.frag.
import frag from './shaders/visor.frag?raw';
export const W = 933, H = 994;

export function helmet(canvas: HTMLCanvasElement, shell: TexImageSource, hole: TexImageSource) {
  const g = canvas.getContext('webgl', { premultipliedAlpha: true }), pr = g?.createProgram();
  if (!g || !pr) return null;
  for (const [type, src] of [[g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, frag]] as const) {
    const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s);
  }
  g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
  g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  for (const [i, picture] of [shell, hole].entries()) {
    g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, picture);
    for (const [k, w] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, w);
    g.uniform1i(g.getUniformLocation(pr, 'SI'[i]), i);
  }
  const [R, T, N, M] = ['R', 'T', 'N', 'M'].map((n) => g.getUniformLocation(pr, n));
  // visor: 0 shut, 1 up. Eyebrows: 0 where they were, 1 raised. View: how far round the reflection has moved, in radians
  return (visor: number, left = 0, right = 0, view = [0, 0]) => {
    const s = Math.min(devicePixelRatio || 1, 2, W / (canvas.clientWidth || W)), w = Math.round(canvas.clientWidth * s), h = Math.round((w * H) / W);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; g.viewport(0, 0, w, h); }
    g.uniform2f(R, w, h); g.uniform1f(T, visor); g.uniform2f(N, left, right); g.uniform2f(M, view[0], view[1]);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
}
