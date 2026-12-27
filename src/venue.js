// Courts and their surroundings, generated here, except the spectators' photographs.
import * as T from '../vendor/three.module.min.js';
import { joinStill } from './lean.js';
import { supple, NET } from './touch.js';
import { COURT, netHeight } from './physics.js';
import { COURTS } from './data.js';
import { furniture, panels, paintName, bigScreens, halos } from './props.js';

let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + rnd() * (b - a);
const mat = (c, r = .85, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o });
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const shade = (hex, k) => '#' + new T.Color(hex).multiplyScalar(k).getHexString();

const GW = 20, GL = 40; // painted area
function courtTexture(c, big) {
  const S = big ? 100 : 50, [cv, x] = canvas(GW * S, GL * S), P = v => v * S;
  x.fillStyle = c.out; x.fillRect(0, 0, cv.width, cv.height);
  const W = COURT.WD, L = COURT.L, cx = GW / 2, cz = GL / 2, rect = (x0, z0, w, h) => x.fillRect(P(cx + x0), P(cz + z0), P(w), P(h));
  if (c.surf === 'grass') {
    for (let i = 0; i < GL; i += 1.25) { x.fillStyle = (i / 1.25) % 2 ? 'rgba(255,255,210,.07)' : 'rgba(0,30,0,.09)'; x.fillRect(0, P(i), cv.width, P(1.25)); }
  } else { x.fillStyle = c.inn; rect(-W, -L, W * 2, L * 2); }
  // grain and wear
  const n = big ? 60000 : 20000;
  for (let i = 0; i < n; i++) { x.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.055)'; const s = rr(1, c.surf === 'clay' ? 5 : 3); x.fillRect(rnd() * cv.width, rnd() * cv.height, s, s); }
  for (let i = 0; i < 260; i++) {
    const wear = rnd() < .7, px = wear ? cx + rr(-3, 3) : rr(1, GW - 1), pz = wear ? cz + (rnd() < .5 ? -1 : 1) * rr(10.9, 13.6) : rr(2, GL - 2), r = rr(.3, 1.3);
    const g = x.createRadialGradient(P(px), P(pz), 0, P(px), P(pz), P(r)); const col = c.surf === 'grass' ? '180,150,90' : c.surf === 'clay' ? '235,150,105' : '255,255,255';
    g.addColorStop(0, `rgba(${col},${c.surf === 'grass' ? (wear ? .1 : .03) : c.surf === 'clay' ? .07 : .022})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(P(px - r), P(pz - r), P(2 * r), P(2 * r));
  }
  if (c.surf === 'clay') { x.strokeStyle = 'rgba(90,35,15,.10)'; x.lineWidth = 2; for (let i = 0; i < 260; i++) { const px = rr(2, 18), pz = rr(4, 36); x.beginPath(); x.moveTo(P(px), P(pz)); x.lineTo(P(px + rr(-.7, .7)), P(pz + rr(-.25, .25))); x.stroke(); } }
  x.fillStyle = c.surf === 'clay' ? '#f3e9dd' : '#fbfbf7'; const w = .06;
  for (const s of [-1, 1]) {
    rect(s * COURT.WD - (s > 0 ? w : 0), -L, w, 2 * L); rect(s * COURT.W - (s > 0 ? w : 0), -L, w, 2 * L);
    rect(-W, s * L - (s > 0 ? .1 : 0), 2 * W, .1); rect(-COURT.W, s * COURT.S - (s > 0 ? w : 0), 2 * COURT.W, w); rect(-w / 2, s * L - (s > 0 ? .3 : 0), w, .3);
  }
  rect(-w / 2, -COURT.S, w, 2 * COURT.S);
  if (c.decor === 'stadium' || c.decor === 'hall') paintName(x, S, cx, cz, c.short.toUpperCase(), 'rgba(250,250,245,.42)');
  if (c.decor !== 'park') for (const [x0, z0, x1, z1] of [[0, 0, 1, 0], [cv.width, 0, cv.width - P(1), 0], [0, P(1.6), 0, P(2.8)], [0, cv.height - P(1.6), 0, cv.height - P(2.8)]]) { const k = x0 === x1 ? [x0, z0, x1, z1] : [x0 ? cv.width : 0, 0, x0 ? cv.width - P(1.1) : P(1.1), 0], g = x.createLinearGradient(...k); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(.35, 'rgba(0,0,0,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height); }
  return tex(cv);
}

function net(g, X) {
  const [cv, x] = canvas(64, 64); x.strokeStyle = 'rgba(18,22,24,.95)'; x.lineWidth = 7; x.strokeRect(0, 0, 64, 64);
  const t = tex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; const N = 72, Q = 7, pos = [], uv = [], ix = [], tp = [], ti = [];
  for (let i = 0; i <= N; i++) {
    const px = -X + 2 * X * i / N, h = netHeight(px, X); for (let j = 0; j <= Q; j++) { const y = .02 + (h - .07) * j / Q; pos.push(px, y, 0); uv.push((px + X) / .05, y / .05); }
    tp.push(px, h - .06, .012, px, h, .012, px, h - .06, -.012, px, h, -.012);
    if (i < N) { for (let j = 0; j < Q; j++) { const a = i * (Q + 1) + j, c = a + Q + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); } const b = i * 4; ti.push(b, b + 4, b + 1, b + 1, b + 4, b + 5, b + 2, b + 3, b + 6, b + 3, b + 7, b + 6, b + 1, b + 5, b + 3, b + 3, b + 5, b + 7); }
  }
  const mk = (p, i, u) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (u) q.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); q.setIndex(i); q.computeVertexNormals(); return q; };
  g.add(new T.Mesh(mk(pos, ix, uv), supple(new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, opacity: .8, depthWrite: false }), false)));
  const tape = new T.Mesh(mk(tp, ti), supple(mat('#ffffff', .7, { side: T.DoubleSide }), true)); tape.castShadow = true; g.add(tape);
  const strap = new T.Mesh(new T.BoxGeometry(.05, COURT.NET, .02), mat('#ffffff')); strap.position.y = COURT.NET / 2; g.add(strap);
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.045, .05, 1.12, 12), mat('#20332c', .4, { metalness: .4 })); p.position.set(s * X, .56, 0); p.castShadow = true; g.add(p); }
}

// Spectators: photographs of twelve people (assets/crowd.webp, made by tools/crowd.mjs) on one instanced quad each.
// The shader picks the view for the camera angle and the pose: eyes on the ball, clapping, on their feet.
const CH = { cheer: { value: 0 }, time: { value: 0 }, ball: { value: new T.Vector3() } };
let people = null; export const loadCrowd = async () => { people = await new T.TextureLoader().loadAsync('assets/crowd.webp'); people.colorSpace = T.SRGBColorSpace; people.anisotropy = 4; };
const CROWD_VS = `attribute vec3 iP; attribute vec4 iA; attribute vec3 iC; attribute vec2 iF; uniform float uC,uT; uniform vec3 uB; varying vec2 vU; varying vec3 vC; varying float vH;
#include <common>
#include <fog_pars_vertex>
void main(){
  float sd = iA.y, s2 = fract(sd * 57.31), s3 = fract(sd * 91.7); vec2 F = iF, R = vec2(-F.y, F.x), D = normalize(cameraPosition.xz - iP.xz), b = uB.xz - iP.xz;
  float an = atan(dot(D, R), dot(D, F)), mir = an < 0. ? -1. : 1., v = floor(clamp(abs(an) / .39 + .35 + s2 * .3, 0., 3.));
  float ba = atan(dot(b, R), dot(b, F)) + (s3 - .5) * .24, pose = ba < -.3 ? 0. : ba > .3 ? 2. : 1.; if (mir < 0.) pose = 2. - pose;
  float up = 0., cl = step(.13 + sd * .34, uC) * iA.w;
  if (cl > .5) pose = 3. + step(.45, fract(uT * (3.1 + s2 * 1.5) + s3));
  if (iA.w > .5 && uC > .5 + s2 * .75) { pose = 5.; up = abs(sin(uT * (5. + s3 * 3.) + sd * 9.)) * .07 * uC; }
  float z = pose > 4.5 ? 1.5 : 1.; vec2 rt = vec2(D.y, -D.x);
  vec3 p = iP; p.xz += rt * position.x * 1.12 * z * iA.z; p.y += (position.y * 1.44 - .02) * z * iA.z + up + sin(uT * 1.3 + sd * 40.) * .004 * position.y;
  float n = iA.x * 24. + pose * 4. + v; vec2 q = vec2(mir * position.x + .5, position.y); q = mix(vec2(.006), vec2(.994), q);
  vU = vec2((mod(n, 18.) + q.x) / 18., 1. - (floor(n / 18.) + 1. - q.y) / 16.); vC = iC; vH = position.y * z;
  vec4 mvPosition = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`, CROWD_FS = `uniform sampler2D map; uniform vec3 uL; varying vec2 vU; varying vec3 vC; varying float vH;
#include <common>
#include <fog_pars_fragment>
void main(){
  vec4 t = texture2D(map, vU); float cov = clamp((t.a - .36) / max(fwidth(t.a), .001) + .5, 0., 1.); if (cov < .02) discard;
  // Soft outlines have a shirt's alpha too: a pixel touching a fully opaque one is not shirt.
  vec2 e = max(fwidth(vU), vec2(1. / 2016., 1. / 2304.)); float hi = max(t.a, max(texture2D(map, vU - vec2(0., e.y)).a, max(texture2D(map, vU + vec2(e.x, 0.)).a, texture2D(map, vU - vec2(e.x, 0.)).a)));
  float shirt = 1. - smoothstep(.68, .92, hi); vec3 k = mix(t.rgb, t.rgb * vC * 1.35, shirt);
  gl_FragColor = vec4(k * uL * mix(.55, 1., smoothstep(0., .5, vH)), cov);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
function crowd(g, seats, light) {
  const n = seats.length; if (!n) return;
  const G = new T.InstancedBufferGeometry(), P = new Float32Array(n * 3), A = new Float32Array(n * 4), C = new Float32Array(n * 3), F = new Float32Array(n * 2), c = new T.Color();
  G.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); G.setIndex([0, 1, 2, 0, 2, 3]); G.instanceCount = n;
  const pal = ['#c9d3dc', '#e9e4d8', '#33475b', '#8a2f36', '#2f6d8a', '#d9a441', '#4d5a46', '#f3f3f0', '#2a303c', '#b86b4b', '#7b8aa0', '#e4c7c0', '#ffffff', '#94b3c9', '#5a3f5e']; let last = -1;
  seats.forEach((s, i) => { const [x, y, z, fx, fz, o] = s; let who = o ? o.who : last; while (!o && who === last) who = rnd() < .07 ? 10 + (rnd() * 2 | 0) : rnd() * 10 | 0; last = who; const j = o ? 0 : rr(-.06, .06);
    P.set([x - fz * j - fx * .06, y, z + fx * j - fz * .06], i * 3); A.set([who, rnd(), o ? 1 : rr(.95, 1.04), o ? 0 : 1], i * 4); F.set([fx, fz], i * 2); c.set(o ? o.col : pal[rnd() * pal.length | 0]).multiplyScalar(o ? 1 : rr(.7, 1)); C.set([c.r, c.g, c.b], i * 3); });
  for (const [k, a, d] of [['iP', P, 3], ['iA', A, 4], ['iC', C, 3], ['iF', F, 2]]) G.setAttribute(k, new T.InstancedBufferAttribute(a, d));
  const u = T.UniformsUtils.merge([T.UniformsLib.fog, { uL: { value: new T.Color(light) } }]); Object.assign(u, { map: { value: people }, uC: CH.cheer, uT: CH.time, uB: CH.ball });
  const m = new T.Mesh(G, new T.ShaderMaterial({ uniforms: u, vertexShader: CROWD_VS, fragmentShader: CROWD_FS, fog: true, alphaToCoverage: true, side: T.DoubleSide })); m.frustumCulled = false; g.add(m);
}
// A straight stand facing the court. dir: 'x+','x-','z+','z-' = the side it stands on.
function stand(g, dir, dist, len, rows, o = {}) {
  const seats = [], R0 = o.y ?? 1.1, conc = mat(o.col || '#8b9097', .95), chair = mat(o.seat || '#21406b', .7), st = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), conc, rows), sm = new T.InstancedMesh(new T.BoxGeometry(1, .42, .06), chair, rows);
  const M = new T.Matrix4(), q = new T.Quaternion(), ax = dir[0], s = dir[1] === '+' ? 1 : -1;
  const put = (im, i, along, h, d, w, hh, dd) => { const p = ax === 'x' ? new T.Vector3(s * d, h, along) : new T.Vector3(along, h, s * d); im.setMatrixAt(i, M.compose(p, q, ax === 'x' ? new T.Vector3(dd, hh, w) : new T.Vector3(w, hh, dd))); };
  for (let i = 0; i < rows; i++) {
    const d = dist + i * .85 + (o.gap && i >= o.gap ? 1.6 : 0), y = R0 + i * .45 + (o.gap && i >= o.gap ? 1.8 : 0), w = len + i * (o.flare ?? 1.1);
    put(st, i, 0, y / 2, d, w, y, .85); put(sm, i, 0, y + .28, d + .34, w, ax === 'x' ? 1 : 1, ax === 'x' ? 1 : 1);
    for (let a = -w / 2 + .4; a < w / 2 - .3; a += .56) { const aisle = Math.abs(((a + 100) % 9) - 4.5) < .55; if (!aisle && rnd() < (o.fill ?? .9)) seats.push(ax === 'x' ? [s * d, y, a, -s, 0] : [a, y, s * d, 0, -s]); }
  }
  st.receiveShadow = true; g.add(st, sm);
  return seats;
}
function boards(g, hx, hz, list, glow) {
  const t = tex(panels(2048, 128, list)), m = mat('#ffffff', .6, { map: t }), m2 = m.clone(), t2 = t.clone(); t2.wrapS = T.RepeatWrapping; t2.repeat.set(hz / hx, 1); m2.map = t2; if (glow) { m.emissive = new T.Color('#ffffff'); m.emissiveMap = t; m.emissiveIntensity = .4; m2.emissive = m.emissive; m2.emissiveMap = t2; m2.emissiveIntensity = .4; }
  const cap = mat(shade(list[0][1], .55), .5);
  for (const s of [-1, 1]) {
    const a = new T.Mesh(new T.PlaneGeometry(hx * 2, 1.05), m); a.position.set(0, .525, s * hz); a.rotation.y = s > 0 ? Math.PI : 0; g.add(a);
    const b = new T.Mesh(new T.PlaneGeometry(hz * 2, 1.05), m2); b.position.set(s * hx, .525, 0); b.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(b);
    box(g, hx * 2 + .3, .07, .16, 0, 1.08, s * (hz + .06), cap, false); box(g, .16, .07, hz * 2 + .3, s * (hx + .06), 1.08, 0, cap, false);
  }
}
// Foliage: a canvas of leaves with real transparency. Clear pixels keep a leaf colour so that no dark rim shows.
let leafT = null;
function leafTexture() {
  if (leafT) return leafT; const N = 256, [cv, x] = canvas(N, N); x.clearRect(0, 0, N, N);
  for (let i = 0; i < 210; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 98, l = rr(9, 17), k = 95 + i / 210 * 125 + rr(-22, 22); x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(a + rr(-1.1, 1.1)); x.fillStyle = `rgb(${k * .93 | 0},${k | 0},${k * .7 | 0})`; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -l * .72, l, 0); x.quadraticCurveTo(0, l * .72, -l, 0); x.fill(); x.strokeStyle = 'rgba(255,255,220,.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-l, 0); x.lineTo(l * .8, 0); x.stroke(); x.restore(); }
  const d = x.getImageData(0, 0, N, N).data, o = new Uint8Array(d); for (let i = 0; i < o.length; i += 4) if (o[i + 3] < 128) { o[i] = 125; o[i + 1] = 134; o[i + 2] = 94; }
  leafT = new T.DataTexture(o, N, N); leafT.colorSpace = T.SRGBColorSpace; leafT.generateMipmaps = true; leafT.minFilter = T.LinearMipmapLinearFilter; leafT.magFilter = T.LinearFilter; leafT.anisotropy = 4; leafT.needsUpdate = true; return leafT;
}
// One tree of height 1: leaf cards spread over a few clumps, lit as volumes, on a trunk with branches.
function treeShape(kind, cards) {
  const pop = kind === 'poplar', cl = [], P = [], N = [], U = [], C = [], v = new T.Vector3(), n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), mid = new T.Vector3(0, pop ? .55 : .64, 0);
  if (pop) for (let i = 0; i < 15; i++) { const u = i / 14; cl.push([rr(-.012, .012), .15 + u * .76, rr(-.012, .012), .02 + .07 * Math.pow(Math.sin(Math.PI * Math.pow(.12 + u * .85, .75)), .8)]); }
  else { cl.push([0, .68, 0, .2]); for (let i = 0; i < 7; i++) { const t = i * 2.4 + rr(-.3, .3), r = rr(.15, .22); cl.push([Math.cos(t) * r, rr(.4, .76), Math.sin(t) * r, rr(.13, .18)]); } }
  for (let i = 0; i < cards; i++) {
    const q = cl[i % cl.length], y = rr(-.75, 1), t = rnd() * 6.283, w = Math.sqrt(1 - y * y); n.set(Math.cos(t) * w, y, Math.sin(t) * w); v.set(q[0], q[1], q[2]).addScaledVector(n, q[3] * rr(.62, 1)); const s = (pop ? .026 + q[3] * .3 : .092) * rr(.8, 1.25);
    a.set(rr(-1, 1), rr(-1, 1), rr(-1, 1)).cross(n).normalize(); b.copy(n).add(new T.Vector3(rr(-.6, .6), rr(-.6, .6), rr(-.6, .6))).normalize().cross(a).normalize();
    const out = v.clone().sub(mid).normalize(), nn = n.clone().multiplyScalar(.6).add(out).normalize(), ao = Math.min(1, .5 + .5 * Math.min(1, v.distanceTo(mid) / .3)) * (.72 + .28 * Math.max(0, Math.min(1, (v.y - .35) / .45))) * rr(.86, 1.12);
    for (const [k, l] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(v.x + (a.x * k + b.x * l) * s, v.y + (a.y * k + b.y * l) * s, v.z + (a.z * k + b.z * l) * s); N.push(nn.x, nn.y, nn.z); U.push(k * .5 + .5, l * .5 + .5); C.push(ao, ao, ao * .94); }
  }
  const leaf = new T.BufferGeometry(); for (const [k, d, z] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) leaf.setAttribute(k, new T.Float32BufferAttribute(d, z));
  const W = [], WN = [], WU = [], limb = (p, q, r0, r1) => { const h = p.distanceTo(q), c = new T.CylinderGeometry(r1, r0, h, 7, 1, true).toNonIndexed(); c.applyMatrix4(new T.Matrix4().compose(p.clone().lerp(q, .5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize()), new T.Vector3(1, 1, 1))); W.push(...c.attributes.position.array); WN.push(...c.attributes.normal.array); WU.push(...c.attributes.uv.array); c.dispose(); };
  const top = new T.Vector3(.01, pop ? .8 : .5, 0); limb(new T.Vector3(0, -.01, 0), new T.Vector3(.004, .06, 0), pop ? .018 : .034, pop ? .014 : .023); limb(new T.Vector3(.004, .06, 0), top, pop ? .014 : .023, pop ? .004 : .013); if (!pop) for (const q of cl.slice(1, 7)) limb(new T.Vector3(.008, rr(.3, .46), 0), new T.Vector3(q[0], q[1], q[2]), .011, .004);
  const wood = new T.BufferGeometry(); wood.setAttribute('position', new T.Float32BufferAttribute(W, 3)); wood.setAttribute('normal', new T.Float32BufferAttribute(WN, 3)); wood.setAttribute('uv', new T.Float32BufferAttribute(WU, 2)); return [leaf, wood];
}
function barkTexture() { const [cv, x] = canvas(64, 128); x.fillStyle = '#8d8478'; x.fillRect(0, 0, 64, 128); for (let i = 0; i < 260; i++) { x.fillStyle = rnd() < .5 ? 'rgba(40,30,22,.35)' : 'rgba(215,205,190,.22)'; x.fillRect(rnd() * 64, rnd() * 128, rr(1, 3), rr(6, 26)); } const t = tex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 4); return t; }
function trees(g, spots, tone = '#3f6b34', kind = 'round') {
  const M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), c = new T.Color(), dry = new T.Color('#a8a03a'), V = kind === 'poplar' ? 2 : 3, bark = barkTexture();
  const lm = mat('#ffffff', .9, { map: leafTexture(), alphaTest: .42, alphaToCoverage: true, side: T.DoubleSide, vertexColors: true });
  lm.onBeforeCompile = s => { s.uniforms.uT = CH.time; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph = instanceMatrix[3][0] + instanceMatrix[3][2]; transformed.xz += vec2(sin(uT * 1.1 + ph + position.y * 6.), cos(uT * .9 + ph + position.x * 9.)) * .0045 * smoothstep(.25, 1., position.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * vec3(.17, .19, .12); // light through the leaves\n#include <opaque_fragment>'); };
  for (let k = 0; k < V; k++) { const mine = spots.filter((_, i) => i % V === k); if (!mine.length) continue; const [lg, wg] = treeShape(kind, kind === 'poplar' ? 240 : 210), leaf = new T.InstancedMesh(lg, lm, mine.length), wood = new T.InstancedMesh(wg, mat('#7a6552', 1, { map: bark }), mine.length);
    mine.forEach(([x, z, h], i) => { const w = h * rr(.92, 1.15); M.compose(new T.Vector3(x, 0, z), q.setFromAxisAngle(Y, rnd() * 6.283), new T.Vector3(w, h, w)); leaf.setMatrixAt(i, M); wood.setMatrixAt(i, M); leaf.setColorAt(i, c.set(tone).multiplyScalar(rr(1.5, 2.1)).lerp(dry, rr(0, .16))); });
    leaf.castShadow = wood.castShadow = true; leaf.receiveShadow = false; g.add(leaf, wood); }
}
// A clipped hedge: leaves printed at a constant size on every face.
function hedge(g, w, h, d, x, y, z, tone) {
  const [cv, k] = canvas(256, 256); k.fillStyle = '#4c5a34'; k.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { const l = rr(4, 9), v = 70 + i / 1500 * 100 + rr(-25, 25); k.fillStyle = `rgb(${v * .8 | 0},${v | 0},${v * .5 | 0})`; k.beginPath(); k.ellipse(rnd() * 256, rnd() * 256, l, l * .5, rnd() * 3.14, 0, 6.283); k.fill(); }
  const t = tex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; const geo = new T.BoxGeometry(w, h, d), P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)) > .5, ny = Math.abs(N.getY(i)) > .5; U.setXY(i, (nx ? P.getZ(i) : P.getX(i)) / 1.6, (ny ? P.getZ(i) : P.getY(i)) / 1.6); }
  const o = new T.Mesh(geo, mat(tone, 1, { map: t })); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o);
}
function grassTexture() { const [cv, x] = canvas(256, 256); x.fillStyle = '#d6d6d0'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { const v = rr(150, 255) | 0; x.fillStyle = `rgba(${v * .95 | 0},${v},${v * .8 | 0},.5)`; x.fillRect(rnd() * 256, rnd() * 256, 1.4, rr(2, 7)); } for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,250,215,.8)'; x.fillRect(rnd() * 256, rnd() * 256, 2, 2); } const t = tex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(85, 85); return t; }
// A block of flats: floors of windows, printed at a constant size.
function flats(g, w, h, d, x, z, tone) {
  const [cv, k] = canvas(128, 128); k.fillStyle = '#ffffff'; k.fillRect(0, 0, 128, 128); k.fillStyle = 'rgba(0,0,0,.10)'; k.fillRect(0, 118, 128, 10); for (const u of [14, 76]) { k.fillStyle = 'rgba(0,0,0,.18)'; k.fillRect(u - 4, 24, 46, 76); k.fillStyle = '#5b7080'; k.fillRect(u, 28, 38, 68); k.fillStyle = 'rgba(220,235,245,.4)'; k.fillRect(u, 28, 38, 24); k.fillStyle = '#ffffff'; k.fillRect(u + 17, 28, 3, 68); }
  const t = tex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; const side = mat(tone, .9, { map: t }), roof = mat(shade(tone, .6)), geo = new T.BoxGeometry(w, h, d), P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, Math.round((Math.abs(N.getX(i)) > .5 ? d : w) / 3.4) * U.getX(i), Math.round(h / 3) * U.getY(i));
  const o = new T.Mesh(geo, [side, side, roof, roof, side, side]); o.position.set(x, h / 2, z); o.rotation.y = Math.atan2(-x, -z); g.add(o);
}
const box = (g, w, h, d, x, y, z, m, sh = true) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
function sky(scene, top, mid, low, sunDir, mode) {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(top) }, b: { value: new T.Color(mid) }, c: { value: new T.Color(low) }, s: { value: sunDir } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 a,b,c,s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 k=mix(c,b,smoothstep(0.,.22,y));k=mix(k,a,smoothstep(.15,.8,y));
    ${mode === 'stars' ? `vec2 p=vec2(atan(v.z,v.x)*60.,v.y*95.);vec2 i=floor(p);float q=h(i);vec2 o=fract(p)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.6;k+=vec3(.8,.87,1.)*step(.965,q)*smoothstep(.13,.0,length(o))*smoothstep(.05,.3,y)*(q-.95)*24.;` : mode === 'clouds' ? `vec2 p=v.xz/(y+.16)*1.3;float q=n(p)*.5+n(p*2.3)*.3+n(p*4.9)*.2;k*=mix(.74,1.16,smoothstep(.25,.8,q)*smoothstep(0.,.2,y)+.36*(1.-smoothstep(0.,.2,y)));` : `vec2 p=v.xz/(y+.12)*1.6;float q=n(p)*.55+n(p*2.1)*.28+n(p*4.3)*.17;k=mix(k,vec3(1.),smoothstep(.5,.85,q)*.6*smoothstep(.02,.25,y));k+=vec3(1.,.85,.6)*pow(max(dot(v,s),0.),200.)*1.5+vec3(1.,.7,.4)*pow(max(dot(v,s),0.),8.)*.18;`}
    gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const o = new T.Mesh(new T.SphereGeometry(180, 32, 20), m); o.frustumCulled = false; o.renderOrder = 5; scene.add(o); return o; // last: most of it is hidden
}

