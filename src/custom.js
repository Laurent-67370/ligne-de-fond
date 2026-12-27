// A player of one's own: hair cuts, skin, beards, caps, glasses, shirt patterns and initials,
// all made on the phone from what tools/bodies/build.py --extra prepared for each face.
import * as T from '../vendor/three.module.min.js';

const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, fr = v => v - Math.floor(v);
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// the shirt is on the left of the clothes texture, the skirt or shorts on the right
export const seam = v => v < .33 ? .45 : v < .7 ? .45 + (v - .33) * .19 : .52 + (v - .7) * .33;
const kept = new Map(), keep = (k, make) => { let c = kept.get(k); if (!c) { c = make(); if (kept.size > 3) kept.delete(kept.keys().next().value); } else kept.delete(k); kept.set(k, c); return c; }; // the portrait and the court paint the same player
export { keep };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---- shirt patterns. x to the player's right, t from 0 at the waist to 1 at the shoulder, arm: along the sleeve
const shard = (x, y) => { const a = fr(Math.sin(Math.floor(x / .055 + y / .11) * 12.99 + Math.floor(y / .06 - x / .13) * 78.23) * 43758.5); return a; };
const wave = (v, w, s) => { const f = fr(v); return Math.min(sm(0, s, f), sm(w + s, w, f)); }; // a soft edge hides the weave
const PAINT = [
  () => 0, (x, y) => wave(y / .052, .46, .04), x => wave(x / .034 + .11, .24, .05), (x, y, t) => sm(.92, .08, t), x => +(x > 0), (x, y, t) => +(Math.abs(t - .52 + x * 1.7) < .11),
  (x, y, t, arm) => +(t > .5 && t < .7 && !arm), (x, y, t, arm) => +(arm > 0 || t > .93), (x, y) => wave((y - Math.abs(x) * .75) / .085, .38, .03), (x, y) => (Math.floor(x / .046) + Math.floor(y / .046)) & 1,
  (x, y, t) => +(shard(x, y) > .25 + t * .8), (x, y, t, arm) => +(Math.abs(t - .6 + Math.abs(x) * 1.3) < .035 || Math.abs(t - .47 + Math.abs(x) * 1.3) < .02 || arm > .55 || t < .07)];
