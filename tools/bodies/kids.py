"""Packs the photographs of tools/kids.mjs into assets/kids.webp (10 x 11 cells of 160). usage: python tools/bodies/kids.py <dir>"""
import sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
out = []
for p in ('s10', 's11'):
    a = np.asarray(Image.open(f'{sys.argv[1]}/{p}.png').convert('RGBA')).astype(np.float32) / 255; H, W = a.shape[0] // 2, a.shape[1] // 2; half = lambda x: x.reshape(H, 2, W, 2, -1).mean((1, 3))
    al = half(a[..., 3:]); rgb = half(a[..., :3] * a[..., 3:]) / np.maximum(al, 1e-3); ok = al[..., 0] > .5; i = distance_transform_edt(~ok, return_indices=True)[1]; out.append(np.dstack([np.where(ok[..., None], rgb, rgb[i[0], i[1]]), al[..., 0]]))
o = np.round(np.clip(np.hstack(out), 0, 1) * 255).astype(np.uint8); f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'kids.webp')
Image.fromarray(o).save(f, quality=84, method=6, exact=True); print(o.shape, os.path.getsize(f) // 1024, 'Ko')
