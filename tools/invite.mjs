// Takes the picture that WhatsApp shows with an invitation. Small previews keep only the middle square: everything stands there.
// usage: node tools/invite.mjs <outdir>
process.env.KEEP = '1'; const out = process.argv[2]; process.argv[3] = 'none'; process.argv.length = 4;
const { pg, step, bot } = await import('./shot.mjs'); await pg.setViewportSize({ width: 1200, height: 630 });
const brand = await pg.evaluate(() => document.querySelector('.brand').outerHTML);
await pg.evaluate(() => { Object.assign(__game.cfg, { court: 1, me: 2, op: 1, intro: 0, tv: 0, sky: 0, q: 2, tips: 0 }); __game.play(); }); await step(5);
for (let k = 0; k < 3; k++) {
  await bot(4000, 'M.phase!=="rally"'); console.log('frappe', await bot(6000, 'M.phase==="rally"&&M.last===0&&M.rally>=3&&M.p[0].swing'));
  await pg.evaluate(b => {
    document.querySelector('#hud').hidden = true; const p = __game.M.p[0]; __game.view([p.x + 1.7, 1.2, p.z - 3.0], [p.x - .12, .8, p.z], 38);
    document.querySelector('#carte')?.remove(); const d = document.createElement('div'); d.id = 'carte'; d.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:30px;color:#f6efe0;background:linear-gradient(0deg,rgba(12,27,22,.94) 6%,rgba(12,27,22,.7) 26%,transparent 46%)';
    d.innerHTML = `<div id="screen" style="position:static;display:block;background:none;inset:auto">${b}</div><p style="font-size:38px;font-weight:600;margin:2px 0 0">Un match t’attend</p>`; document.body.append(d); d.querySelector('.brand').style.fontSize = '100px';
  }, brand);
  await pg.waitForTimeout(150); await pg.screenshot({ path: `${out}/apercu-${k}.jpg`, type: 'jpeg', quality: 84 });
}
process.exit(0);
