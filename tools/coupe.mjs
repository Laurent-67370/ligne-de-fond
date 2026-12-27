// The doubles tournament on its own: draw, rounds, two copies that meet, copies that lie. node tools/coupe.mjs
import assert from 'node:assert/strict'; import * as C from '../src/cup.js';
const ids = ['a', 'b'], ok = i => Number.isInteger(i) && i >= 0 && i < 18 && i !== 8 && i !== 9, N = Array.from({ length: 18 }, (_, i) => i).filter(ok), force = p => p[0] * .02 + p[1] * .01;
let up = 0, all = 0;
for (let k = 0; k < 3000; k++) {
  const a = N[k % 16], b = N[(k * 7 + 3) % 16]; if (a === b) continue; let c = C.make({ w: { a, b }, f: k % 4, l: k % 4, pool: N.filter(i => i !== a && i !== b), now: 1.7e12 + k * 977 });
  assert.deepEqual(C.check(JSON.parse(JSON.stringify(c)), ids, ok, 8), c); const met = new Set();
  for (let r = 0; r < 3; r++) {
    const R = C.rounds(c, force), far = C.rounds(JSON.parse(JSON.stringify(c)), force); assert.deepEqual(R, far); assert.equal(R.length, r + 1); R.forEach((x, i) => { assert.equal(x.length, 8 >> i); assert.equal(x[0], 0); if (i) x.forEach((t, j) => assert(j ? [R[i - 1][j * 2], R[i - 1][j * 2 + 1]].includes(t) : t === 0)); });
    const v = C.rival(c, force); assert(!met.has(v) && v.length === 2); met.add(v); assert(!v.includes(a) && !v.includes(b)); assert.equal(C.level(c), Math.min(3, c.l + (r === 2 ? 1 : 0)));
    if (r === 1) { const x = R[1][1]; all++; if (force(c.t[x - 1]) >= Math.max(force(c.t[1]), force(c.t[2]))) up++; }
    const was = c; assert(C.live(c)); c = C.win(c); assert.equal(C.newer(was, c), c); assert.equal(C.newer(c, was), c); assert.equal(C.newer(C.lose(was), was).o, 1);
  }
  assert(!C.live(c) && c.r === 3); assert(C.check(c, ids, ok, 8)); assert.equal(C.rounds(c, force).length, 3); const again = C.make({ w: { a, b }, f: 0, l: 0, pool: N.filter(i => i !== a && i !== b), after: c.n, now: 5 }); assert.equal(C.newer(c, again), again);
}
const good = C.make({ w: { a: 8, b: 1 }, f: 0, l: 0, pool: N.filter(i => i > 1) }); assert(C.check(good, ids, ok, 8));
const bad = [null, 3, 'x', [], {}, { ...good, r: 4 }, { ...good, r: 3 }, { ...good, r: -1 }, { ...good, n: NaN }, { ...good, l: 9 }, { ...good, t: good.t.slice(1) }, { ...good, t: [...good.t.slice(1), [99, 3]] }, { ...good, t: [...good.t.slice(1), good.t[1]] }, { ...good, t: Array(7).fill(null) }, { ...good, w: null }, { ...good, w: { a: 8 } }, { ...good, w: { a: 8, b: good.t[0][0] } }, { ...good, w: { a: 8, b: '<b>' } }];
bad.forEach((v, i) => assert.equal(C.check(v, ids, ok, 8), null, 'accepté ' + i));
console.log('le plus fort passe', Math.round(up / all * 100), '%'); console.log('COUPE OK');
