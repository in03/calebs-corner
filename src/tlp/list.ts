// The shared to-do list. This is the entire "network": two ends that can only see each other's chores.
// Each task carries a version, newest version wins, so every copy settles on the same list.
export type Task = { id: string; by: string; at: number; v: number; title: string; notes: string; done: boolean; gone: boolean; lost?: boolean };

const MAX_TASKS = 600;
const str = (s: unknown, n: number) => (typeof s === 'string' ? s.slice(0, n) : '');
const num = (n: unknown) => (Number.isSafeInteger(n) && (n as number) >= 0 ? (n as number) : 0);

export class TodoList {
  tasks = new Map<string, Task>();
  onLocal: (t: Task) => void = () => {};
  onChange: () => void = () => {};
  private clock = 0;
  private n = 0;
  constructor(readonly me: string) {}

  /** Everything on the list, in the order it was added. */
  all() { return [...this.tasks.values()].filter((t) => !t.gone).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)); }

  add(title: string, notes = '', opts: { id?: string; lost?: boolean } = {}) {
    const at = ++this.clock;
    const t: Task = { id: opts.id ?? `${this.me}-${at}-${this.n++}`, by: this.me, at, v: at, title, notes, done: false, gone: false };
    if (opts.lost) t.lost = true; // written down here, never makes it to the other end
    return this.put(t);
  }
  tick(id: string, done = true) { this.edit(id, { done }); }
  rename(id: string, title: string) { this.edit(id, { title: title.slice(0, 160) }); }
  remove(id: string) { this.edit(id, { gone: true, title: '', notes: '' }); }

  private edit(id: string, change: Partial<Task>) {
    const t = this.tasks.get(id);
    if (t && !t.gone) this.put({ ...t, ...change, v: ++this.clock });
  }
  private put(t: Task) {
    this.tasks.set(t.id, t);
    if (!t.lost) this.onLocal(t);
    this.onChange();
    return t;
  }

  /** A copy to hand to someone who has just opened the list. */
  snapshot() { return [...this.tasks.values()].filter((t) => !t.lost); }

  /** Take in a task from the other end. Nothing it says is trusted, only displayed. Returns true if it was news. */
  merge(raw: unknown) {
    if (!raw || typeof raw !== 'object') return false;
    const r = raw as Record<string, unknown>;
    const t: Task = { id: str(r.id, 60), by: str(r.by, 24), at: num(r.at), v: num(r.v), title: str(r.title, 160), notes: str(r.notes, 80), done: r.done === true, gone: r.gone === true };
    if (!t.id || !t.by) return false;
    const have = this.tasks.get(t.id);
    if (!have && this.tasks.size >= MAX_TASKS) return false;
    this.clock = Math.max(this.clock, Math.min(t.v, this.clock + 1e6));
    if (have && (have.v > t.v || (have.v === t.v && key(have) >= key(t)))) return false;
    this.tasks.set(t.id, t);
    this.onChange();
    return true;
  }
}
const key = (t: Task) => `${t.gone ? 1 : 0}${t.done ? 1 : 0}${t.title}`;
