// TLP, the To-Do List Protocol. TCP, if TCP were a list of chores.
//
//   SYN      "Say hello"               tick = the other end is there
//   SYN-ACK  "Say hello back"          tick = we're both here, start talking
//   DATA     Packet 2 of 5: "day"      tick = received
//   NAK      "Find packet 2"           tick = sending it again
//   FIN      "Hang up"                 tick = got the lot
//
// The title is for people. The notes hold the header. Edit a title and the checksum stops matching,
// so the packet never gets ticked, and the sender writes it out again.
import type { Task, TodoList } from './list';

export const CHUNK = 3, MAX_CHARS = 120, MAX_WINDOW = 4, MAX_TRIES = 8;
export type Pace = number; // milliseconds between calls to the to-do app

export const chars = (s: string) => [...s];
export const check = (s: string) => {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(s)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return (h & 0xffff).toString(16).padStart(4, '0');
};

type Header =
  | { kind: 'syn'; call: string; total: number; length: number; pace: number }
  | { kind: 'synack' | 'fin'; call: string }
  | { kind: 'data'; call: string; n: number; total: number; sum: string }
  | { kind: 'nak'; call: string; n: number };

export const parse = (notes: string): Header | null => {
  const [v, kind, call, a, b, c] = notes.split(' ');
  if (v !== 'tlp/1' || !/^[0-9a-z]{4,8}$/.test(call ?? '')) return null;
  const int = (s: string | undefined, max: number) => { const n = /^\d+$/.test(s ?? '') ? Number(s) : -1; return n >= 1 && n <= max ? n : 0; };
  if (kind === 'synack' || kind === 'fin') return { kind, call };
  if (kind === 'nak') { const n = int(a, MAX_CHARS); return n ? { kind, call, n } : null; }
  if (kind === 'syn') {
    const total = int(a, MAX_CHARS), length = int(b, MAX_CHARS), pace = int(c, 60000);
    return total === Math.ceil(length / CHUNK) && total && pace ? { kind, call, total, length, pace } : null;
  }
  if (kind === 'data') {
    const n = int(a, MAX_CHARS), total = int(b, MAX_CHARS);
    return n && total && n <= total ? { kind, call, n, total, sum: c ?? '' } : null;
  }
  return null;
};
/** What a packet is carrying, going by its title. */
export const payload = (title: string) => title.match(/^Packet \d+ of \d+: "([\s\S]*)"(?: \(again\))?$/)?.[1];

type Sent = { task: string; at: number; tries: number; acked: boolean };
export type Outgoing = {
  call: string; text: string; parts: string[]; pace: Pace; state: 'calling' | 'sending' | 'closing' | 'done' | 'failed';
  syn: Sent | null; fin: Sent | null; packets: (Sent | null)[]; window: number; began: number; took: number; resent: number;
};
export type Incoming = { call: string; from: string; total: number; length: number; pace: Pace; parts: (string | null)[]; done: boolean; asked: Map<number, number> };

export class Tlp {
  out: Outgoing[] = [];
  in = new Map<string, Incoming>();
  loseNext = false;
  say: (line: string) => void = () => {};
  private nextCall = 0; // the to-do app only lets us do one thing at a time
  private grumbled = new Set<string>();
  constructor(readonly list: TodoList, private peers: () => number) {}

  get busy() { return this.out.some((o) => o.state !== 'done' && o.state !== 'failed'); }

  send(text: string, pace: Pace, now: number) {
    const all = chars(text).slice(0, MAX_CHARS);
    if (!all.length || this.busy) return null;
    this.tidy();
    const parts: string[] = [];
    for (let i = 0; i < all.length; i += CHUNK) parts.push(all.slice(i, i + CHUNK).join(''));
    const o: Outgoing = {
      call: Math.random().toString(36).slice(2, 6).padEnd(4, '0'), text: all.join(''), parts, pace, state: 'calling',
      syn: null, fin: null, packets: parts.map(() => null), window: 1, began: now, took: 0, resent: 0,
    };
    this.out.push(o);
    return o;
  }

