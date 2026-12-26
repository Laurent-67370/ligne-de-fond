// Checks that the menus fit common phone screens. usage: node tools/menus.mjs <outdir>
process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg } = await import('./shot.mjs'); const out = process.argv[2]; let bad = 0;
for (const [w, h] of [[800, 360], [915, 412], [780, 336], [667, 375], [640, 320], [1280, 800]]) {
  await pg.setViewportSize({ width: w, height: h });
  for (const [n, go] of [['home', null], ['match', 'quick'], ['tournoi', 'tour'], ['entrainement', 'train'], ['commandes', 'help'], ['options', 'opts'], ['pause', 'pause']]) {
    await pg.evaluate(([n, go]) => { window.__skipDraw = true; localStorage.removeItem('ldf.tour'); const G = __game; if (n === 'pause') { G.play(); G.tick(1 / 60); document.querySelector('[data-act=pause]').click(); } else { G.home(); if (go) document.querySelector(`[data-go=${go}]`).click(); } }, [n, go]);
    const r = await pg.evaluate(() => { const e = document.querySelector('#screen').firstElementChild, b = [...e.querySelectorAll('h1,h2,.list button,.go')].filter(x => { const q = x.getBoundingClientRect(); return q.top < 0 || q.bottom > innerHeight + .5 || x.scrollWidth > x.clientWidth + 1; }).map(x => x.textContent.trim()); const rows = [...e.querySelectorAll('.row')]; rows.forEach((x, i) => { const n = rows[i + 1]; if (n && x.querySelector('b').getBoundingClientRect().bottom > n.getBoundingClientRect().top + 1) b.push('chevauche : ' + x.textContent.trim()); });
      return { over: e.scrollHeight - e.clientHeight, b }; });
    if (r.b.length || (r.over > 0 && (n === 'home' || n === 'pause'))) { bad++; console.log('COUPÉ', w + 'x' + h, n, r.over, r.b.join(' | ')); } else if (r.over > 0) console.log('défile', w + 'x' + h, n, r.over);
    if (w === 800) { await pg.evaluate(() => { window.__skipDraw = false; __game.tick(1e-4); }); await pg.screenshot({ path: `${out}/${n}.png` }); }
  }
}
await pg.evaluate(() => { __game.home(); document.querySelector('[data-go=opts]').click(); });
if (!await pg.evaluate(() => { const f = () => document.querySelector('#screen').firstElementChild; document.querySelector('#screen').style.height = '320px'; f().scrollTop = 80; const y = f().scrollTop; f().querySelector('[data-inc]').click(); return y > 0 && f().scrollTop === y; })) { bad++; console.log('la liste remonte quand on change un réglage'); }
console.log(bad ? bad + ' PROBLÈMES' : 'MENUS OK'); process.exit(bad ? 1 : 0);
