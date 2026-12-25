// Runs a little scene over and over, but only while somebody can see it.
import { still } from './gl';
export type Wait = (ms: number) => Promise<void>;

export function play(el: Element, scene: (wait: Wait) => Promise<void>) {
  if (still.matches) return; // the markup already shows the finished picture
  let seen = false, wake = () => {};
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }, { threshold: 0.4 }).observe(el);
  const wait: Wait = async (ms) => {
    await new Promise((r) => setTimeout(r, ms));
    while (!seen) await new Promise<void>((r) => { wake = r; });
  };
  (async () => { await wait(0); for (;;) await scene(wait); })();
}
