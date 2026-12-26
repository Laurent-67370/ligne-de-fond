// Walks through the help as a player would: every question, every place it points to, the visit, the advice in a match.
// usage: node tools/aide.mjs <outdir> [0-2, one screen size]
const part = +(process.argv[3] || 0); process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg, step } = await import('./shot.mjs'); const out = process.argv[2]; let bad = 0;
const ok = (c, t) => { if (!c) bad++; console.log(c ? 'ok ' : 'KO ', t); }, ev = (f, a) => pg.evaluate(f, a), [w, h] = [[800, 360], [640, 320], [915, 412]][part];
await pg.emulateMedia({ reducedMotion: 'reduce' }); await pg.setViewportSize({ width: w, height: h });
const look = () => ev(() => { __game.guide.tick(); const G = document.querySelector('#guide'); if (G.hidden) return null; const [a, b] = [...G.children].map(e => e.getBoundingClientRect()), S = __game.guide, t = document.querySelector('#screen ' + S.steps[S.i].sel), q = t?.getBoundingClientRect();
  return { x: (a.left + a.right) / 2, y: (a.top + a.bottom) / 2, i: S.i, n: S.steps.length, sel: S.steps[S.i].sel, seen: !!q && q.width > 0 && Math.abs((q.left + q.right) / 2 - (a.left + a.right) / 2) < 6, over: a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom, off: b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight || G.querySelector('.say').scrollWidth > b.width + 1 }; });
async function walk(name, tap) { // tap: touch the place itself, otherwise press Next
  let n = 0, err = ''; for (; n < 12; n++) { await step(16); const s = await look(); if (!s) break; if (!s.seen) err = 'cible absente ' + s.sel; if (s.over) err = 'la bulle cache ' + s.sel; if (s.off) err = 'bulle hors écran ' + s.sel; if (n === 1 && !tap || name === 'level' && s.i === 2) await pg.screenshot({ path: `${out}/aide-${name}-${s.i}.png` }); if (err) break; if (tap && s.i < s.n - 1) await pg.mouse.click(s.x, s.y); else await pg.click('#guide .yes'); }
  if (err) await ev(() => __game.guide.stop()); return [n, err]; }
await ev(() => { __game.home(); }); ok(await ev(() => document.body.dataset.fresh === '1'), 'l’onglet Aide est signalé la première fois'); await pg.click('.rail [data-go=aide]'); ok(await ev(() => !document.body.dataset.fresh), 'puis plus du tout'); await step(20); await pg.screenshot({ path: `${out}/aide.png` });
await pg.click('[data-go=visit]'); let r = await walk('visite', false); ok(r[0] === 7 && !r[1], 'visite guidée, 7 étapes ' + r[1]);
const { HELP } = await import('../src/guide.js');
for (const [c, , qs] of HELP) for (const q of qs) {
  await pg.click('.rail [data-go=home]'); await pg.click('.rail [data-go=aide]'); await pg.click(`[data-cat=${c}]`); await pg.click(`[data-q=${q.id}]`);
  if (q.show) { await pg.click('[data-show]'); r = await walk(q.id, true); ok(r[0] === q.show.length && !r[1], `« ${q.q} » montré en ${r[0]} étapes ${r[1]}`); }
  else if (q.lesson !== undefined) { await pg.click('[data-try]'); await step(5); ok(await ev(() => __game.mode === 'play' && !!document.querySelector('.coach')), `« ${q.q} » ouvre une leçon`); await ev(() => __game.home()); }
  else if (q.drill) { await pg.click('.btns [data-drill]'); await step(5); ok(await ev(() => __game.mode === 'play' && !!__game.drill), `« ${q.q} » ouvre un défi`); await ev(() => __game.home()); }
  else if (q.demo) { for (let i = 0; i < 6; i++) { await pg.click(`[data-demo="${i}"]`); await step(46); if (i === 0 || i === 3) await pg.screenshot({ path: `${out}/aide-coup${i}.png` }); ok(await ev(() => !!__game.shown), 'coup montré ' + i); await step(12); } }
  else if (q.open) { await pg.click(`.btns [data-go=${q.open}]`); ok(await ev(() => __game.tab === 'opts'), `« ${q.q} » ouvre les commandes`); }
}
// The last place answers for real, Back closes the light, and the tab before decides the subject.
await pg.click('.rail [data-go=opts]'); await pg.click('.rail [data-go=aide]'); ok(await ev(() => document.querySelector('[data-cat=set]').getAttribute('aria-pressed') === 'true'), 'depuis Réglages, l’aide s’ouvre sur Régler');
await pg.click('[data-q=slow]'); await ev(() => __nativeBack()); ok(await ev(() => __game.tab === 'aide' && !!document.querySelector('.qs')), 'Retour revient aux questions'); await pg.click('[data-q=slow]'); await pg.click('[data-show]'); await step(16);
for (let i = 0; i < 2; i++) { const s = await look(); await pg.mouse.click(s.x, s.y); await step(16); } const b = await ev(() => { const q = document.querySelector('[data-set="q:0"]').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); await pg.mouse.click(...b); ok(await ev(() => __game.cfg.q === 0 && !__game.guide.on), 'toucher le réglage éclairé le change');
await ev(() => { __game.home(); __game.guide.start([{ sel: '.hero .go', t: 'x' }, { sel: '.who', t: 'y' }]); __nativeBack(); }); ok(await ev(() => !__game.guide.on && __game.tab === 'home'), 'Retour ferme la visite');
// Advice: twice the same mistake, once a match, never when it is switched off.
const tips = (on, why, n) => ev(([on, why, n]) => { const G = __game; G.cfg.tips = on; G.cfg.tv = 0; G.play(); let c = 0; for (let i = 0; i < n; i++) { document.querySelector('#tip').classList.remove('on'); G.advise({ kind: 'point', w: 1, why }); if (document.querySelector('#tip').classList.contains('on')) c++; } return [c, document.querySelector('#tip').textContent]; }, [on, why, n]);
ok((await tips(1, 'Faute', 1))[0] === 0, 'une faute : rien'); ok((await tips(1, 'Faute', 9))[0] === 1, 'neuf fautes : un seul conseil'); ok((await tips(0, 'Filet', 9))[0] === 0, 'réglage sur Non : rien'); await tips(1, 'Filet', 2); await step(20); await pg.screenshot({ path: `${out}/aide-conseil.png` });
ok(await ev(() => { const a = document.querySelector('#tip').getBoundingClientRect(); return [...document.querySelectorAll('#board,#topbtns')].every(e => { const b = e.getBoundingClientRect(); return a.right <= b.left || b.right <= a.left; }); }), 'le conseil ne cache ni le score ni les boutons');
// In a pause, the help never leaves the match.
await pg.click('[data-act=pause]'); await pg.click('[data-go=aide]'); await pg.click('[data-cat=shots]'); await pg.click('[data-q=late]'); ok(await ev(() => !document.querySelector('[data-show],[data-try],[data-drill]')), 'en pause, rien ne quitte le match'); await ev(() => __nativeBack()); await ev(() => __nativeBack()); await pg.click('[data-go=resume]'); ok(await ev(() => __game.mode === 'play'), 'le match reprend');
console.log(bad ? bad + ' PROBLÈMES' : 'AIDE OK'); process.exit(bad ? 1 : 0);
