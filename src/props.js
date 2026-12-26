// What stands around the court: the umpire's chair, benches, parasols, cameras, screens, and the painted panels.
import * as T from '../vendor/three.module.min.js';
import { COURT } from './physics.js';

export const FONT = '"Barlow Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// Many small parts, one mesh: each part keeps its own colour.
class Kit {
  P = []; N = []; C = []; c = new T.Color(); m = new T.Matrix4(); e = new T.Euler(); q = new T.Quaternion();
  add(geo, col, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = geo.toNonIndexed(); g.applyMatrix4(this.m.compose(new T.Vector3(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz)), new T.Vector3(1, 1, 1))); const p = g.attributes.position.array, n = g.attributes.normal.array; this.c.set(col);
    for (let i = 0; i < p.length; i++) { this.P.push(p[i]); this.N.push(n[i]); } for (let i = 0; i < p.length / 3; i++) this.C.push(this.c.r, this.c.g, this.c.b); g.dispose(); geo.dispose(); return this;
  }
  box(w, h, d, col, x, y, z, rx, ry, rz) { return this.add(new T.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz); }
  rod(r, h, col, x, y, z, rx, ry, rz, r2 = r) { return this.add(new T.CylinderGeometry(r2, r, h, 10), col, x, y, z, rx, ry, rz); }
  mesh(rough = .55) { const g = new T.BufferGeometry(); for (const [k, a] of [['position', this.P], ['normal', this.N], ['color', this.C]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); const o = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: T.DoubleSide })); o.castShadow = o.receiveShadow = true; return o; }
}
function parasol(k, x, y, z, r, col, trim) {
  k.rod(.022, y, '#d9dcd8', x, y / 2, z); const n = 8, h = r * .32, tri = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = t => [Math.cos(t) * r, 0, Math.sin(t) * r], q = t => [Math.cos(t) * r, -r * .13, Math.sin(t) * r]; tri.push([[0, h, 0], p(b), p(a), i % 2 ? trim : col], [p(a), p(b), q(b), i % 2 ? col : trim], [p(a), q(b), q(a), i % 2 ? col : trim]); }
  for (const [a, b, c, cc] of tri) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); k.add(g, cc, x, y, z); }
}
/** The chair and the two benches stand at x = 7.2, next to the net. */
export function furniture(g, c, shade) {
  const k = new Kit(), s = 7.2, w = '#eceae2', st = '#3b464c', main = c.trim[0], sec = c.trim[1];
  // the high chair: four splayed legs, steps behind, footrest, seat, arms, a small desk
  for (const z of [-1, 1]) { k.box(.055, 2, .055, w, s - .36, .98, z * .4, z * .06, 0, -.09); k.box(.055, 2.02, .055, w, s + .42, .98, z * .4, z * .06, 0, .1); k.box(.76, .045, .045, w, s + .03, .55, z * .43); k.box(.6, .05, .06, st, s + .08, 2.16, z * .37); k.box(.045, .3, .045, st, s - .2, 2.03, z * .37); }
  for (let i = 0; i < 5; i++) k.box(.1, .035, .8, st, s + .52 - i * .036, .3 + i * .34, 0); k.box(.26, .04, .78, st, s - .48, 1.42, 0);
  k.box(.62, .07, .74, main, s + .08, 1.88, 0).box(.07, .72, .74, main, s + .38, 2.24, 0, 0, 0, -.1).box(.2, .03, .34, w, s - .24, 2.2, .3); k.rod(.008, .3, st, s - .26, 2.36, .3, 0, 0, .3); k.box(.05, .05, .05, st, s - .31, 2.5, .3);
  if (shade) parasol(k, s + .5, 3.55, 0, 1.15, main, sec);
  // benches with slats, a parasol, a bag, a cooler, towel and bottles
  for (const d of [-1, 1]) { const z = d * 3.5, x = s + .25;
    for (const e of [-1, 1]) { k.box(.46, .05, .06, st, x, .42, z + e * .85); k.box(.05, .42, .06, st, x - .18, .21, z + e * .85); k.box(.05, .92, .06, st, x + .24, .46, z + e * .85, 0, 0, -.08); }
    for (let i = 0; i < 4; i++) k.box(.095, .03, 1.95, w, x - .17 + i * .115, .46, z); for (let i = 0; i < 3; i++) k.box(.025, .09, 1.95, w, x + .255 + i * .01, .62 + i * .125, z, 0, 0, -.08);
    k.box(.3, .28, .78, d > 0 ? main : '#23272e', x - .02, .62, z - .42, 0, .06, 0).box(.31, .05, .8, sec, x - .02, .66, z - .42, 0, .06, 0); // racquet bag
    k.box(.34, .012, .42, '#f6f4ee', x - .02, .482, z + .5).box(.012, .3, .42, '#f6f4ee', x - .19, .34, z + .5); // towel
    k.box(.4, .34, .55, sec, x + .05, .17, z + d * 1.55).box(.42, .07, .57, '#f6f4ee', x + .05, .375, z + d * 1.55); // cooler
    for (let i = 0; i < 2; i++) { k.rod(.034, .2, i ? '#e9b44a' : '#8fc7e8', x - .33, .1, z + .12 + i * .13); k.rod(.016, .05, '#f6f4ee', x - .33, .225, z + .12 + i * .13); }
    if (shade) parasol(k, x + .42, 2.5, z, 1.05, main, sec);
  }
  // television cameras in the far corners
  if (c.decor !== 'park') for (const e of [-1, 1]) for (const f of [-1, 1]) { const x = e * 8.7, z = f * 17.2, a = Math.atan2(-x, -z), u = Math.sin(a), v = Math.cos(a); for (let i = 0; i < 3; i++) { const t = a + i * 2.094; k.rod(.018, 1.35, st, x + Math.sin(t) * .24, .64, z + Math.cos(t) * .24, -Math.cos(t) * .36, 0, Math.sin(t) * .36); } k.box(.2, .24, .46, '#22272c', x, 1.42, z, 0, a, 0).box(.13, .13, .26, '#0f1214', x + u * .34, 1.42, z + v * .34, 0, a, 0).box(.05, .1, .16, '#c9382c', x - u * .1, 1.6, z - v * .1, 0, a, 0); }
  for (const e of [-1, 1]) { k.rod(.062, .05, '#cfd4d2', e * COURT.POSTX, 1.135, 0); k.box(.16, .03, .16, '#20332c', e * COURT.POSTX, .015, 0); k.box(.06, .1, .07, '#cfd4d2', e * (COURT.POSTX + .06), .78, 0); }
  g.add(k.mesh());
}

