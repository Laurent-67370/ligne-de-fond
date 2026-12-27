// Loads the players built by tools/bodies/build.py and turns them into skinned meshes.
import * as T from '../vendor/three.module.min.js';
import { twoLevels } from './lean.js';
import { clothPlaces, decorate, skinPic, hairGeo, glasses, girth, seam, keep } from './custom.js';

const DIR = 'assets/players/', cache = {}, V = a => new T.Vector3(...a);
export const B = Object.fromEntries(['pelvis', 'belly', 'chest', 'neck', 'clavR', 'clavL', 'upR', 'upL', 'foR', 'foL', 'wrR', 'wrL', 'haR', 'haL', 'thR', 'thL', 'shR', 'shL', 'ftR', 'ftL', 'head'].map((n, i) => [n, i]));

// Pictures are decoded before the first frame: a player never appears untextured.
const pics = {}, pic = async (n, dir = DIR) => { const i = new Image(); i.src = dir + n + '.webp'; await i.decode(); pics[n] ||= i; };
export const here = id => !!cache[id];
/** Fine: pores of the skin and light on the eyes, left out in the light graphics. */
export const detail = { fine: true };
let pore = null;
/** A square of skin that repeats: pores, tiny creases and a soft unevenness, as heights. */
function pores() {
  if (pore) return pore; const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#a8a8a8'; g.fillRect(0, 0, n, n); let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const wrap = (x, y, m, f) => { for (const a of [-n, 0, n]) for (const b of [-n, 0, n]) if (x + a > -m && x + a < n + m && y + b > -m && y + b < n + m) f(x + a, y + b); };
  for (let i = 0; i < 260; i++) { const x = r() * n, y = r() * n, R = 14 + r() * 26, v = r() < .5 ? 0 : 255; wrap(x, y, R, (x, y) => { const h = g.createRadialGradient(x, y, 0, x, y, R); h.addColorStop(0, `rgba(${v},${v},${v},.07)`); h.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = h; g.fillRect(x - R, y - R, R * 2, R * 2); }); }
  g.lineWidth = 1; for (let i = 0; i < 1500; i++) { const x = r() * n, y = r() * n, a = r() * 6.28, l = 5 + r() * 9; g.strokeStyle = `rgba(40,40,40,${.1 + r() * .16})`; wrap(x, y, 16, (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }); }
  for (let i = 0; i < 2600; i++) { const x = r() * n, y = r() * n, R = 1.2 + r() * 1.7; g.fillStyle = `rgba(0,0,0,${.14 + r() * .28})`; wrap(x, y, 4, (x, y) => { g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }); }
  pore = new T.CanvasTexture(c); pore.wrapS = pore.wrapT = T.RepeatWrapping; pore.repeat.set(9, 6); pore.anisotropy = 4; return pore;
}
export const preload = (ids, dir = DIR) => Promise.all([pic('eye'), pic('strands'), ...ids.flatMap(id => [pic(id + '-skin', dir), pic(id + '-cloth', dir), pic(id + '-folds', dir)]), ...ids.map(async id => {
  const b = await (await fetch(dir + id + '.bin')).arrayBuffer(), n = new DataView(b).getUint32(0, true);
  cache[id] = { m: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n };
})]);

