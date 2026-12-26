# Reads a BVH file of the CMU database (Bruce Hahne's conversion) into joint positions, metres, 120 Hz.
import numpy as np
U = .056444  # one unit, in metres
def load(path):
    names, par, off, ch, stack, cur = [], [], [], [], [], -1; L = open(path).read().split('\n'); i = 0; order = []
    while not L[i].startswith('MOTION'):
        t = L[i].split(); i += 1
        if not t: continue
        if t[0] in ('ROOT', 'JOINT'): names.append(t[1]); par.append(cur); off.append([0, 0, 0]); ch.append([]); stack.append(cur); cur = len(names) - 1
        elif t[0] == 'End': names.append(names[cur] + '_end'); par.append(cur); off.append([0, 0, 0]); ch.append([]); stack.append(cur); cur = len(names) - 1
        elif t[0] == 'OFFSET': off[cur] = [float(x) for x in t[1:4]]
        elif t[0] == 'CHANNELS': ch[cur] = t[2:]; order += [(cur, c) for c in t[2:]]
        elif t[0] == '}': cur = stack.pop()
    M = np.array([[float(x) for x in l.split()] for l in L[i + 3:] if l.strip()])[1:]; n = len(M); R = np.zeros((n, len(names), 3, 3)); P = np.zeros((n, len(names), 3)); k = 0
    def rot(ax, a):
        a = np.radians(a); c, s, o, z = np.cos(a), np.sin(a), np.ones_like(a), np.zeros_like(a)
        m = {'X': [o, z, z, z, c, -s, z, s, c], 'Y': [c, z, s, z, o, z, -s, z, c], 'Z': [c, -s, z, s, c, z, z, z, o]}[ax]; return np.stack(m, -1).reshape(-1, 3, 3)
    for j in range(len(names)):
        T = np.tile(np.array(off[j]), (n, 1)); Q = np.tile(np.eye(3), (n, 1, 1))
        for c in ch[j]:
            v = M[:, k]; k += 1
            if c.endswith('position'): T[:, 'XYZ'.index(c[0])] = v
            else: Q = Q @ rot(c[0], v)
        if par[j] < 0: P[:, j] = T; R[:, j] = Q
        else: P[:, j] = P[:, par[j]] + np.einsum('nij,nj->ni', R[:, par[j]], T); R[:, j] = R[:, par[j]] @ Q
    return {a: P[:, i] * U for i, a in enumerate(names)}, {a: R[:, i] for i, a in enumerate(names)}
def smooth(a, w):
    k = np.hanning(w + 2)[1:-1]; k /= k.sum(); p = w // 2; return np.stack([np.convolve(np.pad(c, p, 'edge'), k, 'valid')[:len(c)] for c in a.reshape(len(a), -1).T], -1).reshape(a.shape)
def body(P):
    """Heading (unit, ground), its right, speed along both, leg length."""
    r = P['RightUpLeg'] - P['LeftUpLeg']; r[:, 1] = 0; r = smooth(r, 61); r /= np.linalg.norm(r, axis=1)[:, None]; f = np.stack([r[:, 2], 0 * r[:, 0], -r[:, 0]], -1)
    v = np.gradient(smooth(P['Hips'], 41), axis=0) * 120; leg = np.median(np.linalg.norm(P['RightUpLeg'] - P['RightLeg'], axis=1) + np.linalg.norm(P['RightLeg'] - P['RightFoot'], axis=1))
    if np.median((P['RightToeBase'] - P['RightFoot'] + P['LeftToeBase'] - P['LeftFoot']) @ np.eye(3) * f) and np.sum((P['RightToeBase'] - P['RightFoot']) * f) < 0: f = -f
    return f, r, np.sum(v * f, 1), np.sum(v * r, 1), leg
