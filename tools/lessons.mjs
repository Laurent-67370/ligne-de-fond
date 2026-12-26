// The first lessons and the profile, through the real page. usage: node tools/lessons.mjs <outdir>
process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg, step, snap } = await import('./shot.mjs'); import assert from 'node:assert';
const ev = (f, a) => pg.evaluate(f, a), text = s => pg.textContent(s);
await ev(() => { localStorage.clear(); __game.cfg.learnt = 0; __game.home(); }); await step(3); assert.match(await text('#screen'), /Apprendre/); await snap('accueil-debut'); await pg.click('#screen [data-go=learn]');
// Plays a lesson the way its instructions say; wrong: does something else, which must not count
const run = (n, wrong) => ev(([n, wrong]) => { const G = __game; window.__skipDraw = true; const key = (c, d) => dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c })), up = () => ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(c => key(c, false)); const at = G.lesson?.i; let i = 0;
  for (; i < n && G.lesson?.i === at; i++) { const M = G.M, p = M.p[0], l = G.lesson; up();
    if (l.i === 0 && !l.done) { const w = [[-2.8, 11.6], [2.8, 11], [0, 7.5]][l.k]; if (Math.abs(w[0] - p.x) > .3) key(w[0] > p.x ? 'ArrowRight' : 'ArrowLeft', true); if (Math.abs(w[1] - p.z) > .3) key(w[1] < p.z ? 'ArrowUp' : 'ArrowDown', true); }
    else if (l.i === 4) { if (M.phase === 'serve' && !M.toss && M.phaseT > .6) M.press(0, 'flat'); else if (M.toss && M.phaseT > .78 && M.toss.rel === undefined) M.release(0); }
    else { const type = l.i === 3 && !wrong ? ['slice', 'lob', 'drop'][Math.min(2, l.k)] : 'top'; if (M.phase === 'rally' && M.last === 1 && !p.arm && !p.swing && M.t - M.pathT > .3) M.press(0, type); if (l.i === 2 && p.arm) key((l.k % 2 ? 1 : -1) * (wrong ? -1 : 1) > 0 ? 'ArrowRight' : 'ArrowLeft', true); }
    G.tick(1 / 60); } up(); window.__skipDraw = false; G.tick(.0001); return { i, k: G.lesson?.k, at: G.lesson?.i, mode: G.mode }; }, [n, wrong]);
for (let i = 0; i < 5; i++) {
  assert.equal(await ev(() => __game.lesson.i), i); await step(20); await snap('lecon' + (i + 1)); assert.match(await text('#board'), new RegExp(`Leçon ${i + 1} sur 5`)); assert(await ev(() => document.body.dataset.hint), 'the control lights up');
  if (i === 2 || i === 3) { const r = await run(1300, true); assert.equal(r.k, 0, 'a wrong stroke does not count'); }
  const r = await run(9000, false); console.log('leçon', i + 1, Math.round(r.i / 60), 's'); assert(i === 4 ? r.mode === 'results' : r.at === i + 1, JSON.stringify(r)); }
assert.equal(await ev(() => __game.cfg.learnt), 1); await step(2); await snap('lecons-fin'); await pg.click('#screen [data-go=home]'); await step(3); assert.doesNotMatch(await text('#screen'), /Apprendre/);
// pause, restart and leave
await ev(() => { __game.startLesson(1); __nativeBack(); }); assert.match(await text('#screen'), /Quitter les leçons/); await pg.click('[data-go=restart]'); assert.equal(await ev(() => __game.lesson.i), 1); await ev(() => __nativeBack()); await pg.click('#screen [data-go=home]'); await ev(() => __game.play()); assert.equal(await ev(() => __game.lesson), null); assert.equal(await ev(() => document.body.dataset.hint), ''); assert.doesNotMatch(await text('#board'), /Leçon/);
// profile: old online matches feed the first records, then every match counts
await ev(() => { localStorage.setItem('ldf.hist', JSON.stringify([{ t: 1, u: 'x', w: 1, sc: '7-3', c: 0, top: [187, 150], ace: [4, 1], long: 21 }])); localStorage.setItem('ldf.rec', '{"w":3,"l":1}'); __game.home(); }); await pg.click('.rail [data-go=prof]'); let t = await text('#screen'); assert.match(t, /187 km\/h/); assert.match(t, /21 frappes/); assert.match(t, /3 \(75 %\)/);
await ev(() => { __game.play(); const S = __game.M.score; while (S.winner < 0) S.point(0); __game.results(); }); const R = await ev(() => JSON.parse(localStorage.getItem('ldf.rec'))); assert.deepEqual([R.w, R.l, R.run, R.top, R.ace], [4, 1, 1, 187, 4]);
await pg.click('#screen [data-go=home]'); await pg.click('.rail [data-go=prof]'); await step(40); await snap('profil'); assert.match(await text('.hist'), /Victoire/); const me = await ev(() => __game.cfg.me); await pg.click('[data-inc=me]'); assert.deepEqual(await ev(() => [__game.tab, __game.cfg.me]), ['prof', (me + 1) % 9]);
console.log('LEÇONS OK'); process.exit(process.exitCode || 0);
