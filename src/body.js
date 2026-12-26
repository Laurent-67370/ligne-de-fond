// Loads the players built by tools/bodies/build.py and turns them into skinned meshes.
import * as T from '../vendor/three.module.min.js';

const DIR = 'assets/players/', cache = {}, V = a => new T.Vector3(...a);
export const B = Object.fromEntries(['pelvis', 'belly', 'chest', 'neck', 'clavR', 'clavL', 'upR', 'upL', 'foR', 'foL', 'wrR', 'wrL', 'haR', 'haL', 'thR', 'thL', 'shR', 'shL', 'ftR', 'ftL', 'head'].map((n, i) => [n, i]));

// Pictures are decoded before the first frame: a player never appears untextured.
const pics = {}, pic = async (n, dir = DIR) => { const i = pics[n] = new Image(); i.src = dir + n + '.webp'; await i.decode(); };
export const preload = (ids, dir = DIR) => Promise.all([pic('eye'), pic('strands'), ...ids.flatMap(id => [pic(id + '-skin', dir), pic(id + '-cloth', dir), pic(id + '-folds', dir)]), ...ids.map(async id => {
  const b = await (await fetch(dir + id + '.bin')).arrayBuffer(), n = new DataView(b).getUint32(0, true);
  cache[id] = { m: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n };
})]);

// Orientation with +Y along a→b and -Z as close as possible to fwd.
const X = V([0, 0, 0]), Y = V([0, 0, 0]), Z = V([0, 0, 0]), M4 = new T.Matrix4();
export function frame(q, a, b, fwd) {
  Y.subVectors(b, a).normalize(); Z.copy(fwd).negate(); Z.addScaledVector(Y, -Z.dot(Y)); if (Z.lengthSq() < 1e-6) Z.set(1, 0, 0).addScaledVector(Y, -Y.x); Z.normalize();
  return q.setFromRotationMatrix(M4.makeBasis(X.crossVectors(Y, Z), Y, Z));
}
export const bend = (a, m, b) => { const d = b.clone().sub(a).normalize(), o = m.clone().sub(a); return o.addScaledVector(d, -o.dot(d)).normalize(); };

const lin = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
function geo({ b, o }, e) {
  const g = new T.BufferGeometry(), n = e.n, at = (k, A, off, s, norm) => g.setAttribute(k, new T.BufferAttribute(new A(b, o + off, n * s), s, norm));
  g.setIndex(new T.BufferAttribute(new Uint16Array(b, o + e.i[0], e.i[1]), 1));
  g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(b, o + e.p, n * 3), v => v / 16000), 3));
  const nm = new Int8Array(b, o + e.nm, n * 4), N = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[i * 3 + k] = nm[i * 4 + k] / 127; g.setAttribute('normal', new T.BufferAttribute(N, 3));
  at('skinIndex', Uint8Array, e.si, 4, false); at('skinWeight', Uint8Array, e.sw, 4, true); if (e.uv !== undefined) at('uv', Float32Array, e.uv, 2, false);
  if (e.c !== undefined) { const c = new Uint8Array(b, o + e.c, n * 4), C = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) C[i] = i % 4 === 3 ? c[i] / 255 : lin[c[i]]; g.setAttribute('color', new T.BufferAttribute(C, 4)); }
  if (e.mo) { // the inside of the mouth is dark
    const C = new Uint8Array(n * 3).fill(255); for (const i of new Uint16Array(b, o + e.mo[1], e.mo[0])) C.set([46, 10, 10], i * 3); g.setAttribute('color', new T.BufferAttribute(C, 3, true));
  }
  if (e.ex) { // expressions: effort, closed eyes, joy
    const x = e.ex, ix = new Uint16Array(b, o + x.i, x.n), un = (off, k) => { const v = new Int8Array(b, o + off, x.n * 3), A = new Float32Array(n * 3); for (let i = 0; i < x.n; i++) for (let j = 0; j < 3; j++) A[ix[i] * 3 + j] = v[i * 3 + j] / 127 * k; return new T.BufferAttribute(A, 3); };
    g.morphTargetsRelative = true; g.morphAttributes.position = x.m.map((m, i) => un(m[0], x.k[i])); g.morphAttributes.normal = x.m.map(m => un(m[1], 2));
  }
  return g;
}
function tex(n, srgb = true, wrap = false) { const t = new T.Texture(pics[n]); t.needsUpdate = true; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }

