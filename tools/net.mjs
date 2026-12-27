// Two phones, two halves of the same match, over a fake network with delay, jitter and loss: do they agree, and does the ball move smoothly?
import assert from 'node:assert'; import { Duel } from '../src/duel.js'; import { FORMATS } from '../src/rules.js'; import { PLAYERS, COURTS, LEVELS } from '../src/data.js'; import { DT } from '../src/physics.js';
let seed = 11; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); let bad = 0;
const pct = (a, q) => a.sort((x, y) => x - y)[Math.floor(a.length * q)] ?? 0;
function run(name, lat, jit, loss, fps = [60, 60], cut = null, pair = false) {
  const first = 0, log = [[], []], swap = i => i & 1 ? i : 2 - i, hits = [[], []], D = [0, 1].map(i => new Duel(1, { players: pair ? [PLAYERS[i ? 1 : 2], PLAYERS[4], PLAYERS[i ? 2 : 1], PLAYERS[7]] : i ? [PLAYERS[1], PLAYERS[2]] : [PLAYERS[2], PLAYERS[1]], host: !i, level: LEVELS[pair ? 1 : 0], court: COURTS[1], format: FORMATS.court, first: i && !pair ? 1 - first : first, rnd, on: (e, d) => { if (e === 'end') { log[i].push([d.kind, d.w === undefined ? '' : i && !pair ? 1 - d.w : d.w, d.why, d.rally]); over[i] = 0; } if (e === 'hit') { hitAt[i] = now; hits[i].push(i && pair ? swap(d.who) : d.who); } } }));
  const wire = [], over = [0, 0], prev = [null, null], jump = [], fixes = [], rates = [], gaps = [], hitAt = [0, 0], frame = [0, 0], acc = [0, 0], arm = [0, 0]; let now = 0, stale = 0;
  for (; now < 1500e3 && !D.every(d => d.M.score.winner >= 0); now++) {
    for (let j = wire.length - 1; j >= 0; j--) if (wire[j].at <= now) { const [w] = wire.splice(j, 1); D[w.to].receive(JSON.parse(w.s), now); }
    for (const i of [0, 1]) {
      if (now < frame[i]) continue; const dt = 1 / fps[i]; frame[i] += dt * 1000; const d = D[i], M = d.M, p = M.p[0];
      if (!d.stuck(now)) {
        // a plausible human: serves in the zone, strikes most balls, aims about
        if (M.phase === 'serve' && M.server === 0) { if (!M.toss && M.phaseT > .6) { M.press(0, M.second ? 'top' : 'flat'); arm[i] = .7 + rnd() * .16; } else if (M.toss && M.phaseT > arm[i] && M.toss.rel === undefined) M.release(0); }
        else if (M.phase === 'rally' && M.taker === 0 && !p.arm && !p.swing && M.t - M.pathT > .25 + rnd() * .3) { p.stick.x = rnd() * 1.6 - .8; p.stick.y = rnd() - .5; M.press(0, ['top', 'top', 'flat', 'slice', 'lob', 'drop'][Math.floor(rnd() * 6)]); }
        else if (M.phase === 'rally' && !p.arm) p.stick.x = p.stick.y = 0;
        acc[i] += dt; const ph = M.phase, r0 = M.rally, hit = hitAt[i]; let n = 0; while (acc[i] >= DT) { acc[i] -= DT; const F = M.fix.join(); d.step(); n++; if (M.fix.join() !== F && hitAt[i] === now && !M.own[M.last]) { fixes.push(Math.hypot(...M.fix)); if (process.env.V && pair && fixes.at(-1) > .5) console.log(i ? 'invité' : 'hôte', M.last, M.lastKind, 'rally', M.rally, M.fix.map(v => v.toFixed(2)).join(' '), 'age', M.age?.toFixed(2)); } }
        const b = M.snap().b; if (prev[i] && ph === 'rally' && M.phase === 'rally' && r0 === M.rally) jump.push(Math.hypot(b[0] - prev[i][0], b[1] - prev[i][1], b[2] - prev[i][2]) / (n * DT || 1)); prev[i] = b;
        if (M.phase === 'rally' && M.own[M.last] && !M.own[M.taker] && M.age > .05 && M.bounces < 2) rates.push(M.age / (M.t - M.pathT));
        if (M.phase === 'over') { over[i] += dt; if (over[i] > .8 && M.score.winner < 0) d.setReady(); }
      } else stale++;
      if (!(cut && now > cut[0] && now < cut[1]) && rnd() >= loss) wire.push({ at: now + lat + rnd() * jit + (rnd() < .02 ? jit * 2 : 0), to: 1 - i, s: JSON.stringify(d.packet()) });
    }
  }
  const same = JSON.stringify(log[0]) === JSON.stringify(log[1]) && (!pair || hits[0].join() === hits[1].join()), done = D.every(d => d.M.score.winner >= 0), agree = done && D[0].M.score.winner === (pair ? D[1].M.score.winner : 1 - D[1].M.score.winner) && JSON.stringify(D[0].M.stats) === JSON.stringify(pair ? D[1].M.stats : [...D[1].M.stats].reverse());
  const pts = log[0].filter(e => e[0] === 'point'), ral = pts.reduce((a, e) => a + e[3], 0) / pts.length, v = pct(jump, .9999), f95 = pct(fixes, .95), slow = pct(rates, .05), ok = same && agree && v < 75 && f95 < (lat > 120 ? .9 : .5);
  if (!ok) bad++; console.log(ok ? 'ok ' : 'KO ', name.padEnd(26), `${pts.length} points, ${ral.toFixed(1)} frappes, écart à la frappe ${pct(fixes, .5).toFixed(2)} / ${f95.toFixed(2)} m, balle au plus lent ${(slow * 100).toFixed(0)} %, vitesse max ${v.toFixed(0)} m/s, retard ${(D[0].off * 1000).toFixed(0)}+${(D[1].off * 1000).toFixed(0)} ms, images figées ${stale}${same ? '' : ' DÉSACCORD'}${done ? '' : ' INACHEVÉ'}`);
  if (!same) { const k = log[0].findIndex((e, j) => JSON.stringify(e) !== JSON.stringify(log[1][j])); console.log(k, log[0].slice(k, k + 2), log[1].slice(k, k + 2)); } if (!done) console.log(D.map(d => [d.M.phase, d.turn, d.ready, d.farReady, d.M.last, d.M.t, d.farT, d.inbox.length]));
}
const part = process.argv[2] || 'all'; if (part !== 'double') {
run('même Wi-Fi', 4, 6, 0); run('fibre', 18, 10, .002); run('4G', 45, 35, .01); run('4G faible', 80, 80, .05); run('très mauvais', 150, 120, .1);
run('téléphones 30 et 60 im/s', 35, 25, .01, [30, 60]); run('coupure de 3 s', 35, 20, .01, [60, 60], [40e3, 43e3]);
} if (part !== 'simple') {
// The two friends on the same side, against two computers played by the first phone
run('double, Wi-Fi', 4, 6, 0, undefined, null, true); run('double, 4G', 45, 35, .01, undefined, null, true); run('double, 4G faible', 80, 80, .05, undefined, null, true); run('double, très mauvais', 150, 120, .1, undefined, null, true); run('double, 30 et 60 im/s, coupure', 35, 25, .01, [30, 60], [40e3, 43e3], true);
}
// Rubbish from the network must never reach the match.
const d = new Duel(1, { players: [PLAYERS[0], PLAYERS[1]], level: LEVELS[0], court: COURTS[0], format: FORMATS.tb, first: 0 }), good = d.packet(); for (const x of [{ t: 'a' }, { p: [1] }, { p: Array(9).fill(null) }, { e: [[1, 0, 'hit', { b: [1] , type: '<b>', kind: 'fh', speed: 1 }]] }, { e: [[1, 0, 'zzz', {}]] }]) assert.throws(() => d.receive({ ...good, ...x }, 0)); assert.equal(d.inbox.length, 0);
const D4 = h => new Duel(1, { players: [0, 1, 2, 3].map(i => PLAYERS[i]), host: h, level: LEVELS[0], court: COURTS[0], format: FORMATS.tb, first: 0 }), g4 = D4(true).packet(), e4 = D4(false); e4.receive(g4, 0); for (const x of [{ x: undefined }, { x: [] }, { x: [{ p: [1] }, {}] }, { e: [[1, 0, 'hit', { b: Array(9).fill(0), type: 'top', kind: 'fh', speed: 1, who: 7, to: 0 }]] }]) assert.throws(() => e4.receive({ ...g4, ...x }, 0));
console.log(bad ? bad + ' PROBLÈMES' : 'RÉSEAU OK'); process.exit(bad ? 1 : 0);