  /** Clear finished conversations off the list. The rest of the chores stay put. */
  private tidy() {
    const old = new Set(this.out.map((o) => o.call));
    for (const t of this.list.all()) { const h = parse(t.notes); if (h && old.has(h.call)) this.list.remove(t.id); }
  }

  /** Call this often. It reads the list and makes at most one change to it. */
  step(now: number) {
    this.read();
    const o = this.out.find((x) => x.state !== 'done' && x.state !== 'failed');
    if (now < this.nextCall) return;
    const pace = this.reply(now) ?? (o && this.advance(o, now) ? o.pace : null);
    if (pace) this.nextCall = now + pace;
  }

  // --- receiving -------------------------------------------------------------------------------

  private read() {
    for (const t of this.list.all()) {
      if (t.by === this.list.me) continue;
      const h = parse(t.notes);
      if (h?.kind === 'syn' && !this.in.has(h.call)) {
        this.in.set(h.call, { call: h.call, from: t.by, total: h.total, length: h.length, pace: h.pace, parts: Array(h.total).fill(null), done: false, asked: new Map() });
      }
    }
    for (const t of this.list.all()) {
      const h = parse(t.notes);
      if (h?.kind !== 'data') continue;
      const m = this.in.get(h.call);
      if (!m || t.by !== m.from || h.total !== m.total || m.parts[h.n - 1] !== null) continue;
      const body = payload(t.title);
      if (body !== undefined && check(h.n + body) === h.sum) {
        m.parts[h.n - 1] = body;
        if (!m.parts.includes(null)) m.done = true;
      } else if (!this.grumbled.has(t.id)) {
        this.grumbled.add(t.id);
        this.say(`Packet ${h.n} has been fiddled with. Not ticking that.`);
      }
    }
  }

  /** The receiver's side: tick what arrived. Returns the pace if it used up a call. */
  private reply(now: number): Pace | null {
    const tasks = this.list.all();
    for (const t of tasks) {
      if (t.done) continue;
      const h = parse(t.notes), m = h && this.in.get(h.call);
      if (!h || !m || t.by !== m.from) continue;
      if (h.kind === 'syn') {
        // answer first, then tick, so the caller never sees a tick with nobody attached
        const answer = tasks.find((x) => { const y = parse(x.notes); return y?.kind === 'synack' && y.call === h.call; });
        if (answer && answer.at > t.at) this.list.tick(t.id);
        else {
          if (answer) this.list.remove(answer.id); // they knocked again, so the first answer went missing
          this.list.add('Say hello back (SYN-ACK)', `tlp/1 synack ${h.call}`);
          this.say('Someone wants to talk. Saying hello back.');
        }
        return m.pace;
      }
      if (h.kind === 'data' && m.parts[h.n - 1] !== null && this.intact(t, h)) { this.list.tick(t.id); this.say(`Got packet ${h.n} of ${h.total}. Ticked it off.`); return m.pace; }
      if (h.kind === 'fin') {
        const gap = m.parts.indexOf(null);
        if (gap < 0) { this.list.tick(t.id); this.say('That was all of it. Hanging up.'); return m.pace; }
        if (now - (m.asked.get(gap) ?? -Infinity) > this.patience(m.pace)) {
          m.asked.set(gap, now);
          this.list.add(`Find packet ${gap + 1}, it never turned up (NAK)`, `tlp/1 nak ${h.call} ${gap + 1}`);
          this.say(`Packet ${gap + 1} never turned up. Asking for it.`);
          return m.pace;
        }
      }
    }
    return null;
  }
  private intact(t: Task, h: { n: number; sum: string }) { const b = payload(t.title); return b !== undefined && check(h.n + b) === h.sum; }

  // --- sending ---------------------------------------------------------------------------------

  /** How long to wait for a tick before assuming the worst. */
  patience(pace: Pace) { return 1500 + pace * 6; }