// ---- colours of one's own: every texel of the clothes is a base colour times a shade. Find both, then paint again.
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), maps = {};
function nearest(r, g, b, refs) { let best = 0, bs = 1, be = 1e9; for (let k = 0; k < refs.length; k++) { const c = refs[k], s = Math.max(.36, Math.min(1.2, (r * c[0] + g * c[1] + b * c[2]) / (c[0] * c[0] + c[1] * c[1] + c[2] * c[2]))), e = (r - c[0] * s) ** 2 + (g - c[1] * s) ** 2 + (b - c[2] * s) ** 2 + k * 2; if (e < be) { be = e; best = k; bs = s; } } return [best, bs]; }
const seam = v => v < .33 ? .45 : v < .7 ? .45 + (v - .33) * .19 : .52 + (v - .7) * .33; // the shirt is on the left of the texture, the skirt or shorts on the right
function clothMap(d) {
  if (maps[d.id]) return maps[d.id]; const im = pics[d.id + '-cloth'], w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const p = x.getImageData(0, 0, w, h).data;
  const n = w * h, slot = new Uint8Array(n), sh = new Uint8Array(n), top = rgb(d.top), bot = rgb(d.bot), acc = rgb(d.band || d.cap || '#f4f4f0'), up = [top, acc, bot], lo = [bot, acc, top]; let last = -1, lu = 0, res = [0, 1];
  for (let i = 0; i < n; i++) { const o = i * 4, u = i % w / w < seam(i / n), key = p[o] << 16 | p[o + 1] << 8 | p[o + 2]; if (key !== last || u !== lu) { last = key; lu = u; res = nearest(p[o], p[o + 1], p[o + 2], u ? up : lo); } slot[i] = u ? (res[0] ? 2 : 0) : res[0] === 0 ? 1 : res[0] === 1 ? 2 : 0; sh[i] = Math.min(255, res[1] * 200); }
  return maps[d.id] = { w, h, slot, sh };
}
function dye(d) {
  const { w, h, slot, sh } = clothMap(d), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), p = new Uint32Array(im.data.buffer), lut = [d.look.top, d.look.bot, d.look.acc].map(k => { const q = rgb(k); return Uint32Array.from({ length: 256 }, (_, s) => { const v = q.map(e => Math.min(255, e * s / 200 | 0)); return (255 << 24 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0; }); });
  for (let i = 0; i < p.length; i++) p[i] = lut[slot[i]][sh[i]]; x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const HEAD = 20;
function dyeParts(g, d, all) { // headband, cap, socks and shoes are painted vertex by vertex
  const C = g.attributes.color, I = g.attributes.skinIndex, to = [d.look.acc, d.look.top, d.look.bot].map(k => rgb(k).map(v => lin[v])), enc = v => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055), own = [rgb(d.band || d.cap || '#f4f4f0'), rgb(d.top), rgb(d.bot), [244, 244, 240]];
  for (let i = 0; i < C.count; i++) { const c = [C.getX(i), C.getY(i), C.getZ(i)], q = c.map(enc); let k = 0, s; if (all || I.getX(i) === HEAD) s = nearest(...q, [own[0]])[1]; else { [k, s] = nearest(...q, [own[3], own[1], own[2]]); if (!k) continue; } s = s ** 2.2; C.setXYZ(i, ...to[k].map(v => Math.min(1, v * s))); }
}

