// One match shared by two phones. Each phone runs its own half: its player answers at once, the far
// player is played back a few hundredths of a second late, and nobody ever waits for the network.
// Each side sees itself at the bottom of the court: the far half is the same court turned round.
// In a double the two friends share the near side, nothing is turned round, and the phone of the host also plays the two
// computers: see `pair`. Each phone calls its own player 0 and the friend 2.
// No DOM here: tools/net.mjs runs two of these against each other over a bad fake network.
import { Match } from './match.js';
import { DT } from './physics.js';
const num = v => { if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error('paquet'); return v; }, r4 = v => Math.round(v * 1e4) / 1e4, mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const TYPES = ['top', 'flat', 'slice', 'lob', 'drop', 'smash'], KINDS = ['serve', 'fh', 'bh', 'volley', 'smash'], ENDS = ['point', 'fault', 'let'], WHYS = ['Faute', 'Filet', 'Ace !', 'Point gagnant', 'Double faute'], STATS = ['aces', 'df', 'winners', 'errors', 'points', 'top', 'first', 'serves'];
const one = (l, v) => { if (!l.includes(v)) throw new Error('paquet'); return v; }, turn = (a, f) => a.map((v, i) => f[i] ? -v : v);
const swap = i => i === undefined || i & 1 ? i : 2 - i, who4 = v => one([0, 1, 2, 3], v);
const POSE = ['x', 'z', 'vx', 'vz', 'ph', 'prep', 'h', 'split', 'toss'];

