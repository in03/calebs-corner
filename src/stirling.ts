// The moving parts of the Stirling engine cover, worked out from one crank angle. Used once to draw the still, then over and over to move it.
// Proportions come from photos of the real one. Seen from the front, the two rods line up behind each other, so only the near one is drawn.
export const HUB = [320, 104], ROD = 114; // where the shaft is, and how long the rod is (it never changes)
const DOTS = 26, TOP = 274, BOTTOM = 340, THICK = 22; // the sealed chamber, and the thing that shoves the air about inside it
const wave = (n: number) => Math.abs(Math.sin(n * 91.7) * 43758.5) % 1;
export const dots = Array.from({ length: DOTS }, (_, i) => ({ x: 214 + ((i * 0.618) % 1) * 212, lane: wave(i + 1), rank: (i + 0.5) / DOTS }));
const r = (n: number) => Math.round(n * 100) / 100;

export function pose(turn: number) {
  const a = turn * 2 * Math.PI, pin = (size: number, lag: number) => [HUB[0] + size * Math.cos(a + lag), HUB[1] + size * Math.sin(a + lag)];
  const reach = (p: number[], length: number) => p[1] + Math.sqrt(length ** 2 - (HUB[0] - p[0]) ** 2); // how far down the other end of a rod gets
  const d = pin(16, 0), end = reach(d, ROD);
  const disc = end + 77; // top of the displacer
  const above = disc - TOP, below = BOTTOM - disc - THICK, share = below / (above + below);
  return {
    wheel: r((turn * 360) % 360), end: r(end), disc: r(disc),
    rod: `translate(${d.map(r)}) rotate(${r((Math.asin((d[0] - HUB[0]) / ROD) * 180) / Math.PI)})`,
    piston: r(reach(pin(14, -Math.PI / 2), 106)), // a quarter turn behind, because the air has to warm up before it pushes
    air: dots.map((o) => (o.rank < share ? { hot: true, y: r(BOTTOM - 4 - o.lane * Math.max(below - 8, 0)) } : { hot: false, y: r(TOP + 4 + o.lane * Math.max(above - 8, 0)) })),
  };
}
/** One curl of steam, drifting up from the rim. */
export const steam = (x: number, t: number) => {
  let d = '';
  for (let i = 0; i <= 12; i++) { const k = i / 12; d += `${i ? 'L' : 'M'}${r(x + Math.sin(k * 7 - t * 2.2 + x) * 13 * k)} ${r(344 - k * 150)}`; }
  return d;
};
export const START = 0.12;