export function makeBody(d, root) {
  const c = cache[d.id], { m } = c, j = {}; for (const [k, v] of Object.entries(m.j)) j[k] = Array.isArray(v[0]) ? v.map(V) : V(v);
  const S = o => new T.MeshStandardMaterial(o), mats = {
    skin: S({ map: tex(d.id + '-skin'), vertexColors: true, roughness: .5 }), cloth: S({ map: d.look ? dye(d) : tex(d.id + '-cloth'), normalMap: tex(d.id + '-folds', false), roughness: .88, side: T.DoubleSide }),
    plain: S({ vertexColors: true, roughness: .62 }), eyes: S({ map: tex('eye'), roughness: .12 }),
    hair: S({ map: tex('strands', false, true), vertexColors: true, color: d.hair, roughness: .68, alphaTest: .2, side: T.DoubleSide }) };
  mats.tail = mats.hair; mats.tie = mats.plain;
  // The iris is the only saturated part of the eye texture: tint it.
  mats.eyes.onBeforeCompile = s => { s.uniforms.iris = { value: V(m.iris) }; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 iris;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\nfloat sat = smoothstep(.45, .8, 1. - diffuseColor.b / max(diffuseColor.r, .001)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.6, .3, .1))) * iris * 1.5, sat);'); };
  // Light bleeding through the skin: warm, soft terminator.
  mats.skin.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += diffuseColor.rgb * (vec3(.05, .018, .012) + rim * vec3(.10, .05, .035)) * (.3 + reflectedLight.directDiffuse + reflectedLight.indirectDiffuse);\n#include <opaque_fragment>'); };
  // Bind pose
  const bones = Array.from({ length: 21 }, () => { const o = new T.Bone(); root.add(o); return o; }), bind = bones.map(() => ({ p: V([0, 0, 0]), q: new T.Quaternion() })), up = V([0, 1, 0]);
  const mid = j.hip[0].clone().add(j.hip[1]).multiplyScalar(.5), pole = [0, 1].map(i => bend(j.sh[i], j.elb[i], j.wr[i]));
  for (const [n, p] of [['pelvis', mid], ['belly', j.belly], ['chest', j.chest], ['neck', j.neck], ['head', j.head]]) bind[B[n]].p.copy(p);
  for (let i = 0; i < 2; i++) {
    const s = (b, a, to, f) => { bind[b + i].p.copy(a); frame(bind[b + i].q, a, to, f); }, fwd = V([0, 0, -1]);
    s(B.clavR, j.clav[i], j.sh[i], up); s(B.upR, j.sh[i], j.elb[i], pole[i]); s(B.foR, j.elb[i], j.wr[i], pole[i]); s(B.wrR, j.elb[i], j.wr[i], pole[i]);
    s(B.haR, j.wr[i], j.wr[i].clone().add(j.gal[i]), j.gax[i]); s(B.thR, j.hip[i], j.knee[i], fwd); s(B.shR, j.knee[i], j.ank[i], fwd);
    const t = j.toe[i].clone().sub(j.ank[i]); bind[B.ftR + i].p.copy(j.ank[i]); bind[B.ftR + i].q.setFromAxisAngle(up, Math.atan2(-t.x, -t.z));
  }
  const one = V([1, 1, 1]), sk = new T.Skeleton(bones, bind.map(b => new T.Matrix4().compose(b.p, b.q, one).invert())), I = new T.Matrix4(), meshes = {};
  for (const [n, e] of Object.entries(m.parts)) {
    const g = geo(c, e); if (d.look && (n === 'plain' || n === 'tie')) dyeParts(g, d, n === 'tie'); if (n === 'tail' || n === 'tie') { meshes[n] = new T.Mesh(g, mats[n]); meshes[n].castShadow = true; continue; }
    const o = meshes[n] = new T.SkinnedMesh(g, mats[n]); o.bind(sk, I); o.frustumCulled = false; o.castShadow = n !== 'eyes'; o.receiveShadow = n === 'skin' || n === 'cloth'; root.add(o);
  }
  let tail = null; if (meshes.tail) { tail = new T.Group(); tail.add(meshes.tail, meshes.tie); tail.position.copy(V(m.tie)).sub(j.head); bones[B.head].add(tail); }
  const inv = q => q.clone().invert(), len = (a, b) => a.distanceTo(b);
  return { bones, tail, face: meshes.skin.morphTargetInfluences || [0, 0, 0], mats: Object.values(mats), hs: m.hs, hipY: mid.y, hip: Math.abs(j.hip[0].x), ank: j.ank[0].y, eye: m.eyeUp - j.head.y,
    th: len(j.hip[0], j.knee[0]), shn: len(j.knee[0], j.ank[0]), up: len(j.sh[0], j.elb[0]), fo: len(j.elb[0], j.wr[0]),
    toBelly: j.belly.clone().sub(mid), toChest: j.chest.clone().sub(j.belly), toNeck: j.neck.clone().sub(j.chest), toHead: j.head.clone().sub(j.neck), toClav: j.clav.map(p => p.clone().sub(j.chest)), toSh: j.sh.map(p => p.clone().sub(j.chest)),
    grip: [0, 1].map(i => j.grip[i].clone().sub(j.wr[i]).applyQuaternion(inv(bind[B.haR + i].q))), twist: [0, 1].map(i => inv(bind[B.haR + i].q).multiply(bind[B.foR + i].q)),
    dispose() { Object.values(meshes).forEach(o => o.geometry.dispose()); sk.dispose(); Object.values(mats).forEach(t => { t.map?.dispose(); t.normalMap?.dispose(); t.dispose(); }); } };
}