export class Duel {
  /** id: number of the match in this room; o: options of Match, `first`: who serves first (0 = me); next(): a new point begins; host, in a double: the computers live here */
  constructor(id, o, next = () => {}) {
    this.pair = o.players.length > 2; const own = this.pair ? [true, !!o.host, false, !!o.host] : [true, false]; this.mine = this.pair && o.host ? [1, 3] : [];
    this.id = id; this.next = next; this.out = []; this.seq = this.got = 0; this.inbox = []; this.poses = []; this.late = []; this.rt = -1; this.heard = -1e9; this.farT = -1;
    this.off = this.farOff = .08; this.hold = this.farHold = 0; this.turn = 0; this.ready = this.farReady = 0;
    this.M = new Match({ ...o, human: this.pair ? [true, false, true, false] : [true, true], own, lead: o.host ? 0 : 1, net: (k, d) => this.#say(k, d) });
  }
  // The end of a rally and a stroke are turned round here, once, for the other side.
  #say(k, d) { if (k === 'hit') { if (this.pair) { d.who = swap(d.who); d.to = swap(d.to); } else { d.b = turn(d.b, [1, 0, 1, 1, 0, 1, 1, 0, 1]); delete d.who; delete d.to; } } this.out.push([++this.seq, this.M.t, k, d]); }
  setReady() { this.ready = this.turn + 1; }
  get waiting() { return this.ready > this.turn; }
  /** Why the match stands still: '' | 'hold' | 'stale' */
  stuck(now) { return this.M.score.winner >= 0 ? '' : this.farHold ? 'hold' : now - this.heard > 700 ? 'stale' : ''; }

  #body(s) { const w = s.s; return { du: s.due === null ? null : r4(s.due), p: POSE.map(k => r4(s[k])), ty: s.ty, w: w && [w.k, r4(w.u), r4(w.x), r4(w.y), r4(w.z), w.ty, w.v ? 1 : 0, r4(w.pw)] }; }
  packet() {
    const M = this.M, S = M.snap().p, X = this.mine.length ? { x: this.mine.map(i => this.#body(S[i])) } : {};
    return { m: this.id, t: M.t, o: r4(this.off), ...this.#body(S[0]), ...X, h: this.hold, rd: this.ready, a: this.got, n: M.rally, bt: M.phase === 'rally' && !M.own[M.last] ? r4(M.t - M.pathT) : null, e: this.out };
  }
  #read(k) {
    const v = k.p.map(num), q = { due: k.du == null ? null : num(k.du), ty: k.ty && one(TYPES, k.ty), s: k.w && { k: one([...KINDS], k.w[0]), u: num(k.w[1]), x: num(k.w[2]), y: num(k.w[3]), z: num(k.w[4]), ty: k.w[5] && one(TYPES, k.w[5]), v: !!k.w[6], pw: num(k.w[7]) } };
    if (v.length !== POSE.length) throw new Error('paquet'); POSE.forEach((n, i) => { q[n] = v[i]; }); const g = this.pair ? 1 : -1; q.x = clamp(g * q.x, -12, 12); q.z = clamp(g * q.z, -20, 20); q.vx *= g; q.vz *= g; return q;
  }
  /** What the other phone sent. Anything malformed throws before it can touch the match. */
  receive(k, now) {
    if (k.m !== this.id) return; const t = num(k.t), M = this.M, moved = t > this.farT;
    const q = this.#read(k); q.t = t; q.n = num(k.n); q.bt = k.bt === null ? null : num(k.bt); if (this.pair && !this.mine.length) { if (k.x.length !== 2) throw new Error('paquet'); q.more = k.x.map(x => this.#read(x)); }
    for (const [n, ts, kind, d] of k.e) if (n === this.got + 1) { this.inbox.push({ t: num(ts), kind, d: kind === 'hit' ? { b: d.b.map(num), type: one(TYPES, d.type), kind: one(KINDS, d.kind), speed: num(d.speed), ...(this.pair ? { who: who4(d.who), to: who4(d.to) } : {}) } : { kind: one(ENDS, kind === 'end' && d.kind), w: d.kind === 'point' ? one([0, 1], d.w) : undefined, why: d.why && one(WHYS, d.why), n: num(d.n), mk: d.mk && { x: num(d.mk.x), z: num(d.mk.z), ok: !!d.mk.ok, m: num(d.mk.m) }, st: [0, 1].map(i => Object.fromEntries(STATS.map(s => [s, num(d.st[i][s])]))) } }); this.got = n; }
    const a = num(k.a); this.out = this.out.filter(e => e[0] > a); this.farReady = Math.max(this.farReady, num(k.rd)); this.heard = now;
    if (!moved) { if (t === this.farT) this.farHold = num(k.h); return; }
    if (!this.hold && !k.h && !this.farHold && this.farT >= 0) { this.late.push([M.t, M.t - t]); }
    this.farT = t; this.farHold = num(k.h); this.farOff = clamp(num(k.o), 0, 1); this.poses.push(q); if (this.poses.length > 90) this.poses.shift();
  }
  // How far behind to play the other side: just enough for the slowest packets of the last two seconds.
  #clock() {
    const M = this.M, L = this.late; while (L.length && L[0][0] < M.t - 2) L.shift();
    if (L.length > 3) { const d = L.map(x => x[1]).sort((a, b) => b - a), want = d[Math.floor(d.length * .04)] + .012, gap = want - this.off; this.off += Math.abs(gap) > .3 ? gap : clamp(gap, -.1 * DT, .35 * DT); }
    this.rt = Math.max(this.rt, M.t - this.off);
  }
  #pose() {
    const P = this.poses, t = this.rt; if (!P.length) return; while (P.length > 2 && P[1].t <= t) P.shift();
    const a = P[0], b = P[1], d = Math.max(0, t - a.t);
    this.M.farPose(this.#between(a, b, t, a.t, b?.t, d), this.pair ? 2 : 1); a.more?.forEach((m, i) => this.M.farPose(this.#between(m, b?.more[i], t, a.t, b?.t, d), 1 + 2 * i));
    this.M.farAge = a.bt !== null && a.n === this.M.rally ? a.bt + d : this.M.t - this.M.pathT - this.off - this.farOff;
  }
  #between(a, b, t, ta, tb, d) {
    const q = { ...a }; if (b && t > ta && Math.hypot(a.x - b.x, a.z - b.z) < 2) { const k = clamp(d / (tb - ta), 0, 1); for (const f of ['x', 'z', 'vx', 'vz', 'ph', 'prep']) q[f] = mix(a[f], b[f], k); } else if (!b) { const e = Math.min(d, .12); q.x += q.vx * e; q.z += q.vz * e; }
    q.split += d; if (q.due !== null) q.due -= d; if (q.toss >= 0) q.toss += d; if (q.s) q.s = { ...q.s, u: q.s.u + d }; if (q.s?.u > .6) q.s = null; return q;
  }
  step() {
    const M = this.M; this.#clock();
    if (this.waiting && this.farReady > this.turn && M.phase === 'over') { this.turn++; M.next(); this.next(); }
    while (this.inbox.length && this.inbox[0].t <= this.rt + DT / 2 && !(M.phase === 'over' && this.inbox[0].kind === 'hit')) { const e = this.inbox.shift(); e.kind === 'hit' ? M.farHit(e.d) : M.farEnd(e.d); }
    this.#pose(); M.step();
  }
}
