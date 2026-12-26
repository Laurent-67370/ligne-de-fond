// Photographs the spectators of tools/bodies/.crowd/ in every pose and from every angle, for tools/bodies/atlas.py.
// usage: node tools/crowd.mjs <outdir> [person,...]      6 poses (look left, ahead, right, clap open, clap closed, standing) x 4 angles
process.env.KEEP = '1'; const who = process.argv[3]?.split(','); process.argv[3] = 'none'; process.argv.length = 4; const { pg } = await import('./shot.mjs'); import fs from 'node:fs'; const out = process.argv[2];
const PEOPLE = [
  { id: 's0', long: 1, legs: '#4a4f5a' }, { id: 's1', long: 1, legs: '#5b4a45' }, { id: 's2', legs: '#2b3547' }, { id: 's3', legs: '#e6e0d2', shades: 1 }, { id: 's4', long: 1, legs: '#33363d' }, { id: 's5', legs: '#2d3e5c' },
  { id: 's6', legs: '#6a6250', shades: 1 }, { id: 's7', legs: '#3a5275' }, { id: 's8', legs: '#c9bda3' }, { id: 's9', long: 1, legs: '#2a2c33', shades: 1 }, { id: 's10', k: .8 }, { id: 's11', k: .76 }];
for (const p of PEOPLE.filter(p => !who || who.includes(p.id))) {
  const r = await pg.evaluate(async p => {
    const T = await import('/vendor/three.module.min.js'), { preload, makeBody, frame, B } = await import('/src/body.js'); await preload([p.id], 'tools/bodies/.crowd/');
    const V = (x, y, z) => new T.Vector3(x, y, z), W = 224, H = 288, hair = { s0: '#b9b5ae', s1: '#d8d4cc', s2: '#15100e', s3: '#17100d', s4: '#14110f', s5: '#1a1412', s6: '#6a4426', s7: '#c99a58', s8: '#8a8782', s9: '#7a4a2c', s10: '#8a5f36', s11: '#3a2418' }[p.id];
    const gl = window.__gl ||= new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setSize(W, H, false); gl.setClearColor(0, 0); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene(), g = new T.Group(), k = p.k || 1; sc.add(g); g.scale.setScalar(k); sc.add(new T.HemisphereLight('#ffffff', '#8d8378', 2.1)); const sun = new T.DirectionalLight('#ffffff', 1.7); sun.position.set(0, 4, -2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 2.4, bottom: -1.2 }); sun.shadow.normalBias = .02; sc.add(sun);
    const r = makeBody({ id: p.id, hair }, g), bn = r.bones, meshes = []; g.traverse(o => { if (o.isMesh) meshes.push(o); });
    // Trousers and long sleeves: the skin is dyed and pushed out a little. The mask pass shows what the game may recolour.
    const shirt = new T.Color('#d6d6d6'), legc = p.legs && new T.Color(p.legs); let mask = { value: 0 };
    for (const o of meshes) {
      const G = o.geometry, n = G.attributes.position.count, cov = new Float32Array(n * 4), m = new Float32Array(n), isSkin = o.material.map && o.receiveShadow && !G.attributes.color === false && G.attributes.color?.itemSize === 3, isCloth = !!o.material.normalMap;
      if (o.isSkinnedMesh) { const P = G.attributes.position, N = G.attributes.normal, si = G.attributes.skinIndex, sw = G.attributes.skinWeight;
        for (let i = 0; i < n; i++) { let arm = 0, leg = 0; for (let j = 0; j < 4; j++) { const b = si.getComponent(i, j), w = sw.getComponent(i, j); if (b >= 6 && b <= 11) arm += w; if (b >= 14 && b <= 17 || b === 0) leg += w; }
          if (isCloth) { m[i] = G.attributes.uv.getX(i) < .5 ? 1 : 0; if (!m[i] && legc) cov.set([legc.r, legc.g, legc.b, 1], i * 4); }
          if (isSkin) { const c = p.long && arm > .5 ? shirt : legc && leg > .5 ? legc : null; if (c) { cov.set([c.r, c.g, c.b, 1], i * 4); if (c === shirt) m[i] = 1; const e = c === shirt ? .012 : .018; P.setXYZ(i, P.getX(i) + N.getX(i) * e, P.getY(i) + N.getY(i) * e, P.getZ(i) + N.getZ(i) * e); } } } }
      G.setAttribute('cov', new T.BufferAttribute(cov, 4)); G.setAttribute('msk', new T.BufferAttribute(m, 1));
      const mt = o.material, old = mt.onBeforeCompile; mt.onBeforeCompile = s => { old?.(s); s.uniforms.uMask = mask; s.vertexShader = 'attribute vec4 cov;attribute float msk;varying vec4 vCov;varying float vMsk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCov=cov;vMsk=msk;');
        s.fragmentShader = 'uniform float uMask;varying vec4 vCov;varying float vMsk;\n' + s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vCov.rgb,vCov.a);').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif(uMask>.5)gl_FragColor=vec4(vec3(step(.5,vMsk)),1.);'); }; mt.customProgramCacheKey = () => 'crowd' + (isSkin ? 's' : isCloth ? 'c' : o.isSkinnedMesh ? 'k' : 't') + mt.uuid; mt.needsUpdate = true;
    }
    if (p.shades) { const eye = meshes.find(o => o.isSkinnedMesh && o.geometry.attributes.position.count < 120), P = eye.geometry.attributes.position, c = [V(0, 0, 9), V(0, 0, 9)], sum = [V(0, 0, 0), V(0, 0, 0)], nn = [0, 0]; for (let i = 0; i < P.count; i++) { const s = P.getX(i) > 0 ? 0 : 1; sum[s].add(V(P.getX(i), P.getY(i), P.getZ(i))); nn[s]++; c[s].z = Math.min(c[s].z, P.getZ(i)); }
      const bind = new T.Matrix4().copy(eye.skeleton.boneInverses[B.head]), dm = new T.MeshStandardMaterial({ color: '#121316', roughness: .25 }); dm.onBeforeCompile = s => { s.uniforms.uMask = mask; s.fragmentShader = 'uniform float uMask;\n' + s.fragmentShader.replace('#include <dithering_fragment>', 'if(uMask>.5)gl_FragColor=vec4(0.,0.,0.,1.);'); };
      const add = (geo, q) => { const o = new T.Mesh(geo, dm); o.position.copy(q.applyMatrix4(bind)); bn[B.head].add(o); return o; };
      for (let s = 0; s < 2; s++) { const q = sum[s].divideScalar(nn[s]); q.z = c[s].z - .009; const o = add(new T.SphereGeometry(.026, 14, 10), q.clone()); o.scale.set(1.05, .82, .35); const t = add(new T.BoxGeometry(.005, .007, .10), V(q.x + (s ? -.034 : .034), q.y + .006, q.z + .055)); } add(new T.BoxGeometry(.03, .006, .006), V(0, sum[0].y + .006, c[0].z - .012)); }
    const set = (b, a, to, f) => { bn[b].position.copy(a); frame(bn[b].quaternion, a, to, f); }, O = V(0, 0, 0), on = (o, off) => off.clone().applyQuaternion(o.quaternion).add(o.position);
    const ik = (a, b, l1, l2, pole) => { const d = b.clone().sub(a); let L = d.length(); const mx = (l1 + l2) * .998; if (L > mx) { b.copy(a).addScaledVector(d, mx / L); d.copy(b).sub(a); L = mx; } d.normalize(); const c = (l1 * l1 + L * L - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - c * c)), o = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return a.clone().addScaledVector(d, c).addScaledVector(o, h); };
    const seat = .50 / k, idn = +p.id.slice(1);
    function pose(n) {
      const stand = n === 5, lean = stand ? -.04 : [.02, .10, .2, .04, .12, -.02][idn % 6] + (n > 2 ? .04 : 0), yaw = [-.75, 0, .75, 0, 0, 0][n], tw = yaw * .22, P = V(0, stand ? r.hipY - .015 : seat, .1);
      const lvl = (b, at, f, a) => { bn[b].position.copy(at); frame(bn[b].quaternion, O, V(0, 1, -lean * f), V(Math.sin(a), 0, -Math.cos(a))); return bn[b]; };
      const pe = lvl(B.pelvis, P, stand ? 1 : -.6, 0), be = lvl(B.belly, on(pe, r.toBelly), .8, tw * .5), ch = lvl(B.chest, on(be, r.toChest), 1.6, tw), nk = on(ch, r.toNeck);
      for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, H = P.clone().add(V(s * r.hip, 0, 0)), w = [.10, .06, .17, .07, .14, .08][idn % 6], A = stand ? V(s * .13, r.ank, .1) : V(s * w * 1.1, Math.max(r.ank, seat - r.shn + .02), P.z - r.th + (i ^ (idn & 1) ? .02 : .1)), K = ik(H, A, r.th, r.shn, V(s * w * .9, stand ? 0 : .9, -1)), pl = V(s * .15, stand ? 0 : .6, -1);
        set(B.thR + i, H, K, pl); set(B.shR + i, K, A, V(s * .1, 0, -1)); bn[B.ftR + i].position.copy(A); bn[B.ftR + i].rotation.set(0, -s * .2, 0);
        const Sh = on(ch, r.toSh[i]), Cl = on(ch, r.toClav[i]); if (stand) Sh.y += .05; let W, hd, gx, el = V(s * .55, -1, .4);
        const y0 = P.y; if (n < 3) { W = idn % 3 === 1 ? V(s * .055, y0 + .17, P.z - .34) : V(s * .12, y0 + .16, P.z - .31); hd = idn % 3 === 1 ? V(-s * .6, -.25, -.6) : V(-s * .15, -.12, -1); gx = V(-s, .25, 0); }
        else if (n < 5) { const o = n === 3 ? .13 : .035; W = V(s * o, y0 + .44, P.z - .36); hd = V(-s * .1, .65, -.6); gx = V(-s * .2, .6, .7); }
        else { W = V(s * [.34, .26, .42][idn % 3], Sh.y + [.46, .5, .4][idn % 3], P.z - .06); hd = V(s * .12, 1, -.1); gx = V(-s, .1, 0); el = V(s, -.2, .2); }
        const E = ik(Sh, W, r.up, r.fo, el), po = E.clone().sub(Sh), ax = W.clone().sub(Sh).normalize(); po.addScaledVector(ax, -po.dot(ax)); set(B.clavR + i, Cl, Sh, V(0, 1, 0)); set(B.upR + i, Sh, E, po); set(B.foR + i, E, W, po);
        const ha = bn[B.haR + i], wr = bn[B.wrR + i]; ha.position.copy(W); frame(ha.quaternion, O, hd, gx); wr.position.copy(E); wr.quaternion.copy(bn[B.foR + i].quaternion).slerp(ha.quaternion.clone().multiply(r.twist[i]), .55); frame(wr.quaternion, E, W, V(0, 0, -1).applyQuaternion(wr.quaternion)); }
      const nb = bn[B.neck], h = bn[B.head]; nb.position.copy(nk); h.rotation.set(stand ? .06 : -.1, -yaw, 0, 'YXZ'); nb.quaternion.copy(ch.quaternion).slerp(h.quaternion, .45); h.position.copy(on(nb, r.toHead)); if (r.tail) r.tail.rotation.set(Math.PI - .5, 0, 0);
      r.face[2] = n > 2 ? .9 : idn % 2 ? .25 : 0; r.face[0] = stand ? .25 : 0;
    }
    const cvs = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W * 24; c.height = H; return c; }), cx = cvs.map(c => c.getContext('2d'));
    for (let n = 0; n < 6; n++) { pose(n); const z = n === 5 ? 1.5 : 1, cam = new T.OrthographicCamera(-.56 * z, .56 * z, 1.42 * z, -.02 * z, .1, 20);
      for (let v = 0; v < 4; v++) { const a = [0, 22, 45, 68][v] * Math.PI / 180, e = .16; cam.position.set(Math.sin(a) * 6 * Math.cos(e), 6 * Math.sin(e), -Math.cos(a) * 6 * Math.cos(e)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
        for (let q = 0; q < 2; q++) { mask.value = q; gl.render(sc, cam); cx[q].drawImage(gl.domElement, (n * 4 + v) * W, 0); } } }
    return cvs.map(c => c.toDataURL('image/png'));
  }, p);
  r.forEach((d, i) => fs.writeFileSync(`${out}/${p.id}_${i ? 'mask' : 'rgb'}.png`, Buffer.from(d.split(',')[1], 'base64')));
}
process.exit(process.exitCode || 0);
