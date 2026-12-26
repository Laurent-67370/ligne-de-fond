# Builds src/gait.js: measured strides (CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu). usage: python export.py <cmu-mocap/data>
import sys, os, json, numpy as np; from cycles import *; from cycles import N
D = sys.argv[1] + '/'; run = [('009/09_0%d' % i, 10, 125) for i in (1, 2, 3, 4, 5, 7, 8, 9)] + [('016/16_45', 10, 125), ('016/16_46', 10, 125)] + [('035/35_%d' % i, 14, 150) for i in (19, 20, 21, 22, 23, 25)]
def get(L): return mean([c for f, a, b in L for c in cycles(D + f + '.bvh', a, b, None)])
roll = lambda a, k: np.roll(a, -k)
def low(a, n=5): # keeps the shape, drops the jitter
    F = np.fft.rfft(a); F[n + 1:] = 0; return np.fft.irfft(F, len(a))
def foot(z, t, p, stride):
    """Ball of the foot: where, how high, heel lift. While planted it must go back exactly as fast as the body goes forward."""
    t = np.maximum(low(t, 6) - np.percentile(t, 12), 0); p = low(p, 6); flat = np.median(p[t < .03]); heel = np.maximum(p - flat, -.35); x = z.copy(); on = t < .035
    i0 = int(np.argmin(np.where(on, 0, 1) + 0)); run_ = [i for i in range(N) if on[i] and not on[i - 1]]; best = max(run_, key=lambda i: next(k for k in range(1, N + 1) if not on[(i + k) % N] or k == N)) if run_ else i0
    n = 1
    while n < N and on[(best + n) % N]: n += 1
    idx = [(best + k) % N for k in range(n)]; mid = np.mean(x[idx]); line = mid - (np.arange(n) - (n - 1) / 2) / N; d0, d1 = line[0] - x[idx[0]], line[-1] - x[idx[-1]]; x[idx] = line; m = N - n
    for k in range(m): u = (k + 1) / (m + 1); u = u * u * (3 - 2 * u); x[(best + n + k) % N] += d1 * (1 - u) + d0 * u
    t[idx] = 0; return x - 0, t, heel, n / N
def gait(m, sym, lead=False):
    sl = m['leg']; fz = {}
    for k in 'RL': fz[k] = foot(m[k + 'b'], m[k + 't'], m[k + 'p'], m['stride'])
    o = {'z': [fz['R'][0], fz['L'][0]], 'y': [fz['R'][1], fz['L'][1]], 'p': [fz['R'][2], fz['L'][2]], 'a': [m['Rhz'] - m['Rhz'].mean(), m['Lhz'] - m['Lhz'].mean()]}
    cen = lambda a: low(a - a.mean(), 4); one = {'h': cen(m['h']), 'yaw': cen(-m['hip']), 'sho': cen(-m['sho']), 'roll': cen(m['roll'])}
    if sym:
        for k, v in o.items(): a = (v[0] + roll(v[1], N // 2)) / 2; o[k] = [a, roll(a, N // 2)]
        one['h'] = (one['h'] + roll(one['h'], N // 2)) / 2
        for k in ('yaw', 'sho', 'roll'): one[k] = (one[k] - roll(one[k], N // 2)) / 2
    if lead: # the same shuffle the other way: the feet swap, everything is mirrored, phase zero stays the right foot's take-off
        o = {k: v[::-1] for k, v in o.items()}; one = {k: (v if k == 'h' else -v) for k, v in one.items()}; y = o['y'][0]; k0 = next(i for i in range(N) if y[i] <= .001 and y[(i + 1) % N] > .001); o = {k: [roll(a, k0) for a in v] for k, v in o.items()}; one = {k: roll(a, k0) for k, a in one.items()}
    o['z'] = [a - a.mean() for a in o['z']]; return {**{k + s: a for k, v in o.items() for s, a in zip('RL', v)}, **one}, [fz[k][3] for k in 'RL'], m
G = {'run': (get(run), True, False), 'left': (get([('006/06_08', 40, 330), ('006/06_09', 30, 290)]), False, False), 'back': (get([('006/06_06', 60, 370), ('006/06_07', 150, 540)]), True, False)}; G['right'] = (G['left'][0], False, True)
out = []
for n in ('run', 'right', 'left', 'back'):
    g, duty, m = gait(*G[n]); print(n, 'appui', ['%.2f' % d for d in duty], 'foulée %.2f m à %.2f m/s' % (m['stride'] * m['leg'], m['v'])); [print('   %-4s' % k, ' '.join('%5.2f' % x for x in a[::2])) for k, a in g.items()]
    out.append(f"  {n}: {{ " + ', '.join(f"{k}: [{','.join(str(int(round(x * 1000))) for x in a)}]" for k, a in g.items()) + ' }')
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/gait.js'), 'w').write("""// Measured strides, made by tools/mocap/export.py. Do not edit by hand.
// The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
// 32 samples from one take-off of the right foot to the next, in thousandths. R right, L left. z: ball of the foot along the travel, in strides; y: its height, in legs; p: heel lift, rad;
// a: hand forward of the chest, in legs; h: height of the hips, in legs; yaw, sho, roll: turn of the hips and shoulders, tilt of the hips, rad.
const G = {
""" + ',\n'.join(out) + """
};
export const GAITS = ['run', 'right', 'left', 'back'], CURVES = Object.keys(G.run); const N = 32, T = GAITS.map(g => CURVES.map(k => Float32Array.from(G[g][k], v => v / 1000)));
/** Blends the gaits by weight at phase c (0..1) into out, one value per curve. */
export function stride(c, w, out) {
  const f = (c - Math.floor(c)) * N, i = Math.floor(f) % N, t = f - Math.floor(f), t2 = t * t, t3 = t2 * t, a = (-t3 + 2 * t2 - t) / 2, b = (3 * t3 - 5 * t2 + 2) / 2, d = (-3 * t3 + 4 * t2 + t) / 2, e = (t3 - t2) / 2, h = (i + 31) % N, j = (i + 1) % N, k = (i + 2) % N;
  for (let q = 0; q < CURVES.length; q++) { let s = 0; for (let g = 0; g < 4; g++) if (w[g]) { const v = T[g][q]; s += w[g] * (v[h] * a + v[i] * b + v[j] * d + v[k] * e); } out[q] = s; }
  return out;
}
""")