  /** The sender's side. Returns true if it used up a call. */
  private advance(o: Outgoing, now: number) {
    const l = this.list, get = (s: Sent | null) => (s ? l.tasks.get(s.task) : undefined);
    const late = (s: Sent) => this.peers() > 0 && now - s.at > this.patience(o.pace) * Math.min(4, s.tries);
    const post = (title: string, notes: string, old: Sent | null, lost = false): Sent => {
      if (old) l.remove(old.task);
      return { task: l.add(title, notes, { lost }).id, at: now, tries: (old?.tries ?? 0) + 1, acked: false };
    };
    const quit = () => { o.state = 'failed'; this.say('Tried eight times. No answer. They must be out.'); return false; };

    if (o.state === 'calling') {
      const hello = l.all().find((t) => { const h = parse(t.notes); return h?.kind === 'synack' && h.call === o.call && t.by !== l.me; });
      if (hello && !hello.done) { l.tick(hello.id); o.state = 'sending'; o.began = now; this.say('They said hello back. Here comes the message.'); return true; }
      if (hello) { o.state = 'sending'; o.began = now; return false; }
      if (!o.syn || late(o.syn)) {
        if (o.syn && o.syn.tries >= MAX_TRIES) return quit();
        this.say(o.syn ? 'No answer. Knocking again.' : this.peers() ? 'Knocking.' : 'Left a note. Nobody else has the list open yet.');
        o.syn = post('Say hello (SYN)', `tlp/1 syn ${o.call} ${o.parts.length} ${chars(o.text).length} ${o.pace}`, o.syn);
        return true;
      }
      // nobody was home when we knocked, so the waiting only starts once somebody is
      if (!this.peers()) o.syn.at = now;
      return false;
    }

    // Someone lost a packet for good and wants another copy
    const nak = l.all().find((t) => { const h = parse(t.notes); return !t.done && h?.kind === 'nak' && h.call === o.call; });
    if (nak) {
      const h = parse(nak.notes) as { n: number };
      const s = o.packets[h.n - 1];
      if (s) { l.remove(s.task); s.task = ''; s.acked = false; s.at = -Infinity; o.state = 'sending'; } // that tick was a lie
      l.tick(nak.id);
      return true;
    }

    o.packets.forEach((s) => { if (s && !s.acked && get(s)?.done) { s.acked = true; o.window = Math.min(MAX_WINDOW, o.window + 1); } });

    if (o.state === 'sending') {
      const write = (i: number, old: Sent | null) => {
        const lost = this.loseNext; this.loseNext = false;
        o.packets[i] = post(`Packet ${i + 1} of ${o.parts.length}: "${o.parts[i]}"${old ? ' (again)' : ''}`, `tlp/1 data ${o.call} ${i + 1} ${o.parts.length} ${check(i + 1 + o.parts[i])}`, old, lost);
      };
      const i = o.packets.findIndex((s) => s && !s.acked && late(s));
      if (i >= 0) {
        const s = o.packets[i]!;
        if (s.tries >= MAX_TRIES) return quit();
        o.window = Math.max(1, o.window >> 1); o.resent++;
        this.say(`Nobody ticked packet ${i + 1}. Writing it out again.`);
        write(i, s);
        return true;
      }
      const next = o.packets.indexOf(null);
      const waiting = o.packets.filter((s) => s && !s.acked).length;
      if (next >= 0 && waiting < o.window) { write(next, null); this.say(`Packet ${next + 1} of ${o.parts.length} is on the list.`); return true; }
      if (next < 0 && !waiting) o.state = 'closing'; else return false;
    }

    if (get(o.fin)?.done) {
      o.state = 'done'; o.took = now - o.began;
      this.say('Delivered. All of it, in order, for some reason.');
      return false;
    }
    if (!o.fin || late(o.fin)) {
      if (o.fin && o.fin.tries >= MAX_TRIES) return quit();
      o.fin = post('Hang up (FIN)', `tlp/1 fin ${o.call}`, o.fin);
      return true;
    }
    return false;
  }
}

export const rate = (o: Outgoing) => {
  const bytes = new TextEncoder().encode(o.text).length, s = Math.max(o.took / 1000, 0.1);
  return `${bytes} byte${bytes === 1 ? '' : 's'} in ${s < 90 ? `${s.toFixed(1)} seconds` : `${(s / 60).toFixed(1)} minutes`}, or ${(bytes / s).toFixed(s < 90 ? 1 : 2)} bytes a second`;
};