// What a player of one's own needs (custom.js) is loaded face by face, when somebody wears it.
const extra = {}, asked = {};
export const ready = id => !!extra[id];
export const loadExtra = id => asked[id] ||= Promise.all([pic(id + '-bare'), pic(id + '-masks'), fetch(DIR + id + '-extra.bin').then(r => r.arrayBuffer())]).then(([, , b]) => {
  const n = new DataView(b).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
  for (const e of Object.values(m.parts)) { e.i = new Uint16Array(b, o + e.i[0], e.i[1]); e.p = Float32Array.from(new Int16Array(b, o + e.p, e.n * 3), v => v / 16000); e.nm = Float32Array.from(new Int8Array(b, o + e.nm, e.n * 3), v => v / 127); e.c = Float32Array.from(new Uint8Array(b, o + e.c, e.n), v => v / 255); } extra[id] = m;
}).catch(() => { delete asked[id]; });
function gearGeo(e, col) { // cap or headband, in the colour of the accessories
  const g = new T.BufferGeometry(), c = rgb(col).map(v => lin[v]), C = new Float32Array(e.n * 3); for (let i = 0; i < e.n; i++) for (let k = 0; k < 3; k++) C[i * 3 + k] = c[k] * e.c[i] ** 2.2;
  g.setAttribute('position', new T.BufferAttribute(e.p, 3)); g.setAttribute('normal', new T.BufferAttribute(e.nm, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(e.i, 1)); return g;
}
function beheaded(g) { const I = g.attributes.skinIndex.array, F = g.index.array, out = []; for (let i = 0; i < F.length; i += 3) if (I[F[i] * 4] !== HEAD) out.push(F[i], F[i + 1], F[i + 2]); g.setIndex(out); }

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
function clothMap(d) {
  if (maps[d.id]) return maps[d.id]; const im = pics[d.id + '-cloth'], w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const p = x.getImageData(0, 0, w, h).data;
  const n = w * h, slot = new Uint8Array(n), sh = new Uint8Array(n), top = rgb(d.top), bot = rgb(d.bot), acc = rgb(d.band || d.cap || '#f4f4f0'), up = [top, acc, bot], lo = [bot, acc, top]; let last = -1, lu = 0, res = [0, 1];
  for (let i = 0; i < n; i++) { const o = i * 4, u = i % w / w < seam(i / n), key = p[o] << 16 | p[o + 1] << 8 | p[o + 2]; if (key !== last || u !== lu) { last = key; lu = u; res = nearest(p[o], p[o + 1], p[o + 2], u ? up : lo); } slot[i] = u ? (res[0] ? 2 : 0) : res[0] === 0 ? 1 : res[0] === 1 ? 2 : 0; sh[i] = Math.min(255, res[1] * 200); }
  return maps[d.id] = { w, h, slot, sh };
}
const dye = (d, g, j) => canvasTex(keep(['c', d.id, d.kit.w, d.kit.m, d.kit.i && d.name, d.kit.i, ...Object.values(d.look)].join(), () => paintCloth(d, g, j)));
function paintCloth(d, g, j) {
  const { w, h, slot, sh } = clothMap(d), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), p = new Uint32Array(im.data.buffer), lut = [d.look.top, d.look.bot, d.look.acc].map(k => { const q = rgb(k); return Uint32Array.from({ length: 256 }, (_, s) => { const v = q.map(e => Math.min(255, e * s / 200 | 0)); return (255 << 24 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0; }); });
  for (let i = 0; i < p.length; i++) p[i] = lut[slot[i]][sh[i]]; decorate(p, w, h, slot, sh, d, clothPlaces(g, w, h), j); x.putImageData(im, 0, 0); return c;
}
const HEAD = 20, canvasTex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
function dyeParts(g, d, all) { // headband, cap, socks and shoes are painted vertex by vertex
  const C = g.attributes.color, I = g.attributes.skinIndex, to = [d.look.acc, d.look.top, d.look.bot].map(k => rgb(k).map(v => lin[v])), enc = v => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055), own = [rgb(d.band || d.cap || '#f4f4f0'), rgb(d.top), rgb(d.bot), [244, 244, 240]];
  for (let i = 0; i < C.count; i++) { const c = [C.getX(i), C.getY(i), C.getZ(i)], q = c.map(enc); let k = 0, s; if (all || I.getX(i) === HEAD) s = nearest(...q, [own[0]])[1]; else { [k, s] = nearest(...q, [own[3], own[1], own[2]]); if (!k) continue; } s = s ** 2.2; C.setXYZ(i, ...to[k].map(v => Math.min(1, v * s))); }
}

