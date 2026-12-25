// Turns the mesh data inside the Clackbox's F1b viewer into one small binary for the scroll render.
// Layout: u32 header length, JSON [[part, vertices, triangle indices, edge indices]], then each part's
// int16 positions (hundredths of a mm), u16 triangles and u16 edges.
export function packBox(viewer) {
  const data = JSON.parse(viewer.match(/^const DATA = (\{.*\});?\s*$/m)[1]);
  const head = [], body = [], sharp = Math.cos((28 * Math.PI) / 180);
  for (const [id, b64] of Object.entries(data)) {
    if (id === 'spk_env') continue; // a keep-out zone, not a thing
    const f = new Float32Array(new Uint8Array(Buffer.from(b64, 'base64')).buffer);
    const cell = id === 'pico' ? 0.8 : 0.01; // the Pico board is 100k triangles of detail nobody can see
    const seen = new Map(), pos = [], tri = [], faces = new Set(), edges = new Map();
    const vert = (o) => {
      const key = `${Math.round(f[o] / cell)},${Math.round(f[o + 1] / cell)},${Math.round(f[o + 2] / cell)}`;
      let i = seen.get(key);
      if (i === undefined) { seen.set(key, (i = pos.length / 3)); pos.push(f[o], f[o + 1], f[o + 2]); }
      return i;
    };
    for (let t = 0; t < f.length; t += 9) {
      const a = vert(t), b = vert(t + 3), c = vert(t + 6);
      const face = [a, b, c].sort((x, y) => x - y).join();
      if (a === b || b === c || a === c || faces.has(face)) continue;
      faces.add(face); tri.push(a, b, c);
      const u = [0, 1, 2].map((j) => pos[b * 3 + j] - pos[a * 3 + j]), v = [0, 1, 2].map((j) => pos[c * 3 + j] - pos[a * 3 + j]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], len = Math.hypot(...n) || 1;
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const key = p < q ? p * 65536 + q : q * 65536 + p;
        if (!edges.has(key)) edges.set(key, []);
        edges.get(key).push(n.map((x) => x / len));
      }
    }
    if (pos.length / 3 > 65535) throw new Error(`${id} has too many points to pack`);
    const lines = id === 'pico' ? [] : [...edges]
      .filter(([, n]) => n.length < 2 || n[0][0] * n[1][0] + n[0][1] * n[1][1] + n[0][2] * n[1][2] < sharp)
      .flatMap(([key]) => [Math.floor(key / 65536), key % 65536]);
    head.push([id, pos.length / 3, tri.length, lines.length]);
    for (const a of [Int16Array.from(pos, (x) => Math.round(x * 100)), Uint16Array.from(tri), Uint16Array.from(lines)]) body.push(Buffer.from(a.buffer));
  }
  let json = JSON.stringify(head);
  if (json.length % 2) json += ' ';
  const size = Buffer.alloc(4);
  size.writeUInt32LE(json.length);
  return Buffer.concat([size, Buffer.from(json), ...body]);
}
