// Photographs the stands: watching, applauding and on their feet. usage: node tools/stands.mjs <outdir> [court,...]
process.env.KEEP = '1'; const courts = (process.argv[3] || '0,1,2,3,4').split(',').map(Number); process.argv[3] = 'none'; process.argv.length = 4; const { pg, step, snap } = await import('./shot.mjs');
for (const c of courts) {
  await pg.evaluate(c => { __game.cfg.court = c; __game.cfg.me = c; __game.cfg.op = c + 1; __game.cfg.cam = 0; __game.play(); }, c); await step(3); await snap('jeu' + c);
  const see = (n, p, t, f, k) => pg.evaluate(a => { document.querySelector('#hud').style.visibility = 'hidden'; __game.view(...a); return 0; }, [p, t, f, k]).then(() => snap(n + c));
  await see('cote', [2, 2.2, 5], [12.5, 2.4, 0], 34, 0); if (c > 0 && c < 4) await see('decor', [0, 3.4, 16], [-7, 5, -22], 52, 0); if (c < 2) { await see('bravo', [2, 2.2, 5], [12.5, 2.4, 0], 34, .45); await see('debout', [0, 3, 6], [3, 3.2, -22], 40, 1); }
}
process.exit(process.exitCode || 0);
