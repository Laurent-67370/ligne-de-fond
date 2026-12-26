// Studio shots of the players, to check bodies, faces and grips. usage: node tools/players.mjs <outdir> [player id...]
process.env.KEEP = '1'; const ids = process.argv.slice(3); process.argv[3] = 'none'; process.argv.length = 4; const { pg } = await import('./shot.mjs'); import fs from 'node:fs'; const out = process.argv[2];
const r = await pg.evaluate(async ids => {
  const T = await import('/vendor/three.module.min.js'), { Athlete } = await import('/src/athlete.js'), { PLAYERS } = await import('/src/data.js'); const res = {};
  const gl = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.shadowMap.enabled = true; gl.toneMapping = T.ACESFilmicToneMapping; const W = 400, H = 560;
  for (const d of PLAYERS.filter(p => !ids.length || ids.includes(p.id))) {
    const sc = new T.Scene(); sc.background = new T.Color('#7d8a92'); sc.add(new T.HemisphereLight('#dfeaff', '#8a7462', 1.5)); const sun = new T.DirectionalLight('#fff1dc', 3); sun.position.set(-2.2, 3.4, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 2.4, bottom: -1 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; sc.add(sun);
    const a = new Athlete(d); sc.add(a.root); const st = { x: 0, z: 0, vx: 0, vz: 0, ph: 0, prep: 0, h: 1, toss: -2, split: 9, s: null };
    for (let i = 0; i < 90; i++) a.update(st, 1, [0, 1.6, -6], 1 / 60); await new Promise(f => setTimeout(f, 700));
    const cam = new T.PerspectiveCamera(24, W / H, .05, 50), c = document.createElement('canvas'); c.width = W * 5; c.height = H; const x = c.getContext('2d'); gl.setSize(W, H, false); const hd = new T.Vector3(); a.root.updateMatrixWorld(true); a.rig.bones[20].getWorldPosition(hd); hd.y += .06; const hn = new T.Vector3(); a.rig.bones[12].getWorldPosition(hn);
    [[[-1.5, 1.35, -4.6], [0, .9, 0]], [[2.6, 1.4, 3.8], [0, .9, 0]], [[hd.x - .25, hd.y + .02, hd.z - 1.05], hd], [[hd.x + .85, hd.y + .05, hd.z + .35], hd], [[hn.x + .5, hn.y + .25, hn.z - .75], hn]].forEach(([p, t], i) => { a.racket.visible = i !== 2 && i !== 3; cam.position.set(...p); cam.lookAt(...t); cam.updateMatrixWorld(); gl.render(sc, cam); x.drawImage(gl.domElement, i * W, 0); });
    res[d.id] = c.toDataURL('image/png'); a.dispose();
  } return res;
}, ids);
for (const [k, v] of Object.entries(r)) fs.writeFileSync(`${out}/p_${k}.png`, Buffer.from(v.split(',')[1], 'base64')); process.exit(0);