// ---- partners' panels. All these names are invented.
const MARK = {
  ball: (x, s) => { x.beginPath(); x.arc(0, 0, s, 0, 6.3); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = s * .2; for (const e of [-1, 1]) { x.beginPath(); x.arc(e * s * 1.35, 0, s, 0, 6.3); x.stroke(); } },
  bars: (x, s) => { for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-s + i * s * .75, s); x.lineTo(-s * .3 + i * s * .75, -s); x.lineTo(s * .1 + i * s * .75, -s); x.lineTo(-s * .6 + i * s * .75, s); x.fill(); } },
  drop: (x, s) => { x.beginPath(); x.moveTo(0, -s); x.bezierCurveTo(s * 1.3, s * .3, s * .7, s, 0, s); x.bezierCurveTo(-s * .7, s, -s * 1.3, s * .3, 0, -s); x.fill(); },
  dial: (x, s) => { x.lineWidth = s * .24; x.beginPath(); x.arc(0, 0, s * .86, 0, 6.3); x.stroke(); x.beginPath(); x.moveTo(0, -s * .5); x.lineTo(0, 0); x.lineTo(s * .4, s * .2); x.stroke(); },
  wing: (x, s) => { x.beginPath(); x.moveTo(-s * 1.1, s * .5); x.quadraticCurveTo(0, -s * .9, s * 1.2, -s * .8); x.quadraticCurveTo(s * .5, s * .2, -s * 1.1, s * .5); x.fill(); },
};
const PARTNERS = { orvane: ['ORVANE', 'dial'], filao: ['FILAO', 'drop'], solvenne: ['SOLVENNE', 'bars'], alizea: ['ALIZÉA', 'wing'], ldf: ['LIGNE DE FOND', 'ball'] };
// Each mark is drawn apart, so that cutting into it does not cut into the panel.
function stamp(x, kind, cx, cy, s, col) { const [c, k] = canvas(Math.ceil(s * 2.8), Math.ceil(s * 2.8)); k.translate(s * 1.4, s * 1.4); k.fillStyle = k.strokeStyle = col; MARK[kind](k, s); x.drawImage(c, cx - s * 1.4, cy - s * 1.4); }
/** One panel after the other: list = [partner or text, background, ink]. */
export function panels(W, H, list) {
  const [cv, x] = canvas(W, H), w = W / list.length; x.textBaseline = 'middle';
  list.forEach(([id, bg, ink], i) => {
    const [name, mark] = PARTNERS[id] || [id, ''], s = H * .23; x.fillStyle = bg; x.fillRect(i * w, 0, w + 1, H); let f = H * .56; x.font = `700 ${f}px ${FONT}`; let tw = x.measureText(name).width; const room = w * .86 - (mark ? s * 2.9 : 0); if (tw > room) { f *= room / tw; x.font = `700 ${f}px ${FONT}`; tw = room; }
    const all = tw + (mark ? s * 2.9 : 0), x0 = (i + .5) * w - all / 2; if (mark) stamp(x, mark, x0 + s, H * .5, s, ink); x.fillStyle = ink; x.textAlign = 'left'; x.fillText(name, x0 + (mark ? s * 2.9 : 0), H * .54); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(i * w - 1, 0, 2, H);
  });
  const lg = x.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, 'rgba(255,255,255,.08)'); lg.addColorStop(.7, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = lg; x.fillRect(0, 0, W, H); return cv;
}
/** The name of the court, painted behind both baselines, read from the usual side. */
export function paintName(x, S, cx, cz, text, col) {
  x.save(); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${1.1 * S}px ${FONT}`; for (const e of [-1, 1]) x.fillText(text, cx * S, (cz + e * (COURT.L + 1.95)) * S, 9 * S); x.restore();
}
/** Giant screens: the same picture on each, redrawn when the score changes. at: [x, y, z, turn, width] */
export function bigScreens(g, at, name) {
  const [cv, x] = canvas(768, 320), t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.MeshBasicMaterial({ map: t, color: new T.Color(1.25, 1.25, 1.25) }), rim = new T.MeshStandardMaterial({ color: '#12161c', roughness: .6 }); let last = '';
  for (const [px, py, pz, ry, w] of at) { const h = w * 320 / 768, o = new T.Group(); o.position.set(px, py, pz); o.rotation.y = ry; const b = new T.Mesh(new T.BoxGeometry(w + .4, h + .4, .3), rim); b.position.z = -.17; o.add(b, new T.Mesh(new T.PlaneGeometry(w, h), m)); g.add(o); }
  const draw = (rows, note) => {
    const k = JSON.stringify([rows, note]); if (k === last) return; last = k; x.fillStyle = '#0d1b26'; x.fillRect(0, 0, 768, 320); x.fillStyle = '#d9612f'; x.fillRect(0, 0, 768, 8); x.textBaseline = 'middle'; x.fillStyle = '#a9b8c4'; x.font = `600 34px ${FONT}`; x.textAlign = 'left'; x.fillText(name.toUpperCase(), 30, 42); x.textAlign = 'right'; x.fillText(note || '', 738, 42);
    if (!rows) { stamp(x, 'ball', 384, 150, 46, '#dcea4a'); x.fillStyle = '#f6efe0'; x.textAlign = 'center'; x.font = `700 70px ${FONT}`; x.fillText('LIGNE DE FOND', 384, 254); }
    else rows.forEach(({ n, s, c, on }, i) => { const y = 122 + i * 112; x.fillStyle = i ? '#122634' : '#17303f'; x.fillRect(20, y - 50, 728, 100); x.fillStyle = c; x.fillRect(20, y - 50, 10, 100); if (on) { x.fillStyle = '#dcea4a'; x.beginPath(); x.arc(56, y, 10, 0, 6.3); x.fill(); } x.fillStyle = '#f6efe0'; x.font = `700 66px ${FONT}`; x.textAlign = 'left'; x.fillText(n, 82, y + 3, 380); x.textAlign = 'center'; s.forEach((v, j) => x.fillText(v, 700 - (s.length - 1 - j) * 74, y + 3)); });
    t.needsUpdate = true;
  }; draw(null); return draw;
}
/** A soft halo around each floodlight. */
export function halos(g, at, size, k = .5) {
  const [cv, x] = canvas(64, 64), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(225,235,255,.5)'); r.addColorStop(.5, 'rgba(190,210,255,.12)'); r.addColorStop(1, 'rgba(190,210,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(at.flat(), 3)); const p = new T.Points(b, new T.PointsMaterial({ map: new T.CanvasTexture(cv), size, transparent: true, opacity: k, depthWrite: false, blending: T.AdditiveBlending, fog: false })); p.frustumCulled = false; g.add(p);
}
