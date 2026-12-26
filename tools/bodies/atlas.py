"""Packs the photographs of tools/crowd.mjs into assets/crowd.webp. usage: python tools/bodies/atlas.py <dir of photographs>
18 x 16 cells of 112 x 144. Alpha: 0 nothing, about .62 a shirt the game may recolour, 1 the rest."""
import sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
D = sys.argv[1]; W, H, C, R = 112, 144, 18, 16; out = np.zeros((R * H, C * W, 4), np.uint8)
for p in range(12):
    im = np.asarray(Image.open(f'{D}/s{p}_rgb.png').convert('RGBA')).astype(np.float32) / 255; mk = np.asarray(Image.open(f'{D}/s{p}_mask.png').convert('RGBA')).astype(np.float32) / 255
    for c in range(24):
        a = im[:, c * 224:(c + 1) * 224]; m = mk[:, c * 224:(c + 1) * 224]; half = lambda x: x.reshape(H, 2, W, 2, -1).mean((1, 3))
        al = half(a[..., 3:]); rgb = half(a[..., :3] * a[..., 3:]) / np.maximum(al, 1e-3); ms = half(m[..., :1] * m[..., 3:]) / np.maximum(al, 1e-3); ok = al[..., 0] > .5
        i = distance_transform_edt(~ok, return_indices=True)[1]; rgb = np.where(ok[..., None], rgb, rgb[i[0], i[1]]); shirt = ms[..., 0] > .5
        A = np.where(ok, np.where(shirt, .62, 1.), 0); A[[0, -1]] = 0; A[:, [0, -1]] = 0
        n = p * 24 + c; y, x = n // C * H, n % C * W; out[y:y + H, x:x + W] = np.round(np.dstack([np.clip(rgb, 0, 1), A]) * 255)
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'crowd.webp'); Image.fromarray(out).save(f, quality=82, method=6, exact=True); print(os.path.getsize(f) // 1024, 'Ko')
