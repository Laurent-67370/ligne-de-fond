// Small physical things: the felt of the ball and its spin, a net that gives, the racquet's blur.
import * as T from '../vendor/three.module.min.js';
import { R, COURT } from './physics.js';

/** The ball: g is placed and scaled by the game, the felt inside turns with the spin. */
export class Ball {
  constructor() {
    const W = 192, H = 96, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), S = []; for (let i = 0; i < 150; i++) { const t = i / 150 * Math.PI * 2; S.push([.75 * Math.cos(t) + .25 * Math.cos(3 * t), .866 * Math.sin(2 * t), .75 * Math.sin(t) - .25 * Math.sin(3 * t)]); }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const th = (j + .5) / H * Math.PI, ph = (i + .5) / W * Math.PI * 2, a = -Math.cos(ph) * Math.sin(th), b = Math.cos(th), d = Math.sin(ph) * Math.sin(th); let m = -1; for (const s of S) { const q = a * s[0] + b * s[1] + d * s[2]; if (q > m) m = q; }
      const k = Math.min(1, Math.max(0, (Math.acos(Math.min(1, m)) - .075) / .05)), f = .9 + Math.random() * .16, o = (j * W + i) * 4; for (let e = 0; e < 3; e++) im.data[o + e] = Math.min(255, ([246, 246, 232][e] * (1 - k) + [218, 236, 66][e] * k) * f); im.data[o + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    this.g = new T.Group(); this.felt = new T.Mesh(new T.SphereGeometry(R, 20, 14), new T.MeshStandardMaterial({ map: t, roughness: .95, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .24 })); this.felt.castShadow = true; this.g.add(this.felt); this.ax = new T.Vector3();
  }
  /** w: spin in rad/s around x, y, z. k: size on screen. fast: it is flying, so it flattens when it lands. */
  turn(w, dt, k, y, fast) {
    const s = Math.hypot(...w); if (s > .5) this.felt.rotateOnWorldAxis(this.ax.set(w[0] / s, w[1] / s, w[2] / s), Math.min(s * dt, 1.1)); // more would look like it turns backwards
    const q = fast ? 1 - .26 * Math.max(0, 1 - Math.max(0, y - R) / (R * 1.3)) : 1; this.g.scale.set(k / Math.sqrt(q), k * q, k / Math.sqrt(q));
  }
}

/** The net gives where the ball hits it, swings back and settles; the middle is held by the strap. */
export const NET = { t: { value: 0 }, hit: { value: new T.Vector4(0, .5, -99, 0) }, air: { value: 0 } };
export const hitNet = (x, y, v) => { NET.hit.value.set(x, Math.min(.9, Math.max(.1, y)), NET.t.value, v); };
export function supple(m, tape) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { nT: NET.t, nH: NET.hit, nA: NET.air }); s.vertexShader = 'uniform float nT, nA; uniform vec4 nH;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float nage = nT - nH.z, nd = distance(position.xy * vec2(1., .8), nH.xy * vec2(1., .8)), hold = (1. - exp(-position.x * position.x * 9.)) * smoothstep(0., .5, ${COURT.POSTX.toFixed(2)} - abs(position.x)) * smoothstep(0., .25, position.y)${tape ? ' * .4' : ''};
    float wave = nage < 0. || nage > 3. ? 0. : exp(-nage * 2.6) * exp(-nd * nd * .9 / (1. + nage * 5.)) * (cos(max(0., nage * 13. - nd * 1.6)) * smoothstep(0., .035, nage));
    transformed.z += hold * (nH.w * wave + nA * sin(nT * 1.7 + position.x * 1.3) * (.6 + .4 * sin(nT * .7 + position.x * 3.1)));`); };
  m.customProgramCacheKey = () => tape ? 'tape' : 'net'; return m;
}

/** What the eye keeps of a racquet that goes too fast to be seen. */
const K = 7; export class Blur {
  constructor(parent) {
    const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(K * 9), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(K * 12).fill(1), 4)); const ix = []; for (let i = 0; i < K - 1; i++) for (const j of [0, 1]) { const a = i * 3 + j; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } g.setIndex(ix);
    this.m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 3; parent.add(this.m); this.h = []; this.a = new T.Vector3(); this.b = new T.Vector3(); this.age = 0;
  }
  step(man, dt) {
    const on = man.act && man.racket.visible && dt < .2; if (!on) { this.h.length = 0; this.m.visible = false; return; } if (dt <= 0) return;
    man.racket.updateWorldMatrix(true, false); const a = this.a.set(0, .64, 0).applyMatrix4(man.racket.matrixWorld), b = this.b.set(0, .34, 0).applyMatrix4(man.racket.matrixWorld), p = this.h[0], v = p ? Math.hypot(a.x - p[0], a.y - p[1], a.z - p[2]) / dt : 0;
    if (this.h.length && (this.age += dt) < .009) return; this.age = 0; this.h.unshift([a.x, a.y, a.z, b.x, b.y, b.z, Math.min(1, Math.max(0, (v - 11) / 22))]); if (this.h.length > K) this.h.length = K;
    const P = this.g.attributes.position, C = this.g.attributes.color; let any = 0; for (let i = 0; i < K; i++) { const q = this.h[Math.min(i, this.h.length - 1)], f = q[6] * .24 * (i ? 1 - i / (K - 1) : .4); any = Math.max(any, f); for (let j = 0; j < 3; j++) { const e = j / 2; P.setXYZ(i * 3 + j, q[0] + (q[3] - q[0]) * e, q[1] + (q[4] - q[1]) * e, q[2] + (q[5] - q[2]) * e); C.setW(i * 3 + j, j === 1 ? f : 0); } } P.needsUpdate = C.needsUpdate = true; this.m.visible = any > .01;
  }
}
