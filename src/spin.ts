// The feel of spinning something by hand. It follows the finger, keeps going when it's let go, and always coasts to a
// stop facing the way it started: letting go picks a whole number of turns to finish on, then slows down to land there.
const TAU = Math.PI * 2;
export function spinner() {
  let yaw = 0, goal = 0, base = 0, held = false, last = 0, speed = 0;
  let coast: { at: number; to: number; gap: number; push: number; rate: number } | null = null, waiting: { speed: number } | null = null;
  let trail: [number, number][] = [];
  const land = (t: number, v: number) => {
    v = Math.max(-16, Math.min(16, v));
    let to = Math.round((yaw + v / 3.1) / TAU) * TAU; // where it would drift to, rounded to a whole turn
    if (Math.abs(v) > 2.5 && (to - yaw) * v <= 0) to = (v > 0 ? Math.ceil(yaw / TAU + 0.02) : Math.floor(yaw / TAU - 0.02)) * TAU; // never back the way it came after a proper flick
    const gap = yaw - to, rate = Math.max(3.1, Math.min(5.5, gap ? Math.abs(v / gap) : 0));
    coast = { at: t, to, gap, push: v + rate * gap, rate };
  };
  return {
    busy: () => held || !!coast || !!waiting,
    reset() { yaw = goal = base = speed = 0; held = false; coast = waiting = null; },
    grab() { held = true; coast = waiting = null; base = goal = yaw; trail = []; speed = 0; },
    drag(by: number, t: number) { if (!held) return; goal = base + by; trail.push([t, goal]); while (trail.length > 2 && t - trail[0][0] > 90) trail.shift(); },
    release(t: number) {
      if (!held) return; held = false;
      const [a, b] = [trail[0], trail[trail.length - 1]], v = a && b && b[0] - a[0] > 8 && t - b[0] < 60 ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0;
      waiting = { speed: v };
    },
    /** One full turn, for the keyboard. */
    flick(way: number) { held = false; coast = null; waiting = { speed: way * 11 }; goal = yaw; },
    /** Moves on to this moment. `free` is false while the visor is still closing, and nothing turns until it has. Returns the angle, 0 when it's home. */
    step(t: number, free: boolean) {
      const gap = Math.min(t - last, 60) / 1000; last = t;
      if (!free) return yaw;
      if (held) { const was = yaw; yaw += (goal - yaw) * (1 - Math.exp(-gap * 26)); speed = gap ? (yaw - was) / gap : 0; }
      else if (waiting) { const v = Math.abs(waiting.speed) > 1 ? waiting.speed : speed * 0.4; waiting = null; land(t, v); }
      if (coast) {
        const s = (t - coast.at) / 1000, left = (coast.gap + coast.push * s) * Math.exp(-coast.rate * s);
        yaw = coast.to + left;
        if (s > 0.2 && Math.abs(left) < 0.003) { coast = null; yaw = goal = base = 0; }
      }
      return yaw;
    },
  };
}
