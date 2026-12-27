// Lighter to draw: coarser bodies for shadows and far players, still scenery in one piece, a steady frame rate.
import * as T from '../vendor/three.module.min.js';

/** Adds a coarse copy of the triangles after the full ones, on the same vertices. All vertices in one small cube of space (and of the picture) become one. */
export function coarse(g, cell = .02) {
  const I = g.index.array, P = g.attributes.position, U = g.attributes.uv, n = P.count, rep = new Uint16Array(n), seen = new Map();
  for (let i = 0; i < n; i++) {
    const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.floor(v / cell) + 512).reduce((a, v) => a * 1024 + v, 0) * 256 + (U ? (Math.floor(U.getX(i) * 12) & 15) * 16 + (Math.floor(U.getY(i) * 12) & 15) : 0);
    const r = seen.get(k); if (r === undefined) { seen.set(k, i); rep[i] = i; } else rep[i] = r;
  }
  const out = []; for (let i = 0; i < I.length; i += 3) { const a = rep[I[i]], b = rep[I[i + 1]], c = rep[I[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  const all = new Uint16Array(I.length + out.length); all.set(I); all.set(out, I.length); g.setIndex(new T.BufferAttribute(all, 1)); g.setDrawRange(0, I.length); return [I.length, out.length];
}
/** The coarse triangles draw the shadow, and the picture too when the camera is far. Chosen at the very moment of drawing, so a cut to a close view is right at once. */
export function twoLevels(o) {
  const g = o.geometry, [full, less] = coarse(g), P = new T.Vector3(), C = new T.Vector3(), low = () => g.setDrawRange(full, less);
  o.onBeforeShadow = low; o.onBeforeRender = (r, s, cam) => { const d = P.setFromMatrixPosition(o.matrixWorld).distanceTo(C.setFromMatrixPosition(cam.matrixWorld)) * cam.projectionMatrix.elements[5] ** -1; if (d > 5.5) low(); else g.setDrawRange(0, full); }; // the zoom counts as well
}

/** Plain-coloured things that never move are joined, one mesh per kind of surface. */
export function joinStill(root) {
  root.updateMatrixWorld(true); const kinds = new Map(), N = new T.Matrix3(), v = new T.Vector3();
  root.traverse(o => { const m = o.material; if (!o.isMesh || o.isInstancedMesh || o.children.length || o.userData.keep || !o.visible || o.renderOrder || Array.isArray(m) || m.type !== 'MeshStandardMaterial' || m.map || m.bumpMap || m.normalMap || m.emissiveMap || m.transparent || m.vertexColors || m.emissive.getHex() || Object.hasOwn(m, 'onBeforeCompile')) return;
    const k = [m.roughness, m.metalness, m.side, o.castShadow, o.receiveShadow].join(); if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(o); });
  for (const list of kinds.values()) {
    if (list.length < 2) continue; const p = [], n = [], c = [], ix = [];
    for (const o of list) { const g = o.geometry, P = g.attributes.position, Q = g.attributes.normal, b = p.length / 3, k = o.material.color; N.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); p.push(v.x, v.y, v.z); v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); n.push(v.x, v.y, v.z); c.push(k.r, k.g, k.b); }
      if (g.index) for (const i of g.index.array) ix.push(b + i); else for (let i = 0; i < P.count; i++) ix.push(b + i); }
    const g = new T.BufferGeometry(); for (const [k, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); g.setIndex(ix);
    const f = list[0], m = f.material.clone(); m.color.set('#ffffff'); m.vertexColors = true; const o = new T.Mesh(g, m); o.castShadow = f.castShadow; o.receiveShadow = f.receiveShadow; for (const e of list) { e.removeFromParent(); e.geometry.dispose(); e.material.dispose(); } root.add(o);
  }
  root.updateMatrixWorld(true); root.traverse(o => { o.matrixAutoUpdate = false; });
}

/** Frame rate. skip(ts): true when this refresh of the screen is not needed. Above 95 Hz every other one is enough: half the heat for the same game.
 *  When the phone cannot follow, the picture gets less fine, then the shadows are drawn every other time. */
export class Pace {
  constructor(res, apply) { this.res = Math.min(1, Math.max(.55, res || 1)); this.top = 1; this.apply = apply; this.d = []; this.every = 1; this.n = 0; this.lastRaw = 0; this.half = false; this.reset(); }
  reset() { this.sum = this.k = this.calm = 0; }
  skip(ts, idle) {
    const d = ts - this.lastRaw; this.lastRaw = ts; if (d > 2 && d < 60) { this.d.push(d); if (this.d.length === 60) { const s = this.d.sort((a, b) => a - b)[15]; this.every = s < 10.5 ? Math.max(2, Math.floor(16.67 / s + .35)) : 1; this.d = []; } }
    return this.n++ % (this.every * (idle ? 3 : 1)) !== 0;
  }
  /** ms: how long the last picture took, waiting included. */
  feed(ms) {
    if (ms > 120) return this.reset(); this.sum += ms; if (++this.k < 40) return; const m = this.sum / this.k; this.sum = this.k = 0;
    if (m > 19.5) { this.calm = 0; if (this.up) { this.top = Math.max(.55, this.res - .05); this.up = 0; } if (this.res > .551) this.set(Math.max(.55, this.res * Math.min(.94, Math.max(.8, Math.sqrt(17 / m))))); else this.half = true; }
    else { if (this.up) this.up--; if (m < 17.6 && ++this.calm > 18) { this.calm = 0; if (this.half) this.half = false; else if (this.res + .05 <= this.top + .001) { this.up = 8; this.set(this.res + .05); } } }
  }
  set(v) { this.res = Math.round(v * 100) / 100; this.apply(this.res); }
}
