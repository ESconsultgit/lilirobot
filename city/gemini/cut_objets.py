"""Découpe une planche d'objets sans dalle (arbres, voitures…) : un objet par groupe de taches,
de gauche à droite (et de haut en bas si rows=2). Les ombres magenta foncé deviennent des ombres
noires transparentes. Écrit img/b/<nom>.webp et ajoute dans img/b/objets.json la taille et le point
d'ancrage (pied de l'objet).
Usage : python3 cut_objets.py <planche.jpg> <hauteur cible px> <rows> <noms…>"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ICI, '..', 'img', 'b')
src, target, rows = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); names = sys.argv[4:]
a = np.asarray(Image.open(os.path.join(ICI, 'sources', src)).convert('RGB')).astype(float)
H, W, _ = a.shape
bg = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3)]), 0)
d = np.abs(a - bg).sum(2)
# ombre : encore magenta (R≈B, G bas) mais plus sombre
shadow = (a[..., 0] - a[..., 1] > 60) & (a[..., 2] - a[..., 1] > 25) & (a[..., 1] < 135) & (d > 40)
al = np.clip((d - 70) / 110, 0, 1); al[shadow] = 0
fg = al > 0.5
lab, n = ndimage.label(ndimage.binary_dilation(fg | shadow, iterations=6))
objs = ndimage.find_objects(lab)
boxes = [(sl[0].start, sl[0].stop, sl[1].start, sl[1].stop) for sl in objs if (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) > 4000]
# fusion des boîtes qui se chevauchent en x (et en y)
boxes.sort(key=lambda b: (b[2]))
merged = []
for b in boxes:
    for i, m in enumerate(merged):
        if b[2] < m[3] and b[3] > m[2] and b[0] < m[1] and b[1] > m[0]:
            merged[i] = (min(m[0], b[0]), max(m[1], b[1]), min(m[2], b[2]), max(m[3], b[3])); break
    else:
        merged.append(b)
if rows == 2:
    midy = H / 2; top = sorted([m for m in merged if (m[0] + m[1]) / 2 < midy], key=lambda m: m[2]); bot = sorted([m for m in merged if (m[0] + m[1]) / 2 >= midy], key=lambda m: m[2]); merged = top + bot
else:
    merged.sort(key=lambda m: m[2])
assert len(merged) == len(names), (len(merged), len(names), merged)
mp = os.path.join(OUT, 'objets.json'); meta = json.load(open(mp)) if os.path.exists(mp) else {}
for (y0, y1, x0, x1), name in zip(merged, names):
    sub = a[y0:y1, x0:x1]; s_al = al[y0:y1, x0:x1]; sh = shadow[y0:y1, x0:x1]
    safe = np.maximum(s_al, 1e-3)[..., None]
    col = np.where(s_al[..., None] > 0.02, (sub - (1 - s_al[..., None]) * bg) / safe, 0)
    out = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    out[..., :3] = np.clip(col, 0, 255); out[..., 3] = np.clip(s_al * 255, 0, 255)
    # ombre noire douce
    dark = np.clip((bg[0] - sub[..., 0]) / 255 * 1.4 + 0.12, 0, 0.4)
    m = sh & (s_al < 0.05)
    out[m, :3] = 0; out[m, 3] = (dark[m] * 255).astype(np.uint8)
    # pied : bas de la tache non-ombre, au milieu de l'ombre
    ys, xs = np.nonzero(s_al > 0.5); yb = ys.max(); xb = float(np.median(xs[ys >= yb - 6]))
    ays = np.nonzero(sh.any(1))[0]
    if len(ays): sy = (ays.min() + ays.max()) / 2; yb = max(yb - 4, sy)
    sc = (-target / 1000) if target < 0 else target / (yb - ys.min())
    if target < 0:  # véhicules : ancrage au centre de la voiture, au sol
        xb = (xs.min() + xs.max()) / 2; yb = ys.max() - 0.22 * (ys.max() - ys.min())
    im = Image.fromarray(out, 'RGBA'); nw, nh = round(im.width * sc), round(im.height * sc)
    im.resize((nw, nh), Image.LANCZOS).save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=84, method=6)
    meta[name] = [nw, nh, round(xb * sc, 1), round(yb * sc, 1)]
    print(name, nw, nh, meta[name])
json.dump(meta, open(mp, 'w'), indent=0)
