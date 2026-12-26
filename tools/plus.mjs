// Career, own player, challenges, entrance, umpire and trophy, through the real page. usage: node tools/plus.mjs <outdir>
process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg, step, snap, bot } = await import('./shot.mjs'); import assert from 'node:assert';
const ev = (f, a) => pg.evaluate(f, a), text = s => pg.textContent(s), go = k => pg.click(`#screen [data-go=${k}]`);
await ev(() => { localStorage.clear(); window.speechSynthesis && (speechSynthesis.speak = () => { }); __game.cfg.fmt = 0; __game.home(); }); await step(3);
// my own player
await go('look'); await step(30); assert.equal(await ev(() => __game.cfg.me), 8); for (const k of ['k_f:6', 'lp:0', 'k_t:10', 'lp:1', 'k_b:2', 'lp:2', 'k_a:7', 'lp:3', 'k_r:5', 'k_one:1']) await pg.click(`[data-set="${k}"]`); await pg.fill('.name input', 'Zoé'); await step(40); await snap('moi');
assert.deepEqual(await ev(() => __game.cfg.kit.f + ',' + __game.cfg.kit.t + ',' + __game.cfg.kit.one), '6,10,1'); await go('lookok'); await step(30); await snap('accueil'); assert.match(await text('.who'), /Zoé/); assert(await ev(() => __game.who(8).pic?.startsWith('data:image')), 'portrait');
await pg.click('.rail [data-go=quick]'); await step(5); await snap('match'); assert(await ev(() => [...document.querySelectorAll('img[data-own]')].every(e => e.src.startsWith('data:'))));
// career: title in the first tournament
await pg.click('.rail [data-go=car]'); await step(20); await snap('car0'); await go('cnew'); await step(20); await snap('car1'); await go('center'); await step(3); await snap('tableau'); await go('cplay');
assert.equal(await ev(() => __game.mode), 'intro'); await step(70); await snap('entree1'); await step(170); await snap('entree2'); await step(180); assert.equal(await ev(() => __game.mode), 'play'); await step(20); assert(await ev(() => window.__calls?.some(c => /service/.test(c))), 'the umpire opens the match');
assert(await bot(9000, "M.score.pts[0] + M.score.pts[1] >= 2") >= 0); console.log('arbitre :', JSON.stringify(await ev(() => window.__calls)));
for (let k = 0; k < 3; k++) { await ev(() => { const S = __game.M.score; while (S.winner < 0) S.point(0); }); await bot(6000, "M.phase === 'over'"); await step(400); if (k < 2) { assert.equal(await ev(() => __game.mode), 'results'); assert.match(await text('#screen'), /Tour suivant/); await go('cdraw'); await go('cplay'); await ev(() => __game.endIntro()); await step(2); } }
assert.equal(await ev(() => __game.mode), 'cup'); await step(60); await snap('coupe'); await go('cupok'); await step(5); await snap('bilan'); assert.match(await text('#screen'), /Tournoi remporté/); await go('car'); await step(5); await snap('car2'); assert.deepEqual(await ev(() => [__game.career.titles.length, __game.career.week, __game.career.w]), [1, 1, 3]);
const free = await ev(() => __game.career.free); assert.equal(free, 8); await go('cup'); await pg.click('[data-sk=srv]'); assert.equal(await ev(() => __game.career.sk.srv), .6); await step(2); await snap('progres'); await go('car'); await go('crank'); await step(2); await snap('classement'); await ev(() => __nativeBack()); await go('crest'); await step(2); assert.equal(await ev(() => __game.career.week), 2);
// leaving in mid-match keeps the career
await go('center'); await go('cplay'); await ev(() => __nativeBack()); await step(30); await ev(() => __nativeBack()); await step(2); assert.match(await text('#screen'), /carrière conservée/); await go('car'); assert.match(await text('#screen'), /contre/); await ev(() => __nativeBack());
// challenges
await pg.click('.rail [data-go=train]'); await step(5); await snap('defis');
for (const id of ['cibles', 'long', 'amorties', 'volees', 'serie', 'service']) { await ev(id => { __game.startDrill(id); }, id); assert(await bot(9000, 'M.phase === "over" && M.phaseT > .2') >= 0, id); await step(2); if (id === 'cibles' || id === 'volees' || id === 'service') await snap('defi-' + id); for (let k = 0; k < 40 && await ev(() => __game.mode) === 'play'; k++) await bot(900, 'window.__game.mode !== "play"'); assert.equal(await ev(() => __game.mode), 'results', id); console.log(id, (await text('.score')).trim()); }
await step(2); await snap('defi-fin'); await go('dagain'); await step(5); assert.equal(await ev(() => __game.drill.i), 0); await ev(() => __nativeBack()); await go('train'); assert.equal(await ev(() => __game.tab), 'train');
// the ordinary tournament and match still go
await ev(() => { __game.cfg.me = 0; __game.home(); }); await pg.click('.rail [data-go=tour]'); await go('start'); await go('tplay'); assert.equal(await ev(() => __game.mode), 'intro'); await pg.click('#intro'); await step(2); assert.equal(await ev(() => __game.mode), 'play'); assert.equal(await ev(() => __game.drill), null);
await ev(() => { __game.cfg.intro = 0; __game.play(false, { intro: true }); }); assert.equal(await ev(() => __game.mode), 'play');
console.log('PLUS OK'); process.exit(process.exitCode || 0);