export const paint = (m, x, y, t, arm) => (PAINT[m] || PAINT[0])(x, y, t, arm), GOLD = '#d8b04a';
/** A small shirt wearing the pattern, for the menu. */
export function shirtPic(m, top, col) {
  const n = 72, c = canvas(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), A = rgb(top), B = rgb(m === 11 ? GOLD : col);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + .5) / n * .6 - .3, y = .93 + (1 - (j + .5) / n) * .56 - .02, t = (y - .93) / .5, ax = Math.abs(x), arm = ax > .17 && t > .52 ? (ax - .17) / .11 : 0;
    const body = ax < .165 && t > 0 && t < 1.02 - ax * .5, sl = arm && arm < 1.05 && t < 1.04 - ax * .75 && t > .98 - ax * 1.35; if (!(body || sl) || Math.hypot(ax / .062, (t - 1.02) / .1) < 1) continue;
    const k = paint(m, x, y, t, arm), o = (j * n + i) * 4; for (let q = 0; q < 3; q++) im.data[o + q] = A[q] * (1 - k) + B[q] * k; im.data[o + 3] = 255;
  } g.putImageData(im, 0, 0); return c.toDataURL();
}
/** Where on the body each point of the clothes texture lies. */
export function clothPlaces(g, w, h) {
  const p = g.attributes.position, uv = g.attributes.uv, F = g.index.array, P = new Float32Array(w * h * 3);
  for (let f = 0; f < F.length; f += 3) {
    const [a, b, c] = [F[f], F[f + 1], F[f + 2]], q = [a, b, c].map(i => [uv.getX(i) * w - .5, (1 - uv.getY(i)) * h - .5]), d = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (Math.abs(d) < 1e-9) continue;
    const X = q.map(e => e[0]), Y = q.map(e => e[1]), x1 = Math.min(w - 1, Math.ceil(Math.max(...X)) + 1), y1 = Math.min(h - 1, Math.ceil(Math.max(...Y)) + 1);
    for (let y = Math.max(0, Math.floor(Math.min(...Y)) - 1); y <= y1; y++) for (let x = Math.max(0, Math.floor(Math.min(...X)) - 1); x <= x1; x++) {
      const u = ((x - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (y - Y[0])) / d, v = ((X[1] - X[0]) * (y - Y[0]) - (x - X[0]) * (Y[1] - Y[0])) / d, o = (y * w + x) * 3, out = u < 0 || v < 0 || u + v > 1; if (out && (P[o + 1] || u < -.3 || v < -.3 || u + v > 1.3)) continue;
      for (let k = 0; k < 3; k++) P[o + k] = p.array[a * 3 + k] * (1 - u - v) + p.array[b * 3 + k] * u + p.array[c * 3 + k] * v;
    }
  } return P;
}
/** Lays the pattern and the initials on the shirt: p, the pixels of the clothes, slot 0 being the shirt. */
export function decorate(p, w, h, slot, sh, d, P, j) {
  const m = d.kit.m, ini = d.kit.i ? initials(d.name) : '', sho = j.sh[0].y; const hy = j.hip[0].y, sy = j.sh[0].y + .03, S = j.sh.map((s, i) => [s, j.elb[i].clone().sub(s).normalize()]);
  const lut = c => { const q = rgb(c); return Uint32Array.from({ length: 256 }, (_, s) => { const v = q.map(e => Math.min(255, e * s / 200 | 0)); return (255 << 24 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0; }); }, top = d.look.top, mc = m === 11 ? GOLD : d.look.pat, L = lut(mc), lum = c => rgb(c).reduce((a, v, i) => a + v * [.3, .59, .11][i], 0);
  const ink = Math.abs(lum(mc) - lum(top)) > 45 ? mc : lum(top) > 130 ? '#20222b' : '#f5f1e6', K = lut(ink), T0 = lut(top); let tx = null; const TN = 96;
  if (ini) { const g = canvas(TN, TN).getContext('2d', { willReadFrequently: true }); g.font = `700 ${ini.length > 1 ? 60 : 76}px "Roboto Condensed","Arial Narrow",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgb(255,0,0)'; if (m) g.strokeText(ini, TN / 2, TN / 2 + 4); g.fillText(ini, TN / 2, TN / 2 + 4); tx = g.getImageData(0, 0, TN, TN).data; }
  const back = d.kit.i === 2, sz = back ? .17 : .062, cx = back ? 0 : -.072, cy = back ? sy - .17 : sy - .125;
  for (let y = 0; y < h; y++) { const edge = seam(y / h) * w; for (let x = 0; x < w; x++) {
    const i = y * w + x; if (x > edge || slot[i] === 1) continue; const o = i * 3, X = P[o], Y = P[o + 1], Z = P[o + 2]; if (!Y) continue; const ax = Math.abs(X);
    if (slot[i] === 2 && Z < 0 && Math.hypot((X - .062) / 1.5, Y - sho + .075) < .0115) p[i] = T0[sh[i]]; // no maker's mark on a shirt of one's own
    if (m) { const s = S[X > 0 ? 0 : 1], al = (X - s[0].x) * s[1].x + (Y - s[0].y) * s[1].y + (Z - s[0].z) * s[1].z, lvl = Y - ax * .35 - sho;
      if (slot[i] === 0 || lvl < -.076 && lvl > -.175 && al < .1 && !(ax > .125 && Y < sho - .1)) { // the pattern takes the place of the drawing on the chest
        const k = paint(m, X, Y, (Y - hy) / (sy - hy), al > .02 ? al / .17 : 0), a = T0[sh[i]], b = L[sh[i]]; p[i] = k > .99 ? b : k < .01 ? a : (255 << 24 | (a >> 16 & 255) * (1 - k) + (b >> 16 & 255) * k << 16 | (a >> 8 & 255) * (1 - k) + (b >> 8 & 255) * k << 8 | (a & 255) * (1 - k) + (b & 255) * k) >>> 0; } }
    if (tx && (back ? Z > .03 : Z < -.03)) { const u = (back ? X - cx : cx - X) / sz + .5, v = .5 - (Y - cy) / sz; if (u > 0 && u < 1 && v > 0 && v < 1 && tx[((v * TN | 0) * TN + (u * TN | 0)) * 4 + 3] > 110) p[i] = (tx[((v * TN | 0) * TN + (u * TN | 0)) * 4] > 128 ? T0 : K)[sh[i]]; }
  } }
}
export const initials = n => (n || '').trim().split(/[\s-]+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

// ---- skin: the bare face in the chosen tone, then scalp, eyebrows and beard in the colour of the hair
const BEARD = [[2, 0], [2, 0], [2, .5], [2, .98], [3, 1], [4, 1]]; // mask and strength: natural, shaven, stubble, short, goatee, moustache
const SCALP = [.9, .16, .72, .9, .9, .9, .9, .9, .9, .9];
export const skinPic = (d, x, bare, masks) => keep(['s', d.id, d.hair, d.look.skin, d.kit.c, d.kit.d].join(), () => paintSkin(d, x, bare, masks));
function paintSkin(d, x, bare, masks) {
  const w = bare.width, h = bare.height, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bare, 0, 0); const im = g.getImageData(0, 0, w, h), p = im.data, base = rgb(x.skin), tone = d.look.skin ? rgb(d.look.skin) : base, k = tone.map((v, i) => v / base[i]);
  if (d.look.skin) for (let i = 0; i < p.length; i += 4) { p[i] = p[i] * k[0]; p[i + 1] = p[i + 1] * k[1]; p[i + 2] = p[i + 2] * k[2]; } // clamped by the array itself
  const x0 = Math.floor(w * .41), W = w - x0, mh = masks.height / 5, hair = rgb(d.hair), b = d.kit.d ? BEARD[d.kit.d] : [2, x.beard], tmp = canvas(W, h).getContext('2d', { willReadFrequently: true });
  const lay = (n, a, col) => { if (!a) return; tmp.globalCompositeOperation = 'copy'; tmp.drawImage(masks, 0, mh * n, masks.width, mh, 0, 0, W, h); const q = tmp.getImageData(0, 0, W, h).data; for (let y = 0; y < h; y++) for (let e = 0; e < W; e++) { const v = q[(y * W + e) * 4]; if (v < 4) continue; const s = Math.min(.95, v / 255 * a), o = (y * w + x0 + e) * 4; for (let i = 0; i < 3; i++) p[o + i] = p[o + i] * (1 - s) + col[i] * s; } };
  lay(0, 1, hair.map(v => v * .75 + 5)); lay(b[0], b[1], hair.map((v, i) => tone[i] * .2 + (v * .7 + 8) * .6)); lay(1, SCALP[d.kit.c], hair.map(v => v * .8)); g.putImageData(im, 0, 0); return c;
}

// ---- hair: layers of strands grown from the scalp of each face
const vn = (x, y, z) => Math.sin(x * 71 + 1.3 * Math.sin(y * 57)) * .4 + Math.sin(y * 83 + 1.7 * Math.sin(z * 61 + 2)) * .35 + Math.sin(z * 77 + 1.1 * Math.sin(x * 90)) * .35;
const CUT = { 2: [0, () => .0035], 3: [0, u => .006 + .012 * u], 4: [0, (u, n) => (.009 + .018 * u) * (1 + .7 * n)], 5: [0, (u, n) => .034 + .010 * n], 6: [0, u => .009 + .008 * u], 7: [1, () => .008], 8: [1, () => .008], 9: [1, () => .009] };
export const natural = (d, x) => d.tail ? 7 : x.hair > .024 ? 4 : 3;
class Buf { constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.f = []; } get size() { return this.p.length / 3; }
  add(p, n, u, v, s, a) { this.p.push(...p); this.n.push(...n); this.u.push(u, v); this.c.push(s, s, s, a); return this.size - 1; }
  geo() { const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); g.setIndex(this.f); return g; } }
/** Returns { hair, tail, tie } as geometries in the space of the body; the tail hangs from the origin. */
export function hairGeo(d, x, own) {
  let cut = d.kit.c || natural(d, x); if (cut === 1) return {}; const gear = d.gear, { ey, hh, hc, tie } = x, sc = x.parts.scalp, B = new Buf(), [back, th] = CUT[cut], ns = cut === 5 ? 6 : cut === 2 ? 3 : 5, N = sc.n;
  const o = back ? tie : [hc[0], hc[1] + .12, hc[2] + .055], A = new T.Vector3(...o).sub(new T.Vector3(...hc)).normalize(), e1 = new T.Vector3().crossVectors(A, new T.Vector3(1, 0, 0)).normalize(), e2 = new T.Vector3().crossVectors(A, e1), q = new T.Vector3();
  const U = new Float32Array(N), R = new Float32Array(N), H = new Float32Array(N), D = new Float32Array(N), lv = gear === 'cap' ? .56 : .64, tilt = gear === 'cap' ? .02 : .14;
  for (let i = 0; i < N; i++) {
    const X = sc.p[i * 3], Y = sc.p[i * 3 + 1], Z = sc.p[i * 3 + 2]; q.set(X - hc[0], Y - hc[1], Z - hc[2]); const a = Math.atan2(q.dot(e1), q.dot(e2)), r = Math.acos(clamp(q.normalize().dot(A), -1, 1)), up = sm(ey + .15 * hh, ey + .75 * hh, Y); D[i] = (sc.c[i] - .125) * 8;
    U[i] = (a + (back ? 0 : r * .55)) / 6.2832 * 6; R[i] = r * (back ? .9 : 2.2); let t = th(up, vn(X, Y, Z)) * sm(-.3, 1.6, D[i]); if (cut === 4) t *= .9; const by = ey + lv * hh + (Z - hc[2]) * tilt;
    if (gear === 'band') t = Math.min(t, .003 + .55 * Math.max(Math.abs(Y - by) - .0115, 0), .02); if (gear === 'cap') t = Math.min(t, .004 + .05 * Math.max(by - .004 - Y, 0)); H[i] = t;
  }
  for (let s = 0; s < ns; s++) { const t = s / (ns - 1), at = new Map(), put = (i, w) => { const k = i * 2 + w; let v = at.get(k); if (v === undefined) { const e = H[i] * (.35 + .65 * t) + .0006, P = [0, 1, 2].map(j => sc.p[i * 3 + j] + sc.nm[i * 3 + j] * e), curl = cut === 5 ? 2.4 : 1; at.set(k, v = B.add(P, [0, 1, 2].map(j => sc.nm[i * 3 + j]), (U[i] + (w ? 6 : 0)) * curl, R[i] * (curl > 1 ? .5 : 1) + (cut === 5 ? s * .37 : 0), .8 + .2 * t, s ? clamp(.5 + .5 * D[i] / 1.1) * (1 - .62 * t) : clamp(.42 + .75 * D[i]))); } return v; };
    for (let f = 0; f < sc.i.length; f += 3) { const I = [sc.i[f], sc.i[f + 1], sc.i[f + 2]], us = I.map(i => U[i]), wide = Math.max(...us) - Math.min(...us) > 3; B.f.push(...I.map(i => put(i, wide && U[i] < 0 ? 1 : 0))); } }
  const out = {};
  if (cut === 6) bob(B, x, sc, gear); out.hair = B.geo();
  if (cut === 7 || cut === 8) { const G = new Buf(), n = 16, m = 22; [[.8, 1], [1, .62], [1.16, .38]].forEach(([g, a0], s) => { const b = G.size; for (let i = 0; i < m; i++) { const t = i / (m - 1), K = [0, .06, .25, .6, .9, 1], V = [.013, .02, .031, .026, .013, .002]; let k = 1; while (t > K[k]) k++; let r = V[k - 1] + (V[k] - V[k - 1]) * (t - K[k - 1]) / (K[k] - K[k - 1]); r *= g; if (cut === 8) r = .024 * (1 - .55 * t) * (1 + .22 * Math.abs(Math.sin(t * 24))) * (g * .4 + .6);
    for (let e = 0; e <= n; e++) { const a = e / n * 6.2832, c = Math.cos(a), z = Math.sin(a); G.add([c * r, t * .27 * (1 + .04 * s), z * r * .8], [c, 0, z], e / n * 2, t * 1.1, .84 + .08 * s, a0); } } strip(G, b, m, n + 1, true); }); out.tail = G.geo(); }
  if (cut === 9) { const G = new Buf(), n = 20, m = 12; [[.9, 1], [1, .6]].forEach(([g, a0], s) => { const b = G.size; for (let i = 0; i < m; i++) { const f = i / (m - 1) * Math.PI; for (let e = 0; e <= n; e++) { const a = e / n * 6.2832, v = [Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)], r = .034 * g * (1 + .07 * Math.sin(a * 3 + f * 5)); G.add([v[0] * r, .028 + v[1] * r * .85, v[2] * r], v, a / 6.2832 * 3 + f * .4, f * .5, .84 + .1 * s, a0); } } strip(G, b, m, n + 1, false); }); out.tail = G.geo(); out.still = true; }
  if (out.tail) { const G = new Buf(), P = [[.012, .006], [.019, .009], [.021, .016], [.019, .023], [.012, .026]]; for (const [r, y] of P) for (let e = 0; e <= 14; e++) { const a = e / 14 * 6.2832; G.add([Math.cos(a) * r, y, Math.sin(a) * r * .9], [Math.cos(a), 0, Math.sin(a)], 0, 0, 1, 1); } strip(G, 0, 5, 15, true); out.tie = G.geo(); }
  return out;
}
function strip(G, b, m, n, up) { for (let i = 0; i < m - 1; i++) for (let e = 0; e < n - 1; e++) { const a = b + i * n + e, c = a + 1, d = a + n, f = d + 1; G.f.push(...(up ? [a, d, c, c, d, f] : [a, c, d, c, f, d])); } }
/** Chin-length hair: curtains that fall from the sides and the back of the head. */
function bob(B, x, sc, gear) {
  const { ey, hh, hc } = x, n = 44, m = 9, a0 = .98, L = []; // widest radius of the head in each direction, above the ears
  for (let e = 0; e <= n; e++) { const a = a0 + (6.2832 - 2 * a0) * e / n, dx = Math.sin(a), dz = -Math.cos(a); let r = .06; for (let i = 0; i < sc.n; i++) { const X = sc.p[i * 3] - hc[0], Z = sc.p[i * 3 + 2] - hc[2], Y = sc.p[i * 3 + 1]; if (Y < ey - .01 || Y > ey + hh * .62) continue; const q = Math.hypot(X, Z), k = (X * dx + Z * dz) / q; if (k > .985) r = Math.max(r, q); } L.push([a, dx, dz, r]); }
  for (let k = 0; k < 2; k++) L.forEach((l, e) => { const p = L[Math.max(0, e - 1)][3], q = L[Math.min(n, e + 1)][3]; l[3] = (p + 2 * l[3] + q) / 4; });
  for (let s = 0; s < 4; s++) { const b = B.size; for (let i = 0; i < m; i++) { const t = i / (m - 1); L.forEach(([a, dx, dz, r], e) => { const side = Math.min(e, n - e) / n, end = ey - .085 - .012 * Math.sin(a * 23 + s * 2), top = ey + hh * (gear === 'cap' ? .42 : .5), y = top + (end - top) * t, R = r + .004 + s * .0035 + .009 * Math.sin(Math.min(1, t * 1.5) * 1.57) - .012 * Math.max(0, t - .72) * 3.5 + .0016 * Math.sin(a * 31 + s * 1.9), wave = Math.min(1, side * 14 + .15);
    B.add([hc[0] + dx * R, y, hc[2] + dz * R], [dx, .12, dz], a * 1.9 + s * .21, t * .55 + s * .3, .8 + .06 * s, (1 - .2 * s) * Math.min(1, t * 6 + .1) * wave * (t > .93 ? .55 : 1)); }); } strip(B, b, m, n + 1, false); }
}

// ---- glasses, in the space of the body
export function glasses(kind, x) {
  const g = new T.Group(), dark = new T.MeshStandardMaterial({ color: kind === 2 ? '#15161a' : '#26221f', roughness: .3 }), lens = new T.MeshStandardMaterial(kind === 2 ? { color: '#22323c', roughness: .16, metalness: .35 } : { color: '#dfeaf0', roughness: .05, transparent: true, opacity: .16, depthWrite: false }), z = Math.min(x.face, x.bridge) - .0055, y = x.ey - .003, ex = Math.abs(x.eyes[0][0]), add = (geo, mat, X, Y, Z) => { const o = new T.Mesh(geo, mat); o.position.set(X, Y, Z); o.castShadow = kind === 2; g.add(o); return o; };
  const rx = Math.min(.0265, ex - .0065), ry = kind === 2 ? .0205 : .0185, sh = new T.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, c = Math.cos(a), s = Math.sin(a), P = [Math.sign(c) * Math.abs(c) ** .72 * rx, Math.sign(s) * Math.abs(s) ** .72 * ry * (s < 0 ? 1.06 : .94)]; i ? sh.lineTo(...P) : sh.moveTo(...P); }
  const pts = sh.getPoints().slice(0, 40).map(p => new T.Vector3(p.x, p.y, 0)), rim = new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 48, kind === 2 ? .0019 : .0014, 6, true), disc = new T.ShapeGeometry(sh);
  for (const s of [1, -1]) { const r = add(rim, dark, s * ex, y, z), l = add(disc, lens, s * ex, y, z); r.rotation.y = l.rotation.y = -s * .10; l.material.side = T.DoubleSide;
    const a = new T.Vector3(s * (ex + rx), y + .006, z + .002), b = new T.Vector3(s * (ex + rx + .004), y + .006, z + .006), c = new T.Vector3(s * (x.wide - .004), y + .002, x.hc[2] + .006), e = new T.Vector3(s * (x.wide - .006), y - .018, x.hc[2] + .024); add(new T.TubeGeometry(new T.CatmullRomCurve3([a, b, c, e]), 20, .0018, 6), dark, 0, 0, 0); }
  add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-(ex - rx), y + .004, z), new T.Vector3(0, y + .008, z - .002), new T.Vector3(ex - rx, y + .004, z)), 10, .0017, 6), dark, 0, 0, 0); g.userData.mats = [dark, lens]; return g;
}

// ---- build: skin and clothes swell or shrink together, bone by bone (body.js names them)
const GIRTH = [.012, .013, .013, .004, .008, .008, .0085, .0085, .0055, .0055, .002, .002, 0, 0, .011, .011, .005, .005, 0, 0, 0];
export function girth(g, k) {
  const p = g.attributes.position, n = g.attributes.normal, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array; if (!k) return;
  for (let i = 0; i < p.count; i++) { let a = 0; for (let j = 0; j < 4; j++) a += GIRTH[I[i * 4 + j]] * W[i * 4 + j] / 255; a *= k; for (let j = 0; j < 3; j++) p.array[i * 3 + j] += n.array[i * 3 + j] * a; }
}
