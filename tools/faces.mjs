// Close-ups of every face: neutral, effort, closed eyes, joy. usage: node tools/faces.mjs <outdir>
process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg } = await import('./shot.mjs'); import fs from 'node:fs';
const r = await pg.evaluate(async () => {
  const T = await import('/vendor/three.module.min.js'), { Athlete } = await import('/src/athlete.js'), { PLAYERS } = await import('/src/data.js'), { preload } = await import('/src/body.js'); await preload(PLAYERS.map(p => p.id));
  const gl = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.toneMapping = T.ACESFilmicToneMapping; const W = 230, H = 260, c = document.createElement('canvas'); c.width = W * 8; c.height = H * 4; const x = c.getContext('2d'); gl.setSize(W, H, false);
  for (const [k, d] of PLAYERS.entries()) {
    const sc = new T.Scene(); sc.background = new T.Color('#7d8a92'); sc.add(new T.HemisphereLight('#dfeaff', '#8a7462', 1.6)); const sun = new T.DirectionalLight('#fff1dc', 3); sun.position.set(-2.2, 3.4, -3); sc.add(sun);
    const a = new Athlete(d); sc.add(a.root); a.racket.visible = false; for (let i = 0; i < 60; i++) a.update({ x: 0, z: 9, vx: 0, vz: 0, ph: 0, prep: 0, h: 1, toss: -2, split: 9, s: null }, 1, [0, 1.6, -6], 1 / 60);
    a.root.updateMatrixWorld(true); const hd = a.rig.bones[20].getWorldPosition(new T.Vector3()); hd.y += .07; const cam = new T.PerspectiveCamera(20, W / H, .05, 50); cam.position.set(hd.x - .25, hd.y, hd.z - .95); cam.lookAt(hd);
    for (let e = 0; e < 4; e++) { for (let i = 0; i < 3; i++) a.rig.face[i] = i === e - 1 ? 1 : 0; gl.render(sc, cam); x.drawImage(gl.domElement, k * W, e * H); }
  } return c.toDataURL('image/png');
});
fs.writeFileSync(process.argv[2] + '/faces.png', Buffer.from(r.split(',')[1], 'base64')); process.exit(0);
