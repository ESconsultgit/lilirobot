"""Découpe les planches Gemini de Lili City en sprites calés sur la grille.

Usage : python3 cut.py            (traite toutes les planches de PLANCHES)
        python3 cut.py --debug    (écrit aussi des images de contrôle dans gemini/debug/)

Pour chaque bâtiment : retire le fond magenta, mesure la dalle (pointe du bas,
coins gauche et droit au niveau du sol), met le bâtiment à l'échelle pour que la
dalle fasse exactement `taille × 256 px` de large, et enregistre `img/b/<nom>.webp`.
Le fichier `img/b/sprites.json` donne pour chaque sprite la position de la pointe
du bas de la dalle (ax, ay) et la largeur de la dalle (pw), en pixels du sprite.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, 'sources')
OUT = os.path.join(ICI, '..', 'img', 'b')
DBG = os.path.join(ICI, 'debug')
PX = 256  # largeur d'une case dans les sprites

# planche -> (taille en cases, noms des bâtiments de gauche à droite)
PLANCHES = {
    'maisons-faible.jpg': (1, ['R1-1', 'R1-2', 'R1-3']),
    'maisons-moyenne.jpg': (1, ['R2-1', 'R2-2', 'R2-3']),
    'maisons-forte.jpg': (1, ['R3-1', 'R3-2', 'R3-3']),
    'tour-R3-1.jpg': (1, ['R3-1']),  # v16 : tours redessinées une par une, plus larges
    'tour-R3-2.jpg': (1, ['R3-2']),
    'tour-R3-3.jpg': (1, ['R3-3']),
    'commerces-faible.jpg': (1, ['C1-1', 'C1-2', 'C1-3']),
    'commerces-moyenne.jpg': (1, ['C2-1', 'C2-2', 'C2-3']),
    'commerces-forte.jpg': (1, ['C3-1', 'C3-2', 'C3-3']),
    'tour-C3-1.jpg': (1, ['C3-1']),  # v18 : tours de bureaux redessinées une par une
    'tour-C3-2.jpg': (1, ['C3-2']),
    'tour-C3-3.jpg': (1, ['C3-3']),
    'supermarche-C2-1.jpg': (1, ['C2-1']),
    'statue-liberte.jpg': (3, ['liberty']),
    'burj-khalifa.jpg': (3, ['burj']),
    'centrale-nucleaire.jpg': (3, ['nuke']),
    'bus-tram-arrets.jpg': (1, ['busstop', 'tramst']),
    'parking.jpg': (2, ['parking']),
    'industries-faible.jpg': (1, ['I1-1', 'I1-2', 'I1-3']),
    'industries-moyenne.jpg': (1, ['I2-1', 'I2-2', 'I2-3']),
    'industries-forte.jpg': (1, ['I3-1', 'I3-2', 'I3-3']),
    'energie-eau.jpg': (1, ['wind', 'pump', 'tower']),
    'secours-police-parc.jpg': (1, ['clinic', 'police', 'park']),
    'jeux-arbres.jpg': (1, ['play', 'trees', 'pines']),
    'solaire-epuration.jpg': (2, ['solar', 'sewage']),
    'tri-incinerateur.jpg': (2, ['recycle', 'incin']),
    'police-pompiers.jpg': (2, ['policehq', 'fire']),
    'ecole-college.jpg': (2, ['school', 'college']),
    'piscine-mairie.jpg': (2, ['pool', 'hall']),
    'centrale-charbon.jpg': (3, ['coal']),
    'decharge.jpg': (3, ['dump']),
    'hopital.jpg': (3, ['hospital']),
    'lycee.jpg': (3, ['lycee']),
    'foot.jpg': (3, ['foot']),
    'chateau-lili.jpg': (3, ['castle']),
    'atomium.jpg': (3, ['atomium']),
    'tour-eiffel.jpg': (3, ['eiffel']),
    'colisee.jpg': (3, ['colisee']),
    'sagrada-familia.jpg': (3, ['sagrada']),
    'fermes-cultures.jpg': (1, ['F1-1', 'F1-2', 'F1-3']),
    'fermes-elevage.jpg': (1, ['F1-1b', 'F1-2b', 'F1-3b']),
}


def alpha_of(a, bg):
    d = np.abs(a - bg).sum(2)
    al = np.clip((d - 70) / 110, 0, 1)
    return al


def edge_corner(lx, yb, side):
    """lx[y] = bord extérieur (le plus à gauche ou à droite) par ligne ; on remonte depuis
    la pointe du bas en suivant le bord de la dalle (droite réajustée au fur et à mesure),
    et on s'arrête au coin, là où le bord quitte la droite vers l'intérieur."""
    ys = np.arange(yb - 15, max(0, yb - 1500), -1)
    pts = [(y, lx[y]) for y in ys if lx[y] >= 0]
    if len(pts) < 80:
        return None
    acc = pts[:60]
    def fit(ps):
        Y = np.array([p[0] for p in ps], float); X = np.array([p[1] for p in ps], float)
        return np.polyfit(Y, X, 1)
    k, b = fit(acc)
    run = 0; n_new = 0
    for y, x in pts[60:]:
        line = k * y + b
        dev = (x - line) if side == 'L' else (line - x)
        if dev > 10:
            run += 1
            if run >= 6:
                yc = y + 5
                return (k * yc + b, yc, k)
        else:
            run = 0
            if dev > -6:
                acc.append((y, x)); n_new += 1
                if n_new % 25 == 0:
                    k, b = fit(acc)
    return None


def main(debug=False):
    os.makedirs(OUT, exist_ok=True)
    if debug:
        os.makedirs(DBG, exist_ok=True)
    meta = {}
    for fn, (size, names) in PLANCHES.items():
        p = os.path.join(SRC, fn)
        if not os.path.exists(p):
            print('manque', fn); continue
        im = Image.open(p).convert('RGB')
        a = np.asarray(im).astype(float)
        H, W, _ = a.shape
        bg = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3), a[-8:, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), 0)
        al = alpha_of(a, bg)
        fg = al > 0.5
        n = len(names)
        dbg = im.copy() if debug else None
        dd = ImageDraw.Draw(dbg) if debug else None
        for k, name in enumerate(names):
            x0, x1 = int(W * k / n), int(W * (k + 1) / n)
            band = np.zeros_like(fg); band[:, x0:x1] = fg[:, x0:x1]
            lab, nl = ndimage.label(band)
            if nl == 0:
                print('vide', fn, name); continue
            sizes = ndimage.sum(band, lab, range(1, nl + 1))
            keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 400])
            ys, xs = np.nonzero(keep)
            yb = ys.max()
            xb = int(np.median(xs[ys >= yb - 2]))
            # bords extérieurs par ligne, limités à la composante principale de la dalle
            main_lab = lab[yb, xb] if lab[yb, xb] else np.argmax(sizes) + 1
            m = lab == main_lab
            lx = np.full(H, -1); rx = np.full(H, -1)
            rows = np.nonzero(m.any(1))[0]
            for y in rows:
                r = np.nonzero(m[y])[0]
                lx[y] = r.min(); rx[y] = r.max()
            L = edge_corner(lx, yb, 'L'); R = edge_corner(rx, yb, 'R')
            if not L or not R:
                print('dalle non trouvée', fn, name); continue
            xl, yl, kl = L; xr, yr, kr = R
            pw = xr - xl
            slope = ((yb - yl) / (xb - xl) + (yb - yr) / (xr - xb)) / 2
            scale = size * PX / pw
            bx0, bx1 = xs.min(), xs.max() + 1
            by0 = ys.min()
            crop = np.zeros((yb + 1 - by0, bx1 - bx0, 4), np.uint8)
            sub = a[by0:yb + 1, bx0:bx1]
            alc = al[by0:yb + 1, bx0:bx1] * keep[by0:yb + 1, bx0:bx1]
            alc = np.where(keep[by0:yb + 1, bx0:bx1] | (alc > 0), al[by0:yb + 1, bx0:bx1], 0)
            # on garde aussi le liseré antialiasé autour de ce qu'on garde
            near = ndimage.binary_dilation(keep[by0:yb + 1, bx0:bx1], iterations=3)
            alc = al[by0:yb + 1, bx0:bx1] * near
            safe = np.maximum(alc, 1e-3)[..., None]
            col = (sub - (1 - alc[..., None]) * bg) / safe
            col = np.where(alc[..., None] > 0.02, col, 0)
            crop[..., :3] = np.clip(col, 0, 255)
            crop[..., 3] = np.clip(alc * 255, 0, 255)
            spr = Image.fromarray(crop, 'RGBA')
            nw, nh = max(1, round(spr.width * scale)), max(1, round(spr.height * scale))
            spr = spr.resize((nw, nh), Image.LANCZOS)
            spr.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=84, method=6)
            meta[name] = {'w': nw, 'h': nh, 'ax': round((xb - bx0) * scale, 1), 'ay': nh, 'pw': size * PX, 's': size, 'slope': round(slope, 3)}
            print(f'{name:9s} {fn:24s} dalle {pw:6.0f}px pente {slope:.3f}  sprite {nw}x{nh}')
            if debug:
                dd.line([(xl, yl), (xb, yb), (xr, yr)], fill=(0, 255, 0), width=5)
                dd.ellipse([xb - 8, yb - 8, xb + 8, yb + 8], outline=(0, 255, 255), width=4)
        if debug:
            dbg.thumbnail((1280, 720)); dbg.save(os.path.join(DBG, fn.replace('.jpg', '.png')))
    with open(os.path.join(OUT, 'sprites.json'), 'w') as f:
        json.dump(meta, f, indent=0)
    sl = [v['slope'] for v in meta.values()]
    print('pente moyenne', round(float(np.mean(sl)), 3), 'min', min(sl), 'max', max(sl))


if __name__ == '__main__':
    main('--debug' in sys.argv)
