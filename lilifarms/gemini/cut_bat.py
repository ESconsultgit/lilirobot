"""Découpe les planches Gemini des bâtiments de Lilifarms (copie du script de Lili City) en sprites calés sur la grille.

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
    'etable.jpg': (3, ['etable']),
    'etable-2-3.jpg': (3, ['etable-2', 'etable-3']),
    'etable-4-viande-2.jpg': (3, ['etable-4', 'etableV-2']),
    'hangar.jpg': (3, ['hangar']),
    'hangar-2-3.jpg': (3, ['hangar-2', 'hangar-3']),
    'hangar-4-5.jpg': (3, ['hangar-4', 'hangar-5']),
    'etable-viande.jpg': (3, ['etableV']),
    'porcherie.jpg': (3, ['porcherie']),
    'porcherie-2.jpg': (3, ['porcherie-2', '_x']),
    'tank-3.jpg': (1, ['_x', 'tank-3']),
    'maison-grange.jpg': (2, ['maison', 'grange']),
    'silos-atelier.jpg': (2, ['silo', 'atelier']),
    'silos-2-3-4.jpg': (2, ['silo-2', 'silo-3', 'silo-4']),
    'traite-magasin.jpg': (2, ['traite', 'magasin']),
    'grange-traite-2.jpg': (2, ['grange-2', 'grange-3', 'traite-2']),
    'couloir-fosse.jpg': (2, ['couloir', 'fosse']),
    'couloir-magasin-2.jpg': (2, ['couloir-2', 'couloir-3', 'magasin-2']),
    'poulailler-bergerie.jpg': (2, ['poulailler', 'bergerie']),
    'poulailler-2-3.jpg': (2, ['poulailler-2', 'poulailler-3', '_x']),
    'tank-2.jpg': (1, ['_x', '_y', 'tank-2']),
    'bergerie-fosse-2.jpg': (2, ['_x', 'bergerie-2', 'fosse-2']),
    'fumiere-biogaz.jpg': (2, ['fumiere', 'biogaz']),
    'fumiere-fosse-3.jpg': (2, ['fumiere-2', 'fumiere-3', 'fosse-3']),
    'petits.jpg': (1, ['moulin', 'melange', 'tank']),
    'cooperative.jpg': (3, ['coop']),
    'concessionnaire.jpg': (3, ['conc']),
    'sucrerie.jpg': (3, ['sucrerie']),
    'laiterie-notaire.jpg': (2, ['laiterie', 'notaire']),
    'marches.jpg': (2, ['marche', 'abattoir']),
    'eglise-cafe-maison.jpg': (1, ['eglise', 'cafe', 'maisonv']),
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


def boucher_trous(path):
    im = np.asarray(Image.open(path).convert('RGBA')).copy()
    al = im[..., 3] > 128
    out = ~al
    lab, n = ndimage.label(out)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    holes = out & ~np.isin(lab, list(border))
    im[holes] = (52, 40, 32, 255)
    # reflets du fond magenta (fumée, bords) : on les remet en gris
    r, g, b = im[..., 0].astype(int), im[..., 1].astype(int), im[..., 2].astype(int)
    edge = ndimage.binary_dilation(im[..., 3] < 128, iterations=3)
    pink = (np.minimum(r, b) - g > 25) & ((im[..., 3] < 250) | edge)  # seulement les bords et la fumée (pas un auvent rose)
    grey = ((r + b) // 2 * 0.35 + g * 0.65).clip(0, 255).astype(np.uint8)
    for c in range(3): im[..., c][pink] = grey[pink]
    Image.fromarray(im, 'RGBA').save(path, 'WEBP', quality=88, method=6)


def main(debug=False):
    os.makedirs(OUT, exist_ok=True)
    if debug:
        os.makedirs(DBG, exist_ok=True)
    # python3 cut_bat.py planche.jpg ... : ne refait que ces planches (les autres sprites restent)
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    meta = {}
    if only and os.path.exists(os.path.join(OUT, 'sprites.json')):
        meta = json.load(open(os.path.join(OUT, 'sprites.json')))
    for fn, (size, names) in PLANCHES.items():
        if only and fn not in only: continue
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
            boucher_trous(os.path.join(OUT, name + '.webp'))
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
