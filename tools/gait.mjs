// Measures leg motion while the player is driven side to side in a real match. usage: node tools/gait.mjs <outdir>
process.argv[3] = 'none'; process.env.KEEP = '1'; const { pg, step } = await import('./shot.mjs'); import fs from 'node:fs'; import assert from 'node:assert'; const out = process.argv[2];
const r = await pg.evaluate(() => {
  const G = __game; Object.assign(G.cfg, { court: 1, me: 0, op: 7, cam: 2 }); G.play(); window.__skipDraw = true; const M = G.M, p = M.p[0], shots = []; M.score.server = 1; M.phase = 'rally'; M.last = 0; M.step = function () { // movement only
    this.t += 1 / 120; const v = this.want, a = 9.5 / 120; p.vx += Math.max(-a, Math.min(a, v - p.vx)); p.x += p.vx / 120; p.ph += Math.abs(p.vx) / 120; };
  p.x = 0; p.z = 12.4; p.ph = 180; let last = null, maxRel = 0, bad = 0, n = 0, cross = 0, side = 0, slipSum = 0, slipN = 0;
  const seq = [[2, .7], [-2, 1.4], [4.6, 1.5], [-4.6, 2], [0, .8], [2.4, .8], [0, .6]];
  for (const [v, T] of seq) { M.want = v; for (let i = 0; i < T * 60; i++) {
    G.tick(1 / 60); const f = G.men[0].foot.map(o => o.position.clone()), sp = Math.abs(p.vx); n++;
    if (last) for (let k = 0; k < 2; k++) { const rel = f[k].distanceTo(last[k]) * 60; maxRel = Math.max(maxRel, rel); if (rel > 3 * sp + 3.2) bad++; if (f[k].y < .012 && last[k].y < .012 && sp > .5) { slipSum += Math.abs((f[k].x - last[k].x) * 60 + p.vx); slipN++; } }
    if (sp < 2.2) { side++; if (f[0].x - f[1].x < .06) cross++; }
    last = f; if ((v === -2 && i > 40 || v === -4.6 && i > 70) && i % 4 === 0 && shots.filter(s => s[0] === v).length < 9) { window.__skipDraw = false; G.tick(1e-5); G.side(1); const g = document.querySelector('#gl'), c = document.createElement('canvas'); c.width = 170; c.height = 240; const w = g.height * .708; c.getContext('2d').drawImage(g, (g.width - w) / 2, 0, w, g.height, 0, 0, 170, 240); shots.push([v, c.toDataURL()]); window.__skipDraw = true; }
  } }
  return { maxRel: +maxRel.toFixed(1), jumps: bad, frames: n, crossedPct: Math.round(100 * cross / side), slip: +(slipSum / slipN).toFixed(2), shots };
});
r.shots.forEach((s, i) => fs.writeFileSync(`${out}/g_${String(i).padStart(2, '0')}.png`, Buffer.from(s[1].split(',')[1], 'base64'))); delete r.shots; console.log(JSON.stringify(r));
if (!process.env.MEASURE) { assert(r.jumps === 0, 'legs jump'); assert(r.crossedPct === 0, 'legs cross while side-stepping'); assert(r.slip < 1.2, 'feet slide'); console.log('DÉMARCHE OK'); } process.exit(0);
