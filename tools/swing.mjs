// Measures every stroke: contact precision, order of the kinetic chain, smoothness. usage: node tools/swing.mjs <outdir> [player]
const me = process.argv[3] ?? 0; process.argv[3] = 'none'; process.argv[4] = me; process.env.KEEP = '1'; const { pg } = await import('./shot.mjs'); let bad = 0;
const r = await pg.evaluate(ME => {
  window.__skipDraw = true; const G = __game, res = {}; Object.assign(G.cfg, { me: 0, op: 7, court: 1 }); G.cfg.me = +ME; G.play(); const M = G.M, o0 = M.snap; M.step = () => { };
  for (const [n, k, x, y, z, ty, v] of [['coup droit lifté', 'fh', .8, 1, -.38, 'top'], ['coup droit à plat', 'fh', .8, 1, -.38, 'flat'], ['coup droit slicé', 'fh', .8, .9, -.38, 'slice'], ['lob', 'fh', .8, .8, -.38, 'lob'], ['revers lifté', 'bh', -.78, 1, -.38, 'top'], ['revers à plat', 'bh', -.78, 1, -.38, 'flat'], ['revers slicé', 'bh', -.78, .9, -.38, 'slice'], ['volée coup droit', 'fh', .7, 1.2, -.5, 'top', 1], ['volée revers', 'bh', -.65, 1.2, -.5, 'top', 1], ['smash', 'smash', .22, 2.45, -.4, 'smash'], ['service', 'serve', .22, 2.72, -.4, 'flat'], ['CD bas', 'fh', .8, .35, -.38, 'top'], ['CD haut', 'fh', .8, 1.75, -.38, 'top'], ['CD en extension', 'fh', 1.4, .8, -.38, 'top'], ['CD sur le corps', 'fh', .22, 1.05, -.38, 'top'], ['CD en retard', 'fh', .8, 1, 0, 'top'], ['R bas', 'bh', -.78, .35, -.38, 'top'], ['R haut', 'bh', -.78, 1.75, -.38, 'top'], ['R slicé en extension', 'bh', -1.35, .8, -.38, 'slice'], ['R sur le corps', 'bh', -.2, 1.05, -.38, 'top'], ['smash haut', 'smash', .3, 2.85, -.4, 'smash']]) {
    let u = -1.3; const H = v ? 3 : 12;
    M.snap = () => { const s = o0.call(M), q = s.p[0]; Object.assign(q, { x: 0, z: H, vx: 0, vz: 0, ph: 0, due: u < 0 ? -u : null, prep: k === 'serve' ? 0 : u > .0 ? Math.max(0, 1 - u / .3) : Math.min(1, Math.max(0, (u + .7) / .28)), ty, h: k === 'bh' ? -1 : k === 'smash' ? 2 : 1, split: 9, toss: k === 'serve' ? u < -.98 ? -1 : u < 0 ? u + .98 : -2 : -2, s: u > -.2 && u < .6 ? { k, u, x, y, z, ty, v: !!v } : null }); s.b = [x, y, H + z]; return s; };
    let last, lv, peak = [[0], [0], [0]], err = 9, acc = 0, accU = 0, reach = 0; const DT = 1 / 240, m = G.men[0];
    for (; u < 1.1; u += DT) {
      G.tick(DT); const q = m.racket.quaternion, D = m.b.clone().set(0, 1, 0).applyQuaternion(q), tip = m.racket.position.clone().addScaledVector(D, .485), hs = m.hs, w = tip.clone().multiplyScalar(hs), cur = [m.s.hw ?? m.s.hip, m.s.w, w];
      if (Math.abs(u) <= DT / 2 + 1e-9) err = w.distanceTo({ x, y, z }); if (u > -.2 && u < .2) reach = Math.max(reach, m.slip);
      if (last && u > -.95) { const vv = [Math.abs(cur[0] - last[0]) / DT, Math.abs(cur[1] - last[1]) / DT, w.distanceTo(last[2]) / DT]; if (u > -.25 && u < .2) vv.forEach((s, i) => { if (s > peak[i][0]) peak[i] = [s, u]; }); const ve = w.clone().sub(last[2]).divideScalar(DT); if (lv && ve.distanceTo(lv) > acc) { acc = ve.distanceTo(lv); accU = u; } lv = ve; } last = cur;
    }
    res[n] = { ecart_cm: +(err * 100).toFixed(1), hanches: +peak[0][1].toFixed(3), epaules: +peak[1][1].toFixed(3), raquette: +peak[2][1].toFixed(3), tete_ms: +peak[2][0].toFixed(1), a_coup: +acc.toFixed(1), a_coup_t: +accU.toFixed(3), bras_court_cm: +(reach * 100).toFixed(1) };
  } return res;
}, process.argv[4] || 0);
console.table(r); console.log('taille', await pg.evaluate(() => __game.men[0].hs));
for (const [n, s] of Object.entries(r)) { if (s.ecart_cm > 4) { bad++; console.log('CONTACT', n); } if (!/volée|slicé/.test(n) && !(s.hanches <= s.epaules && s.epaules <= s.raquette + .02)) { bad++; console.log('CHAÎNE', n); } if (s.a_coup > 9) { bad++; console.log('À-COUP', n); } }
console.log(bad ? bad + ' PROBLÈMES' : 'COUPS OK'); process.exit(bad ? 1 : 0);
