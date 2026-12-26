// Checks that the menus fit common phone screens and that nothing overlaps. usage: node tools/menus.mjs <outdir> [part 0-5, one screen size each]
const part = process.argv[3]; process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg, step } = await import('./shot.mjs'); const out = process.argv[2]; let bad = 0; await pg.emulateMedia({ reducedMotion: 'reduce' });
const fail = (...a) => { bad++; console.log('PROBLÈME', ...a); };
for (const [w, h] of [[800, 360], [915, 412], [780, 336], [667, 375], [640, 320], [1280, 800]].filter((_, i) => part === undefined || i % 6 === +part)) {
  await pg.setViewportSize({ width: w, height: h });
  for (const n of ['home', 'quick', 'duo', 'duo-type', 'duo-host', 'duo-lobby', 'duo-friends', 'duo-invite', 'duo-duels', 'tour', 'draw', 'look', 'car', 'car-hub', 'car-run', 'car-draw', 'car-skills', 'car-rank', 'drill-end', 'train', 'help', 'opts', 'pause', 'pause-opts', 'results']) {
    await pg.evaluate(n => { window.__skipDraw = true; localStorage.removeItem('ldf.tour'); const G = __game, go = k => document.querySelector(`#screen [data-go=${k}]`).click();
      if (n === 'look') { G.home(); go('look'); } else if (n.startsWith('car')) { localStorage.removeItem('ldf.car'); G.home(); G.carScreen(); if (n !== 'car') { go('cnew'); if (n === 'car-run' || n === 'car-draw') { go('center'); if (n === 'car-run') G.carScreen(); } if (n === 'car-skills') go('cup'); if (n === 'car-rank') go('crank'); } } else if (n === 'drill-end') { G.startDrill('cibles'); G.drill.pts = 9; G.drill.done = true; G.next(); } else if (n.startsWith('duo')) { G.home(); G.duoTest(n); } else if (n.startsWith('pause')) { G.play(); G.tick(1 / 60); document.querySelector('[data-act=pause]').click(); if (n === 'pause-opts') go('opts'); } else if (n === 'results') { G.play(); G.M.score.winner = 0; G.results(); } else { G.home(); if (n === 'draw') { go('tour'); go('start'); } else if (n !== 'home') go(n); } }, n);
    const r = await pg.evaluate(() => { const e = document.querySelector('#screen .pane,#screen .full'), P = e.getBoundingClientRect(), bs = [...document.querySelectorAll('#screen button')], foot = e.querySelector('.btns')?.getBoundingClientRect(), b = [], nm = x => x.getAttribute('aria-label') || x.textContent.trim();
      for (const x of [...bs, ...document.querySelectorAll('#screen h1,#screen h2')]) { const q = x.getBoundingClientRect(); if (q.right > innerWidth + .5 || q.left < -.5 || x.scrollWidth > x.clientWidth + 1) b.push('large : ' + nm(x)); if (x.tagName === 'BUTTON' && (q.height < 34 || q.width < 34)) b.push(`petit : ${nm(x)} ${q.width | 0}x${q.height | 0}`); if (!e.contains(x) && (q.top < -.5 || q.bottom > innerHeight + .5)) b.push('coupé : ' + nm(x)); }
      for (const l of e.querySelectorAll('.lab,.lead,.draw p,.keys div')) if (l.scrollWidth > l.clientWidth + 1) b.push('déborde : ' + l.textContent.trim()); if (foot && foot.bottom > innerHeight + .5) b.push('bouton principal hors écran');
      return { over: e.scrollHeight - e.clientHeight, b }; });
    if (r.b.length) fail(w + 'x' + h, n, r.b.join(' | ')); if (r.over > 1) { if (['home', 'pause', 'help'].includes(n)) fail(w + 'x' + h, n, 'dépasse de', r.over); else console.log('défile', w + 'x' + h, n, r.over); }
    if (w === 800 || w === 1280 && n === 'home') { await step(30); await pg.screenshot({ path: `${out}/${n}${w === 800 ? '' : '-tablette'}.png` }); }
  }
}
// The list must not jump back up when a setting changes.
await pg.setViewportSize({ width: 640, height: 320 });
if (!await pg.evaluate(() => { __game.home(); document.querySelector('[data-go=opts]').click(); const f = () => document.querySelector('#screen .pane'); f().scrollTop = 80; const y = f().scrollTop; f().querySelector('[data-set="speed:0"]').click(); return y > 0 && f().scrollTop === y; })) fail('la liste remonte quand on change un réglage');
console.log(bad ? bad + ' PROBLÈMES' : 'MENUS OK'); process.exit(bad ? 1 : 0);