// The light of the moment. dir: towards the sun; sky: zenith, middle, horizon; mode: what the sky shows; people, glow: light on the spectators and on the dust.
const LIGHT = {
  day: { dir: [-13, 24, 11], sky: ['#2467b8', '#77abe0', '#d7e6ee'], mode: 'sun', env: .5, hemi: ['#dcecff', .75], sun: ['#fff3df', 3.1], people: '#f4f4f0', fog: ['#c3d6e2', 55, 190], glow: 1 },
  gold: { dir: [-20, 13, 9], sky: ['#3f6fae', '#9db8d0', '#f4cf9d'], mode: 'sun', env: .5, hemi: ['#ffe2bd', .75], sun: ['#ffcb8c', 3.3], people: '#ffe9cf', fog: ['#e6cba5', 55, 190], glow: 1 },
  morning: { dir: [20, 13, 7], sky: ['#4a86c6', '#a4c9e4', '#fbe9d0'], mode: 'sun', env: .55, hemi: ['#e2ecff', .85], sun: ['#ffe6c4', 2.9], people: '#f7f1e6', fog: ['#e3e6e2', 34, 150], glow: 1 },
  sunset: { dir: [-21, 10.5, -7], sky: ['#2c3d78', '#b97a86', '#ffae63'], mode: 'sun', env: .75, hemi: ['#ffd6c6', 1.35], sun: ['#ffa463', 3.2], people: '#ffcfa6', fog: ['#dd9d77', 50, 185], glow: .85 },
  night: { dir: [-9, 26, 10], sky: ['#04060f', '#0a1226', '#1c2744'], mode: 'stars', env: .55, hemi: ['#c9d8ff', .9], sun: ['#f4f7ff', 2.6], people: '#8f98ac', fog: null, glow: .75 },
  cloudy: { dir: [-8, 25, 9], sky: ['#8b98a5', '#a9b4bd', '#c9d0d2'], mode: 'clouds', env: .8, hemi: ['#e6edf2', 1.7], sun: ['#eef2f5', .95], people: '#dfe3e4', fog: ['#bcc6ca', 38, 160], glow: .9 },
};
export const MOMENTS = ['', 'morning', 'sunset', 'night', 'cloudy'];
// Floodlights for the outdoor courts at night
function masts(g, x, z) {
  const pole = mat('#3a444b', .5, { metalness: .5 }), lamp = new T.MeshBasicMaterial({ color: new T.Color(3.2, 3.2, 3.3) });
  for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) { box(g, .22, 12, .22, sx * x, 6, sz * z, pole, false); const h = new T.Group(); h.position.set(sx * x, 12, sz * z); h.lookAt(0, 0, sz * z * .4); g.add(h); box(h, 2.4, 1.1, .12, 0, 0, -.05, pole, false); for (let i = 0; i < 6; i++) box(h, .62, .4, .06, (i % 3 - 1) * .76, i < 3 ? .26 : -.26, .05, lamp, false); }
}
export function buildVenue(renderer, id, q, moment = 0, pair = false) {
  seed = 4242; const c = COURTS.find(k => k.id === id), scene = new T.Scene(), g = new T.Group(); scene.add(g); const big = q > 0;
  const L = LIGHT[c.decor !== 'hall' && MOMENTS[moment] || (c.night ? 'night' : c.sun === 'gold' ? 'gold' : 'day')], night = L === LIGHT.night, dir = new T.Vector3(...L.dir);
  const deep = c.decor === 'stadium' && !night, fill = deep ? 1.7 : 1; if (deep) dir.y = Math.max(dir.y, 27); // high stands: the sun has to come over them
  const dome = sky(scene, ...L.sky, dir.clone().normalize(), L.mode);
  { const p = new T.PMREMGenerator(renderer), es = new T.Scene(), d2 = dome.clone(); es.add(d2); const fl = new T.Mesh(new T.CircleGeometry(100, 16), new T.MeshBasicMaterial({ color: shade(c.out, .7) })); fl.rotation.x = -Math.PI / 2; fl.position.y = -4; es.add(fl);
    if (night) for (const [x, z] of [[-30, -30], [30, -30], [-30, 30], [30, 30]]) { const l = new T.Mesh(new T.BoxGeometry(16, 6, 16), new T.MeshBasicMaterial({ color: new T.Color(6, 6, 6.4) })); l.position.set(x, 34, z); es.add(l); }
    scene.environment = p.fromScene(es, .02).texture; scene.environmentIntensity = L.env * fill; p.dispose(); }
  scene.add(new T.HemisphereLight(L.hemi[0], shade(c.out, 1), L.hemi[1] * fill));
  const sun = new T.DirectionalLight(...L.sun); sun.position.copy(dir); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);
  sun.castShadow = q >= 0; sun.shadow.mapSize.setScalar(q > 1 ? 4096 : 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 19, bottom: -19, near: 2, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  // ground
  const [bc, bx] = canvas(128, 128), id2 = bx.createImageData(128, 128); for (let i = 0; i < id2.data.length; i += 4) { const v = 120 + rnd() * 60; id2.data[i] = id2.data[i + 1] = id2.data[i + 2] = v; id2.data[i + 3] = 255; } bx.putImageData(id2, 0, 0);
  const bump = tex(bc, false); bump.wrapS = bump.wrapT = T.RepeatWrapping; bump.repeat.set(24, 48);
  const cm = mat('#ffffff', c.surf === 'hard' ? .62 : c.surf === 'indoor' ? .8 : .95, { map: courtTexture(c, big), bumpMap: bump, bumpScale: c.surf === 'clay' ? 1.2 : .6 });
  const ground = new T.Mesh(new T.PlaneGeometry(GW, GL), cm); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  const around = new T.Mesh(new T.CircleGeometry(170, 40), mat({ garden: '#55803f', park: '#6b8a4c', club: '#6f7f49' }[c.decor] || shade(c.out, .75), 1, ['garden', 'park', 'club'].includes(c.decor) ? { map: grassTexture() } : {})); if (around.material.map) around.material.color.multiplyScalar(1.45); around.rotation.x = -Math.PI / 2; around.position.y = -.03; around.receiveShadow = true; g.add(around);
  const post = pair ? COURT.POSTD : COURT.POSTX; net(g, post); furniture(g, c, !night && c.decor !== 'hall' && c.decor !== 'park', post); let score = null;
  const f = big ? 1 : .55, ring = (n, r0, r1, h0, h1) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + rr(-.1, .1), r = rr(r0, r1); return [Math.cos(a) * r, Math.sin(a) * r * 1.15, rr(h0, h1)]; });
  let seats = [];
  if (c.decor === 'stadium') {
    const nv = '#0f1c38', bl = '#1d4fa3', wh = '#f4f2ea'; boards(g, 9.9, 18.4, [['orvane', nv, wh], ['ldf', bl, wh], ['filao', nv, '#7fd0f0'], ['ARÈNE DE MINUIT', bl, wh], ['solvenne', nv, '#f0c24a']], night); const o = { col: '#3a4454', seat: '#1c4f86', fill: .93 * f, gap: 8, flare: .9 };
    for (const d of ['x+', 'x-']) seats.push(...stand(g, d, 11, 36, 19, o)); for (const d of ['z+', 'z-']) seats.push(...stand(g, d, 19.5, 20, 19, { ...o, flare: 1.7 }));
    { const rb = tex(panels(2048, 64, [['ldf', nv, '#dcea4a'], ['alizea', nv, wh], ['orvane', nv, wh], ['ARÈNE DE MINUIT', nv, '#dcea4a'], ['solvenne', nv, wh], ['filao', nv, wh]])), rm = new T.MeshBasicMaterial({ map: rb, color: night ? '#ffffff' : '#c9ccd2' }); // the band of light between the two tiers
      for (const e of [-1, 1]) { const d = 11 + 8 * .85 + 1.6 - .45, d2 = 19.5 + 8 * .85 + 1.6 - .45, a = new T.Mesh(new T.PlaneGeometry(43, .85), rm), b = new T.Mesh(new T.PlaneGeometry(33, .85), rm); a.position.set(e * d, 5.55, 0); a.rotation.y = -e * Math.PI / 2; b.position.set(0, 5.55, e * d2); b.rotation.y = e > 0 ? Math.PI : 0; g.add(a, b); } }
    score = bigScreens(g, [[0, 12.7, -30, 0, 11], [0, 12.7, 30, Math.PI, 11]], c.name);
    halos(g, [-1, 1].flatMap(e => Array.from({ length: 11 }, (_, i) => [e * 20.9, 16.2, (i - 5) * 5.6])), 5.5, night ? .5 : .12);
    const lm = new T.MeshBasicMaterial({ color: night ? new T.Color(3, 3, 3.2) : new T.Color('#b9c0c6') }), roof = mat('#1b2331', .6, { side: T.DoubleSide });
    for (const s of [-1, 1]) { const r1 = box(g, 12, .4, 76, s * 27, 17.5, 0, roof, false); r1.rotation.z = s * .12; const r2 = box(g, 46, .4, 12, 0, 17.5, s * 36, roof, false); r2.rotation.x = -s * .12;
      for (let i = -5; i <= 5; i++) { box(g, .5, .5, 2.6, s * 21, 16.4, i * 5.6, lm, false); if (Math.abs(i) < 4) box(g, 2.6, .5, .5, i * 5.4, 16.4, s * 30, lm, false); } }
  } else if (c.decor === 'club') {
    { const a = '#1f4a3c', b = '#f1e6d0'; boards(g, 9.6, 18.2, [['CLUB DES TILLEULS', a, b], ['orvane', a, '#e9c877'], ['ldf', b, a], ['filao', a, b], ['alizea', a, b]]); } const o = { col: '#c9b79a', seat: '#1f4a3c', fill: .8 * f };
    seats.push(...stand(g, 'x+', 11, 26, 6, o), ...stand(g, 'x-', 11, 26, 6, o), ...stand(g, 'z-', 19.4, 16, 5, o), ...stand(g, 'z+', 19.4, 16, 5, o));
    const wall = mat('#ead9bd'), roof = mat('#9c4a30'), win = mat('#33424a', .2); box(g, 26, 5.5, 8, 0, 2.75, -36, wall); const r = new T.Mesh(new T.CylinderGeometry(.01, 6.2, 4, 4, 1), roof); r.rotation.y = Math.PI / 4; r.scale.set(3.1, 1, 1.1); r.position.set(0, 7.5, -36); r.castShadow = true; g.add(r);
    for (let i = -5; i <= 5; i++) { box(g, 1.2, 1.8, .1, i * 2.2, 3.6, -31.95, win, false); }
    trees(g, ring(big ? 46 : 24, 27, 52, 8, 14), '#5f7d35');
  } else if (c.decor === 'garden') {
    { const a = '#17402a', b = '#d9dccb'; boards(g, 9.6, 18.2, [['LE PRÉ BLANC', a, b], ['orvane', a, b], ['ldf', a, b], ['solvenne', a, b]]); }
    for (const s of [-1, 1]) { hedge(g, 1.2, 2.4, 44, s * 18.5, 1.2, 0, '#6f9a58'); hedge(g, 38, 2.4, 1.2, 0, 1.2, s * 26, '#6f9a58'); }
    const o = { col: '#e4e2d6', seat: '#17402a', fill: .85 * f }; seats.push(...stand(g, 'x+', 10.8, 28, 7, o), ...stand(g, 'x-', 10.8, 28, 7, o), ...stand(g, 'z-', 19.4, 18, 6, o), ...stand(g, 'z+', 19.4, 18, 6, o));
    trees(g, ring(big ? 44 : 22, 34, 60, 9, 15), '#467a37'); trees(g, ring(big ? 18 : 10, 30, 44, 12, 18), '#3c6634', 'poplar');
  } else if (c.decor === 'park') {
    const fm = mat('#24483a', .6, { metalness: .3 }), [cv, x] = canvas(32, 32); x.strokeStyle = 'rgba(40,80,64,1)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(32, 32); x.moveTo(32, 0); x.lineTo(0, 32); x.stroke();
    const t = tex(cv); t.wrapS = t.wrapT = T.RepeatWrapping;
    for (const s of [-1, 1]) for (const [w, X, Z, ry] of [[40, s * 10, 0, Math.PI / 2], [20, 0, s * 20, 0]]) { const u = t.clone(); u.repeat.set(w * 5, 18); const p = new T.Mesh(new T.PlaneGeometry(w, 3.6), new T.MeshBasicMaterial({ map: u, transparent: true, side: T.DoubleSide, depthWrite: false, opacity: .75 })); p.position.set(X, 1.8, Z); p.rotation.y = ry; g.add(p);
      for (let a = -w / 2; a <= w / 2; a += 4) box(g, .07, 3.7, .07, X || a, 1.85, Z || a, fm); box(g, X ? .07 : w, .07, X ? w : .07, X, 3.65, Z, fm); }
    seats.push(...stand(g, 'x+', 11.4, 14, 3, { col: '#b8a27c', seat: '#8f7a55', fill: .6, y: .5, flare: 0 }));
    trees(g, ring(big ? 60 : 30, 23, 55, 7, 15), '#4c7c3a'); trees(g, [[-14, -25, 13], [13, -27, 15], [-3, -30, 14], [6, -29, 11], [-16, 8, 11]], '#54833c');
    const bm = ['#d8c3a5', '#c98f72', '#aab4bd']; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, h = rr(9, 20); flats(g, rr(11, 19), h, 9, Math.cos(a) * 85, Math.sin(a) * 85, bm[i % 3]); }
  } else {
    const wall = mat('#2a3340', .9), wood = mat('#b98d5a', .7), panel = mat('#365a68', .9); scene.remove(dome); scene.background = new T.Color('#1a212c');
    { const a = '#d9502a', b = '#1b2530', w = '#f8f3e8'; boards(g, 9.7, 18.2, [['LA HALLE', a, w], ['solvenne', b, w], ['ldf', a, w], ['orvane', b, '#f0c24a'], ['alizea', b, w]]); } score = bigScreens(g, [[0, 8.6, -26.3, 0, 9], [0, 8.6, 26.3, Math.PI, 9]], c.name); const o = { col: '#4a525e', seat: '#d9dde0', fill: .8 * f }; seats.push(...stand(g, 'x+', 11, 32, 8, o), ...stand(g, 'x-', 11, 32, 8, o), ...stand(g, 'z-', 19.4, 18, 4, o));
    for (const s of [-1, 1]) { box(g, .5, 13, 60, s * 20.5, 6.5, 0, wall, false); box(g, 42, 13, .5, 0, 6.5, s * 27, wall, false); for (let i = -3; i <= 3; i++) { box(g, .1, 4, 5.4, s * 20.2, 8.6, i * 7.4, panel, false); box(g, 4.6, 4, .1, i * 5.6, 8, s * 26.7, panel, false); } }
    const lm = new T.MeshBasicMaterial({ color: new T.Color(2.4, 2.4, 2.3) }); box(g, 42, .3, 60, 0, 14.6, 0, mat('#39424f', .9), false);
    for (let i = -4; i <= 4; i++) { const a = new T.Mesh(new T.TorusGeometry(24, .35, 6, 24, 1.86), wood); a.rotation.z = Math.PI / 2 - .93; a.position.set(0, -10.2, i * 6.4); g.add(a); for (const s of [-1, 0, 1]) box(g, 4.2, .12, .5, s * 8.5, 12.4, i * 6.4 + 3.2, lm, false); }
  }
  if (night && c.decor !== 'stadium' && c.decor !== 'hall') halos(g, [-1, 1].flatMap(a => [-1, 0, 1].map(b => [a * (c.decor === 'park' ? 16.5 : 18), 12, b * 13])), 7);
  if (night && c.decor !== 'stadium' && c.decor !== 'hall') masts(g, c.decor === 'park' ? 16.5 : 18, 13);
  const people = seats.length; seats.push([7.32, 1.5, 0, -1, 0, { who: 6, col: '#22314d' }]); // the umpire, on the high chair
  crowd(g, seats, c.decor === 'hall' ? '#c9ccd0' : L.people);
  if (L.fog) scene.fog = new T.Fog(...L.fog); else if (c.decor !== 'stadium' && c.decor !== 'hall') scene.fog = new T.Fog('#121b30', 40, 150);
  joinStill(g); NET.air.value = c.decor === 'hall' || c.decor === 'stadium' ? 0 : .007;
  return { scene, court: c, sun, light: c.decor === 'hall' ? '#c9ccd0' : L.people, glow: L.glow, score, indoor: c.decor === 'hall', people,
    tick(t, cheer, ball) { if (ball) CH.ball.value.lerp(ball, .16); CH.time.value = t; CH.cheer.value += (cheer - CH.cheer.value) * .06; },
    dispose() { scene.traverse(o => { o.geometry?.dispose(); if (o.dispose && o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) { if (m.map !== leafT) m.map?.dispose(); m.bumpMap?.dispose(); m.emissiveMap?.dispose(); m.dispose(); } }); scene.environment?.dispose(); sun.shadow.map?.dispose(); } };
}
