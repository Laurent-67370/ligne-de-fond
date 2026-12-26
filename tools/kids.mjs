// Photographs the two ball kids (s10 and s11 of tools/bodies/.crowd/) with the players' own animation, for tools/bodies/kids.py.
// usage: node tools/kids.mjs <outdir>      rows: standing, crouching, 8 of a run, picking up; 5 angles from the front to the back
process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg } = await import('./shot.mjs'); import fs from 'node:fs';
for (const [id, hair, extra] of [['s10', '#8a5f36', { cap: '#c8452f', bot: '#3b5a86' }], ['s11', '#3a2418', { f: 1, bot: '#7a3a55', tail: 1 }]]) {
  const r = await pg.evaluate(async ([id, hair, extra]) => {
    const T = await import('/vendor/three.module.min.js'), { preload } = await import('/src/body.js'), { Athlete } = await import('/src/athlete.js'), { REST, AT } = await import('/src/strokes.js'); await preload([id], 'tools/bodies/.crowd/');
    const S = 320, gl = window.__gl ||= new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setSize(S, S, false); gl.setClearColor(0, 0); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene(); sc.add(new T.HemisphereLight('#ffffff', '#8d8378', 2.1)); const sun = new T.DirectionalLight('#ffffff', 1.7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 2.4, bottom: -1.2 }); sun.shadow.normalBias = .02; sc.add(sun, sun.target);
    const a = new Athlete({ id, name: id, hair, top: '#d6d6d6', g: {}, look: { top: '#1f6f63', bot: '#efe6d2', acc: '#e0672f' }, ...extra }); sc.add(a.root); a.root.scale.multiplyScalar(.8); a.racket.visible = false;
    const keep = REST.slice(), pose = o => { REST.set(keep); for (const k in o) REST.set([].concat(o[k]), AT[k]); }, p = { x: 0, z: 0, vx: 0, vz: 0, ph: 0, prep: 0, ty: 'top', mood: 0, h: 1, split: 9, toss: -2, s: null };
    const c = document.createElement('canvas'); c.width = S * 5; c.height = S * 11; const x = c.getContext('2d'), cam = new T.OrthographicCamera(-.75, .75, 1.47, -.03, .1, 20); let row = 0;
    const go = (n, v) => { for (let i = 0; i < n; i++) { p.vz = -v; p.z -= v / 60; p.ph += v / 60; a.update(p, 1, [0, .5, p.z - 8], 1 / 60); } };
    const shoot = () => { const z = a.root.position.z; sun.position.set(0, 4, z - 2.2); sun.target.position.set(0, 0, z); for (let v = 0; v < 5; v++) { const t = v * Math.PI / 4, e = .16; cam.position.set(Math.sin(t) * 6 * Math.cos(e), 6 * Math.sin(e), z - Math.cos(t) * 6 * Math.cos(e)); cam.lookAt(0, 0, z); cam.updateMatrixWorld(); gl.render(sc, cam); x.drawImage(gl.domElement, v * S, row * S); } row++; };
    pose({ R: [.07, .9, .17], D: [0, -1, 0], N: [-1, 0, 0], L: [-.07, .9, .17], two: 0, c: .015, l: .03 }); go(120, 0); shoot();
    pose({ R: [.17, .62, -.3], D: [0, -1, -.2], N: [-1, 0, 0], L: [-.17, .62, -.3], two: 0, c: .4, l: .5 }); go(120, 0); shoot();
    pose({ R: [.24, 1.02, -.16], D: [.1, -.3, -1], N: [-1, 0, 0], L: [-.24, 1.02, -.16], two: 0, c: .05, l: .12 }); go(200, 5); const f0 = Math.ceil(a.s.cyc / 6.2832); for (let k = 0; k < 8; k++) { let g = 0; while (a.s.cyc / 6.2832 < f0 + k / 8 && g++ < 200) go(1, 5); shoot(); }
    pose({ R: [.08, .16, -.42], D: [0, -1, -.3], N: [-1, 0, 0], L: [-.2, .55, -.2], two: 0, c: .5, l: .95 }); go(120, 0); shoot(); REST.set(keep); a.root.removeFromParent(); return c.toDataURL('image/png');
  }, [id, hair, extra]);
  fs.writeFileSync(`${process.argv[2]}/${id}.png`, Buffer.from(r.split(',')[1], 'base64'));
}
process.exit(process.exitCode || 0);
