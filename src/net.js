// The link between two phones. They find each other through the public PeerJS service with a six-digit
// code, then talk directly (WebRTC), or through its relay when the networks do not let them.
// window.__net (tests): { peer: PeerJS options, lat, jit, loss }
const T = () => window.__net || {}, PRE = 'ligne-de-fond-1-', rand = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
let lib = null; const load = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js'; s.onload = () => ok(window.Peer); s.onerror = () => { lib = null; no(new Error('peerjs')); }; document.head.append(s); });

export class Room {
  /** code: null to open a room, or the code of a friend's. on: { state(name), data(object) }
   *  states: 'open' (code ready), 'linked', 'broken' (trying again), then finally 'none' (no such room), 'full', 'noway' (cannot reach the friend), 'offline', 'gone' */
  constructor(code, on, patient = false) { this.patient = patient; /* came by a link: the friend may still be in the messaging app */ this.host = !code; this.code = code || ''; this.on = on; this.state = ''; this.token = String(rand(1e9)); this.gap = 0; this.dead = false; this.#start(); this.timer = setInterval(() => this.#watch(), 1000); }
  #set(s) { if (this.dead || this.state === s) return; this.state = s; if (['none', 'full', 'noway', 'offline', 'gone'].includes(s)) this.close(); this.on.state(s); }
  async #start() {
    let Peer; try { Peer = await load(); } catch { return this.#set('offline'); } if (this.dead) return;
    if (this.host && !this.code) this.code = String(100000 + rand(900000));
    const o = { debug: 0, ...T().peer }, p = this.peer = this.host ? new Peer(PRE + this.code, o) : new Peer(o);
    p.on('open', () => { if (p !== this.peer) return; if (this.host) { if (!this.linked) this.#set('open'); } else if (!this.conn?.open) this.#dial(); });
    p.on('connection', c => c.on('open', () => {
      if (this.dead) return c.close(); const tk = c.metadata?.token; if (this.guest && this.guest !== tk) { c.send({ full: 1 }); return setTimeout(() => c.close(), 500); }
      this.guest = tk; this.#use(c);
    }));
    p.on('disconnected', () => { if (!this.dead && p === this.peer && !document.hidden) setTimeout(() => { if (!this.dead && p === this.peer && p.disconnected && !p.destroyed) p.reconnect(); }, 800); });
    p.on('error', e => {
      if (this.dead || p !== this.peer) return;
      if (e.type === 'unavailable-id') { if (this.linked || this.opened) return this.#again(); this.code = ''; return this.#again(); }
      if (e.type === 'peer-unavailable') { if (!this.linked) { if (this.patient && this.gap < 21) setTimeout(() => !this.linked && this.#dial(), 2000); else this.#set('none'); } return; }
      if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { if (this.conn?.open) return; if (this.linked || this.opened) return this.#again(); this.tries = (this.tries || 0) + 1; this.tries > 2 ? this.#set('offline') : this.#again(); }
    });
    if (this.host) p.on('open', () => { this.opened = true; });
  }
  #again() { const p = this.peer; this.peer = null; p?.destroy(); clearTimeout(this.re); this.re = setTimeout(() => { if (!this.dead) this.#start(); }, 1500); }
  #dial() {
    if (this.dead || !this.peer?.open) return; this.dialT = 0; const c = this.peer.connect(PRE + this.code, { reliable: false, serialization: 'json', metadata: { token: this.token } }); this.pending = c; c?.on('open', () => { if (c === this.pending) this.#use(c); });
  }
  #use(c) {
    const old = this.conn; this.conn = c; if (old && old !== c) old.close(); this.gap = 0; this.linked = true;
    c.on('data', d => { const t = T(), go = () => { if (this.dead || c !== this.conn) return; this.gap = 0; if (d?.full) return this.#set('full'); if (d?.bye) return this.#set('gone'); this.#set('linked'); try { this.on.data(d); } catch (e) { if (e.message !== 'paquet') throw e; } }; t.lat ? Math.random() >= (t.loss || 0) && setTimeout(go, t.lat + Math.random() * (t.jit || 0)) : go(); });
    this.#set('linked');
  }
  // Counts seconds of silence, not the clock: a phone asleep in a pocket must not lose its room.
  #watch() {
    this.gap++; this.dialT = (this.dialT || 0) + 1;
    if (!this.linked) { if (!this.host && this.gap > 25) this.#set(this.peer?.open ? 'noway' : 'offline'); return; }
    if (this.gap > 4) { this.#set('broken'); if (!this.host && this.dialT > 6) this.peer?.open ? this.#dial() : this.peer?.disconnected && !this.peer.destroyed && this.peer.reconnect(); }
    if (this.gap > 60) this.#set('gone');
  }
  /** Back from another app: the way to the meeting point may have been cut meanwhile. */
  wake() { const p = this.peer; if (this.dead) return; if (!p || p.destroyed) this.#again(); else if (p.disconnected) p.reconnect(); }
  send(d) { const c = this.conn; if (c?.open && (c.dataChannel?.bufferedAmount || 0) < 40000) c.send(d); }
  close(bye = false) {
    if (this.dead) return; if (bye) for (let i = 0; i < 3; i++) this.send({ bye: 1 }); this.dead = true; clearInterval(this.timer); clearTimeout(this.re); const p = this.peer; setTimeout(() => p?.destroy(), bye ? 400 : 0);
  }
}

// Friends met once can call each other without a code: while the game is open, each phone listens under
// its own long random name, known only to the friends it has played with.
export class Bell {
  /** on(message, reply): somebody rings; state(name): 'away' when the friend being called is not there */
  constructor(id, on, state) { this.id = id; this.on = on; this.state = state; this.wait = 4000; this.#open(); }
  async #open() {
    let Peer; try { Peer = await load(); } catch { return this.#later(); }
    const p = this.peer = new Peer('ligne-de-fond-u-' + this.id, { debug: 0, ...T().peer });
    p.on('open', () => { this.wait = 4000; this.#ring(); }); p.on('connection', c => c.on('data', d => this.on(d, r => c.open && c.send(r))));
    p.on('disconnected', () => { if (p === this.peer && !document.hidden) setTimeout(() => this.wake(), 1500); });
    p.on('error', e => { if (p !== this.peer) return; if (e.type === 'peer-unavailable') { this.pending = null; if (this.call) this.state('away'); } else if (p.destroyed || !p.open) this.#later(); });
  }
  #later() { const p = this.peer; this.peer = null; p?.destroy(); clearTimeout(this.re); this.re = setTimeout(() => this.#open(), this.wait); this.wait = Math.min(60000, this.wait * 2); }
  wake() { const p = this.peer; if (p && !p.destroyed && p.disconnected) p.reconnect(); }
  /** Calls a friend again and again until hangUp(). message(): what to send, or null while there is nothing to say yet */
  ring(u, message) { this.hangUp(); this.call = { u, message }; this.timer = setInterval(() => this.#ring(), 2500); this.#ring(); }
  #ring() {
    const k = this.call, p = this.peer, m = k?.message(); if (!m || !p?.open) return; if (k.conn?.open) return k.conn.send(m);
    if (this.pending && performance.now() - this.pending < 9000) return; this.pending = performance.now();
    const c = p.connect('ligne-de-fond-u-' + k.u, { reliable: true, serialization: 'json' }); c?.on('open', () => { this.pending = null; if (this.call !== k) return c.close(); k.conn = c; c.send(k.message()); }); c?.on('data', d => this.call === k && this.on(d, () => {}));
  }
  hangUp() { const c = this.call?.conn; this.call = this.pending = null; clearInterval(this.timer); if (c?.open) { c.send({ x: 1 }); setTimeout(() => c.close(), 400); } }
}
