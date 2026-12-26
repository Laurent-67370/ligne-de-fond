# Turns clips into one average stride per gait, in the frame of travel: x to the right of travel, z along it, lengths in legs, along in strides.
import numpy as np; from bvh import load, body, smooth
N = 32
def cycles(path, a, b, d):
    """Strides between frames a and b, for a travel d = (forward, right) in the body frame. Each: dict of N samples from one right toe-off to the next."""
    P, R = load(path); f, r, vf, vr, leg = body(P); g = min(np.percentile(P[s + 'ToeBase'][:, 1], 2) for s in ('Left', 'Right')); hip = (P['RightUpLeg'] + P['LeftUpLeg']) / 2; b = min(b, len(hip) - 1)
    T = smooth(hip, 41)[a:b]; way = np.gradient(T, axis=0); way[:, 1] = 0; way = smooth(way, 81); way /= np.linalg.norm(way, axis=1)[:, None]; side = np.stack([-way[:, 2], 0 * way[:, 0], way[:, 0]], -1)
    dot = lambda x, y: np.sum(x * y, 1); H = hip[a:b]; mean = smooth(H, 61); out = {}
    for s in ('Right', 'Left'):
        A = P[s + 'Foot'][a:b]; t = P[s + 'ToeBase'][a:b]; k = s[0]; out[k + 'z'] = dot(A - mean, way); out[k + 'b'] = dot(t - mean, way); out[k + 'x'] = dot(A - mean, side) / leg; out[k + 'y'] = (A[:, 1] - g) / leg; v = t - A; out[k + 'p'] = np.arctan2(-v[:, 1], np.hypot(v[:, 0], v[:, 2])); out[k + 't'] = (t[:, 1] - g) / leg
        ch = (P['RightArm'] + P['LeftArm'])[a:b] / 2; h = P[s + 'Hand'][a:b] - ch; out[k + 'hz'] = dot(h, f[a:b]) / leg; out[k + 'hx'] = dot(h, r[a:b]) / leg; out[k + 'hy'] = h[:, 1] / leg
    yaw = lambda q: np.unwrap(np.arctan2(dot(q, way), dot(q, side))); hp, sh = (P['RightUpLeg'] - P['LeftUpLeg'])[a:b], (P['RightArm'] - P['LeftArm'])[a:b]
    out['hip'] = yaw(hp); out['sho'] = yaw(sh); out['roll'] = np.arctan2(hp[:, 1], np.hypot(hp[:, 0], hp[:, 2])); out['h'] = (H[:, 1] - g) / leg; up = P['Neck'][a:b] - H; out['lz'] = dot(up, way) / up[:, 1]; out['lx'] = dot(up, side) / up[:, 1]
    out['bz'] = dot(H - mean, way) / leg; z = smooth(out['Rz'], 9); cut = [i for i in range(6, len(z) - 6) if z[i] == z[i - 6:i + 7].min() and z[i] < z.mean()]; res = []
    for p, q in zip(cut, cut[1:]):
        if not 60 < q - p < 130: continue
        S_ = np.linalg.norm((T[q] - T[p])[[0, 2]]); i = np.linspace(p, q, N, endpoint=False); c = {k: np.interp(i, np.arange(len(v)), v) for k, v in out.items()}
        for k in ('Rz', 'Lz', 'Rb', 'Lb'): c[k] = c[k] / S_
        c['stride'] = S_ / leg; c['v'] = S_ / (q - p) * 120; c['T'] = (q - p) / 120; c['leg'] = leg; res.append(c)
    return res
def mean(cs): return {k: np.mean([c[k] for c in cs], 0) for k in cs[0]}
