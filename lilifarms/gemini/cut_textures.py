"""Découpe une planche Gemini de textures de champ (carrés vus du dessus, séparés par du magenta).
Chaque carré est recadré, rendu raccordable sans couture (fondu sur les bords) et enregistré
en img/t/<nom>.webp (256 × 256). Les rangs doivent être verticaux sur la planche.
Usage : python3 cut_textures.py <planche.jpg> <noms…> (de gauche à droite)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ICI, '..', 'img', 't'); os.makedirs(OUT, exist_ok=True)
src, names = sys.argv[1], sys.argv[2:]
a = np.asarray(Image.open(os.path.join(ICI, 'sources', src)).convert('RGB')).astype(float)
mag = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 90)
lab, n = ndimage.label(ndimage.binary_opening(~mag, iterations=3))
objs = [o for o in ndimage.find_objects(lab) if (o[0].stop - o[0].start) * (o[1].stop - o[1].start) > 20000]
objs.sort(key=lambda o: o[1].start)
assert len(objs) == len(names), (len(objs), len(names))
S = 256
for o, name in zip(objs, names):
    norows = name.endswith('!'); name = name.rstrip('!')
    y0, y1, x0, x1 = o[0].start, o[0].stop, o[1].start, o[1].stop
    m = 0.04  # on enlève un peu de bord (anti-crénelage avec le magenta)
    dy, dx = int((y1 - y0) * m), int((x1 - x0) * m)
    t = a[y0 + dy:y1 - dy, x0 + dx:x1 - dx]
    # largeur = un nombre entier de rangs, pour que le bord gauche raccorde avec le bord droit
    if norows:
        im = Image.fromarray(t.astype(np.uint8)).resize((S, S), Image.LANCZOS); t = np.asarray(im).astype(float)
        sh = np.roll(np.roll(t, S // 2, 0), S // 2, 1); u = np.abs(np.linspace(-1, 1, S))
        w = np.clip((np.maximum(u[None, :], u[:, None]) - 0.5) / 0.5, 0, 1)[..., None]
        Image.fromarray(np.clip(t * (1 - w) + sh * w, 0, 255).astype(np.uint8)).save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=86, method=6)
        print(name, 'sans rangs'); continue
    prof = t.mean(axis=(0, 2)); prof = prof - prof.mean(); H0, W0 = t.shape[:2]
    ac = np.correlate(prof, prof, 'full')[W0 - 1:]
    lo, hi = W0 // 14, W0 // 3
    per = lo + int(np.argmax(ac[lo:hi]))
    nrow = max(1, int(W0 // per)); Wc = int(round(nrow * per))
    t = t[:, :Wc]
    im = Image.fromarray(t.astype(np.uint8)).resize((S, S), Image.LANCZOS)
    t = np.asarray(im).astype(float)
    # haut et bas : les rangs sont verticaux, on fond avec la texture décalée d'une demi-hauteur
    sh = np.roll(t, S // 2, 0)
    v = np.abs(np.linspace(-1, 1, S))
    w = np.clip((v - 0.6) / 0.4, 0, 1)[:, None, None]
    t2 = t * (1 - w) + sh * w
    # gauche et droite : petit fondu sur quelques pixels
    e = 6
    for k in range(e):
        al = 0.5 * (1 - k / e)
        l, r = t2[:, k].copy(), t2[:, S - 1 - k].copy()
        t2[:, k] = l * (1 - al) + r * al; t2[:, S - 1 - k] = r * (1 - al) + l * al
    print(name, 'rangs', nrow, 'période', per)
    Image.fromarray(np.clip(t2, 0, 255).astype(np.uint8)).save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=86, method=6)
    print(name, (x1 - x0, y1 - y0))
