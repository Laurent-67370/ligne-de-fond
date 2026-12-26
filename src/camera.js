// Fine settings of the match cameras, and the free camera of the replay. Plain numbers only: main.js gives and takes the vectors.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, RAD = Math.PI / 180;
// key, name, lowest, highest, step, neutral, unit
export const TUNE = [['h', 'Hauteur', 40, 200, 5, 100, ' %'], ['d', 'Distance', 60, 160, 5, 100, ' %'], ['a', 'Angle', -40, 40, 1, 0, '°'], ['z', 'Zoom', 70, 180, 5, 100, ' %'], ['f', 'Suivi', 0, 130, 5, 100, ' %']];
/** The saved settings of one camera, always complete and within bounds. */
export function tuneOf(all, kind) { const o = all?.[kind] || {}, r = {}; for (const [k, , lo, hi, , n] of TUNE) r[k] = Number.isFinite(o[k]) ? clamp(o[k], lo, hi) : n; r.on = TUNE.some(([k, , , , , n]) => r[k] !== n); return r; }
/** Moves a preset (position wp, target wt) by its settings: height, distance to the player, then a turn around a point in front of them. */
export function place(kind, t, p, wp, wt) {
  if (kind) { const ref = kind > 3 ? 12 : p.z; wp.y *= t.h / 100; wp.z += (wp.z - ref) * (t.d / 100 - 1); }
  if (!t.a) return; const s = Math.sin(t.a * RAD), c = Math.cos(t.a * RAD), z0 = p.z - 7, x0 = wt.x;
  for (const v of [wp, wt]) { const x = v.x - x0, z = v.z - z0; v.x = x0 + x * c + z * s; v.z = z0 + z * c - x * s; }
}
/** Whatever the settings, the player stays in the picture: turns the camera just enough. fov is the final one, in degrees. */
export function keep(kind, p, wp, wt, fov, asp) {
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); let dx = wt.x - wp.x, dy = wt.y - wp.y, dz = wt.z - wp.z, yaw = Math.atan2(dx, -dz), pit = Math.atan2(dy, Math.hypot(dx, dz));
  const v = fov * RAD / 2, hz = Math.atan(Math.tan(v) * asp) * .86, px = p.x - wp.x, pz = p.z - wp.z, far = Math.hypot(px, pz), ay = wrap(Math.atan2(px, -pz) - yaw); if (Math.abs(ay) > hz) yaw += ay - Math.sign(ay) * hz;
  // Height on the screen, -1 to 1, of a point of the player; measured along the view, not along the ground.
  const fwd = Math.cos(wrap(Math.atan2(px, -pz) - yaw)) * far, at = y => { const q = Math.atan2(y - wp.y, fwd) - pit; return Math.tan(clamp(q, -1.5, 1.5)); }, lim = Math.tan(v) * .95;
  for (const [y, sg] of [[1.9, 1], [kind === 3 ? 1 : 0, -1]]) { const q = at(y) * sg; if (q > lim) pit += sg * (Math.atan(q) - Math.atan(lim)); }
  const L = 20; wt.x = wp.x + Math.sin(yaw) * Math.cos(pit) * L; wt.y = wp.y + Math.sin(pit) * L; wt.z = wp.z - Math.cos(yaw) * Math.cos(pit) * L;
}
/** Where drawing starts, so that no stand or tree hides the court: just before its nearest corner. */
export function nearest(c, t) {
  const x = t.x - c.x, y = t.y - c.y, z = t.z - c.z, l = Math.hypot(x, y, z) || 1; let m = 1e9; for (const sx of [-7, 7]) for (const sz of [-17, 17]) for (const h of [0, 2.2]) m = Math.min(m, ((sx - c.x) * x + (h - c.y) * y + (sz - c.z) * z) / l); return Math.max(.05, m - .4);
}
/** Stick directions as seen on the screen when the camera is turned. */
export function steer(x, y, deg) { if (!deg) return [x, y]; const s = Math.sin(deg * RAD), c = Math.cos(deg * RAD); return [x * c - y * s, y * c + x * s]; }

// ---- free camera: turns around a target (a fixed point of the court, the ball, a player)
export const FOCUS = ['Court', 'Balle', 'Vous', 'Adversaire'];
const spot = (f, s) => f.foc === 1 ? s.b : f.foc ? [s.p[f.foc - 2].x, 1.05, s.p[f.foc - 2].z] : [f.ox, f.oy, f.oz];
export const target = (f, s) => { const q = spot(f, s); return [q[0] + f.x, Math.max(.05, q[1] + f.y), q[2] + f.z]; };
/** Starts from the current view, so that nothing jumps. */
export function free(c, t, fov, foc, s) {
  const f = { foc, fov, x: 0, y: 0, z: 0, ox: 0, oy: 1, oz: 0 }; if (!foc) { const dy = t.y - c.y, k = dy < -.01 ? (1 - c.y) / dy : 1; f.ox = clamp(c.x + (t.x - c.x) * k, -9, 9); f.oz = clamp(c.z + (t.z - c.z) * k, -15, 15); }
  const q = target(f, s), dx = c.x - q[0], dy = c.y - q[1], dz = c.z - q[2]; f.dist = clamp(Math.hypot(dx, dy, dz), 1.2, 34); f.yaw = Math.atan2(dx, dz); f.pit = Math.asin(clamp(dy / (f.dist || 1), -.2, 1)); return bound(f);
}
function bound(f) { f.pit = clamp(f.pit, -.12, 1.54); f.dist = clamp(f.dist, 1.2, 34); f.x = clamp(f.x, -12, 12); f.z = clamp(f.z, -22, 22); f.y = clamp(f.y, -1, 6); return f; }
export const turn = (f, dx, dy) => { f.yaw -= dx; f.pit += dy; return bound(f); };
export const dolly = (f, k) => { f.dist *= k; return bound(f); };
/** Slides the target under the fingers: dx, dy in screen heights. */
export function pan(f, dx, dy) { const k = 2 * f.dist * Math.tan(f.fov * RAD / 2), s = Math.sin(f.yaw), c = Math.cos(f.yaw), up = Math.sin(Math.max(f.pit, 0)); f.x -= (dx * c + dy * s * up) * k; f.z -= (-dx * s + dy * c * up) * k; f.y += dy * k * (1 - up); return bound(f); }
/** Changes what the camera turns around; the angle and the distance stay. */
export function aimAt(f, foc, s) { if (!foc) { const q = target(f, s); [f.ox, f.oy, f.oz] = [q[0], 1, q[2]]; } f.foc = foc; f.x = f.y = f.z = 0; return f; }
export function eye(f, s, wp, wt) { const q = target(f, s), c = Math.cos(f.pit); wt.set(...q); wp.set(q[0] + Math.sin(f.yaw) * c * f.dist, Math.max(.22, q[1] + Math.sin(f.pit) * f.dist), q[2] + Math.cos(f.yaw) * c * f.dist); }