export function makeBody(d, root) {
  if (!here(d.id)) d = { ...d, id: d.f ? 'inara' : 'teo' }; // not loaded yet: somebody stands in
  const c = cache[d.id], { m } = c, x = d.kit && extra[d.id], K = d.kit, redo = x && (K.c || K.x), j = {}; for (const [k, v] of Object.entries(m.j)) j[k] = Array.isArray(v[0]) ? v.map(V) : V(v);
  const geos = Object.fromEntries(Object.entries(m.parts).filter(([n]) => !redo || !['hair', 'tail', 'tie'].includes(n)).map(([n, e]) => [n, geo(c, e)])); if (K && K.w !== 1) for (const n of ['skin', 'cloth', 'plain']) girth(geos[n], K.w - 1);
  const S = o => new T.MeshStandardMaterial(o), mats = {
    skin: S({ map: x ? canvasTex(skinPic(d, x, pics[d.id + '-bare'], pics[d.id + '-masks'])) : tex(d.id + '-skin'), vertexColors: true, roughness: .5, ...(detail.fine && { bumpMap: pores(), bumpScale: .8 }) }), cloth: S({ map: d.look ? dye(d, geos.cloth, j) : tex(d.id + '-cloth'), normalMap: tex(d.id + '-folds', false), roughness: .88, side: T.DoubleSide }),
    plain: S({ vertexColors: true, roughness: .62 }), eyes: S({ map: tex('eye'), roughness: .12 }),
    hair: S({ map: tex('strands', false, true), vertexColors: true, color: d.hair, roughness: .68, alphaTest: .2, alphaToCoverage: true, side: T.DoubleSide }) };
  mats.tail = mats.hair; mats.tie = mats.plain;
  // The iris is the only saturated part of the eye texture: tint it.
  mats.eyes.onBeforeCompile = s => { s.uniforms.iris = { value: V(m.iris) }; s.uniforms.lid = { value: m.eyeUp }; s.vertexShader = s.vertexShader.replace('void main() {', 'varying float eyeH;\nvoid main() {\neyeH = position.y;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 iris; uniform float lid; varying float eyeH;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\nfloat sat = smoothstep(.45, .8, 1. - diffuseColor.b / max(diffuseColor.r, .001)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.6, .3, .1))) * iris * 1.5, sat);')
    // The upper lid shades the eye; the sky is mirrored in the wet surface.
    .replace('#include <opaque_fragment>', 'float up = eyeH - lid; outgoingLight *= mix(1., .42, smoothstep(.0006, .0062, up)) * mix(.8, 1., smoothstep(-.0075, -.003, up)); vec3 mir = reflect(-normalize(vViewPosition), normal), sky = (viewMatrix * vec4(0., 1., 0., 0.)).xyz; float hi = smoothstep(.93, .965, dot(mir, normalize(sky * .24 + vec3(-.24, 0., .9)))) ; outgoingLight += vec3(.95, .97, 1.) * hi * .65 * (.35 + reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.08))) * step(up, .0048);\n#include <opaque_fragment>'); };
  // Light bleeding through the skin: warm, soft terminator.
  mats.skin.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float lit = dot(reflectedLight.directDiffuse, vec3(.4, .4, .2)) / max(dot(diffuseColor.rgb, vec3(.4, .4, .2)), .02); outgoingLight += diffuseColor.rgb * vec3(.20, .035, .015) * smoothstep(0., .10, lit) * (1. - smoothstep(.10, .55, lit)); float rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += reflectedLight.indirectDiffuse * .75; outgoingLight += diffuseColor.rgb * (vec3(.05, .018, .012) + rim * vec3(.10, .05, .035)) * (.3 + reflectedLight.directDiffuse + reflectedLight.indirectDiffuse);\n#include <opaque_fragment>'); };
  // Light sent back by the court: without it the side away from the sun is far too dark.
  for (const k of ['cloth', 'plain', 'hair']) { mats[k].onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += reflectedLight.indirectDiffuse * .5;\n#include <opaque_fragment>'); }; mats[k].customProgramCacheKey = () => 'lit'; }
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
  for (const [n, g] of Object.entries(geos)) {
    if (x && K.x && n === 'plain') beheaded(g); if (d.look && (n === 'plain' || n === 'tie')) dyeParts(g, d, n === 'tie'); if (n === 'tail' || n === 'tie') { meshes[n] = new T.Mesh(g, mats[n]); meshes[n].castShadow = true; continue; }
    const o = meshes[n] = new T.SkinnedMesh(g, mats[n]); o.bind(sk, I); o.frustumCulled = false; o.castShadow = n !== 'eyes'; o.receiveShadow = n === 'skin' || n === 'cloth'; root.add(o); if (n === 'skin' || n === 'cloth' || n === 'plain') twoLevels(o);
  }
  let still = false; if (x) { // hair, headgear and glasses follow the head
    const head = new T.Group(), put = (n, g, mt) => { const o = meshes[n] = new T.Mesh(g, mt); o.castShadow = true; return o; }; head.position.copy(j.head).negate(); bones[B.head].add(head);
    if (redo) { const h = hairGeo(d, x); still = h.still; if (h.hair) head.add(put('hair', h.hair, mats.hair)); if (h.tail) { put('tail', h.tail, mats.hair); put('tie', h.tie, S({ color: d.look.acc, roughness: .6 })); } }
    if (K.x && d.gear) head.add(put('gear', gearGeo(x.parts[d.gear], d.look.acc), mats.plain)); if (K.v) { const g = glasses(K.v, x); head.add(g); g.children.forEach((o, i) => { meshes['g' + i] = o; }); g.userData.mats.forEach((e, i) => { mats['g' + i] = e; }); }
  }
  let tail = null; if (meshes.tail) { tail = new T.Group(); tail.add(meshes.tail, meshes.tie); tail.still = still; tail.position.copy(V(m.tie)).sub(j.head); bones[B.head].add(tail); }
  const inv = q => q.clone().invert(), len = (a, b) => a.distanceTo(b);
  return { bones, tail, skin: mats.skin, face: meshes.skin.morphTargetInfluences || [0, 0, 0], mats: Object.values(mats), hs: m.hs * (K ? 1 + (K.s - 2) * .026 : 1), hipY: mid.y, hip: Math.abs(j.hip[0].x), ank: j.ank[0].y, eye: m.eyeUp - j.head.y,
    th: len(j.hip[0], j.knee[0]), shn: len(j.knee[0], j.ank[0]), up: len(j.sh[0], j.elb[0]), fo: len(j.elb[0], j.wr[0]),
    toBelly: j.belly.clone().sub(mid), toChest: j.chest.clone().sub(j.belly), toNeck: j.neck.clone().sub(j.chest), toHead: j.head.clone().sub(j.neck), toClav: j.clav.map(p => p.clone().sub(j.chest)), toSh: j.sh.map(p => p.clone().sub(j.chest)),
    grip: [0, 1].map(i => j.grip[i].clone().sub(j.wr[i]).applyQuaternion(inv(bind[B.haR + i].q))), twist: [0, 1].map(i => inv(bind[B.haR + i].q).multiply(bind[B.foR + i].q)),
    dispose() { Object.values(meshes).forEach(o => o.geometry.dispose()); sk.dispose(); Object.values(mats).forEach(t => { t.map?.dispose(); t.normalMap?.dispose(); t.dispose(); }); } };
}
