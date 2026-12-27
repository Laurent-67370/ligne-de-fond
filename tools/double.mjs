// Doubles without a screen: do the four take turns to serve, does nobody serve or strike out of turn, are the rallies of a sensible length?
import assert from 'node:assert'; import { Match } from '../src/match.js'; import { FORMATS } from '../src/rules.js'; import { PLAYERS, COURTS, LEVELS } from '../src/data.js';
let bad = 0; const four = k => [0, 5, 3, 9].map(i => PLAYERS[(i + k) % PLAYERS.length]);
// 1. The order of service, whatever the score does: one game each, two points each in a tie-break.
for (const lead of [0, 1]) { const m = new Match({ players: four(0), human: [false, false, false, false], level: LEVELS[0], court: COURTS[0], format: FORMATS.trois, lead }), seq = [], S = m.score; let was = -1;
  for (let i = 0; i < 700 && S.winner < 0; i++) { assert.equal(m.server & 1, S.server); assert.equal(m.receiver & 1, 1 - S.server); const g = S.history.length * 100 + S.games[0] + S.games[1]; if (was !== g) { was = g; seq.push(m.server); } S.point(i % 9 < 4 ? 0 : 1); }
  for (let i = 4; i < seq.length; i++) if (seq[i] !== seq[i - 4]) { bad++; console.log('ordre', lead, seq.join('')); break; } assert.equal(new Set(seq.slice(0, 4)).size, 4); }
// 2. Whole matches between computers
LEVELS.forEach((level, L) => {
  let seed = 5 + L; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), n = 6, T = { pts: 0, shots: 0, whys: {}, wins: [0, 0], by: [0, 0, 0, 0], vol: 0, close: 0, frames: 0, min: 0 };
  for (let k = 0; k < n; k++) { let prev = -1; const m = new Match({ players: four(k), human: [false, false, false, false], level, court: COURTS[k % 5], format: FORMATS.court, rnd, on: (e, d) => { if (e === 'hit') { T.by[d.who]++; if (d.kind === 'volley' || d.kind === 'smash') T.vol++; if (d.kind !== 'serve' && !((d.who ^ prev) & 1)) { bad++; console.log('deux coups de suite de la même équipe'); } prev = d.who; } if (e === 'end' && d.kind === 'point') { T.pts++; T.shots += d.rally; T.whys[d.why] = (T.whys[d.why] || 0) + 1; } } });
    for (let i = 0; i < 120 * 1500 && m.score.winner < 0; i++) { m.step(); if (m.phase === 'rally') { T.frames++; for (const t of [0, 1]) if (Math.hypot(m.p[t].x - m.p[t + 2].x, m.p[t].z - m.p[t + 2].z) < .7) T.close++; } if (m.phase === 'over' && m.phaseT > .6) m.next(); if (i % 9 === 0) m.snap(); }
    if (m.score.winner < 0) bad++; else T.wins[m.score.winner]++; T.min += m.t / 60 / n; }
  const ral = T.shots / T.pts, sh = T.by.map(v => Math.round(100 * v / T.shots)), cl = 100 * T.close / T.frames; if (ral < 2.2 || ral > 15 || Math.min(...sh) < 12 || cl > 3) bad++;
  console.log(level.name.padEnd(14), T.pts, 'points,', ral.toFixed(1), 'frappes, victoires', T.wins.join('-'), ', part de chacun', sh.join('/'), '%, au filet', Math.round(100 * T.vol / T.shots), '%, partenaires l’un sur l’autre', cl.toFixed(1), '%', JSON.stringify(T.whys)); });
console.log(bad ? bad + ' PROBLÈMES' : 'DOUBLE OK'); process.exit(bad ? 1 : 0);
