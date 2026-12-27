// What the players leave on the court (slides, ball marks, dust) and the ball kids.
import * as T from '../vendor/three.module.min.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const O = new T.Object3D(), W = new T.Vector3(), NM = 520, ND = 110;
const HUE = { clay: ['#c4805c', .5], grass: ['#c3cf8e', .34], hard: ['#c9ced6', .2], indoor: ['#c9ced6', .16] };

export class Alive {
  constructor(parent) {
    // Marks: a ring of flat quads, the oldest is replaced first
    const [c, x] = canvas(64, 16), G = x.createLinearGradient(0, 0, 64, 0); G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(.12, 'rgba(255,255,255,.75)'); G.addColorStop(.8, '#fff'); G.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = G; x.fillRect(0, 2, 64, 12); x.globalCompositeOperation = 'destination-out'; for (const y of [5, 9, 12]) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, y, 64, 1); }
    this.marks = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: '#542713', transparent: true, opacity: .44, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), NM);
    this.marks.frustumCulled = false; this.marks.renderOrder = 1; this.sl = [0, 1, 2, 3].map(() => [null, null]);
    // Dust: soft discs that grow and fade
    const g = new T.BufferGeometry(); this.P = new Float32Array(ND * 3); this.A = new Float32Array(ND * 2); this.C = new Float32Array(ND * 3); this.V = new Float32Array(ND * 5); // velocity, age, life
    g.setAttribute('position', new T.BufferAttribute(this.P, 3)); g.setAttribute('aS', new T.BufferAttribute(this.A, 2)); g.setAttribute('aC', new T.BufferAttribute(this.C, 3)); this.di = 0;
    this.u = { uH: { value: 400 } }; this.dustM = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: 'attribute vec2 aS;attribute vec3 aC;varying float vA;varying vec3 vC;uniform float uH;void main(){vA=aS.y;vC=aC;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(180.,aS.x*uH*projectionMatrix[1][1]/max(.1,-p.z));if(aS.y<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
      fragmentShader: 'varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC,vA*pow(max(0.,1.-d),1.4));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.dustM.frustumCulled = false; this.dustM.renderOrder = 3;
    // Where a foot is close to the ground the light does not get in
    const [fc, fx] = canvas(32, 32), fg = fx.createRadialGradient(16, 16, 1, 16, 16, 16); fg.addColorStop(0, 'rgba(0,0,0,.75)'); fg.addColorStop(.45, 'rgba(0,0,0,.42)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); fx.fillStyle = fg; fx.fillRect(0, 0, 32, 32);
    this.near = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(fc), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 8); this.near.frustumCulled = false; this.near.renderOrder = 2; this.dn = [0, 1, 2, 3].map(() => [0, 0]);
    this.kids = new Kids(parent); parent.add(this.marks, this.near, this.dustM); this.hue = new T.Color(); this.clear();
  }
  /** A new match: a clean court. */
  clear() { this.mi = 0; O.scale.setScalar(0); O.updateMatrix(); for (let i = 0; i < NM; i++) this.marks.setMatrixAt(i, O.matrix); this.marks.instanceMatrix.needsUpdate = true; this.A.fill(0); this.V.fill(0); this.sl.forEach(s => s.fill(null)); this.kids.reset(true); }
  ground(surf, light) { this.surf = surf; this.marks.visible = surf === 'clay'; const [h, a] = HUE[surf]; this.hue.set(h).multiplyScalar(light); this.al = a; }
  #put(i, x, z, a, l, w) { O.position.set(x, .004, z); O.rotation.set(0, a, 0); O.scale.set(l, 1, w); O.updateMatrix(); this.marks.setMatrixAt(i, O.matrix); this.marks.instanceMatrix.needsUpdate = true; }
  puff(x, y, z, n, k, vx = 0, vz = 0) {
    for (let j = 0; j < n; j++) { const i = this.di = (this.di + 1) % ND, a = Math.random() * 6.283, s = Math.random() * k; this.P.set([x + Math.cos(a) * .04, y + .02, z + Math.sin(a) * .04], i * 3); this.V.set([Math.cos(a) * s + vx, .25 + Math.random() * k * .8, Math.sin(a) * s + vz, 0, .45 + Math.random() * .55], i * 5); const m = .85 + Math.random() * .3; this.C.set([this.hue.r * m, this.hue.g * m, this.hue.b * m], i * 3); }
  }
  /** The ball lands: speed in m/s, vx and vz its direction. */
  bounce(x, z, speed, vx, vz, live) {
    const c = this.surf === 'clay', k = Math.min(1, speed / 30); this.puff(x, 0, z, c ? 5 + 8 * k | 0 : this.surf === 'grass' ? 4 : speed > 24 ? 3 : 0, .35 + k * .8, vx * .03, vz * .03);
    if (c && live) this.#put(this.mi++ % NM, x, z, -Math.atan2(vz, vx), .1 + k * .1, .065);
  }
  /** Feet that slide draw on the clay and raise dust. live = the point itself, not its replay. */
  step(dt, men, live, height) {
    this.u.uH.value = height; const { P, V, A } = this;
    men.forEach((m, j) => { for (let i = 0; i < 2; i++) {
      const s = this.sl[j]; if (!m.slide || !m.lock[i].on || dt > .2) { s[i] = null; continue; } W.copy(m.foot[i].position); m.root.localToWorld(W);
      if (this.surf === 'clay') { if (Math.random() < dt * 34) this.puff(W.x, 0, W.z, 1, .5, m.s.vx * .1, m.s.vz * .1); if (!live) continue; const q = s[i] ||= { x: W.x, z: W.z, i: -1 }, l = Math.hypot(W.x - q.x, W.z - q.z); if (l > 1.6) s[i] = null; else if (l > .1) { if (q.i < 0) q.i = this.mi++ % NM; this.#put(q.i, (W.x + q.x) / 2, (W.z + q.z) / 2, -Math.atan2(W.z - q.z, W.x - q.x), l + .24, .11); } } } });
    this.near.count = men.length * 2; men.forEach((m, j) => { for (let i = 0; i < 2; i++) {
      W.copy(m.foot[i].position); const h = W.y; m.root.localToWorld(W); const k = Math.max(0, 1 - Math.max(0, h) / .16), v = Math.hypot(m.s.vx, m.s.vz), a = v > .6 ? -Math.atan2(m.s.vz * (m.root.rotation.y ? -1 : 1), m.s.vx * (m.root.rotation.y ? -1 : 1)) : Math.PI / 2;
      O.position.set(W.x, .005, W.z); O.rotation.set(0, a, 0); O.scale.set(.46 * k, 1, .3 * k); O.updateMatrix(); this.near.setMatrixAt(j * 2 + i, O.matrix);
      const on = m.lock[i].on ? 1 : 0; if (on && !this.dn[j][i] && live && !m.slide && v > 1.6 && this.surf === 'clay' && dt < .2) this.#put(this.mi++ % NM, W.x, W.z, a, .27, .085); this.dn[j][i] = on;
    } }); this.near.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < ND; i++) { const v = i * 5, p = i * 3; if (!V[v + 4]) continue; V[v + 3] += dt; const u = V[v + 3] / V[v + 4]; if (u >= 1) { V[v + 4] = 0; A[i * 2 + 1] = 0; continue; } const f = Math.exp(-dt * 3.2); V[v] *= f; V[v + 1] = V[v + 1] * f - dt * .25; V[v + 2] *= f; P[p] += V[v] * dt; P[p + 1] = Math.max(.02, P[p + 1] + V[v + 1] * dt); P[p + 2] += V[v + 2] * dt; A[i * 2] = .09 + u * .34; A[i * 2 + 1] = this.al * (1 - u) * Math.min(1, u * 9 + .3); }
    const a = this.dustM.geometry.attributes; a.position.needsUpdate = a.aS.needsUpdate = a.aC.needsUpdate = true;
  }
}

// Ball kids: photographs of two children (assets/kids.webp, made by tools/kids.mjs), standing, crouching, running, picking up.
let kidsT = null; export const loadKids = async () => { kidsT = await new T.TextureLoader().loadAsync('assets/kids.webp'); kidsT.colorSpace = T.SRGBColorSpace; kidsT.anisotropy = 4; };
const HOMES = [[-7.1, .5, 1], [6.55, -1.5, 1], [-6.4, -17.5, 0], [6.4, -17.5, 0], [-8.7, 17.3, 0], [8.7, 17.3, 0]], RUN = 5.4, CYCLE = 1.9; // x, z, crouching
class Kids {
  constructor(parent) {
    const n = this.n = HOMES.length, G = new T.InstancedBufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); G.setIndex([0, 1, 2, 0, 2, 3]); G.instanceCount = n;
    this.iP = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.iC = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2); G.setAttribute('iP', this.iP); G.setAttribute('iC', this.iC);
    this.u = { map: { value: kidsT }, uL: { value: new T.Color('#fff') } };
    this.mesh = new T.Mesh(G, new T.ShaderMaterial({ uniforms: this.u, side: T.DoubleSide,
      vertexShader: 'attribute vec4 iP;attribute vec2 iC;varying vec2 vU;void main(){vec2 D=normalize(cameraPosition.xz-iP.xz),R=vec2(D.y,-D.x);vec3 p=iP.xyz;p.xz+=R*position.x*1.5;p.y+=position.y*1.5-.03;vec2 q=mix(vec2(.01),vec2(.99),vec2(iP.w*position.x+.5,position.y));vU=vec2((iC.x+q.x)/10.,1.-(iC.y+1.-q.y)/11.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: 'uniform sampler2D map;uniform vec3 uL;varying vec2 vU;void main(){vec4 t=texture2D(map,vU);if(t.a<.45)discard;gl_FragColor=vec4(t.rgb*uL,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    this.sh = new T.InstancedMesh(new T.CircleGeometry(.26, 18).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .26, depthWrite: false }), n);
    this.mesh.frustumCulled = this.sh.frustumCulled = false; this.sh.renderOrder = 2; parent.add(this.mesh, this.sh); this.reset(true);
  }
  set visible(v) { this.on = this.mesh.visible = this.sh.visible = v; }
  /** A new point (all = everyone back in place at once). */
  reset(all) { this.sent = this.taken = false; if (all) this.k = HOMES.map(([x, z, c]) => ({ x, z, f: Math.atan2(-x, -(z || .1)), st: 0, ph: 0, c, t: 0, way: [] })); else for (const q of this.k) if (q.st === 1 || q.st === 2) this.#home(q); }
  #home(q) { const h = HOMES[this.k.indexOf(q)]; q.st = 3; q.way = h[2] ? [[Math.sign(h[0]) * 6.95, Math.sign(q.z) * .55], [h[0], h[1]]] : [[h[0], h[1]]]; if (h[2] && Math.abs(q.x) > 6.5) q.way.shift(); }
  /** over = seconds since the end of the point, or -1 during it; ball = { x, y, z, vx, vz } */
  step(dt, over, ball, cam) {
    if (!this.on) return;
    if (over > .5 && !this.sent && ball.y < .5 && Math.hypot(ball.vx, ball.vz) < 5) { // the nearest one goes, and never through the net
      let best = null, bd = 11; this.k.forEach((q, i) => { if (q.st || !HOMES[i][2] && HOMES[i][1] * ball.z < 0) return; const d = Math.hypot(q.x - ball.x, q.z - ball.z); if (d < bd) { bd = d; best = q; } });
      this.sent = true; if (best) { best.st = 1; best.way = best.c && best.z * ball.z < 0 ? [[Math.sign(best.x) * 6.95, Math.sign(ball.z) * .55]] : []; }
    }
    this.k.forEach((q, i) => {
      if (q.st === 1 || q.st === 3) {
        const to = q.way[0] || [ball.x, ball.z], dx = to[0] - q.x, dz = to[1] - q.z, d = Math.hypot(dx, dz), v = Math.min(RUN, d / dt); if (d > .02) { const w = Math.atan2(dx, dz); q.f += Math.atan2(Math.sin(w - q.f), Math.cos(w - q.f)) * Math.min(1, dt * 12); q.x += dx / d * v * dt; q.z += dz / d * v * dt; q.ph += v * dt / CYCLE; }
        if (d < (q.way.length ? .12 : .4)) { if (q.way.length) q.way.shift(); if (q.st === 1 && !q.way.length && d < .4 && Math.hypot(ball.x - q.x, ball.z - q.z) < .5) { q.st = 2; q.t = 0; } else if (q.st === 3 && !q.way.length) q.st = 0; }
      } else if (q.st === 2) { q.t += dt; if (q.t > .16) this.taken = true; if (q.t > .36) this.#home(q); }
      else { const w = Math.atan2(-q.x, Math.max(-9, Math.min(9, ball.z)) - q.z), e = Math.atan2(Math.sin(w - q.f), Math.cos(w - q.f)); q.f += e * Math.min(1, dt * 4); }
      const fx = Math.sin(q.f), fz = Math.cos(q.f), cx = cam.x - q.x, cz = cam.z - q.z, an = Math.atan2(-cx * fz + cz * fx, cx * fx + cz * fz), v = Math.min(4, Math.round(Math.abs(an) / (Math.PI / 4))), row = q.st === 2 ? 10 : q.st ? 2 + (Math.floor(q.ph * 8) % 8 + 8) % 8 : q.c ? 1 : 0;
      this.iP.setXYZW(i, q.x, 0, q.z, an < 0 ? -1 : 1); this.iC.setXY(i, (i % 3 === 1 || i === 3 ? 5 : 0) + v, row); O.position.set(q.x, .008, q.z); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); this.sh.setMatrixAt(i, O.matrix);
    });
    this.iP.needsUpdate = this.iC.needsUpdate = this.sh.instanceMatrix.needsUpdate = true;
  }
}
