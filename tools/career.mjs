// Headless checks of the career (ranking, draws, progress) and of the training challenges (can the stars be won?).
import assert from 'node:assert'; import { newCareer, enter, opponent, result, rest, ranking, rankOf, rival, level, train, qualified, CAL, CATS, ME_ID, SKILLS } from '../src/career.js';
import { DRILLS, score, starsFor, pace } from '../src/drills.js'; import { Match } from '../src/match.js'; import { FORMATS } from '../src/rules.js'; import { COURTS, LEVELS, dressed, KIT } from '../src/data.js';
let seed = 11; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const names = Array.from({ length: 31 }, (_, i) => rival(i).name); assert.equal(new Set(names).size, 31); for (let i = 0; i < 31; i++) for (const [k] of SKILLS) assert(rival(i)[k] > .3 && rival(i)[k] <= .97, names[i] + k);
for (let i = 1; i < 31; i++) assert(level(3 - i * .1, 1).err >= level(3 - (i - 1) * .1, 1).err - .45);
// Seasons with a given chance of winning each match
for (const [w, lo, hi] of [[0, 20, 32], [.6, 1, 16], [1, 1, 1]]) {
  let c = newCareer(1, 1, rnd); assert.equal(rankOf(c), 32); { const q = newCareer(1, 1, rnd); enter(q, rnd); while (!result(q, true, rnd)); console.log('après un premier titre :', rankOf(q) + 'e'); assert(rankOf(q) > 15 && rankOf(q) < 28); } let n = 0;
  for (let k = 0; k < 24; k++) {
    if (!qualified(c)) { assert.equal(CAL[c.week].cat, 3); rest(c, rnd); continue; }
    const cat = CATS[CAL[c.week].cat]; enter(c, rnd); assert.equal(new Set(c.run.rounds[0]).size, cat.size); let end = null, m = 0;
    while (!end) { const o = opponent(c); assert(o !== ME_ID && c.run.rounds.at(-1)[0] === ME_ID); c = JSON.parse(JSON.stringify(c)); end = result(c, rnd() < w, rnd); m++; } n += m; assert.equal(end.title, end.champ === ME_ID); if (w === 1) assert.equal(2 ** m, cat.size);
  }
  assert.equal(c.season, 4); assert.equal(c.week, 0); const r = rankOf(c); assert(r >= lo && r <= hi, `rang ${r} pour ${w}`); assert.equal(c.w + c.l, n); const free = c.free; while (SKILLS.some(([k]) => train(c, k))); for (const [k] of SKILLS) assert(c.sk[k] <= .98);
  console.log(`${w * 100} % de victoires : ${r}e mondial après 3 saisons, ${c.titles.length} titres, ${free} points de progression, n° 1 : ${ranking(c)[0].i === ME_ID ? 'vous' : names[ranking(c)[0].i]}`);
}
// A clumsy and a careful player on every challenge
const fail = [], me = dressed(KIT, 'Moi');
for (const D of DRILLS) { const out = []; for (const skill of [0, 1]) { let best = [], N = 12; for (let g = 0; g < N; g++) {
  const m = new Match({ players: [me, rival(0)], human: [true, D.opt?.serve ? true : false], level: LEVELS[1], court: COURTS[0], format: FORMATS.set, practice: true, assist: true, timing: false, rnd, ...D.opt }); let i = 0, pts = 0, T = D.aim(0, rnd, m.boxSide), hold = false;
  for (let k = 0; k < 120 * 200 && (!D.n || i < D.n); k++) { const p = m.p[0], inc = m.phase === 'rally' && m.last === 1, wob = (rnd() - .5) * (skill ? .1 : 1);
    if (m.phase === 'serve') { if (!m.toss && m.phaseT > .5) { m.press(0, 'top'); p.stick = { x: ((Math.abs(T.x) - 2.05) / 1.72) * m.boxSide + wob, y: 0 }; p.rel = .78 + (rnd() - .5) * (skill ? .06 : .3); } else if (m.toss && m.phaseT > p.rel && m.toss.rel === undefined) m.release(0); }
    else if (inc && !p.arm && !p.swing && m.t - m.pathT > .3) { m.press(0, D.id === 'amorties' ? 'drop' : skill || rnd() < .5 ? 'top' : 'flat'); const t = T?.r ? T : { x: D.id === 'volees' ? 2.6 * (rnd() < .5 ? -1 : 1) : 0 }; p.stick = { x: t.x / 3.75 + wob, y: T?.r ? (-T.z - 9.3) / 1.5 : D.id === 'long' ? .6 : 0 }; hold = m.t; }
    else if (p.arm && !p.arm.released && m.t - hold > (skill ? .3 : .6)) m.release(0); if (!inc && m.phase !== 'serve') p.stick = { x: 0, y: 0 }; m.step();
    if (m.phase === 'over' && m.phaseT > .3) { const s = score(D, m, T); if (s !== null) { i++; pts += s; if (!D.n && !s || pts > 60) break; } if (D.id === 'serie') m.level = pace(LEVELS[1], pts); m.next(); T = D.aim(i, rnd, m.boxSide); } }
  best.push(pts); } best.sort((a, b) => a - b); out.push([best[N >> 1], best.at(-1)]); }
  console.log(D.name.padEnd(14), 'étoiles à', D.stars.join('/'), '| maladroit', out[0].join(' max '), '| appliqué', out[1].join(' max ')); if (starsFor(D, out[1][1]) < 2) fail.push(D.name + ' trop dur'); if (starsFor(D, out[0][0]) > 2) fail.push(D.name + ' trop facile'); }
assert.deepEqual(fail, []); console.log('CARRIÈRE OK');
