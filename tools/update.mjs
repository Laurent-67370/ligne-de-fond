// The installed game finds a newer version, says nothing when up to date or offline, and starts the download. usage: node tools/update.mjs <outdir>
process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg, step, snap } = await import('./shot.mjs'); let bad = 0;
const ok = (c, t) => { if (!c) bad++; console.log(c ? 'ok' : 'PROBLÈME', t); }, ev = (f, a) => pg.evaluate(f, a);
const { releaseNotes, BUILD } = await import('../src/version.js');
await pg.addInitScript(() => { window.LigneNative = { got: 0, update() { this.got++; }, vibrate() {}, speak() {}, quit() {}, link: () => '', share() {} }; });
let answer; await pg.route('https://api.github.com/**', r => answer(r));
const cors = { 'access-control-allow-origin': '*' }, rel = b => r => r.fulfill({ json: { name: `Ligne de Fond 9.9 (${b})`, body: releaseNotes() }, headers: cors });
const start = async a => { answer = a; await pg.reload(); await pg.waitForFunction(() => window.__game, null, { timeout: 20000, polling: 50 }); await ev(() => __game.cast); await ev(() => __game.home()); await pg.waitForTimeout(400); await step(2); };
const seen = () => ev(() => document.querySelector('.foot .new')?.textContent || '');
await start(rel(BUILD)); ok(!await seen() && await ev(() => !!document.querySelector('.ver')), 'à jour : rien de plus sur l’accueil');
await pg.click('.foot .ver'); await pg.waitForTimeout(300); ok(await ev(() => /Vous avez la dernière version/.test(document.querySelector('.pane').textContent)), 'toucher la version vérifie : rien de plus récent');
await start(r => r.abort()); ok(!await seen(), 'hors ligne : rien de plus sur l’accueil');
await start(r => r.fulfill({ status: 404, json: {}, headers: cors })); ok(!await seen(), 'publication en cours : rien de plus');
await start(rel(BUILD + 1)); ok(/Nouvelle version 9.9/.test(await seen()), 'nouvelle version : le bouton apparaît'); await snap('nouvelle-accueil');
await pg.click('.foot .new'); await step(2); ok(await ev(() => document.querySelectorAll('.news li').length) === 2, 'les deux nouveautés s’affichent'); await snap('nouvelle-detail');
await pg.click('[data-go=get]'); ok(await ev(() => LigneNative.got) === 1, 'Télécharger lance le téléchargement');
await ev(() => __nativeBack()); ok(/9.9/.test(await seen()), 'Retour ramène à l’accueil');
console.log(bad ? bad + ' PROBLÈMES' : 'MISE À JOUR OK'); process.exit(bad ? 1 : 0);
