// The small physical things, seen close: ball, net that gives, racquet blur, foot prints. usage: node tools/touch.mjs <outdir>
process.env.KEEP = '1'; const out = process.argv[2]; process.argv[3] = 'none'; process.argv.length = 4; const { pg, step, bot } = await import('./shot.mjs'); await pg.setViewportSize({ width: 900, height: 420 }); let bad = 0; const ok = (n, v) => { console.log(v ? 'ok ' : 'KO ', n); if (!v) bad++; };
const pic = async (n, e, t, f) => { await pg.evaluate(([e, t, f]) => __game.view(e, t, f), [e, t, f]); await pg.screenshot({ path: `${out}/${n}.png` }); };
await pg.evaluate(() => { __game.cfg.court = 1; __game.cfg.intro = 0; __game.play(); document.querySelector('#hud').hidden = true; }); await step(5);
// the net, struck by a hard ball
const net = await pg.evaluate(async () => { const G = __game, N = (await import('/src/touch.js')).NET, b = G.M.ball; G.M.phase = 'rally'; G.M.toss = null; Object.assign(b, { x: 1.6, y: .6, z: 1.2, vx: 0, vy: 1, vz: -30, wx: 0, wy: 0, wz: 0 }); const t0 = N.hit.value.z; for (let i = 0; i < 30 && N.hit.value.z === t0; i++) G.tick(1 / 60); for (let i = 0; i < 3; i++) G.tick(1 / 60); return { struck: N.hit.value.z !== t0, dir: N.hit.value.w, x: N.hit.value.x }; });
ok('la balle dans le filet le fait bouger', net.struck && net.dir < 0 && Math.abs(net.x - 1.6) < .2); await pic('filet', [4.2, 1.5, 2.4], [1.6, .5, 0], 34);
// a rally: spin, blur, prints
await pg.evaluate(() => { window.__spin = window.__blur = 0; const G = __game, t = G.tick; window.__see = () => { const s = G.M.snap(); __spin = Math.max(__spin, Math.hypot(...s.w)); if (G.blurs.some(b => b.m.visible)) __blur++; return false; }; G.cfg.tv = 0; G.play(); });
await bot(1400, '__see()'); const r = await pg.evaluate(() => ({ spin: __spin, blur: __blur }));
ok(`la balle tourne (${r.spin.toFixed(0)} rad/s)`, r.spin > 60); ok(`filé de raquette (${r.blur} images)`, r.blur > 3);
await bot(2400, '__game.blurs[1].m.visible && __game.men[1].u > -.03');
const p = await pg.evaluate(() => { const p = __game.men[1].root.position; return [p.x, p.z]; }); await pic('frappe', [p[0] + 2.2, 1.5, p[1] + 3], [p[0], 1.15, p[1]], 36);
const b = await pg.evaluate(() => __game.M.snap().b); await pic('balle', [b[0] + .3, b[1] + .12, b[2] + .5], b, 26);
await bot(700, 'false'); await pic('traces', [3.5, 2.2, -15.5], [0, 0, -12], 42);
// frame rate: 60 a second on a 120 Hz screen, a coarser picture when the phone is late, finer again when it is not
const f = await pg.evaluate(async () => { const { Pace } = await import('/src/lean.js'), run = (p, hz, n) => { let k = 0; for (let i = 0; i < n; i++) if (!p.skip(1000 + i * 1000 / hz)) k++; return k / n * hz; }, mk = () => new Pace(1, () => {}), a = mk(), b = mk(), c = mk(), d = mk(); run(a, 120, 200); run(b, 60, 200); run(c, 90, 200); for (let i = 0; i < 900; i++) d.feed(32); const low = d.res, half = d.half; for (let i = 0; i < 9000; i++) d.feed(16.7); return { a: run(a, 120, 600), b: run(b, 60, 600), c: run(c, 90, 600), low, half, back: d.res }; });
ok(`cadence ${JSON.stringify(f)}`, Math.abs(f.a - 60) < 2 && Math.abs(f.b - 60) < 2 && Math.abs(f.c - 90) < 2 && f.low <= .56 && f.half && f.back > .8);
console.log(bad ? bad + ' PROBLÈMES' : 'DÉTAILS OK'); process.exit(bad ? 1 : process.exitCode || 0);
