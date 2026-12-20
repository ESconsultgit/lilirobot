"""Découpe une planche de véhicules Gemini (fond magenta, 2 rangées : vue de face en haut, vue de dos en bas).
Écrit img/v/<nom>.webp et met à jour img/v/vehicules.json : [largeur, hauteur, x du centre au sol, y du centre au sol].
Toutes les planches sont mises à la même échelle (ECH) pour que les tailles restent comparables d'une marque à l'autre.
Option --sans-jaune : efface les fines bandes jaunes (pour ne pas ressembler à une vraie marque).
Usage : python3 cut_vehicules.py <planche.jpg> [--sans-jaune] <noms…> (rangée du haut puis rangée du bas, de gauche à droite)"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ECH = 0.3
ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ICI, '..', 'img', 'v')
args = sys.argv[1:]; src = args.pop(0); nojaune = '--sans-jaune' in args; names = [a for a in args if not a.startswith('--')]
a = np.asarray(Image.open(os.path.join(ICI, 'sources', src)).convert('RGB')).astype(float)
H, W, _ = a.shape
if nojaune:
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    yel = (r > 150) & (g > 140) & (b < 110) & (r - b > 90) & (np.abs(r - g) < 70)
    thin = yel & ~ndimage.binary_opening(yel, iterations=4)
    thin = ndimage.binary_dilation(thin, iterations=2) & (r - b > 40)
    grn = (g > r + 25) & (g > b + 25)
    # remplace chaque pixel jaune par le vert le plus proche
    idx = ndimage.distance_transform_edt(~grn, return_distances=False, return_indices=True)
    a[thin] = a[idx[0][thin], idx[1][thin]]
bg = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3)]), 0)
d = np.abs(a - bg).sum(2)
# ombre = magenta assombri (rouge ≈ bleu) : un véhicule rose (rouge >> bleu) n'est pas pris pour une ombre
shadow = (a[..., 0] - a[..., 1] > 60) & (a[..., 2] - a[..., 1] > 25) & (a[..., 1] < 135) & (d > 40) & (np.abs(a[..., 0] - a[..., 2]) < 45) & (a[..., 2] > 110)
al = np.clip((d - 70) / 110, 0, 1); al[shadow] = 0
fg = al > 0.5
lab, n = ndimage.label(ndimage.binary_dilation(fg | shadow, iterations=6))
objs = ndimage.find_objects(lab)
boxes = [(sl[0].start, sl[0].stop, sl[1].start, sl[1].stop) for sl in objs if (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) > 6000]
boxes.sort(key=lambda b: b[2]); merged = []
for bx in boxes:
    for i, m in enumerate(merged):
        if bx[2] < m[3] and bx[3] > m[2] and bx[0] < m[1] and bx[1] > m[0]:
            merged[i] = (min(m[0], bx[0]), max(m[1], bx[1]), min(m[2], bx[2]), max(m[3], bx[3])); break
    else: merged.append(bx)
midy = H / 2
merged = sorted([m for m in merged if (m[0] + m[1]) / 2 < midy], key=lambda m: m[2]) + sorted([m for m in merged if (m[0] + m[1]) / 2 >= midy], key=lambda m: m[2])
assert len(merged) == len(names), (len(merged), len(names), merged)
mp = os.path.join(OUT, 'vehicules.json'); meta = json.load(open(mp)) if os.path.exists(mp) else {}
for (y0, y1, x0, x1), name in zip(merged, names):
    sub = a[y0:y1, x0:x1]; s_al = al[y0:y1, x0:x1]; sh = shadow[y0:y1, x0:x1]
    safe = np.maximum(s_al, 1e-3)[..., None]
    col = np.where(s_al[..., None] > 0.02, (sub - (1 - s_al[..., None]) * bg) / safe, 0)
    out = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    out[..., :3] = np.clip(col, 0, 255); out[..., 3] = np.clip(s_al * 255, 0, 255)
    dark = np.clip((bg[0] - sub[..., 0]) / 255 * 1.4 + 0.12, 0, 0.4); m = sh & (s_al < 0.05)
    out[m, :3] = 0; out[m, 3] = (dark[m] * 255).astype(np.uint8)
    ys, xs = np.nonzero(s_al > 0.5)
    xb = (xs.min() + xs.max()) / 2; yb = ys.max() - 0.25 * (ys.max() - ys.min())
    im = Image.fromarray(out, 'RGBA'); nw, nh = round(im.width * ECH), round(im.height * ECH)
    im.resize((nw, nh), Image.LANCZOS).save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=86, method=6)
    meta[name] = [nw, nh, round(xb * ECH, 1), round(yb * ECH, 1)]
    print(name, meta[name])
json.dump(meta, open(mp, 'w'), indent=0)
