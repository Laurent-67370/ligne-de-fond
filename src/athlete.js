// A tennis player: the bones of a realistic body (body.js) are solved every frame from a few targets
// (feet, hands, racquet, torso twist), so any stroke can meet the ball exactly.
import * as T from '../vendor/three.module.min.js';
import { makeBody, frame, B } from './body.js';
import { pose, pick, AT, SIZE, REST } from './strokes.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const UP = V(0, 1, 0), clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);

export class Athlete {
  constructor(d) {
    this.d = d; const g = this.root = new T.Group(), r_ = this.rig = makeBody(d, g); this.tail = r_.tail; this.foot = [{ position: V() }, { position: V() }]; this.mats = [];
    const m = (c, r = .75) => { const o = new T.MeshStandardMaterial({ color: c, roughness: r }); this.mats.push(o); return o; }, dark = m('#17181c', .4);
    const add = (geo, mat, parent = g) => { const o = new T.Mesh(geo, mat); o.castShadow = true; parent.add(o); return o; };
    // Racquet, handle at the origin, pointing +Y, face normal Z
    const r = this.racket = new T.Group(); g.add(r);
    const fr = m(d.rac || (d.top === '#ffffff' || d.top === '#f5f1e6' ? '#1c2c4c' : d.top), .3); fr.metalness = .3;
    add(new T.CylinderGeometry(.0155, .017, .2, 8), dark, r).position.y = .04;
    const hoop = add(new T.TorusGeometry(.128, .0105, 8, 30), fr, r); hoop.scale.set(.98, 1.27, 1); hoop.position.y = .485;
    for (const s of [-1, 1]) { const a = add(new T.CylinderGeometry(.008, .009, .235, 6), fr, r); a.position.set(s * .036, .24, 0); a.rotation.z = -s * .33; }
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.strokeStyle = 'rgba(250,250,240,.95)'; x.lineWidth = 1.6;
    for (let i = 4; i < 128; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); }
    const st = new T.Mesh(new T.CircleGeometry(.127, 24), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, side: T.DoubleSide, opacity: .7, depthWrite: false }));
    st.scale.set(.98, 1.27, 1); st.position.y = .485; r.add(st);
    // Smoothed state
    this.g = d.g || {}; this.time = d.id.length * 7; this.tired = 0; this.bp = 0; this.sway = 0; this.grin = 0;
    this.v = Float32Array.from(REST); this.to = new Float32Array(SIZE); this.off = new Float32Array(SIZE); this.act = ''; this.u0 = 0; this.step = [V(), V()];
    this.s = { R: V(), D: V(), L: V(), N: V(), hip: 0, run: 0, look: V(0, 1, -10), vx: 0, vz: 0, ph: 0, cyc: 0 };
    this.a = V(); this.b = V(); this.m4 = new T.Matrix4(); this.q = new T.Quaternion();
    const hs = r_.hs; g.scale.setScalar(hs); this.hs = hs;
  }

  /** Fills this.v with the pose of the moment. A stroke is followed exactly; whatever gap there was when it began fades out before contact. */
  #pose(p, dt, snap) {
    const v = this.v, to = this.to, sw = p.s && p.s.u < .6 ? p.s : null, g = this.g; let act = '', u;
    if (sw) { act = pick(sw.k, sw.ty, sw.v, g); u = sw.u; pose(act, u, [sw.x / this.hs, sw.y / this.hs, sw.z / this.hs], to, g, sw.pw); }
    else if (p.toss > -2) { u = Math.max(p.toss, 0) - .98; const n = pick('serve', 0, 0, g); if (p.toss >= 0) act = n; pose(n, u, null, to, g); }
    else if (p.prep > 0) pose(pick(p.h === 2 ? 'smash' : p.h < 0 ? 'bh' : 'fh', p.ty, Math.abs(p.z) < 6, g), -.6 + .4 * p.prep, null, to, g);
    else {
      to.set(REST); const put = (c, a) => to.set(a, AT[c]);
      if (p.mood === 2) { put('R', [.17, 1.84, -.2]); put('D', [0, 1, 0]); put('N', [0, 0, -1]); put('L', [-.17, 1.84, -.2]); put('two', [0]); put('c', [.0]); put('l', [-.05]); } // the cup, over the head
      else if (p.mood > 0) { put('R', [.27, .84, -.22]); put('D', [.1, -.2, -.95]); put('N', [-1, 0, 0]); put('L', [-.27, 1.3, -.34]); put('two', [0]); put('c', [.03]); put('l', [.04]); } // the fist comes up
      else if (p.mood < 0) { put('R', [.27, .76, -.1]); put('D', [.12, -.8, -.55]); put('N', [-1, 0, 0]); put('L', [-.27, .78, -.06]); put('two', [0]); put('c', [.02]); put('l', [.3]); }
    }
    to[AT.c] += (g.crouch || 0) * (sw ? .4 : 1) * (p.mood ? 0 : 1);
    if (snap || act !== this.act || act && u < this.u) { this.u0 = u; for (let i = 0; i < SIZE; i++) this.off[i] = snap ? 0 : v[i] - to[i]; }
    this.act = act; this.u = u;
    if (act) { const span = this.u0 < 0 ? Math.min(.17, -this.u0 * .85) : .15, k = 1 - ease(clamp((u - this.u0) / Math.max(span, .01), 0, 1)); for (let i = 0; i < SIZE; i++) v[i] = to[i] + this.off[i] * k; }
    else { const k = snap ? 1 : 1 - Math.exp(-dt * (p.mood ? 6 : 13)); for (let i = 0; i < SIZE; i++) v[i] += (to[i] - v[i]) * k; }
    const S = this.s; for (const c of ['R', 'D', 'N', 'L']) S[c].fromArray(v, AT[c]); for (const c of ['w', 'c', 'l', 'b', 'h', 'two']) S[c] = v[AT[c]];
    if (sw && act[0] === 's') S.h *= 1 + clamp(sw.y / this.hs - (act !== 'smash' ? 2.79 : 2.59), 0, .45) * (act !== 'smash' ? 3.6 : 7.6); // leap as high as the ball asks
    S.hw = v[AT.hip]; S.mx = v[AT.m]; S.mz = v[AT.m + 1];
  }

  update(p, side, ball, dt) {
    const S = this.s, g = this.root, r = this.rig, bn = r.bones, snap = dt > .2; this.#pose(p, dt, snap);
    const ks = snap ? 1 : 1 - Math.exp(-dt * 11);
    g.position.set(p.x, 0, p.z); g.rotation.y = side > 0 ? 0 : Math.PI;
    // Local velocity, gait
    // Smoothed, so a change of direction passes through a standstill instead of flipping the feet.
    const kv = snap ? 1 : 1 - Math.exp(-dt * 16); S.vx += (p.vx * side - S.vx) * kv; S.vz += (p.vz * side - S.vz) * kv;
    const vx = S.vx, vz = S.vz, v = Math.hypot(vx, vz), run = clamp(v / 4.5, 0, 1); S.run += (run - S.run) * ks;
    const dirx = v > .1 ? vx / v : 0, dirz = v > .1 ? vz / v : -1;
    // Slow: side-steps facing the net. Fast: the hips turn and the legs run.
    const turn = ease(clamp((v - 1.9) / 1.3, 0, 1)), wantHip = turn * (clamp(Math.atan2(dirx, -dirz), -1.4, 1.4) * (dirz > .8 ? .25 : 1));
    let dh = wantHip - S.hip; S.hip += dh * ks;
    const still = 1 - turn, hip = S.hip + S.hw * mix(.45, 1, still); // the stroke turns the pelvis on top of the run
    const lat = Math.abs(dirx * Math.cos(S.hip) + dirz * Math.sin(S.hip)); // 1 = pure side-step, 0 = straight run
    // The stride phase is accumulated: its rate may change, its value never jumps.
    const stride = mix(clamp(.62 + v * .38, .7, 2.35), clamp(.45 + v * .22, .5, 1.05), lat), ds = p.ph - S.ph; S.ph = p.ph;
    if (Math.abs(ds) < .6) S.cyc += clamp(ds / this.hs / stride, -3.1 * dt, 3.1 * dt) * 2 * Math.PI;
    const cyc = S.cyc, hop = (p.split > 0 && p.split < .3 && v < 2 && !p.s) ? Math.sin(p.split / .3 * Math.PI) * .07 : 0;
    // Life: breathing that quickens with the effort, weight moving from foot to foot while waiting
    this.time += dt < .2 ? dt : 0; this.tired += ((p.s ? 1 : run * .9) - this.tired) * (1 - Math.exp(-dt * (p.s || run > this.tired ? .5 : .09)));
    this.bp += dt * (1.5 + this.tired * 3.6); const breath = Math.sin(this.bp), deep = .5 + this.tired * 1.1;
    const idle = v < .5 && p.prep < .1 && !p.s && p.toss === -2 && !p.mood ? 1 : 0; this.sway += (idle * (this.g.sway || 1) - this.sway) * ks; const wt = Math.sin(this.time * (2.1 + (this.g.sway || 1) * .9)), sway = this.sway;
    const crouch = Math.max(S.c - S.h * .6, -.02) + S.run * .03, P = V(S.mx * still + wt * .022 * sway, r.hipY - .03 - crouch + S.h + hop + Math.abs(Math.sin(cyc)) * .045 * S.run * (1 - lat * .6) + breath * .003 + Math.abs(wt) * .012 * sway, S.mz * mix(.4, 1, still));
    const swingW = Math.sin(cyc) * .16 * S.run, tw = S.w + swingW * .6 + (p.prep < .2 && !p.s ? S.hip * .55 : S.hip * .1);
    const lean = S.l + S.run * .1 - breath * deep * .012, spine = V(S.b + Math.sin(S.hip * .6) * S.run * .12 + dirx * S.run * .1, 1, -lean * .75 + dirz * S.run * .06).normalize();
    const rt = (a, o = V()) => o.set(Math.cos(a), 0, Math.sin(a)); // the body's right once twisted by a
    const hr = rt(S.hip), hj = rt(hip);
    // Legs
    const stance = .19 + S.c * .75 + (1 - S.run) * .03, amp = clamp(v / .7, 0, 1), st = stride / 4 * amp, base = mix(mix(stance, .085, S.run), Math.max(stance, stride / 4 + .07), lat * amp);
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, ph = cyc + (i ? Math.PI : 0), u = ((ph / Math.PI) % 2 + 2) % 2; // 0..1 the foot swings, 1..2 it is planted
      const lift = u < 1 ? Math.sin(u * Math.PI) * mix(.05 + .2 * S.run, .06, lat) * amp : 0, along = u < 1 ? -Math.cos(u * Math.PI) * st : st * (3 - 2 * u);
      const F = V(hr.x * s * base + dirx * along, .0 + lift + (S.h > .02 ? S.h * .8 : 0) + hop, hr.z * s * base + dirz * along + (i ? -.06 : .06) * (1 - S.run));
      // The stance changes with a real step: the foot lifts while it travels
      const so = AT[i ? 'fl' : 'fr'], w = this.v, sf = this.step[i], gx = w[so] * still, gz = w[so + 2] * still, ks_ = snap ? 1 : 1 - Math.exp(-dt * 13), ex = (gx - sf.x), ez = (gz - sf.z); sf.x += ex * ks_; sf.z += ez * ks_;
      F.x += sf.x; F.z += sf.z; F.y += (w[so + 1] + clamp(Math.hypot(ex, ez) - .03, 0, .12) * .5) * still;
      const heel = (w[AT[i ? 'hl' : 'hr']] + Math.max(0, wt * -s) * .28 * sway) * still * .85;
      const H = P.clone().addScaledVector(hj, s * r.hip);
      const fy = S.hip + S.hw * still * .55, A = V(F.x + Math.sin(fy) * .12 * (1 - Math.cos(heel)), F.y + r.ank + Math.sin(heel) * .13, F.z - Math.cos(fy) * .12 * (1 - Math.cos(heel))), kd = S.hip + S.hw * still * .7, pole = V(Math.sin(kd) + s * .18, 0, -Math.cos(kd));
      const kn = this.#ik(H, A, r.th, r.shn, pole), ft = bn[B.ftR + i];
      this.#set(B.thR + i, H, kn, pole); this.#set(B.shR + i, kn, A, pole);
      ft.position.copy(A); this.foot[i].position.copy(A).y -= r.ank; ft.rotation.set(lift > .02 ? -lift * 2.2 * (dirz < 0 ? 1 : .4) - heel : -heel, -S.hip * .85 - S.hw * still * .55 - s * .22 * (1 - S.run), 0, 'YXZ');
    }
    // Spine: each level leans and turns a little more than the one below
    const lx = spine.x / spine.y, lz = spine.z / spine.y, lvl = (b, at, k, a) => { const o = bn[b]; o.position.copy(at); frame(o.quaternion, V(), V(lx * k, 1, lz * k), V(Math.sin(a), 0, -Math.cos(a))); return o; };
    const on = (o, off) => off.clone().applyQuaternion(o.quaternion).add(o.position);
    const pe = lvl(B.pelvis, P, .45, hip), be = lvl(B.belly, on(pe, r.toBelly), .95, mix(hip, tw, .5)), ch = lvl(B.chest, on(be, r.toChest), 1.25, tw), nk = on(ch, r.toNeck);
    // Arms
    const free = S.run * clamp(1 - p.prep * 2, 0, 1) * (p.s ? 0 : 1), D = S.D.clone().normalize();
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, two = i ? clamp(S.two, 0, 1) * (1 - free) : 1, tgt = i === 0 ? S.R.clone() : S.L.clone();
      if (i === 0) { tgt.x += Math.sin(cyc) * dirx * .1 * free; tgt.z -= Math.sin(cyc) * .16 * free; tgt.x += .12 * free; }
      else { tgt.lerp(S.R.clone().addScaledVector(D, .1), two); tgt.z += Math.sin(cyc) * .24 * free; tgt.x -= .14 * free; tgt.y -= .05 * free; }
      // The shoulder follows the hand, up and forward
      const Cl = on(ch, r.toClav[i]), Sh = on(ch, r.toSh[i]), cl = Cl.distanceTo(Sh), to = tgt.clone().sub(Sh);
      Sh.y += clamp(to.y / .5, 0, 1) * .055 + breath * deep * .006; Sh.addScaledVector(to.setY(0), .05 * clamp((to.length() - .2) * 3, 0, 1)); Sh.sub(Cl).setLength(cl).add(Cl);
      const pole = V(s * .55, -1, .35), g_ = i ? V(.35, .75, -.55).lerp(D, two).normalize() : D, q = this.q, W = tgt.clone();
      let el; for (let n = 0; n < 3; n++) { // the wrist goes where the grip meets the handle
        el = this.#ik(Sh, W, r.up, r.fo, pole); const f = W.clone().sub(el).normalize(), a = f.dot(g_), h = f.clone().addScaledVector(g_, -a), l = Math.max(h.length(), .05);
        h.normalize().addScaledVector(g_, clamp(a / l, -.35, .9)); frame(q, V(), h, g_); const off = r.grip[i].clone().applyQuaternion(q); W.copy(tgt).sub(off);
      }
      const want = W.clone(); el = this.#ik(Sh, W, r.up, r.fo, pole); if (i === 0) { this.slip = want.distanceTo(W); tgt.add(W).sub(want); }
      const po = el.clone().sub(Sh), ax = W.clone().sub(Sh).normalize(); po.addScaledVector(ax, -po.dot(ax)); if (po.lengthSq() < 1e-6) po.copy(pole);
      this.#set(B.clavR + i, Cl, Sh, UP); this.#set(B.upR + i, Sh, el, po); this.#set(B.foR + i, el, W, po);
      const fo = bn[B.foR + i], wr = bn[B.wrR + i], ha = bn[B.haR + i]; ha.position.copy(W); ha.quaternion.copy(q); wr.position.copy(el);
      const hq = q.clone().multiply(r.twist[i]); wr.quaternion.copy(fo.quaternion).slerp(hq, .55); // the forearm turns with the hand, without bending
      frame(wr.quaternion, el, W, V(0, 0, -1).applyQuaternion(wr.quaternion));
      if (i === 0) this.#racket(tgt, p);
    }
    // Head looks at the ball
    const nb = bn[B.neck], hd = bn[B.head]; nb.position.copy(nk);
    // The eyes stay on the contact point for an instant after the ball has gone
    const hold = p.s && p.s.u > -.05 && p.s.u < .15; if (hold) S.look.lerp(this.a.set(p.s.x, p.s.y, Math.min(p.s.z, -.3)), snap ? 1 : 1 - Math.exp(-dt * 30));
    else if (ball) { const lx = (ball[0] - p.x) * side, lz = (ball[2] - p.z) * side, tg = this.a.set(lx, ball[1], lz); if (lz > -.3) tg.z = -.3 - Math.abs(lx) * .3; S.look.lerp(tg, snap ? 1 : 1 - Math.exp(-dt * 9)); }
    const lk = S.look.clone().sub(nk); lk.y -= r.toHead.y + r.eye; const yaw = clamp(Math.atan2(-lk.x, -lk.z), -1.25, 1.25), pit = clamp(Math.atan2(lk.y, Math.hypot(lk.x, lk.z)), -.6, .75) - (S.low = (S.low || 0) + ((p.mood < 0 ? .4 : 0) - (S.low || 0)) * (1 - Math.exp(-dt * 3)));
    this.#face(p, dt);
    hd.rotation.set(pit, yaw, 0, 'YXZ'); nb.quaternion.copy(ch.quaternion).slerp(hd.quaternion, .45); hd.position.copy(on(nb, r.toHead));
    if (this.tail) this.tail.rotation.set(Math.PI - .55 - S.run * .6 + Math.sin(cyc * 2) * .12 * S.run, 0, Math.sin(cyc) * .25 * S.run);
  }
  #face(p, dt) {
    const f = this.rig.face, u = p.s ? p.s.u : 9, hard = p.s ? (p.s.k === 'serve' || p.s.k === 'smash' ? 1 : .35 + .65 * (p.s.pw ?? .5)) : 0;
    const eff = hard * ease(clamp((u + .16) / .13, 0, 1)) * ease(clamp((.34 - u) / .26, 0, 1)), puff = this.tired * .16 * (.5 + .5 * Math.sin(this.bp));
    f[0] = Math.max(eff, puff, p.prep * .18); const k = this.time % 3.7; f[1] = eff > .3 ? 0 : k < .13 ? Math.sin(k / .13 * Math.PI) : 0; this.grin += ((p.mood > 0 ? .85 : 0) - this.grin) * (1 - Math.exp(-dt * 4)); f[2] = this.grin * (1 - eff);
  }
  #racket(h, p) {
    const y = this.a.copy(this.s.D).normalize(), r = this.racket;
    const n = this.b.copy(this.s.N); if (Math.abs(y.dot(n)) > .98 * n.length()) n.x += .3;
    const x = V().crossVectors(y, n).normalize(), z = V().crossVectors(x, y);
    r.position.copy(h); r.quaternion.setFromRotationMatrix(this.m4.makeBasis(x, y, z));
  }
  #ik(a, b, l1, l2, pole) {
    const d = b.clone().sub(a); let L = d.length(); const max = (l1 + l2) * .998; if (L > max) { d.multiplyScalar(max / L); L = max; b.copy(a).add(d); }
    d.normalize(); const c = (l1 * l1 + L * L - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - c * c));
    const o = pole.clone().addScaledVector(d, -pole.dot(d)); if (o.lengthSq() < 1e-6) o.set(0, 0, -1); o.normalize();
    return a.clone().addScaledVector(d, c).addScaledVector(o, h);
  }
  #set(b, a, to, fwd) { const o = this.rig.bones[b]; o.position.copy(a); frame(o.quaternion, a, to, fwd); }
  dispose() { this.rig.dispose(); this.racket.traverse(o => o.geometry?.dispose()); this.mats.forEach(m => m.dispose()); }
}
