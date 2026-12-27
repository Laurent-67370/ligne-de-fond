// Takes the scenery, two players and one rally played by the game itself out to glTF, for the trial in Godot.
// usage: node tools/godot/export.mjs <outdir> <folder of three's npm package>
import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2], three = process.argv[3]; process.env.KEEP = '1'; process.argv[3] = 'none'; process.argv.length = 4; const { pg } = await import('../shot.mjs'); pg.setDefaultTimeout(150000);
await pg.route('**/gltf-export.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(three, 'examples/jsm/exporters/GLTFExporter.js'), 'utf8').replace(/from 'three'/, "from '/vendor/three.module.min.js'") }));
const save = (n, b64) => { fs.writeFileSync(path.join(out, n), Buffer.from(b64, 'base64')); console.log(n, fs.statSync(path.join(out, n)).size); };
await pg.exposeFunction('__save', save); await pg.setViewportSize({ width: 1220, height: 550 }); {
  const info = await pg.evaluate(async () => { dispatchEvent(new Event('resize'));
    const T = await import('/vendor/three.module.min.js'), { GLTFExporter } = await import('/gltf-export.js'), G = __game; window.__skipDraw = true;
    const up = T.PerspectiveCamera.prototype.updateMatrixWorld; T.PerspectiveCamera.prototype.updateMatrixWorld = function (f) { const c = window.__cam; if (c) { this.position.set(...c.p); this.up.set(0, 1, 0); this.lookAt(...c.q); this.fov = c.f; this.near = .1; this.updateProjectionMatrix(); } up.call(this, f); };
    const shots = {}, clampf = (v, a, b) => Math.min(b, Math.max(a, v)), look = { 540: (a, c) => ({ p: [0, 9.6, 27.5], q: [a.x * .1, 0, .9], f: 31 }), 900: a => ({ p: [a.x + (a.x < 1.5 ? 2.3 : -2.3), 1.45, a.z - 2.6], q: [a.x, 1.05, a.z], f: 44 }), 1200: (a, c) => ({ p: [c.x * .6, 2.3, clampf(c.z - 4.4, -17.6, -14.5)], q: [c.x * .35, .8, 0], f: 46 }) };
    const b64 = b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
    const glb = (o, animations = []) => new GLTFExporter().parseAsync(o, { binary: true, animations, onlyVisible: false });
    Object.assign(G.cfg, { court: 1, me: 2, op: 4, lvl: 2, q: 2, speed: 1, tv: 0, intro: 0, dbl: 0 });
    let best = null;
    for (let t = 0; t < 14 && !best; t++) { // points until one is worth watching
      G.play(); const M = G.M; for (const p of M.p) p.ai = true; for (let i = 0; i < 40; i++) G.tick(1 / 60);
      const R = []; for (let i = 0; i < 60 * 45; i++) { G.tick(1 / 60); const m = G.men; R.push({ ball: [M.ball.x, M.ball.y, M.ball.z], hit: M.rally, men: m.slice(0, 2).map(a => ({ r: [...a.root.position, ...a.root.quaternion], b: a.rig.bones.map(b => [...b.position, ...b.quaternion]), k: [...a.racket.position, ...a.racket.quaternion], t: a.tail ? [...a.tail.quaternion] : null, f: [...a.rig.face] })) }); if (look[i]) { const [a, c] = G.men.map(m => m.root.position); window.__cam = look[i](a, c); window.__skipDraw = false; G.tick(1e-5); shots[i] = document.querySelector('canvas').toDataURL('image/png').split(',')[1]; window.__cam = null; window.__skipDraw = true; } if (M.phase === 'over' && M.phaseT > .9) break; }
      console.log('échange', M.rally, R.length); if (M.rally >= 11 && M.rally <= 24 && R.length > 1290) best = { shots: { ...shots }, R, n: M.rally, why: M.end.why };
    }
    for (const [i, b] of Object.entries(best.shots)) await __save(`jeu-${i}.png`, b); const R = best.R, times = Float32Array.from(R, (_, i) => i / 60), dur = times.at(-1);
    let scene = G.men[0].root; while (scene.parent) scene = scene.parent;
    for (const w of [0, 1]) {
      const a = G.men[w], root = a.root, n = w ? 'b' : 'a', tr = []; root.name = 'joueur_' + n; root.traverse(o => { o.visible = true; });
      const key = (o, name, pos, quat) => { o.name = name; if (pos) tr.push(new T.VectorKeyframeTrack(name + '.position', times, Float32Array.from(R.flatMap(pos)))); if (quat) { const Q = Float32Array.from(R.flatMap(quat)); for (let i = 4; i < Q.length; i += 4) if (Q[i] * Q[i - 4] + Q[i + 1] * Q[i - 3] + Q[i + 2] * Q[i - 2] + Q[i + 3] * Q[i - 1] < 0) for (let k = 0; k < 4; k++) Q[i + k] *= -1; tr.push(new T.QuaternionKeyframeTrack(name + '.quaternion', times, Q)); } };
      key(root, root.name, f => f.men[w].r.slice(0, 3), f => f.men[w].r.slice(3)); a.rig.bones.forEach((b, i) => key(b, `os${i}_${n}`, f => f.men[w].b[i].slice(0, 3), f => f.men[w].b[i].slice(3)));
      key(a.racket, 'raquette_' + n, f => f.men[w].k.slice(0, 3), f => f.men[w].k.slice(3)); if (a.tail) key(a.tail, 'queue_' + n, null, f => f.men[w].t);
      root.traverse(o => { if (!o.isMesh) return; const g = o.geometry, m = o.material; if (g.drawRange.count !== Infinity) { g.setIndex(new T.BufferAttribute(g.index.array.slice(g.drawRange.start, g.drawRange.start + g.drawRange.count), 1)); g.setDrawRange(0, Infinity); }
        const part = Object.entries({ peau: a.rig.skin }).find(([, x]) => x === m)?.[0] || (o.isSkinnedMesh ? '' : ''); if (part) m.name = 'peau'; if (o.morphTargetInfluences?.length && part) { o.name = 'corps_' + n; tr.push(new T.NumberKeyframeTrack(o.name + '.morphTargetInfluences', times, Float32Array.from(R.flatMap(f => f.men[w].f)))); } m.bumpMap = null; });
      // names by kind, so that Godot can give each its own surface; the iris takes its colour
      root.traverse(o => { const m = o.material; if (!m || m.name) return; m.name = m.alphaTest ? 'cheveux' : m.normalMap ? 'tissu' : m.roughness === .12 ? 'yeux' : m.roughness === .62 ? 'accessoires' : m.transparent ? 'cordage' : m.metalness > .1 ? 'cadre' : 'manche'; });
      root.traverse(o => { const m = o.material; if (m?.name !== 'yeux') return; const u = {}, im = m.map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, c.width, c.height), p = D.data, ir = w ? [.9, 1, 1.1] : [1.1, .9, .7]; for (let i = 0; i < p.length; i += 4) { const s = Math.min(1, Math.max(0, (1 - p[i + 2] / Math.max(1, p[i]) - .45) / .35)), l = (p[i] * .6 + p[i + 1] * .3 + p[i + 2] * .1) * 1.3; for (let k = 0; k < 3; k++) p[i + k] = p[i + k] * (1 - s) + l * ir[k] * s; } x.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; m.map = t; });
      const holder = new T.Group(); holder.add(root); await __save(`joueur_${n}.glb`, b64(await glb(holder, [new T.AnimationClip('echange', dur, tr)])));
    }
    // the scenery: what is drawn many times goes to a list of places
    const g = scene.children.filter(o => o.isGroup).sort((a, b) => { const c = o => { let n = 0; o.traverse(() => n++); return n; }; return c(b) - c(a); })[0], inst = {}, rm = []; let crowd = null, k = 0;
    g.updateMatrixWorld(true); g.traverse(o => { const m = o.material; if (!m) return; if (o.geometry.isInstancedBufferGeometry) { const A = o.geometry.attributes; crowd = ['iP', 'iA', 'iC', 'iF'].map(n => Array.from(A[n].array, v => +v.toFixed(3))); rm.push(o); } else if (m.isShaderMaterial || o.isPoints || o.isSprite) rm.push(o); });
    const list = []; g.traverse(o => { if (o.isInstancedMesh) list.push(o); });
    for (const o of list) { const n = 'multi_' + k++, e = new T.Mesh(o.geometry, o.material); e.name = n; inst[n] = { m: Array.from(o.instanceMatrix.array.slice(0, o.count * 16), v => +v.toFixed(4)), c: o.instanceColor ? Array.from(o.instanceColor.array.slice(0, o.count * 3), v => +v.toFixed(3)) : null, leaf: !!o.material.alphaTest }; rm.push(o); g.add(e); }
    rm.forEach(o => o.removeFromParent()); let tri = 0; g.traverse(o => { if (o.isMesh) { const m = [].concat(o.material)[0]; if (m.map && !m.name) m.name = `deco${k++}`; tri += (o.geometry.index || o.geometry.attributes.position).count / 3; [].concat(o.material).forEach(q => { q.bumpMap = null; }); } });
    const ground = g.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry' && o.receiveShadow && Math.abs(o.rotation.x + Math.PI / 2) < .01); if (ground) { ground.name = 'sol'; ground.material.name = 'sol'; }
    await __save('decor.glb', b64(await glb(g))); await __save('foule.webp', b64(await (await fetch('/assets/crowd.webp')).arrayBuffer()));
    const data = { ips: 60, n: best.n, why: best.why, ball: R.flatMap(f => f.ball.map(v => +v.toFixed(3))), hits: R.map((f, i) => i && f.hit > R[i - 1].hit ? i : 0).filter(Boolean), inst, crowd };
    await __save('scene.json', btoa(unescape(encodeURIComponent(JSON.stringify(data)))));
    return { rally: best.n, why: best.why, s: dur, tri, inst: Object.entries(inst).map(([n, i]) => n + ':' + i.m.length / 16), people: crowd?.[0].length / 3, sol: !!ground };
  }); console.log(JSON.stringify(info));
}
process.exit(0);
