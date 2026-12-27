// A tournament for teams of two: eight teams, three rounds. No display here.
// n: when it was drawn, which is also its name. r: the round, 3 once it is won. o: 1 when it is over. f, l: format and level.
// w: who we play, [me, partner] alone, or { my id: player, friend's id: player } at a distance. t: the seven other teams.
// Two friends each keep a copy. Everything else follows from these few figures, so both phones show the same draw.
const rng = s => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export function make({ w, f, l, pool, after = 0, now = Date.now(), rnd = Math.random }) {
  const p = [...pool]; for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return { n: Math.max(now, after + 1), r: 0, o: 0, f, l, w, t: Array.from({ length: 7 }, (_, i) => [p[i * 2], p[i * 2 + 1]]) };
}
export const live = c => !!c && !c.o, win = c => ({ ...c, r: c.r + 1, o: c.r > 1 ? 1 : 0 }), lose = c => ({ ...c, o: 1 });
export const level = c => Math.min(3, c.l + (c.r === 2 ? 1 : 0));
/** Of two copies, the one that knows more: the later draw, then the one that is over, then the one further on. */
export const newer = (a, b) => !a ? b : !b ? a : a.n !== b.n ? a.n > b.n ? a : b : a.o !== b.o ? a.o ? a : b : b.r > a.r ? b : a;
/** The teams still in at each round so far, ours is 0. force: the strength of a team. */
export function rounds(c, force) {
  const R = [[0, 1, 2, 3, 4, 5, 6, 7]]; for (let k = 1; k <= Math.min(2, c.r); k++) { const was = R[k - 1], d = rng(c.n % 4294967291 + k * 7919), next = [0]; for (let i = 2; i < was.length; i += 2) { const [a, b] = [was[i], was[i + 1]]; next.push(d() < .5 + (force(c.t[a - 1]) - force(c.t[b - 1])) * .3 ? a : b); } R.push(next); } return R;
}
export const rival = (c, force) => c.t[rounds(c, force)[Math.min(2, c.r)][1] - 1];
/** A copy that comes from another phone: a clean one, or null. ids: the two friends. ok: is this a player? */
export function check(v, ids, ok, own) {
  const int = (x, n) => Number.isInteger(x) && x >= 0 && x < n; if (!v || typeof v !== 'object' || !int(v.n, 1e14) || !int(v.r, 4) || !int(v.o, 2) || !int(v.f, 4) || !int(v.l, 4) || v.r === 3 && !v.o || !Array.isArray(v.t) || v.t.length !== 7) return null;
  const all = v.t.flat(); if (all.length !== 14 || new Set(all).size !== 14 || !v.t.every(p => Array.isArray(p) && p.length === 2) || !all.every(ok)) return null;
  const w = {}; for (const id of ids) { const p = Object.hasOwn(Object(v.w), id) ? v.w[id] : null; if (p !== own && !ok(p) || all.includes(p)) return null; w[id] = p; }
  return { n: v.n, r: v.r, o: v.o, f: v.f, l: v.l, w, t: v.t.map(p => [...p]) };
}
