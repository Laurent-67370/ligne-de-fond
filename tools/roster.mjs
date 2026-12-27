// The sixteen players: numbers, balance, old saves, late loading.  usage: node tools/roster.mjs <outdir>
process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg, step } = await import('./shot.mjs'); import assert from 'node:assert'; import fs from 'node:fs';
import { PLAYERS, NUMS, RING, ME, YOU, who, rowOf, num, turn, validKit, KIT, LEVELS, COURTS } from '../src/data.js'; import { play } from './sim.mjs'; const ok = t => console.log('ok', t);
assert.equal(PLAYERS.length, 16); assert.equal(new Set(PLAYERS.map(p => p.id)).size, 16); assert.equal(new Set(NUMS).size, 16); assert(!NUMS.includes(ME) && !NUMS.includes(YOU)); NUMS.forEach((n, f) => { assert.equal(rowOf(n), f); assert.equal(num(f), n); assert.equal(who(n), PLAYERS[f]); });
let k = 0; for (let i = 0; i < 17; i++) { assert.equal(turn(turn(k, 1, RING), -1, RING), k); k = turn(k, 1, RING); } assert.equal(k, 0); assert.equal(validKit({ ...KIT, f: 15 }).f, 15); assert.notEqual(validKit({ ...KIT, f: 16 })?.f, 16); ok('numéros');
for (const p of PLAYERS) for (const f of ['.bin', '-skin.webp', '-cloth.webp', '-folds.webp', '-bare.webp', '-masks.webp']) assert(fs.existsSync(`assets/players/${p.id}${f}`), p.id + f); for (const p of PLAYERS) { assert(fs.existsSync(`assets/ui/p-${p.id}.webp`)); } ok('fichiers');
// The newcomers against the first eight: nobody should be out of reach
const W = PLAYERS.map(() => [0, 0]); for (let a = 8; a < 16; a++) for (let b = 0; b < 8; b++) { const T = play(PLAYERS[a], PLAYERS[b], LEVELS[2], COURTS[(a + b) % 5], 2); assert(!T.stuck || T.pts > 60); /* a very long match is not a blocked one */ W[a][0] += T.wins[0]; W[a][1] += 2; W[b][0] += T.wins[1]; W[b][1] += 2; }
console.log(PLAYERS.map((p, i) => `${p.id} ${W[i].join('/')}`).join(', '));
// Everyone plays a point in the real game, and has a flag
const seen = await pg.evaluate(async () => { const { PLAYERS, NUMS, who } = await import('./src/data.js'), { flag } = await import('./src/ui.js'), out = []; for (const i of NUMS.slice(8)) { __game.cfg.me = i; __game.cfg.op = 0; __game.home(); out.push([who(i).name, document.querySelector('.stage b').textContent, /svg/.test(flag(who(i)))]); } return out; });
for (const [a, b, f] of seen) assert(a === b && f, a + ' / ' + b); ok('accueil et drapeaux');
// Saves from older versions, and rubbish
for (const [me, kit, want] of [[8, KIT, 8], [8, null, 0], [3, null, 3], [9, null, 0], [17, null, 17], [44, null, 0], ['x', null, 0]]) {
  await pg.evaluate(c => localStorage.setItem('ldf.cfg', JSON.stringify(c)), { me, kit, op: me === 44 ? 77 : 5, name: 'Léa' }); await pg.reload(); await pg.waitForFunction(() => window.__game, null, { polling: 50, timeout: 20000 });
  const early = await pg.evaluate(() => { const r = [__game.cfg.me, __game.cfg.op]; __game.cfg.op = 16; __game.home(); document.querySelector('[data-go=now]')?.click(); return r; }); await step(5); // plays at once, against somebody perhaps not loaded yet
  assert.equal(early[0], want, 'sauvegarde ' + me); await pg.evaluate(() => __game.cast); await step(5); assert.equal(await pg.evaluate(() => __game.M.p[1].d.id), PLAYERS[14].id); }
ok('anciennes sauvegardes, départ immédiat'); console.log('JOUEURS OK'); process.exit(process.exitCode || 0);
