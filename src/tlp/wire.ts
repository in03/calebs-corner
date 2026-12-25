// Keeps everyone's copy of the list the same. PeerJS does the introductions, then browsers talk directly.
// First one in holds the list open, everyone after joins them. If PeerJS can't be reached, tabs in the
// same browser can still find each other through a BroadcastChannel.
import Peer, { type DataConnection } from 'peerjs';
import type { Task, TodoList } from './list';

type Msg = { k: 'list'; tasks: Task[] } | { k: 'task'; task: Task } | { k: 'hello' | 'bye'; from: string };
export type Status = { peers: number; via: 'peerjs' | 'browser' | null };

export class Wire {
  private conns = new Set<DataConnection>();
  private tabs = new Set<string>();
  private peer?: Peer;
  private bc?: BroadcastChannel;
  private local = false;
  private misses = 0;
  private retry = 0;
  private closed = false;
  onStatus: (s: Status) => void = () => {};

  constructor(private list: TodoList, private room: string, private joinOnly: boolean) {
    list.onLocal = (task) => this.relay({ k: 'task', task });
    if ('BroadcastChannel' in globalThis) {
      this.bc = new BroadcastChannel(`tlp-${room}`);
      this.bc.onmessage = ({ data }) => this.fromTab(data);
      setTimeout(() => { if (!this.conns.size) this.goLocal(); }, 7000);
    }
    joinOnly ? this.join() : this.host();
    addEventListener('pagehide', () => this.close());
  }
  get peers() { return this.conns.size + this.tabs.size; }
  private status() { this.onStatus({ peers: this.peers, via: this.conns.size ? 'peerjs' : this.tabs.size ? 'browser' : null }); }

  // --- PeerJS ---
  private open(id?: string) {
    this.peer?.destroy();
    // Set window.TLP_BROKER to use your own PeerServer instead of the free public one
    const opts = { debug: 0, ...(globalThis as { TLP_BROKER?: object }).TLP_BROKER };
    const p = (this.peer = id ? new Peer(id, opts) : new Peer(opts));
    p.on('disconnected', () => { if (!this.closed && !p.destroyed) setTimeout(() => { if (p === this.peer && p.disconnected && !p.destroyed && !this.closed) p.reconnect(); }, 2000); });
    return p;
  }
  private get id() { return `calebtrevatt-tlp-${this.room}`; }
  private again(fn: () => void, ms: number) { clearTimeout(this.retry); if (!this.closed) this.retry = window.setTimeout(fn, ms); }

  private host() {
    const p = this.open(this.id);
    p.on('connection', (c) => this.adopt(c));
    p.on('error', (e) => {
      if (p !== this.peer) return;
      if (e.type === 'unavailable-id') this.join();
      else if (!this.conns.size) this.again(() => this.host(), 5000);
    });
  }
  private join() {
    const p = this.open();
    const dial = () => this.adopt(p.connect(this.id, { reliable: true }), () => this.again(() => this.join(), 500));
    p.on('open', () => { if (p === this.peer && !this.conns.size) dial(); });
    p.on('error', (e) => {
      if (p !== this.peer) return;
      if (e.type === 'peer-unavailable') {
        if (++this.misses % 4 === 0 && !this.joinOnly) this.host(); // nobody is holding the list open, so do it ourselves
        else this.again(() => this.join(), 1200);
      } else if (!this.conns.size) this.again(() => this.join(), 5000);
    });
  }
  private adopt(c: DataConnection, lost?: () => void) {
    const drop = () => { if (this.conns.delete(c)) { this.status(); if (!this.closed) lost?.(); } };
    c.on('open', () => { this.conns.add(c); this.misses = 0; c.send({ k: 'list', tasks: this.list.snapshot() }); this.status(); });
    c.on('data', (d) => { if ((d as Msg)?.k === 'bye') { c.close(); drop(); } else this.take(d as Msg, c); });
    c.on('close', drop);
    c.on('error', drop);
  }

  // --- same browser ---
  private goLocal() { this.local = true; this.bc?.postMessage({ k: 'hello', from: this.list.me }); }
  private fromTab(d: Msg) {
    if (d?.k === 'hello') {
      const known = this.tabs.has(d.from);
      this.local = true; this.tabs.add(d.from);
      if (!known) { this.goLocal(); this.bc?.postMessage({ k: 'list', tasks: this.list.snapshot() }); }
      this.status();
    } else if (d?.k === 'bye') { if (this.tabs.delete(d.from)) this.status(); } else if (this.local) this.take(d, this.bc!);
  }

  // --- both ---
  private take(d: Msg, from: DataConnection | BroadcastChannel) {
    const tasks = d?.k === 'task' ? [d.task] : d?.k === 'list' && Array.isArray(d.tasks) ? d.tasks.slice(0, 600) : [];
    // Pass on anything new, so a third or fourth person on the list hears about it too
    for (const task of tasks) if (this.list.merge(task)) this.relay({ k: 'task', task: this.list.tasks.get(task.id)! }, from);
  }
  private relay(m: Msg, except?: DataConnection | BroadcastChannel) {
    for (const c of this.conns) if (c !== except && c.open) c.send(m);
    if (this.local && this.bc && this.bc !== except) this.bc.postMessage(m);
  }
  private close() {
    if (this.closed) return;
    this.closed = true; clearTimeout(this.retry);
    for (const c of this.conns) if (c.open) c.send({ k: 'bye', from: this.list.me });
    this.bc?.postMessage({ k: 'bye', from: this.list.me });
    setTimeout(() => this.peer?.destroy(), 50);
    // Back button can bring a frozen page back to life. Start fresh if so.
    addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  }
}
