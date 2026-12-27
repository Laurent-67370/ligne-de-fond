"""Builds the realistic players of assets/players/ from the MakeHuman base mesh (CC0).
usage: python tools/bodies/build.py <makehuman clone> [player id...]      needs: numpy scipy pillow trimesh embreex rtree, node
With --crowd it builds the spectators instead, into tools/bodies/.crowd/, for tools/crowd.mjs.
Each player: morphed body, posed hands, clothes cut from the body surface, hair, shoes, painted textures."""
import sys, os, json, subprocess, struct
import numpy as np, trimesh
from scipy import sparse
import scipy.sparse.csgraph
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); MH = os.path.join(sys.argv[1], 'makehuman', 'data'); CROWD = '--crowd' in sys.argv; EXTRA = '--extra' in sys.argv; sys.argv = [a for a in sys.argv if a not in ('--crowd', '--extra')]; OUT = os.path.join(ROOT, 'tools', 'bodies', '.crowd') if CROWD else os.path.join(ROOT, 'assets', 'players'); os.makedirs(OUT, exist_ok=True)
PL = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{PLAYERS}} from {json.dumps('file://' + os.path.abspath(os.path.join(ROOT, 'src/data.js')))};console.log(JSON.stringify(PLAYERS))"]))
# Morphology: race mix, muscle and weight (0..1, .5 = average), height, face targets, iris, stubble, hair length
A = lambda **k: k
LOOK = {
 'inara':   A(race=(.65, .35, 0), mus=.72, wei=.34, hgt=.45, iris=(1.5, 1.25, .9), beard=0, hair=.008, brow=.8, face={'head/head-oval': .6, 'nose/nose-scale-vert-decr': .25, 'mouth/mouth-upperlip-volume-incr': .35, 'cheek/*-cheek-bones-incr': .45, 'nose/nose-width2-decr': .3}),
 'osvald':  A(race=(1, 0, 0), mus=.86, wei=.58, hgt=.75, iris=(.55, 1.6, 3.2), beard=.28, hair=.012, brow=.7, face={'head/head-square': .55, 'chin/chin-width-incr': .4, 'nose/nose-hump-incr': .4, 'chin/chin-prominent-incr': .4, 'nose/nose-scale-vert-incr': .3}),
 'teo':     A(race=(1, 0, 0), mus=.76, wei=.40, hgt=.52, iris=(1.1, .9, .7), beard=.75, hair=.030, brow=1, face={'head/head-rectangular': .4, 'nose/nose-hump-incr': .55, 'nose/nose-point-down': .2, 'cheek/*-cheek-volume-decr': .5, 'chin/chin-cleft-incr': .5}),
 'sunniva': A(race=(1, 0, 0), mus=.76, wei=.42, hgt=.62, iris=(.5, 1.7, 3.4), beard=0, hair=.008, brow=.55, face={'head/head-round': .25, 'cheek/*-cheek-bones-incr': .5, 'nose/nose-point-up': .4, 'nose/nose-width2-decr': .3, 'chin/chin-width-decr': .2}),
 'kaito':   A(race=(0, 0, 1), mus=.70, wei=.32, hgt=.40, iris=(.8, .7, .6), beard=.10, hair=.028, brow=.9, face={'head/head-oval': .4, 'cheek/*-cheek-bones-incr': .3, 'chin/chin-prominent-incr': .2}),
 'adaeze':  A(race=(0, 1, 0), mus=.80, wei=.42, hgt=.60, iris=(.7, .6, .5), beard=0, hair=.007, brow=.9, face={'head/head-oval': .5, 'cheek/*-cheek-bones-incr': .5, 'chin/chin-triangle': .25}),
 'lucio':   A(race=(.5, .5, 0), mus=.74, wei=.40, hgt=.52, iris=(1.2, 1.0, .7), beard=.5, hair=.017, brow=1, face={'head/head-diamond': .35, 'chin/chin-prominent-incr': .3, 'nose/nose-width1-decr': .3}),
 'milosz':  A(race=(1, 0, 0), mus=.84, wei=.46, hgt=.68, iris=(.7, 1.5, 1.5), beard=.4, hair=.015, brow=.9, face={'head/head-rectangular': .5, 'nose/nose-point-up': .2, 'chin/chin-width-incr': .25, 'cheek/*-cheek-bones-incr': .35, 'forehead/forehead-temple-decr': .3}),
 'camila':  A(race=(.8, .1, .1), mus=.74, wei=.42, hgt=.48, iris=(1.1, .9, .6), beard=0, hair=.009, brow=.95, face={'head/head-round': .45, 'nose/nose-point-width-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .5, 'cheek/*-cheek-volume-incr': .4, 'chin/chin-height-decr': .3}),
 'desmond': A(race=(.08, .92, 0), mus=.92, wei=.52, hgt=.82, iris=(.7, .6, .5), beard=.45, hair=.005, brow=.9, face={'head/head-square': .35, 'head/head-scale-vert-incr': .3, 'chin/chin-width-incr': .4, 'nose/nose-width2-incr': .2, 'chin/chin-prominent-incr': .3}),
 'haneul':  A(race=(0, 0, 1), mus=.66, wei=.34, hgt=.44, iris=(.7, .6, .5), beard=0, hair=.009, brow=.65, face={'head/head-invertedtriangular': .4, 'chin/chin-triangle': .4, 'nose/nose-scale-horiz-decr': .3, 'cheek/*-cheek-bones-incr': .25}),
 'iker':    A(race=(.92, .08, 0), mus=.82, wei=.44, hgt=.56, iris=(1.2, 1.4, .7), beard=.22, hair=.036, brow=1, face={'head/head-triangular': .3, 'nose/nose-curve-convex': .5, 'nose/nose-scale-vert-incr': .25, 'cheek/*-cheek-bones-incr': .4, 'chin/chin-width-incr': .3}),
 'maeve':   A(race=(1, 0, 0), mus=.78, wei=.46, hgt=.66, iris=(.6, 1.7, 1.2), beard=0, hair=.010, brow=.6, face={'head/head-rectangular': .3, 'nose/nose-point-up': .3, 'nose/nose-scale-horiz-decr': .2, 'mouth/mouth-scale-horiz-incr': .35, 'cheek/*-cheek-bones-incr': .3}),
 'arjun':   A(race=(.7, .25, .05), mus=.70, wei=.40, hgt=.54, iris=(.8, .65, .5), beard=.85, hair=.030, brow=1, face={'head/head-oval': .5, 'nose/nose-hump-incr': .25, 'nose/nose-point-width-incr': .3, 'eyes/*-eye-scale-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .3}),
 'zineb':   A(race=(.75, .25, 0), mus=.72, wei=.36, hgt=.50, iris=(1.4, 1.1, .6), beard=0, hair=.009, brow=1, face={'head/head-diamond': .4, 'nose/nose-hump-incr': .2, 'eyes/*-eye-scale-incr': .35, 'cheek/*-cheek-bones-incr': .5, 'chin/chin-triangle': .2}),
 'radek':   A(race=(1, 0, 0), mus=.90, wei=.54, hgt=.70, iris=(.6, 1.4, 2.6), beard=.15, hair=.022, brow=.75, face={'head/head-square': .6, 'chin/chin-cleft-incr': .5, 'nose/nose-width1-incr': .4, 'forehead/forehead-scale-vert-incr': .25, 'chin/chin-width-incr': .5}),
}
# Spectators: ordinary builds, all ages
if CROWD:
    P_ = lambda id, f, skin, hair, bot, **o: dict(id=id, name=id, f=f, skin=skin, hair=hair, top='#d6d6d6', bot=bot, **o)
    PL = [P_('s0', 0, '#e8b896', '#c9c6c0', '#4a4f5a'), P_('s1', 1, '#efc6a8', '#d8d4cc', '#5b4a45'), P_('s2', 0, '#6b4331', '#15100e', '#2b3547'), P_('s3', 1, '#8a5a40', '#17100d', '#e6e0d2', tail=1),
          P_('s4', 0, '#e3b48e', '#14110f', '#33363d'), P_('s5', 1, '#ecc3a0', '#1a1412', '#2d3e5c'), P_('s6', 0, '#e6b08a', '#6a4426', '#6a6250'), P_('s7', 1, '#f1c9aa', '#c99a58', '#3a5275', tail=1),
          P_('s8', 0, '#c08a62', '#8a8782', '#c9bda3', cap='#e9dfc6'), P_('s9', 1, '#eabf9f', '#7a4a2c', '#2a2c33'), P_('s10', 0, '#eebf9e', '#8a5f36', '#3b5a86', cap='#c8452f'), P_('s11', 1, '#d9a27c', '#3a2418', '#7a3a55', tail=1)]
    L_ = lambda race, wei, hgt=.5, mus=.45, age='young', beard=0, hair=.014, **face: A(race=race, mus=mus, wei=wei, hgt=hgt, age=age, iris=(1, .9, .8), beard=beard, hair=hair, brow=.8, face=face, curl=.35)
    C_, F_, S_ = (1, 0, 0), (0, 1, 0), (0, 0, 1)
    LOOK = {'s0': L_(C_, .82, age='old', beard=.2, hair=.010), 's1': L_(C_, .62, age='old', hair=.026), 's2': L_(F_, .5, .6, .6, beard=.4, hair=.007), 's3': L_(F_, .55), 's4': L_(S_, .48, hair=.026), 's5': L_(S_, .4, hair=.024),
            's6': L_(C_, .78, .6, beard=.9, hair=.024), 's7': L_(C_, .42), 's8': L_((.6, .4, 0), .6, age='old', beard=.5), 's9': L_(C_, .75, hair=.028), 's10': L_(C_, .45, age='child', hair=.02), 's11': L_((.7, .3, 0), .42, age='child')}
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, k: a + (b - a) * k
def hexc(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.

# ---- base mesh, rig
V0, VT, FQ, g = [], [], {}, None
for l in open(os.path.join(MH, '3dobjs/base.obj')):
    if l[:2] == 'v ': V0.append([float(x) for x in l.split()[1:4]])
    elif l[:3] == 'vt ': VT.append([float(x) for x in l.split()[1:3]])
    elif l[:2] == 'g ': g = l.split()[1]
    elif l[:2] == 'f ': FQ.setdefault(g, []).append([[int(y) - 1 for y in x.split('/')[:2]] for x in l.split()[1:]])
V0, VT, BODY = np.array(V0), np.array(VT), np.array(FQ['body']); NB = 13380
RIG = json.load(open(os.path.join(MH, 'rigs/default.mhskel'))); WGT = json.load(open(os.path.join(MH, 'rigs/default_weights.mhw')))['weights']
def target(name):
    out = np.zeros_like(V0)
    for l in open(os.path.join(MH, 'targets', name + '.target')):
        if l[0] != '#' and l.strip(): i, *d = l.split(); out[int(i)] = [float(x) for x in d]
    return out
def morph(d, k):
    v = V0.copy(); s = 'female' if d['f'] else 'male'; age = k.get('age', 'young')
    lv = lambda x: ([('average', 1 - (x - .5) * 2), ('max', (x - .5) * 2)] if x >= .5 else [('min', 1 - x * 2), ('average', x * 2)])
    for r, w in zip(('caucasian', 'african', 'asian'), k['race']):
        if w: v += w * target(f'macrodetails/{r}-{s}-{age}')
    for m, a in lv(k['mus']):
        for q, b in lv(k['wei']):
            if a * b < 1e-3: continue
            n = f'{m}muscle-{q}weight'; v += a * b * target(f'macrodetails/universal-{s}-{age}-{n}'); v += a * b * .55 * target(f'macrodetails/proportions/{s}-{age}-{n}-idealproportions')
            h = (k['hgt'] - .5) * 2; v += a * b * abs(h) * .5 * target(f"macrodetails/height/{s}-{age}-{n}-{'max' if h > 0 else 'min'}height")
            if d['f']: v += a * b * .6 * target(f'breast/female-{age}-{n}-mincup-averagefirmness')
    for n, a in k['face'].items():
        for q in ('l', 'r') if '*' in n else ('',): v += a * target(n.replace('*', q))
    for n in ('point', 'size'): v += target(f'breast/nipple-{n}-decr')
    v += target('breast/breast-point-decr') * (1 if d['f'] else .5)
    return v
# ---- reduced skeleton
BN = ['pelvis', 'belly', 'chest', 'neck', 'clavR', 'clavL', 'upR', 'upL', 'foR', 'foL', 'wrR', 'wrL', 'haR', 'haL', 'thR', 'thL', 'shR', 'shL', 'ftR', 'ftL', 'head']
def red(n):
    b, s = (n[:-2], 0 if n[-1] == 'R' else 1) if n[-2:] in ('.L', '.R') else (n, None)
    for pre, o in (('clavicle', 4), ('shoulder', 4), ('upperarm', 6), ('lowerarm01', 8), ('lowerarm02', 10), ('wrist', 12), ('metacarpal', 12), ('finger', 12), ('upperleg', 14), ('lowerleg', 16), ('foot', 18), ('toe', 18)):
        if b.startswith(pre): return o + s
    if b in ('root', 'pelvis', 'spine05'): return 0
    if b in ('spine04', 'spine03'): return 1
    if b in ('spine02', 'spine01', 'breast'): return 2
    return 3 if b.startswith('neck') else 20
W0 = np.zeros((len(V0), len(BN)))
for n, l in WGT.items():
    if l: a = np.array(l); np.add.at(W0[:, red(n)], a[:, 0].astype(int), a[:, 1])
W0 /= np.maximum(W0.sum(1, keepdims=True), 1e-9)
joint = lambda v, b, e='head': v[RIG['joints'][f'{b}____{e}']].mean(0)
# mirrored rotation helpers
def rot(ax, a):
    ax = ax / np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def curl(v, side, amt):
    """Closes the fingers around a handle; returns the grip centre, the handle axis and the palm direction."""
    J = lambda b, e='head': joint(v, f'{b}.{side}', e)
    wr = J('wrist'); idx, pin = J('finger2-1'), J('finger5-1'); mid = (J('finger3-1') + J('finger4-1')) / 2; al = norm(mid - wr); ac = norm(idx - pin); ac = norm(ac - al * (ac @ al)); n = np.cross(al, ac)
    if (J('finger1-3', 'tail') - (wr + mid) / 2) @ n < 0: n = -n
    out = v.copy(); M = {}; pj = {}
    for f in range(1, 6):
        T = np.eye(4)
        for s in range(1, 4):
            b = f'finger{f}-{s}'; h, t = J(b), J(b, 'tail')
            if f == 1: # the thumb folds across the palm, over the fingers
                ax = norm(np.cross(norm(t - h), norm(n * .75 - ac * .45))) ; ang = (.42, .38, .42)[s - 1] * amt
            else: ax = norm(np.cross(al, n)); ang = (1.12, 1.35, .72)[s - 1] * amt * (1 + .05 * (f - 3))
            R = np.eye(4); R[:3, :3] = rot(ax, ang); R[:3, 3] = h - R[:3, :3] @ h; T = T @ R; M[b] = T.copy(); pj[b] = (T[:3, :3] @ t + T[:3, 3])
    tot = np.zeros(len(v)); acc = np.zeros_like(v); vh = np.c_[v, np.ones(len(v))]
    for b, T in M.items():
        a = np.array(WGT[f'{b}.{side}']); i = a[:, 0].astype(int); acc[i] += a[:, 1:2] * (vh[i] @ T.T)[:, :3]; tot[i] += a[:, 1]
    out = v * (1 - np.minimum(tot, 1))[:, None] + acc
    grip = np.mean([(joint(v, f'finger{f}-1.{side}') + pj[f'finger{f}-1'] + pj[f'finger{f}-2'] + pj[f'finger{f}-3']) / 4 for f in (2, 3, 4)], 0)
    return out, grip, ac, al
# ---- mesh tools. A part is a dict of per-vertex arrays plus F
def clip(P, fs, keep=0):
    """Keeps the side of the triangles where fs > keep, cutting them cleanly."""
    F, s = P['F'], fs - keep; ks = [k for k in P if k != 'F']; new = {k: [] for k in ks}; n = len(s); cache = {}; out = []
    ins = s > 0; c = ins[F].sum(1); out += F[c == 3].tolist()
    def cut(a, b):
        q = (min(a, b), max(a, b))
        if q not in cache:
            a, b = q; t = s[a] / (s[a] - s[b]); cache[q] = n + len(cache)
            for k in ks: new[k].append(mix(P[k][a], P[k][b], t))
        return cache[q]
    for f in F[(c == 1) | (c == 2)]:
        poly = []
        for i in range(3):
            a, b = f[i], f[(i + 1) % 3]
            if ins[a]: poly.append(a)
            if ins[a] != ins[b]: poly.append(cut(a, b))
        out += [[poly[0], poly[i], poly[i + 1]] for i in range(1, len(poly) - 1)]
    return compact({**{k: np.concatenate([P[k], np.array(new[k]).reshape((-1,) + P[k].shape[1:])]) for k in ks}, 'F': np.array(out, int).reshape(-1, 3)})
def compact(P):
    u, inv = np.unique(P['F'], return_inverse=True); return {**{k: P[k][u] for k in P if k != 'F'}, 'F': inv.reshape(-1, 3)}
def largest(P):
    w = weld(P['v']); f = w[P['F']]; n = w.max() + 1; _, l = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (n, n)), False); return compact({**P, 'F': P['F'][l[f[:, 0]] == np.bincount(l[f[:, 0]]).argmax()]})
def join(ps):
    ks = [k for k in ps[0] if k != 'F' and all(k in p for p in ps)]; o = np.cumsum([0] + [len(p['v']) for p in ps]); return {**{k: np.concatenate([p[k] for p in ps]) for k in ks}, 'F': np.concatenate([p['F'] + a for p, a in zip(ps, o)])}
def weld(v): _, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); return inv.ravel()
def normals(P):
    w = weld(P['v']); f = P['v'][P['F']]; n = np.cross(f[:, 1] - f[:, 0], f[:, 2] - f[:, 0]); N = np.zeros((w.max() + 1, 3))
    for i in range(3): np.add.at(N, w[P['F'][:, i]], n)
    return norm(N)[w]
def smooth(v, F, it, lam=.5, mask=None):
    w = weld(v); n = w.max() + 1; f = w[F]; e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.r_[e, e[:, ::-1]]
    M = sparse.coo_matrix((np.ones(len(e)), e.T), (n, n)).tocsr(); M.data[:] = 1; M = sparse.diags(1 / np.maximum(M.sum(1).A1 if hasattr(M.sum(1), 'A1') else np.asarray(M.sum(1)).ravel(), 1)) @ M
    x = np.zeros((n, 3)); x[w] = v; k = np.full((n, 1), lam)
    if mask is not None: k[w] = lam * mask[:, None]
    for _ in range(it): x += k * (M @ x - x)
    return x[w]
def grid(rows, closed=True):
    """Rows × columns of points to triangles, facing out for counter-clockwise columns going up."""
    r, c = rows; F = []
    for i in range(r - 1):
        for j in range(c - (0 if closed else 1)): a, b = i * c + j, i * c + (j + 1) % c; F += [[a, b, a + c], [b, b + c, a + c]]
    return np.array(F)
def outward(P, c=None):
    f = P['v'][P['F']]; n = np.cross(f[:, 1] - f[:, 0], f[:, 2] - f[:, 0]); c = P['v'].mean(0) if c is None else c
    if ((f.mean(1) - c) * n).sum() < 0: P['F'] = P['F'][:, ::-1]
    return P
def hairs(m, k, z=3, ang=None, den=.085):
    """Short hairs drawn one by one over the mask m of a beard: down the cheeks, inwards under the chin."""
    r = np.random.RandomState(5); H, W = m.shape; I = Image.new('L', (W * z, H * z)); D = ImageDraw.Draw(I); ys, xs = np.where(m > .04)
    n = int(m.sum() * den); at = r.choice(len(ys), n, p=m[ys, xs] / m[ys, xs].sum()); mid = np.average(xs, weights=m[ys, xs]); L = 2.6 + 5.2 * k
    for i in at:
        x, y = xs[i] + r.rand(), ys[i] + r.rand(); l = L * r.uniform(.6, 1.35); a = (mid - x) / 260 * .5 + r.normal(0, .30) if ang is None else ang + r.normal(0, .2); dx, dy = np.sin(a) * l, -np.cos(a) * l; c = int(r.uniform(140, 255))
        D.line([(x * z, y * z), ((x + dx * .5) * z, (y + dy * .55) * z), ((x + dx * 1.2) * z, (y + dy) * z)], fill=c, width=3 if r.rand() < .55 else 2)
    return np.asarray(I.resize((W, H), Image.BOX), float) / 255
def noise(p, seed=0, oct=3):
    r = np.random.RandomState(seed); o = np.zeros(p.shape[:-1])
    for k in range(oct):
        for _ in range(5): d = norm(r.randn(3)); o += np.sin(p @ d * 2 ** k + r.rand() * 6.28 + 1.3 * np.sin(p @ norm(r.randn(3)) * 2 ** k * .7 + r.rand() * 6)) / 5 / 1.6 ** k
    return o
def raster(uv, F, attrs, W, H):
    """Interpolates vertex attributes into a texture."""
    X = np.concatenate([np.c_[attrs]], 1); img = np.zeros((H, W, X.shape[1]), np.float32); cov = np.zeros((H, W), bool); q = uv * [W, H] - .5
    for f in F:
        a, b, c = q[f]; lo = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int), 0); hi = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, [W, H]); d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9 or (hi <= lo).any(): continue
        y, x = np.mgrid[lo[1]:hi[1], lo[0]:hi[0]]; u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d; v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; m = (u > -.02) & (v > -.02) & (u + v < 1.02)
        img[y[m], x[m]] = (1 - u[m] - v[m])[:, None] * X[f[0]] + u[m][:, None] * X[f[1]] + v[m][:, None] * X[f[2]]; cov[y[m], x[m]] = 1
    i = distance_transform_edt(~cov, return_indices=True)[1]; return img[i[0], i[1]], cov
def ao(scene, v, n, k=96, far=.35):
    r = np.random.RandomState(1); d = norm(r.randn(k, 3)); hit = np.zeros(len(v)); tot = np.zeros(len(v)); o = v + n * .004
    for q in d:
        c = n @ q; s = c > .05; loc, ray, _ = scene.ray.intersects_location(o[s], np.repeat(q[None], s.sum(), 0), multiple_hits=False); ids = np.where(s)[0][ray]; ds = np.linalg.norm(loc - o[ids], axis=1); hit[ids] += c[ids] * np.clip(1 - ds / far, 0, 1); tot[s] += c[s]
    return 1 - hit / np.maximum(tot, 1e-6)

def build(d):
    k = LOOK[d['id']]; f = d['f']; print(d['id'], flush=True)
    v = morph(d, k); gr = {}
    for side in 'RL': v, *gr[side] = curl(v, side, k.get('curl', 1 if side == 'R' else .8))
    # Game space: metres at rig scale, facing -z, feet on the ground
    ex = V0[:NB, 1].argmin(); lo = v[:NB, 1].min(); H = v[:NB, 1].max() - lo; sc = 1.745 / H; SOLE = .02
    mid = joint(v, 'upperleg01.L') / 2 + joint(v, 'upperleg01.R') / 2
    T = lambda p: (np.asarray(p) - [0, lo, mid[2]]) * [-sc, sc, -sc] + [0, SOLE, 0]; D = lambda p: np.asarray(p) * [-1, 1, -1]
    raw = v; v = T(v); J = lambda b, e='head': T(joint(raw, b, e))
    j = {'hip': [J(f'upperleg01.{s}') for s in 'RL'], 'knee': [J(f'lowerleg01.{s}') for s in 'RL'], 'ank': [J(f'foot.{s}') for s in 'RL'], 'toe': [J(f'toe2-1.{s}') for s in 'RL'], 'sh': [J(f'upperarm01.{s}') for s in 'RL'], 'clav': [J(f'clavicle.{s}') for s in 'RL'], 'elb': [J(f'lowerarm01.{s}') for s in 'RL'], 'wr': [J(f'wrist.{s}') for s in 'RL'],
         'belly': J('spine04'), 'chest': J('spine02'), 'neck': J('neck01'), 'head': J('head'), 'grip': [T(gr[s][0]) for s in 'RL'], 'gax': [D(gr[s][1]) for s in 'RL'], 'gal': [D(gr[s][2]) for s in 'RL']}
    eye = [T(raw[np.unique(np.array(FQ[f'helper-{s}-eye'])[:, :, 0])]) for s in 'rl']; ec = [e.mean(0) for e in eye]; ey = (ec[0][1] + ec[1][1]) / 2; ez = min(e[:, 2].min() for e in eye); top = v[:NB, 1].max(); hh = top - ey
    # Body, split at the texture seams
    c = BODY.reshape(-1, 2); u, inv = np.unique(c, axis=0, return_inverse=True); q = inv.reshape(-1, 4); body = {'v': v[u[:, 0]], 'uv': VT[u[:, 1]], 'w': W0[u[:, 0]], 'id': u[:, 0].astype(float), 'F': np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]}
    dm = lambda n: np.linalg.norm(target(n), axis=1)
    lipm = np.maximum(dm('mouth/mouth-upperlip-volume-incr') / dm('mouth/mouth-upperlip-volume-incr').max(), dm('mouth/mouth-lowerlip-volume-incr') / dm('mouth/mouth-lowerlip-volume-incr').max())
    body['lip'] = lipm[u[:, 0]]; body['n'] = normals(body)
    p, w = body['v'], body['w']; R = lambda i: w[:, i]; armw = w[:, 6:14].sum(1); legw = w[:, 14:20].sum(1); headw = w[:, 20]
    seg = lambda a, b: ((p - a) @ (b - a)) / ((b - a) @ (b - a))
    sx = np.where(p[:, 0] > 0, 0, 1); arm_t = np.where(sx == 0, seg(j['sh'][0], j['elb'][0]), seg(j['sh'][1], j['elb'][1])); hipy = j['hip'][0][1]; kny = j['knee'][0][1]; shy = j['sh'][0][1]; neckc = (j['neck'] + [0, .012, .0])
    # ---- cloth fields, metres: > 0 is covered
    ua = np.linalg.norm(j['elb'][0] - j['sh'][0]); inarm = sm(.25, .6, armw)
    collar = np.sqrt((p[:, 0] / (1.12 if not f else 1.10)) ** 2 + ((p[:, 2] - neckc[2] + .0) ** 2) + ((p[:, 1] - neckc[1] - (p[:, 2] - neckc[2]) * .55) * .55) ** 2) - (.072 if not f else .080); collar = np.where(p[:, 1] > neckc[1] + .06, -1, collar)
    slv = .60 if not f else .02
    sleeve = (slv - arm_t) * ua; hem = p[:, 1] - (hipy - .035 if not f else hipy + .005)
    if f: # tank top: cut around the shoulder
        sa = np.where(sx == 0, 1, -1); sleeve = np.where(armw > .35, sleeve, 1); sleeve = np.minimum(sleeve, .146 - np.abs(p[:, 0]) + .14 * sm(shy + .01, shy - .115, p[:, 1])); torso = (armw < .5) & (p[:, 1] < shy - .115); sleeve = np.where(torso, 1, sleeve)
    shirt = np.minimum(np.minimum(collar, hem), np.where((armw > .02) | bool(f), sleeve, 1)); shirt = np.where(headw > .3, -1, shirt); shirt = np.where((legw > .55) & (p[:, 1] < hipy - .12), -1, shirt)
    lt = np.where(sx == 0, seg(j['hip'][0], j['knee'][0]), seg(j['hip'][1], j['knee'][1])); short = np.minimum((( .74 if not f else .24) - lt) * .43, (hipy + .10) - p[:, 1]); short = np.where((p[:, 1] < kny) | (armw > .3), -1, short)
    if f: # the bust and the belly are always covered, whatever the cut
        must = (armw < .5) & (p[:, 1] < shy - .10) & (p[:, 1] > hipy + .03); assert (shirt[must] > 0).all() and must.sum() > 500, 'uncovered torso'
    rl = np.clip(sm(.015, .05, np.minimum(shirt, 1)) , 0, 1) * (armw < .2); p = body['v'] = smooth(body['v'], body['F'], 60 if not f else 45, mask=rl); body['n'] = normals(body)
    P = {**body, 'fs': shirt, 'fp': short, 'lt': lt, 'at': arm_t, 'aw': inarm, 'col': collar, 'hem': hem, 'slv': sleeve}
    # shirt surface: relaxed body, pushed out, hanging from the chest
    def cloth(P, it, off): 
        s = smooth(P['v'], P['F'], it); n = normals({'v': s, 'F': P['F']}); return s + n * off[:, None], n
    tree = cKDTree(p); 
    def outside(x, gap):
        for _ in range(3): dd, i = tree.query(x, k=6); wk = 1 / (dd + .002) ** 2; wk /= wk.sum(1, keepdims=True); bp, bn = (p[i] * wk[..., None]).sum(1), norm((body['n'][i] * wk[..., None]).sum(1)); h = ((x - bp) * bn).sum(1); x = x + bn * np.maximum(gap - h, 0)[:, None]
        return x
    S = {**P}; y = p[:, 1]; dn = sm(shy - .10, hipy + .02, y) * (1 - inarm)
    loose = (.013 + .022 * dn + .011 * inarm * sm(.1, .6, arm_t)) if not f else (.006 + .007 * dn)
    # keep only the neighbourhood of the garment before relaxing, so the head and hands do not pull it
    S = clip(S, np.minimum(shirt, 1) + .05); 
    Lo = {**S, 'L': np.interp(S['id'], np.arange(len(loose)), loose) * 0}
    y = S['v'][:, 1]; dn = sm(shy - .10, hipy + .02, y) * (1 - S['aw']); lo_ = (.012 + .020 * dn + .012 * S['aw'] * sm(.1, .6, S['at'])) if not f else (.0055 + .006 * dn)
    x, n = cloth(S, 26 if not f else 14, lo_)
    if not f: # the front hangs from the pectorals, the back from the shoulder blades
        fr = sm(shy - .16, shy - .30, y) * (1 - S['aw']) * sm(.17, .08, np.abs(x[:, 0])); x[:, 2] -= np.sign(-n[:, 2]) * fr * .016
    fold = noise(x * [46, 13, 46], 3, 2) * .0035 * (sm(shy - .08, hipy + .1, y) + .7 * S['aw']); x = x + n * (fold * (1 if not f else .45))[:, None]
    S['b'] = S['v']; S['v'] = outside(x, .007 if not f else .004); S['kind'] = np.zeros(len(x)); S = largest(clip(S, S['fs']))
    # shorts, or the skirt's under-shorts
    Q = clip({**P}, np.minimum(short, 1) + .04); y = Q['v'][:, 1]; leg = sm(hipy + .02, hipy - .18, y); x, n = cloth(Q, 22 if not f else 8, (.009 + .030 * leg) if not f else np.full(len(y), .004)); fold = noise(x * [38, 14, 38], 8, 2) * .005 * leg * (0 if f else 1)
    Q['b'] = Q['v']; Q['v'] = outside(x + n * fold[:, None], .006 if not f else .0035); Q['kind'] = np.ones(len(x)); Q = largest(clip(Q, Q['fp']))
    def fringe(G, fld, depth):
        """Turns the garment's edge inwards so that it has a thickness."""
        F_ = weld(G['v'])[G['F']]; e = np.concatenate([F_[:, [0, 1]], F_[:, [1, 2]], F_[:, [2, 0]]]); eo = np.concatenate([G['F'][:, [0, 1]], G['F'][:, [1, 2]], G['F'][:, [2, 0]]]); se = {(a, b) for a, b in e}; bd = [tuple(o) for (a, b), o in zip(e, eo) if (b, a) not in se and a != b]
        if not bd: return G
        ids = np.unique(bd); m = {a: i + len(G['v']) for i, a in enumerate(ids)}; N = {q: np.concatenate([G[q], G[q][ids]]) for q in G if q != 'F'}; N['v'][len(G['v']):] = mix(G['v'][ids], G['b'][ids], .85)
        N['F'] = np.r_[G['F'], np.array([[b, a, m[a]] for a, b in bd]), np.array([[b, m[a], m[b]] for a, b in bd])]; return N
    S, Q = fringe(S, 'fs', .01), fringe(Q, 'fp', .01)
    CX = lambda G, o: np.c_[(G['uv'][:, 0] / .76) * .5 + o * .5, np.where(o == 0, (G['uv'][:, 1] - .36) / .62, (G['uv'][:, 1] - .10) / .62)]
    S['uv'], Q['uv'] = CX(S, 0), CX(Q, 1); parts = [S, Q]
    if f: # pleated skirt: rings around the hips, following the thighs a little
        n_, m_ = 96, 13; a = np.linspace(0, 2 * np.pi, n_, endpoint=False); rows = []; ws = []; mesh = trimesh.Trimesh(Q['v'], Q['F'], process=False)
        for i in range(m_):
            t = i / (m_ - 1); yy = hipy + .085 - t * .285; r0 = []; cz = j['hip'][0][2]; dr = np.c_[np.sin(a), np.zeros(n_), -np.cos(a)]
            loc, ray, _ = mesh.ray.intersects_location(np.tile([0, max(yy, hipy - .02), cz], (n_, 1)), dr, multiple_hits=True); r = np.zeros(n_); np.maximum.at(r, ray, np.linalg.norm((loc - [0, max(yy, hipy - .02), cz])[:, [0, 2]], axis=1)); r = np.maximum(r, np.median(r) * .7)
            for _ in range(3): r = (np.roll(r, 1) + r * 2 + np.roll(r, -1)) / 4
            if i and t > .32: r = np.maximum(r, rows_r)
            rows_r = r; pl = np.abs(((a * 24 / (2 * np.pi)) % 1) - .5) * 2; rr = r + .006 + .062 * t ** 1.4 + (pl - .5) * .022 * sm(.12, .6, t); rows.append(np.c_[np.sin(a) * rr, np.full(n_, yy), cz - np.cos(a) * rr])
            ii = tree.query(rows[-1], k=24); wk = 1 / (ii[0] + .03) ** 2; ww = (P['w'][ii[1]] * wk[..., None]).sum(1); ww[:, [i_ for i_ in range(len(BN)) if i_ not in (0, 14, 15)]] = 0; ww /= ww.sum(1, keepdims=True); ww = (np.roll(ww, 1, 0) + ww + np.roll(ww, -1, 0)) / 3; ws.append(ww)
        K = {'v': np.concatenate(rows), 'w': np.concatenate(ws), 'F': grid((m_, n_))}; outward(K, np.array([0, hipy, 0])); K['uv'] = np.c_[np.tile(.52 + .46 * a / 6.2832, m_), np.repeat(1 - np.linspace(0, .13, m_), n_)]; K['kind'] = np.full(len(K['v']), 2.); K['b'] = K['v']
        for q_, dv in (('lt', 0), ('at', 0), ('aw', 0), ('col', 1), ('hem', 1), ('slv', 1), ('fp', 1), ('fs', 1)): K[q_] = np.full(len(K['v']), float(dv))
        K['fp'] = np.repeat((1 - np.linspace(0, 1, m_)) * .285, n_); parts.append(K)
    CL = join(parts)
    # ---- skin: what the clothes and the shoes leave visible. The head gets its own, larger, unwrapping
    # Expressions, as offsets per vertex: effort, closed eyes, joy
    un = lambda n: sum(w_ * target(f'expression/units/{r_}/{n}') for r_, w_ in zip(('caucasian', 'african', 'asian'), k['race']) if w_)
    both = lambda n: un(n.replace('*', 'left')) + un(n.replace('*', 'right'))
    EX = [.42 * un('mouth-open') + .55 * un('mouth-retraction') + .9 * both('eyebrows-*-down') + .55 * both('eye-*-slit') + .5 * both('nose-*-elevation'), both('eye-*-closure'), .9 * un('mouth-corner-puller') + .16 * un('mouth-open') + .25 * both('eye-*-slit') + .3 * both('eyebrows-*-up')]
    P['ex'] = np.concatenate([e_ * [-sc, sc, -sc] for e_ in EX], 1)[u[:, 0]] * (body['w'][:, 20:21] > .5)
    ank = j['ank'][0][1]; P['vis'] = np.minimum(np.minimum(.022 - shirt, .03 - short), p[:, 1] - (ank + .05)); SK = clip(P, P['vis']); SK['n'] = np.zeros_like(SK['v'])
    hp = SK['v'] - [0, 0, j['head'][2] - .012]; ang = np.arctan2(hp[:, 0], -hp[:, 2]); ish = (SK['w'][:, 20] + SK['w'][:, 3] > .5) & (SK['v'][:, 1] > neckc[1] - .01); fh = ish[SK['F']].all(1)
    corner = SK['F'][fh]; cen = SK['v'][corner].mean(1) - [0, 0, j['head'][2] - .012]; ca = np.arctan2(cen[:, 0], -cen[:, 2]); aa = ang[corner]; aa = np.where(aa - ca[:, None] > np.pi, aa - 2 * np.pi, np.where(aa - ca[:, None] < -np.pi, aa + 2 * np.pi, aa)); aa = np.clip(aa, -np.pi, np.pi)
    y0, y1 = neckc[1] - .03, top + .004; uu = .5 + .5 * np.sign(aa) * (np.abs(aa) / np.pi) ** .62; hu = np.stack([.42 + .575 * (.005 + .99 * uu), np.clip((SK['v'][corner][:, :, 1] - y0) / (y1 - y0), 0, 1) * .99 + .005], -1)
    rest = SK['F'][~fh]; key = np.c_[corner.ravel(), np.round(hu.reshape(-1, 2) * 1e4).astype(int)]; uq, first, iv = np.unique(key, axis=0, return_index=True, return_inverse=True); iv = iv.ravel()
    base = {q_: SK[q_] for q_ in SK if q_ != 'F'}; base['uv'] = base['uv'] * [.415, 1]; hd = {q_: SK[q_][uq[:, 0]] for q_ in SK if q_ != 'F'}; hd['uv'] = hu.reshape(-1, 2)[first]; base['hd'] = np.zeros(len(SK['v'])); hd['hd'] = np.ones(len(uq))
    SK = compact({**{q_: np.concatenate([base[q_], hd[q_]]) for q_ in base}, 'F': np.r_[rest, iv.reshape(-1, 3) + len(SK['v'])]})
    # ---- hair
    HC = np.array([0, ey + .25 * hh, j['head'][2] - .008]); hline = lambda q_: np.interp(np.abs(np.arctan2(q_[:, 0], -(q_[:, 2] - HC[2]))), np.radians([0, 28, 48, 62, 76, 92, 112, 140, 180]), ey + hh * np.array([.60, .60, .47, .20, -.12, .13, -.12, -.62, -.70] if not f else [.58, .57, .46, .24, .02, .14, -.02, -.46, -.55]))
    HP = {q_: body[q_] for q_ in ('v', 'w', 'F')}; hs_ = smooth(HP['v'], HP['F'], 3, mask=(headw > .5).astype(float)); hn = normals({'v': hs_, 'F': HP['F']}); HP['den'] = np.where((headw > .5) & (np.linalg.norm(p - HC, axis=1) < .19), (p[:, 1] - hline(p)) / .02, -3.); tie = HC + np.array([0, .035, .115]); HP['hs'], HP['hn'] = hs_, hn
    HP['v'] = hs_; HP = clip(HP, HP['den'], -.3); qv = HP['v']; upf = sm(ey + .15 * hh, ey + .75 * hh, qv[:, 1]); LV = .56 if d.get('cap') else .64; bandy = lambda q_: ey + LV * hh + (q_[:, 2] - HC[2]) * (.02 if d.get('cap') else .14); L = k['hair']
    thick = (.007 + (L - .007) * upf if not f else np.full(len(qv), L)) * sm(-.3, 1.6, HP['den']); 
    if d.get('band'): thick = np.minimum(thick, .003 + .035 * np.maximum(np.abs(qv[:, 1] - bandy(qv)) - .0115, 0) / .03)
    if d.get('cap'): thick = np.minimum(thick, .004 + .05 * np.maximum(bandy(qv) - .004 - qv[:, 1], 0))
    if L > .02: thick = thick * (1 + .35 * noise(qv * 70, 5, 2)) 
    o = tie if f else HC + np.array([0, .12, .055]); ax = norm(o - HC); rel = qv - HC; e1 = norm(np.cross(ax, [1, 0, 0])); e2 = np.cross(ax, e1); th = np.arctan2(rel @ e1, rel @ e2); r_ = np.arccos(np.clip(norm(rel) @ ax, -1, 1)); swirl = th + (0 if f else r_ * .55); HP['uv'] = np.c_[swirl / 6.2832 * 6, r_ * (.9 if f else 2.2)]
    fa = HP['F']; uf = HP['uv'][fa]; sp = uf[:, :, 0].max(1) - uf[:, :, 0].min(1) > 3; wrap = compact({**HP, 'F': fa[sp]}); HP['th'] = thick; wrap = compact({**HP, 'F': fa[sp]}); wrap['uv'] = np.c_[np.where(wrap['uv'][:, 0] < 0, wrap['uv'][:, 0] + 6, wrap['uv'][:, 0]), wrap['uv'][:, 1]]; HP = join([compact({**HP, 'F': fa[~sp]}), wrap])
    shells = []; NS = 5 if not f else 3
    for i in range(NS):
        t = i / (NS - 1); q_ = {**HP}; q_['v'] = HP['v'] + HP['hn'] * (HP['th'] * (.35 + .65 * t) + .0006)[:, None] ; q_['al'] = np.clip(.5 + .5 * HP['den'] / 1.1, 0, 1) * (1 - .62 * t) if i else np.clip(.42 + .75 * HP['den'], 0, 1); q_['sh'] = np.full(len(HP['v']), .80 + .20 * t); shells.append(q_)
    HR = join(shells); tail = None; BARE = HP
    if d.get('tail'):
        n_, m_ = 16, 22; ps = []; al = []; sh = []; uv = []
        for s_, (gr_, a0) in enumerate(((.8, 1), (1, .62), (1.16, .38))):
            for i in range(m_):
                t = i / (m_ - 1); r = np.interp(t, [0, .06, .25, .6, .9, 1], [.013, .02, .031, .026, .013, .002]) * gr_; 
                if d['id'] == 'adaeze': r = .024 * (1 - .55 * t) * (1 + .22 * abs(np.sin(t * 24))) * (gr_ * .4 + .6)
                a = np.linspace(0, 6.2832, n_ + 1); ps.append(np.c_[np.cos(a) * r, np.full(n_ + 1, t * .27 * (1 + .04 * s_)), np.sin(a) * r * .8]); al.append(np.full(n_ + 1, a0)); sh.append(np.full(n_ + 1, .84 + .08 * s_)); uv.append(np.c_[a / 6.2832 * 2, np.full(n_ + 1, t * 1.1)])
        g1 = grid((m_, n_ + 1), False); tail = {'v': np.concatenate(ps), 'uv': np.concatenate(uv), 'al': np.concatenate(al), 'sh': np.concatenate(sh), 'F': np.concatenate([g1 + s_ * m_ * (n_ + 1) for s_ in range(3)])}; tail['F'] = tail['F'][:, ::-1] if True else tail['F']; tail['w'] = np.zeros((len(tail['v']), len(BN))); tail['w'][:, 20] = 1
        fN = np.cross(*(lambda q_: (q_[:, 1] - q_[:, 0], q_[:, 2] - q_[:, 0]))(tail['v'][tail['F']])); 
        if (fN[:, [0, 2]] * tail['v'][tail['F']].mean(1)[:, [0, 2]]).sum() < 0: tail['F'] = tail['F'][:, ::-1]
    # ---- accessories and shoes: vertex colours
    hexm = lambda n_, h: np.tile(hexc(h), (n_, 1)); AC = []
    solid = trimesh.Trimesh(body['v'], body['F'], process=False)
    def tube(a, b, ts, off, bone, col, n_=28, src=solid):
        """A sleeve around a limb, following its real section."""
        ax = norm(b - a); e1 = norm(np.cross(ax, [0, .3, 1])); e2 = np.cross(ax, e1); an = np.linspace(0, 6.2832, n_, endpoint=False); dr = np.cos(an)[:, None] * e1 + np.sin(an)[:, None] * e2; ro = []; L_ = np.linalg.norm(b - a); rad = []
        for t in ts: loc, ray, _ = src.ray.intersects_location(np.tile(a + ax * t, (n_, 1)), dr, multiple_hits=False); r = np.full(n_, .03); r[ray] = np.linalg.norm(loc - (a + ax * t), axis=1); r = np.minimum(r, np.median(r) * 1.45); rad.append(r)
        for t, r, o_ in zip(ts, rad, off): ro.append(a + ax * t + dr * (r + o_)[:, None])
        T_ = {'v': np.concatenate(ro), 'F': grid((len(ts), n_))}; outward(T_, a + ax * np.mean(ts)); T_['w'] = np.zeros((len(T_['v']), len(BN)))
        for i_, q_ in (bone if isinstance(bone, list) else [(bone, 1)]): T_['w'][:, i_] = q_
        T_['c'] = np.concatenate([hexm(n_, h) for h in (col if isinstance(col, list) else [col] * len(ts))]); return T_
    acc = d.get('band') or d.get('cap') or '#f4f4f0'
    fl = np.linalg.norm(j['wr'][0] - j['elb'][0]); AC.append(tube(j['elb'][0], j['wr'][0], [fl - .085, fl - .083, fl - .06, fl - .035, fl - .012, fl - .010], [.001, .006, .008, .008, .006, .001], 10, '#f4f4f0' if d['top'] != '#ffffff' else d['band']))
    ft = {'v': body['v'], 'F': body['F'][(w[body['F']][:, :, 18:20].sum(2) > .5).all(1)]}
    for i in range(2):
        A_, K_ = j['ank'][i], j['knee'][i]; up = norm(K_ - A_); sk = [-.03, .0, .03, .06, .085, .098, .10]; AC.append(tube(A_ - up * .0, K_, np.array(sk) + .005, [.004, .004, .0045, .0045, .005, .005, .0], [(16 + i, .75), (18 + i, .25)], ['#f2f2ee'] * 4 + [d['top'] if d['top'] != '#ffffff' else d['bot'], '#f2f2ee', '#f2f2ee']))
        # shoe: sections along the foot, around the real foot's width and height
        fv = v[:NB][W0[:NB, 18 + i] > .5]; dirf = J(f"toe2-1.{'RL'[i]}") - A_; dirf[1] = 0; dirf = norm(dirf); lat = np.cross(dirf, [0, 1, 0]); s = (fv - A_) @ dirf; s0, s1 = s.min() - .010, s.max() + .012; Ls = s1 - s0; n_ = 30; rows, cols = [], []; an = np.linspace(0, 6.2832, n_, endpoint=False)
        for t in np.r_[.0, .012, .04, np.linspace(.09, .9, 15), .945, .98, 1.0]:
            ss = s0 + t * Ls; m = np.abs(s - ss) < .02; l_ = (fv - A_) @ lat; m = m if m.sum() > 5 else np.abs(s - ss) < .05; lm, lM = np.percentile(l_[m], [2, 98]); cen = (lm + lM) / 2
            hw = np.interp(t, [0, .012, .04, .12, .3, .5, .68, .82, .92, .97, 1], [.004, .018, .027, .034, .035, .039, .047, .047, .038, .025, .006]) * (.94 if f else 1.03); hw = mix(hw, (lM - lm) / 2 + .006, .35 if .1 < t < .85 else 0)
            hi = np.interp(t, [0, .015, .05, .15, .26, .36, .5, .68, .85, .95, 1], [.045, .075, .09, .098, .100, .102, .083, .062, .049, .040, .022]); toe = .010 * max(0, (t - .8) / .2) ** 1.6 + .004 * max(0, (.08 - t) / .08); cen = np.interp(t, [0, .3, .7, 1], [0, .0, .5, .6]) * cen + 0
            c_, s_ = np.cos(an), np.sin(an); X = np.sign(c_) * np.abs(c_) ** .62 * hw; Y = np.where(s_ < 0, -np.abs(s_) ** .35 * .024, np.abs(s_) ** (.95) * (hi - .024)); X = np.where(s_ > 0, X * (1 - .32 * np.abs(s_) ** 2 * (1 if t < .75 else .3)), X * 1.03)
            yy = .024 + Y + toe; rows.append(A_ * [1, 0, 1] + dirf * ss + lat * (cen + X)[:, None] + np.c_[np.zeros(n_), yy, np.zeros(n_)])
            cc = hexm(n_, '#f4f4f1'); so = s_ < -.02; cc[so] = hexc('#ffffff') * .93; cc[s_ < -.93] = hexc(d['bot'] if d['bot'] not in ('#f5f1e6',) else d['top']) * .8; st = (np.abs(np.abs(c_) - .80) < .13) & (s_ > .2) & (.34 < t < .66); cc[st] = hexc(d['top'] if d['top'] not in ('#ffffff', '#f5f1e6') else d['bot']); lace = (s_ > .80) & (.40 < t < .72); cc[lace] = hexc('#dcdcd6') * (.82 if int(t * 40) % 2 else 1.05); cc[(s_ > .2) & (t < .1)] = hexc(d['top'] if d['top'] not in ('#ffffff', '#f5f1e6') else d['bot']); cols.append(cc)
        M_ = {'v': np.concatenate(rows), 'c': np.concatenate(cols), 'F': grid((len(rows), n_))}; outward(M_); M_['w'] = np.zeros((len(M_['v']), len(BN))); M_['w'][:, 18 + i] = 1; AC.append(M_)
    skull = trimesh.Trimesh(body['v'], HPF := body['F'][(headw[body['F']] > .5).all(1)], process=False)
    SL = .02 if d.get('cap') else .14
    def ring(levels, off, col, n_=48, a0=0, a1=6.2832):
        an = np.linspace(a0, a1, n_, endpoint=a1 < 6); dr = np.c_[np.sin(an), np.zeros(n_), -np.cos(an)]; ro = []; sl = SL
        for l_, o_ in zip(levels, off):
            dd = norm(dr + np.c_[np.zeros(n_), sl * dr[:, 2], np.zeros(n_)]); org = np.array([0, ey + LV * hh + l_, HC[2]]); loc, ray, _ = skull.ray.intersects_location(np.tile(org, (n_, 1)), dd, multiple_hits=False); r = np.full(n_, np.nan); r[ray] = np.linalg.norm(loc - org, axis=1); r = np.where(np.isnan(r), np.nanmedian(r), r)
            for _ in range(2): r = (np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4 
            ro.append(org + dd * (r + o_)[:, None])
        T_ = {'v': np.concatenate(ro), 'F': grid((len(levels), n_), a1 > 6)}; outward(T_, HC); T_['w'] = np.zeros((len(T_['v']), len(BN))); T_['w'][:, 20] = 1; T_['c'] = hexm(len(T_['v']), col); return T_
    def headband(col): return ring([-.0128, -.012, -.0085, -.004, 0, .004, .0085, .012, .0128], [-.001, .0024, .0038, .0032, .0038, .0032, .0038, .0024, -.001], col)
    def hat(col):
        lv = [-.012, -.011, .006]; C_ = ring(lv, [.002, .0060, .0068], col); base_ = C_['v'][-48:]; org = np.array([0, ey + LV * hh + .006, HC[2]]); tp = np.array([0, top + .013, HC[2] + .010]); ro = [C_['v']]
        for t in np.linspace(.12, 1, 9): ro.append(mix(org, tp, np.sin(t * np.pi / 2)) + (base_ - org) * max(np.cos(t * np.pi / 2), .001) ** .72)
        C_ = {'v': np.concatenate(ro), 'F': grid((len(ro) - 1 + 3, 48))}; outward(C_, HC); C_['c'] = hexm(len(C_['v']), col); an = np.tile(np.arange(48), len(ro) + 2); C_['c'][an % 8 == 0] *= .82; C_['w'] = np.zeros((len(C_['v']), len(BN))); C_['w'][:, 20] = 1; pass
        an = np.linspace(-1.12, 1.12, 25); fr_ = ring([-.009], [.006], col, 25, -1.12, 1.12)['v'] if False else None; b0 = C_['v'][48:96]; aa_ = np.arctan2(b0[:, 0], -(b0[:, 2] - HC[2])); od = np.argsort(aa_); inn = np.c_[[np.interp(an, aa_[od], b0[od][:, i_]) for i_ in range(3)]].T; ro = []
        for t in np.linspace(0, 1, 6): ex_ = np.cos(an / 1.12 * np.pi / 2) ** .6 * .072 * t; ro.append(inn + np.c_[np.zeros(25), -ex_ * .20 - .021 * (an / 1.12) ** 2 * t, -ex_])
        U_ = np.concatenate(ro); B_ = {'v': np.r_[U_, U_ - [0, .0035, 0]], 'F': np.r_[grid((6, 25), False), grid((6, 25), False)[:, ::-1] + 150]}; nn = np.cross(*(lambda q_: (q_[1] - q_[0], q_[2] - q_[0]))(B_['v'][B_['F'][60]])); B_['F'] = B_['F'] if nn[1] > 0 else B_['F'][:, ::-1]
        ed = [125 + i_ for i_ in range(25)]; B_['F'] = np.r_[B_['F'], [[a_, b_, b_ + 150] for a_, b_ in zip(ed, ed[1:])], [[a_, b_ + 150, a_ + 150] for a_, b_ in zip(ed, ed[1:])], [[b_, a_, b_ + 150] for a_, b_ in zip(ed, ed[1:])], [[b_ + 150, a_, a_ + 150] for a_, b_ in zip(ed, ed[1:])]]; B_['c'] = np.r_[hexm(150, col), hexm(150, col) * .6]; B_['w'] = np.zeros((300, len(BN))); B_['w'][:, 20] = 1; return [C_, B_]
    if d.get('band'): AC.append(headband(d['band']))
    if d.get('cap'): AC += hat(d['cap'])
    if d.get('tail'): 
        a = np.linspace(0, 6.2832, 14, endpoint=False); ro = [np.c_[np.cos(a) * r, np.full(14, y_), np.sin(a) * r * .9] for r, y_ in ((.012, .006), (.019, .009), (.021, .016), (.019, .023), (.012, .026))]; E_ = {'v': np.concatenate(ro), 'F': grid((5, 14))}; outward(E_); E_['c'] = hexm(70, acc); E_['w'] = np.zeros((70, len(BN))); E_['w'][:, 20] = 1; TIE = E_
    AC = join(AC)
    # ---- eyes
    ov, ot, of = [], [], []; 
    for l in open(os.path.join(MH, 'eyes/low-poly/low-poly.obj')):
        q_ = l.split()
        if l[:2] == 'v ': ov.append(1)
        elif l[:3] == 'vt ': ot.append([float(x_) for x_ in q_[1:3]])
        elif l[:2] == 'f ': of.append([[int(y_) - 1 for y_ in x_.split('/')[:2]] for x_ in q_[1:]])
    mp = open(os.path.join(MH, 'eyes/low-poly/low-poly.mhclo')).read().split('verts 0')[1].split(); mp = np.array([int(x_) for x_ in mp[:len(ov)]]); tr = [t_ for f_ in of for t_ in ([f_[0], f_[1], f_[2]], [f_[0], f_[2], f_[3]])[:len(f_) - 2]]; tr = np.array(tr); uq, iv = np.unique(tr.reshape(-1, 2), axis=0, return_inverse=True); EY = {'v': v[mp[uq[:, 0]]], 'uv': np.array(ot)[uq[:, 1]], 'F': iv.reshape(-1, 3)}; EY['w'] = np.zeros((len(uq), len(BN))); EY['w'][:, 20] = 1
    # ---- occlusion, textures
    for G in (SK, CL, AC, EY, HR): G['n'] = normals(G)
    scene = trimesh.util.concatenate([trimesh.Trimesh(G['v'], G['F'], process=False) for G in ((SK, CL) if EXTRA else (SK, CL, AC))] + ([] if EXTRA else [trimesh.Trimesh(shells[-1]['v'], shells[-1]['F'], process=False)]))
    for G in (SK, CL, AC): G['ao'] = ao(scene, G['v'], G['n'])
    AC['c'] = np.clip(AC['c'], 0, 1) * (.45 + .55 * AC['ao'])[:, None]
    W, Hh = 1536, 1024; rad_ = np.linalg.norm((SK['v'] - HC)[:, [0, 2]], axis=1)[SK['F']].mean(1); im, cov = raster(SK['uv'], SK['F'][np.argsort(rad_)], np.c_[SK['v'], SK['n'], SK['ao'], SK['lip'], SK['hd']], W, Hh); q_ = im[..., :3]; nm = im[..., 3:6]; X, Y, Z = q_[..., 0], q_[..., 1], q_[..., 2]; hdm = im[..., 8] > .5; front = hdm & (Z < HC[2] - .0)
    skin = hexc(d['skin']); lum = skin.mean(); col = np.tile(skin, (Hh, W, 1)); redt = np.array([1.05, .86, .84]) if lum > .45 else np.array([1.02, .90, .88]); mul = lambda m, c_: col.__imul__(1 + (np.asarray(c_) - 1) * m[..., None])
    MK = [np.zeros((Hh, W))] * 5
    blob = lambda c_, r_: np.exp(-(((q_ - c_) / r_) ** 2).sum(-1)); nose = SK['v'][(SK['hd'] > .5) & (np.abs(SK['v'][:, 0]) < .01) & (SK['v'][:, 1] < ey - .02) & (SK['v'][:, 1] > ey - .06)]; nose = nose[nose[:, 2].argmin()]
    mul(np.clip(.5 + .5 * noise(q_ * 55, 1, 3), 0, 1), [.985, .94, .93]); mul(np.clip(noise(q_ * 260, 2, 2), 0, 1) * .5, [.95, .92, .90])
    for s_ in (0, 1):
        e = ec[s_]; sg = 1 - 2 * s_; mul(blob([e[0] + sg * .012, ey - .036, nose[2] + .035], [.022, .018, .05]) * .5, redt)
        mul(blob([e[0], ey - .003, ez], [.021, .014, .03]) * .55, [.84, .76, .76] if lum > .45 else [.82, .78, .78]); mul(blob([e[0] + 0 * sg, ey - .019, ez + .002], [.016, .005, .02]) * .35, [.88, .80, .82])
        # lash line, brow
        el = eye[s_]; dx = X - e[0]; rx = .0165; upl = ey + .0052 * np.sqrt(np.clip(1 - (dx / rx) ** 2, 0, 1)) + .0005; lw = ey - .0052 * np.sqrt(np.clip(1 - (dx / rx) ** 2, 0, 1)); on = front & (np.abs(dx) < rx) & (Z < ez + .02)
        up_ = np.exp(-((Y - upl) / .0016) ** 2) * on; mul(np.clip(up_, 0, 1) * (.85 if f else .6), [.16, .13, .13]); mul(np.exp(-((Y - lw) / .0014) ** 2) * on * (.45 if f else .3), [.3, .24, .24])
        t = (dx * sg + .017) / .040; arc = ey + .0205 + .0052 * np.sin(np.clip(t, 0, 1) * 2.3) - .0035 * np.clip(t - .55, 0, 1) * 2 + (0.0015 if f else -.001); wd = (.0043 if not f else .0030) * np.interp(t, [0, .12, .5, 1], [.55, 1, .9, .25]); st = noise(np.stack([X * 900 + Y * 700 * sg, Y * 260, X * 0], -1), 9, 2)
        b_ = np.exp(-np.abs((Y - arc) / wd) ** 2.6) * (sm(-.06, .06, t) * sm(1.08, .86, t)) * front * (Z < ez + .05); hc = hexc(d['hair']) * .75 + .02; kb = np.clip(b_ * (.34 + .85 * hairs(b_, 1.1, ang=1.95 * np.sign(np.average(np.arange(W), weights=b_.sum(0)) - .714 * W), den=.16)), 0, 1) * k['brow'] * .92
        if EXTRA: MK[0] = np.maximum(MK[0], kb)
        else: col[:] = col * (1 - kb[..., None]) + hc * kb[..., None]
    lp = sm(.30, .62, im[..., 7]) * front; lc = skin * ([.90, .64, .63] if lum > .45 else [.92, .68, .70]) * (np.array([1.04, .92, .95]) if f else 1); col[:] = col * (1 - .78 * lp[..., None]) + lc * .78 * lp[..., None]
    lv_ = SK['v'][(SK['lip'] > .5) & (SK['hd'] > .5)]; my = np.median(lv_[:, 1]); mz = lv_[:, 2].min(); mw = np.abs(lv_[:, 0]).max(); jaw_ = front & (Y < ey - .02)
    if k['beard'] or EXTRA:
        chinp = SK['v'][(SK['hd'] > .5) & (np.abs(SK['v'][:, 0]) < .01) & (SK['v'][:, 1] < my - .02) & (SK['v'][:, 1] > my - .055)]; cy = chinp[:, 1].min(); aa_ = np.abs(np.arctan2(X, -(Z - HC[2]))); upb = np.interp(aa_, [0, .22, .38, .7, 1.1, 1.45, 1.6], [my + .021, my + .020, my + .006, my - .004, ey - .035, ey + .0, ey]); bm = sm(-.004, .010, upb - Y) * sm(cy - .028, cy + .004, Y) * sm(1.62, 1.42, aa_) * (1 - lp) * (1 - .8 * blob([0, my - .011, mz], [.010, .005, .02])); dots = .40 + .72 * hairs(bm, 1 if EXTRA else k['beard']); kb = np.clip(bm * dots * (.22 + .72 * k['beard']), 0, .92); hc = hexc(d['hair']) * .7 + .03
        if EXTRA: bm = bm * sm(cy - .022 + .045 * aa_, cy + .004 + .045 * aa_, Y); MK[2] = bm * dots; MK[3] = MK[2] * sm(.40, .32, aa_) * (1 - .0 * bm); MK[4] = MK[2] * sm(my - .001, my + .004, Y) * sm(.42, .34, aa_)
        else: col[:] = col * (1 - kb[..., None]) + mix(skin * .5, hc, .6) * kb[..., None]
    # scalp under the hair, joints
    den = (Y - hline(q_.reshape(-1, 3)).reshape(Y.shape)) / .02; sc_ = sm(-.2, .9, den) * hdm; hc = hexc(d['hair']) * .8
    if EXTRA: MK[1] = sc_
    else: col[:] = col * (1 - .9 * sc_[..., None]) + hc * .9 * sc_[..., None]
    for i in range(2): mul(blob(j['knee'][i] + [0, .0, -.05], [.045, .045, .05]) * .6, redt * .97); mul(blob(j['elb'][i] + [0, 0, .03], [.035, .035, .04]) * .6, redt * .96); mul(blob(j['gal'][i] * .08 + j['wr'][i], [.045] * 3) * .5, redt)
    aoo = np.maximum(im[..., 6], np.where(Y < ank + .16, .85, .35)); col *= (1 - (1 - aoo)[..., None] * np.array([.70, .79, .81])); col = np.clip(col, 0, 1)
    if EXTRA: # what a player of one's own needs: a bare head, the masks of hair and beards, a cap and a headband that fit
        Image.fromarray((col[::-1] * 255).astype(np.uint8)).save(f"{OUT}/{d['id']}-bare.webp", quality=84, method=6)
        x0 = int(W * .41); mk = np.concatenate([m_[::-1][:, x0:] for m_ in MK]); Image.fromarray((np.clip(mk, 0, 1) * 255).astype(np.uint8)).save(f"{OUT}/{d['id']}-masks.webp", quality=80, method=6)
        gear = {}; bare = trimesh.Trimesh(SK['v'], SK['F'], process=False)
        for n_, lv_, sl_ in (('band', .64, .14), ('cap', .56, .02)):
            LV, SL = lv_, sl_; G = headband('#ffffff') if n_ == 'band' else join(hat('#ffffff')); G['n'] = normals(G); G['c'] = np.clip(G['c'], 0, 1)[:, 0] * (.5 + .5 * ao(trimesh.util.concatenate([bare, trimesh.Trimesh(G['v'], G['F'], process=False)]), G['v'], G['n'])); gear[n_] = G
        gear['scalp'] = {'v': BARE['v'], 'n': BARE['hn'], 'F': BARE['F'], 'c': np.clip(BARE['den'] / 8 + .125, 0, 1)}
        hv = SK['v'][SK['hd'] > .5]; near = lambda x0_, x1_, y0_, y1_: hv[(np.abs(hv[:, 0]) >= x0_) & (np.abs(hv[:, 0]) <= x1_) & (hv[:, 1] > y0_) & (hv[:, 1] < y1_)]; side = hv[(np.abs(hv[:, 1] - ey) < .012) & (np.abs(hv[:, 2] - HC[2]) < .02)]
        fl_ = lambda a: np.round(np.asarray(a, float), 5).tolist(); buf = b''; meta = {'ey': fl_(ey), 'hh': fl_(hh), 'hc': fl_(HC), 'tie': fl_(tie), 'eyes': fl_(ec), 'face': fl_(near(.012, .05, ey - .02, ey + .022)[:, 2].min()), 'bridge': fl_(near(0, .008, ey - .008, ey + .004)[:, 2].min()), 'wide': fl_(np.abs(side[:, 0]).max()), 'skin': d['skin'], 'beard': k['beard'], 'hair': k['hair'], 'parts': {}}
        def put(a, t):
            nonlocal buf; buf += b'\0' * (-len(buf) % 4); o_ = len(buf); buf += np.ascontiguousarray(a).astype(t).tobytes(); return o_
        for n_, G in gear.items(): N = len(G['v']); meta['parts'][n_] = {'n': N, 'i': [put(G['F'], '<u2'), G['F'].size], 'p': put(np.round(G['v'] * 16000), '<i2'), 'nm': put(np.round(G['n'] * 127), 'i1'), 'c': put(np.clip(G['c'], 0, 1) * 255, 'u1')}
        js = json.dumps(meta, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(f"{OUT}/{d['id']}-extra.bin", 'wb').write(struct.pack('<I', len(js)) + js + buf); print(d['id'], len(buf) // 1024, 'Ko', {n_: len(G['v']) for n_, G in gear.items()}, meta['face'], meta['bridge'], meta['wide'], flush=True); return
    Image.fromarray((col[::-1] * 255).astype(np.uint8)).save(f"{OUT}/{d['id']}-skin.webp", quality=86, method=6)
    # cloth texture and wrinkle normals
    W, Hh = 1536, 768; ks_ = ['v', 'ao', 'kind', 'fs', 'fp', 'lt', 'at', 'aw', 'col', 'hem', 'slv']; im, cov = raster(CL['uv'], CL['F'], np.c_[tuple(CL[z] for z in ks_)], W, Hh); q_ = im[..., :3]; a_ = {z: im[..., 2 + i_] for i_, z in enumerate(ks_) if i_}; tc, bc = hexc(d['top']), hexc(d['bot']); trim = hexc(acc if acc != d['top'] else d['bot']); kd = a_['kind'].round(); X, Y, Z = q_[..., 0], q_[..., 1], q_[..., 2]
    col = np.where((kd == 0)[..., None], tc, bc); lay = lambda m, c_: col.__setitem__(slice(None), col * (1 - m[..., None]) + np.asarray(c_) * m[..., None]); line = lambda x_, a0, a1: sm(a0 - .0012, a0 + .0012, x_) * sm(a1 + .0012, a1 - .0012, x_); on = kd == 0; wv = lambda c_: c_ * .86 if c_.mean() > .5 else c_ * 1.25 + .03
    lay(on * line(a_['col'], -.01, .012) * (a_['fs'] < .02), trim); 
    if not f: lay(on * line(a_['slv'], -.01, .014) * (a_['aw'] > .5), trim)
    style = sum(map(ord, d['id'])) % 4; side_ = sm(.0, .004, np.abs(X) - (.125 if not f else .105)) * (1 - sm(.1, .5, a_['aw'])) * sm(shy - .02, shy - .10, Y)
    lay(on * side_ * .9, wv(tc) if style % 2 else trim)
    if style == 0: lay(on * line(Y - np.abs(X) * .35, shy - .115, shy - .085), trim)
    if style == 1: lay(on * sm(shy - .035, shy - .038, Y + np.abs(X) * .25 - .03) * 0 + on * line(Y, shy - .16, shy - .155) + on * line(Y, shy - .148, shy - .143), trim)
    if style == 2: lay(on * sm(-.002, .002, X * .6 + (Y - shy + .17)) * .85, wv(tc))
    if style == 3: lay(on * sm(shy - .055, shy - .052, Y - np.abs(X) * .25), wv(tc))
    lay(on * (np.hypot((X - .062) / 1.5, Y - (shy - .075)) < .0085) * (Z < 0) * 1., trim); lay((kd == 1) * line(np.abs(a_['lt'] * .43 - .0), .0, 5.) * sm(.128, .134, np.abs(X)) * (0 if f else 1), trim if np.abs(trim - bc).sum() > .3 else tc); lay((kd > 0) * line(a_['fp'], -.01, .006), trim if f else bc * .85); lay((kd == 1) * line(Y, hipy + .062, hipy + .11) * (0 if f else 1), bc * .8)
    h_ = noise(q_ * [60, 22, 60] + noise(q_ * 14, 21, 2)[..., None] * 1.6, 11, 3); h_ = np.sign(h_) * np.abs(h_) ** 1.3; amp = np.where(kd == 0, .0022 * (.35 + sm(shy - .05, hipy + .08, Y) + .5 * a_['aw']), .0024) * (.55 if f else 1) * np.where(kd == 2, .15, 1); weave = np.random.RandomState(3).randn(Hh, W) * .00005; seam = .0009 * (np.exp(-((a_['fs'] - .017) / .0015) ** 2) * on + np.exp(-((a_['fp'] - .016) / .0015) ** 2) * (kd == 1)); hgt = gaussian_filter(h_ * amp, 1.2) + weave - seam
    du, dv = np.gradient(q_, axis=1), np.gradient(q_, axis=0); lu, lv2 = np.linalg.norm(du, axis=-1), np.linalg.norm(dv, axis=-1); med = np.median(lu[cov]); lu, lv2 = np.clip(lu, med * .3, med * 4), np.clip(lv2, med * .3, med * 4); gx, gy = np.gradient(hgt, axis=1) / lu, np.gradient(hgt, axis=0) / lv2; gx[~cov] = 0; gy[~cov] = 0; nn = norm(np.stack([-np.clip(gx, -1, 1), -np.clip(gy, -1, 1), np.ones_like(gx)], -1))
    col = np.clip(col * (.42 + .58 * a_['ao'])[..., None] * (1 + np.clip(h_ * amp * 40, -.12, .10))[..., None], 0, 1); Image.fromarray((col[::-1] * 255).astype(np.uint8)).save(f"{OUT}/{d['id']}-cloth.webp", quality=84, method=6); Image.fromarray(((nn[::-1] * .5 + .5) * 255).astype(np.uint8)).resize((W // 2, Hh // 2), Image.LANCZOS).save(f"{OUT}/{d['id']}-folds.webp", quality=88, method=6)
    # ---- pack
    buf = b''; meta = {'id': d['id'], 'hs': round((.955 if f else 1.02) * (1 + (k['hgt'] - .55) * .12), 4), 'iris': k['iris'], 'eyeUp': float(ey), 'j': {a: np.round(b, 5).tolist() for a, b in j.items()}, 'tie': np.round(tie, 5).tolist(), 'parts': {}}; tris = 0
    def put(a, t):
        nonlocal buf; buf += b'\0' * (-len(buf) % 4); o_ = len(buf); buf += np.ascontiguousarray(a).astype(t).tobytes(); return o_
    HR['c'] = np.c_[HR['sh'], HR['sh'], HR['sh'], HR['al']]; PT = {'skin': SK, 'cloth': CL, 'plain': AC, 'eyes': EY, 'hair': HR}
    if tail is not None: tail['n'] = normals(tail); tail['c'] = np.c_[tail['sh'], tail['sh'], tail['sh'], tail['al']]; PT['tail'] = tail; TIE['n'] = normals(TIE); PT['tie'] = TIE
    for n_, G in PT.items():
        N = len(G['v']); assert N < 65536; wi = np.argsort(-G['w'], 1)[:, :4]; ww = np.take_along_axis(G['w'], wi, 1); ww = np.round(ww / ww.sum(1, keepdims=True) * 255); ww[:, 0] += 255 - ww.sum(1); e = {'n': N, 'i': [put(G['F'], '<u2'), G['F'].size], 'p': put(np.round(G['v'] * 16000), '<i2'), 'nm': put(np.c_[np.round(G['n'] * 127), np.zeros(N)], 'i1'), 'si': put(wi, 'u1'), 'sw': put(ww, 'u1')}; tris += len(G['F'])
        if 'uv' in G: e['uv'] = put(G['uv'], '<f4')
        if 'c' in G: cc = G['c']; cc = np.c_[cc, np.ones(N)] if cc.shape[1] == 3 else cc; e['c'] = put(np.clip(cc, 0, 1) * 255, 'u1')
        if 'ex' in G: # sparse: vertex list, then positions and normals as signed bytes
            ex = G['ex']; ix = np.where(np.abs(ex).max(1) > 2e-5)[0]; ks_ = [float(np.abs(ex[:, 3 * i:3 * i + 3]).max()) for i in range(3)]; n0 = normals(G)
            q_ = G['v']; lipv = (G['lip'] > .45) & (np.abs(q_[:, 0]) < .03) & (G['ao'] > .3); lx, ly, lz = q_[lipv].mean(0); front = np.array([q_[lipv][np.argsort(np.abs(q_[lipv][:, 0] - x_))[:12], 2].min() for x_ in q_[:, 0]])
            mo = np.where((np.abs(q_[:, 0]) < .04) & (np.abs(q_[:, 1] - ly) < .035) & (q_[:, 2] > front + .0025) & (q_[:, 2] < lz + .08) & (G['ao'] < .42))[0]; print('   mouth', len(mo), flush=True); e['mo'] = [len(mo), put(mo, 'u2')]
            e['ex'] = {'n': len(ix), 'k': ks_, 'i': put(ix, 'u2'), 'm': [[put(np.round(ex[ix, 3 * i:3 * i + 3] / ks_[i] * 127), 'i1'), put(np.round(np.clip((normals({**G, 'v': G['v'] + ex[:, 3 * i:3 * i + 3]}) - n0)[ix] / 2, -1, 1) * 127), 'i1')] for i in range(3)]}
        meta['parts'][n_] = e
    js = json.dumps(meta, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(f"{OUT}/{d['id']}.bin", 'wb').write(struct.pack('<I', len(js)) + js + buf); print('  ', tris, 'triangles', {n_: len(G['F']) for n_, G in PT.items()}, len(buf) // 1024, 'Ko', flush=True)

if __name__ == '__main__' and EXTRA: ids = sys.argv[2:] or [d['id'] for d in PL]; [build(d) for d in PL if d['id'] in ids]
elif __name__ == '__main__':
    e = Image.open(os.path.join(MH, 'eyes/materials/brown_eye.png')).convert('RGB').resize((512, 512), Image.LANCZOS); e.save(f'{OUT}/eye.webp', quality=88)
    r = np.random.RandomState(7); n = 512; t = np.zeros((n, n)); 
    for s, a in ((1, .5), (3, .35), (9, .3)): t += a * gaussian_filter(r.randn(n, n), (26 * s ** .3, s * .8), mode='wrap') / gaussian_filter(r.randn(n, n), (26 * s ** .3, s * .8), mode='wrap').std()
    t = np.clip(.5 + t * .28, 0, 1); al = gaussian_filter(r.randn(n, n), (14, .9), mode='wrap'); al = np.clip(.5 + .3 * al / al.std(), 0, 1); Image.fromarray((np.stack([.45 + .55 * t] * 3 + [al], -1) * 255).astype(np.uint8)).save(f'{OUT}/strands.webp', quality=90, method=6)
    ids = sys.argv[2:] or [d['id'] for d in PL]; [build(d) for d in PL if d['id'] in ids]
