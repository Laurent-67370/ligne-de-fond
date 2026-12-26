// Portraits of the players and photographs of the courts for the menus, into assets/ui/. usage: node tools/thumbs.mjs <outdir>
process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg, step } = await import('./shot.mjs'); import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(import.meta.dirname, '../assets/ui'); fs.mkdirSync(dir, { recursive: true }); const put = o => { for (const [n, d] of Object.entries(o)) fs.writeFileSync(`${dir}/${n}.webp`, Buffer.from(d.split(',')[1], 'base64')); };
put(await pg.evaluate(async () => {
  const T = await import('/vendor/three.module.min.js'), { Athlete } = await import('/src/athlete.js'), { PLAYERS } = await import('/src/data.js'), W = 160, out = {};
  const gl = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.toneMapping = T.ACESFilmicToneMapping; gl.setPixelRatio(2); gl.setSize(W, W, false); const c = document.createElement('canvas'); c.width = c.height = W;
  for (const d of PLAYERS) {
    const sc = new T.Scene(); sc.background = new T.Color('#3f6a5a'); sc.add(new T.HemisphereLight('#dfeaff', '#8a7462', 1.7)); const sun = new T.DirectionalLight('#fff1dc', 3); sun.position.set(-2.2, 3.4, -3); sc.add(sun);
    const a = new Athlete(d); sc.add(a.root); a.racket.visible = false; for (let i = 0; i < 60; i++) a.update({ x: 0, z: 9, vx: 0, vz: 0, ph: 0, prep: 0, h: 1, toss: -2, split: 9, s: null }, 1, [0, 1.6, -6], 1 / 60);
    a.root.updateMatrixWorld(true); const h = a.rig.bones[20].getWorldPosition(new T.Vector3()); h.y += .07; const cam = new T.PerspectiveCamera(19.5, 1, .05, 50); cam.position.set(h.x - .32, h.y + .04, h.z - 1.05); cam.lookAt(h); a.rig.face[2] = .45; gl.render(sc, cam);
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(gl.domElement, 0, 0, W, W); out['p-' + d.id] = c.toDataURL('image/webp', .86);
  } return out;
}));
const ids = await pg.evaluate(async () => (await import('/src/data.js')).COURTS.map(c => c.id));
for (const [i, id] of ids.entries()) {
  await pg.evaluate(i => { __game.cfg.court = i; __game.play(); }, i); await step(3);
  put(await pg.evaluate(id => { __game.view([7.5, 6.2, 23], [-.8, .2, 0], 38); const g = document.querySelector('#gl'), c = document.createElement('canvas'); c.width = 240; c.height = 135; const w = Math.min(g.width, g.height * 16 / 9), h = w * 9 / 16; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(g, (g.width - w) / 2, (g.height - h) / 2, w, h, 0, 0, 240, 135); return { ['c-' + id]: c.toDataURL('image/webp', .84) }; }, id));
}
process.exit(process.exitCode || 0);
