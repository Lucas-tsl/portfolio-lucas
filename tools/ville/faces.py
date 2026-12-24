"""Vraies faces avant des produits : découpées et redressées dans les photos officielles.

    python3 tools/ville/faces.py [--photos DOSSIER] [ref ...]

Lit les coins relevés dans tools/ville/faces.json et écrit public/ville/catalogue/faces/ :
une image par produit, la planche des vignettes pour les rayons et l'index faces.json.
Les photos déjà copiées dans public/ville sont lues sur place, les autres viennent du site de la marque
(adresses de sites.json) et restent dans DOSSIER.
"""
import argparse, io, json, re, sys, urllib.parse, urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

RACINE = Path(__file__).resolve().parents[2]
VILLE = RACINE / 'public/ville'
SORTIE = VILLE / 'catalogue/faces'
VIGNETTE, LARGEUR = 176, 1024          # petit côté maximal en rayon, largeur de la planche


def telecharger(adresse):
    demande = urllib.request.Request(urllib.parse.quote(adresse, safe=':/?=&%'), headers={'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(demande, timeout=40).read()


def plus_grande(adresse):
    """Le site affiche une copie réduite (…-600x600.png). L'original est à côté : on le prend s'il a le même cadrage."""
    octets = telecharger(adresse)
    grande = re.sub(r'-\d+x\d+(\.\w+)$', r'\1', adresse)
    if grande != adresse:
        try:
            original = telecharger(grande)
            (l, h), (a, b) = (Image.open(io.BytesIO(o)).size for o in (octets, original))
            if a > l and abs(a / b - l / h) < .004:
                return original
        except OSError:
            pass   # original retiré du site
    return octets


def photo(marque, ref, n, cache, adresse=None):
    """La n-ième photo du produit (à partir de 0), sur fond blanc. adresse : produit hors catalogue synchronisé."""
    f = cache / f'{marque}-{ref}-{n}'
    if not f.exists():
        if not adresse:
            produit = json.loads((VILLE / 'catalogue/sites.json').read_text())[marque][ref]
            adresse = (produit.get('photosSite') or produit['photos'])[n]
        if adresse.startswith('/'):
            f = RACINE / 'public' / adresse.lstrip('/')
        else:
            cache.mkdir(parents=True, exist_ok=True)
            f.write_bytes(plus_grande(adresse))
    im = Image.open(io.BytesIO(f.read_bytes())).convert('RGBA')
    fond = Image.new('RGBA', im.size, 'white')
    fond.alpha_composite(im)
    return fond.convert('RGB')


def redresser(im, coins, w, h):
    """Quadrilatère de la photo (haut gauche, haut droite, bas droite, bas gauche, en %) vers un rectangle w × h."""
    src = [(x / 100 * im.width, y / 100 * im.height) for x, y in coins]
    dst = [(0, 0), (w, 0), (w, h), (0, h)]
    a, b = [], []
    for (x, y), (u, v) in zip(dst, src):
        a += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        b += [u, v]
    return im.transform((w, h), Image.PERSPECTIVE, np.linalg.solve(np.array(a), np.array(b)), Image.BICUBIC)


def retoucher(im, r):
    """Cache ce qui passait devant la face : copie d'une zone voisine, retournée si besoin, aux bords fondus."""
    w, h = im.size
    x0, y0, x1, y1 = [round(v * k) for v, k in zip(r['zone'], (w, h, w, h))]
    if 'couleur' in r:
        bout = Image.new('RGB', (x1 - x0, y1 - y0), r['couleur'])
    else:
        a, b = round(r['de'][0] * w), round(r['de'][1] * h)
        bout = im.crop((a, b, a + x1 - x0, b + y1 - y0))
    if r.get('miroir'):
        bout = bout.transpose(Image.FLIP_LEFT_RIGHT)
    fondu = r.get('fondu', .012) * w
    m = Image.new('L', im.size, 0)
    m.paste(255, (x0 + (round(fondu) if x0 > 0 else 0), y0 + (round(fondu) if y0 > 0 else 0),
                  x1 - (round(fondu) if x1 < w else 0), y1 - (round(fondu) if y1 < h else 0)))
    m = m.filter(ImageFilter.GaussianBlur(fondu / 2))
    neuf = im.copy()
    neuf.paste(bout, (x0, y0))
    return Image.composite(neuf, im, m)


def cintrer(im, haut, bas):
    """Un flacon vu d'un peu haut ou d'un peu bas : les bords de l'étiquette sont des arcs. haut, bas : leur flèche au milieu, en part de la hauteur."""
    a = np.asarray(im).astype(float)
    h, w = a.shape[:2]
    k = np.sqrt(np.maximum(0, 1 - ((np.arange(w) + .5) / w * 2 - 1) ** 2))[None]
    v = ((np.arange(h) + .5) / h)[:, None]
    y = np.clip((v * (1 + bas * k - haut * k) + haut * k) * h / (1 + max(0, bas) + max(0, -haut)) + max(0, -haut) * h / (1 + max(0, bas) + max(0, -haut)) - .5, 0, h - 1)
    g = np.floor(y).astype(int)
    d, x = np.minimum(g + 1, h - 1), np.arange(w)[None]
    t = (y - g)[..., None]
    return Image.fromarray((a[g, x] * (1 - t) + a[d, x] * t).round().astype('uint8'))


def effacer_bords(im, gauche, droite, zone):
    """Ôte les textes des côtés, que la photo montre de biais et que le déroulage étire. La couleur de l'étiquette les remplace."""
    a = np.asarray(im.convert('RGB'))
    h, w = a.shape[:2]
    fond = tuple(int(v) for v in np.median(a[int(zone[0] * h):int(zone[1] * h) + 2, w // 5:-w // 5].reshape(-1, 3), 0))
    m = Image.new('L', im.size, 0)
    m.paste(255, (round(gauche * w), 0, round(droite * w), h))
    return Image.composite(im.convert('RGB'), Image.new('RGB', im.size, fond), m.filter(ImageFilter.GaussianBlur(w * .012)))


def derouler(im, demi=np.pi / 2):
    """Étiquette photographiée sur un cylindre, remise à plat. demi : angle vu de part et d'autre du milieu, un quart de tour par défaut."""
    a = np.asarray(im)
    w = a.shape[1]
    t = ((np.arange(w) + .5) / w * 2 - 1) * demi
    x = np.clip((np.sin(t) / np.sin(demi) + 1) / 2 * w - .5, 0, w - 1)
    g = np.floor(x).astype(int)
    d = np.minimum(g + 1, w - 1)
    k = (x - g)[None, :, None]
    return Image.fromarray((a[:, g] * (1 - k) + a[:, d] * k).round().astype('uint8'))


def eclairer(im, zone, teinte=False):
    """Ôte l'ombre portée par la courbure : chaque colonne retrouve la lumière du milieu. zone : hauteurs (0 à 1) de fond uni.
    teinte : corrige aussi la couleur, que les reflets du verre décalent par bandes."""
    a = np.asarray(im.convert('RGB')).astype(float)
    h, w = a.shape[:2]
    if teinte:
        bande = a[int(zone[0] * h):max(int(zone[1] * h), int(zone[0] * h) + 2)]
        fond = np.percentile(bande, 60, axis=0)
        k = max(3, w // 24) | 1
        fond = np.stack([np.convolve(np.pad(fond[:, i], k // 2, 'edge'), np.ones(k) / k, 'valid') for i in range(3)], 1)
        cible = np.percentile(fond[w // 5:-w // 5], 72, axis=0)
        return Image.fromarray(np.clip(a * np.clip(cible / fond, .6, 1.7)[None], 0, 255).round().astype('uint8'))
    fond = np.percentile(a[int(zone[0] * h):max(int(zone[1] * h), int(zone[0] * h) + 2)], 70, axis=0).mean(1)
    k = max(3, w // 10) | 1
    fond = np.convolve(np.pad(fond, k // 2, 'edge'), np.ones(k) / k, 'valid')
    clair = np.percentile(fond[w // 5:-w // 5], 75)
    return Image.fromarray(np.clip(a * np.clip(clair / fond, .85, 1.6)[None, :, None], 0, 255).round().astype('uint8'))


def voiler(im):
    """Flacon transparent : le blanc du fond s'efface, l'encre et la couleur du liquide restent."""
    a = np.asarray(im.convert('RGB')).astype(float)
    blanc = np.percentile(a, 90)
    a = np.minimum(a / blanc, 1)
    o = np.clip((1 - a.min(2)) * 1.08 - .04, 0, 1)
    c = np.clip((a - (1 - o[..., None])) / np.maximum(o[..., None], .02), 0, 1)
    return Image.fromarray((np.dstack([c, o]) * 255).round().astype('uint8'), 'RGBA')


def blanchir(im, coins):
    """Ôte la lumière d'une scène filmée. coins : couleur prise par le blanc du carton, partout ou à chaque coin."""
    c = np.array(coins * 4 if len(coins) == 1 else coins, float)
    a = np.asarray(im.convert('RGB'), float)
    x, y = np.linspace(0, 1, a.shape[1])[None, :, None], np.linspace(0, 1, a.shape[0])[:, None, None]
    blanc = (c[0] * (1 - x) + c[1] * x) * (1 - y) + (c[3] * (1 - x) + c[2] * x) * y
    return Image.fromarray(np.clip(a / blanc * 240, 0, 255).astype('uint8'))


def encrer(im, couleur):
    """Garde l'encre imprimée sur un tissu, et rend le tissu transparent."""
    a = np.asarray(im).astype(float)
    ecart = a.max(2) - a.min(2)
    alpha = np.clip((ecart - 62) / 60, 0, 1) * 255
    teinte = np.zeros_like(a) + [int(couleur[i:i + 2], 16) for i in (1, 3, 5)]
    return Image.fromarray(np.dstack([teinte, alpha]).round().astype('uint8'), 'RGBA')


def composer(im, blocs, ratio, couleur, w=900):
    """Impression sur flacon, recomposée depuis l'étui où la même encre est noire sur fond clair.
    blocs : zone de l'étui puis place sur le flacon, en pourcentages (x0, y0, x1, y1 chacune)."""
    gris = im.convert('L')
    fond = np.asarray(gris.filter(ImageFilter.MaxFilter(41)).filter(ImageFilter.GaussianBlur(14)), float)
    net = np.asarray(gris.filter(ImageFilter.GaussianBlur(1.3)), float)   # le flou efface le grain du carton
    encre = np.clip((.72 - net / fond) / .30, 0, 1)
    encre = Image.fromarray((encre * 255).astype('uint8'))
    toile = Image.new('L', (w, round(w * ratio)))
    for *zone, a, b, c, d in blocs:
        x0, y0, x1, y1 = [round(v / 100 * t) for v, t in zip(zone, im.size * 2)]
        a, b, c, d = [round(v / 100 * t) for v, t in zip((a, b, c, d), toile.size * 2)]
        toile.paste(encre.crop((x0, y0, x1, y1)).resize((c - a, d - b), Image.LANCZOS), (a, b))
    sortie = Image.new('RGBA', toile.size, couleur)
    sortie.putalpha(toile)
    return sortie


def raviver(im, aplats):
    """Étiquette aux aplats francs, photographiée de trop loin : les fonds redeviennent unis et le bord des lettres redevient net.
    aplats : [bas de la bande en part de la hauteur, couleur, force de l'encre (0 : bande sans texte)], de haut en bas."""
    a = np.asarray(im.convert('RGB'), float)
    h, w = a.shape[:2]
    fond, haut = np.zeros_like(a), 0
    for bas, couleur, _ in aplats:
        fond[haut:round(bas * h)] = [int(couleur[i:i + 2], 16) for i in (1, 3, 5)]
        haut = round(bas * h)
    gris = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(w / 900)), float)
    encre = np.zeros((h, w))
    haut = 0
    for bas, _, _ in aplats:   # chaque bande a sa lumière : le fond est ce qu'elle a de plus clair, colonne par colonne
        z = slice(haut, round(bas * h))
        clair = np.percentile(gris[z], 88, axis=0)
        k = w // 8 | 1
        clair = np.convolve(np.pad(clair, k // 2, 'edge'), np.ones(k) / k, 'valid')
        encre[z] = np.clip(1 - gris[z] / clair[None], 0, 1)
        haut = z.stop
    plein = Image.fromarray((encre * 255).astype('uint8')).filter(ImageFilter.MaxFilter(max(3, w // 90) | 1)).filter(ImageFilter.GaussianBlur(w / 220))
    plein = np.maximum(np.asarray(plein, float) / 255, .02)   # noirceur du trait voisin : un texte gris reste gris
    t = np.clip((encre / plein - .34) / .34, 0, 1)
    t = t * t * (3 - 2 * t) * np.clip((plein - .10) / .10, 0, 1) 
    haut, marge = 0, round(.02 * w)   # au bord de l'étiquette et entre deux bandes, une ombre n'est pas un trait
    for bas, _, force in aplats:
        z = slice(haut, round(bas * h))
        t[z] *= np.minimum(1, plein[z] * force)
        t[max(0, z.start - marge // 2):z.start + marge // 2] = t[z.stop - marge // 2:z.stop] = 0
        haut = z.stop
    t[:, :marge] = t[:, -marge:] = 0
    noir = np.array([28, 26, 24.])
    return Image.fromarray((fond * (1 - t[..., None]) + noir * t[..., None]).round().astype('uint8'))


def assembler(im, cases, colonnes, cote=200):
    """Une vignette carrée par fard, rangées dans l'ordre de maquillage.json. Le jeu rend à chacune la forme de son godet."""
    grille = Image.new('RGB', (colonnes * cote, -(-len(cases) // colonnes) * cote))
    for i, (x0, y0, x1, y1) in enumerate(cases):
        zone = im.crop([round(v / 100 * t) for v, t in zip((x0, y0, x1, y1), im.size * 2)])
        grille.paste(zone.resize((cote, cote), Image.LANCZOS), (i % colonnes * cote, i // colonnes * cote))
    return grille


def contour(im, n=96):
    """Silhouette du produit sur fond blanc, en proportions de l'image."""
    m = np.asarray(im.convert('L')) < 205
    h, w = m.shape
    points = []
    for a in np.arange(n) / n * 2 * np.pi:
        r = np.arange(0, 1, .002)
        x, y = .5 + np.cos(a) * r * .71, .5 + np.sin(a) * r * .71
        dedans = (x >= 0) & (x < 1) & (y >= 0) & (y < 1)
        x, y = x[dedans], y[dedans]
        plein = np.nonzero(m[(y * h).astype(int), (x * w).astype(int)])[0]
        points.append([round(float(x[plein[-1]]), 3), round(float(y[plein[-1]]), 3)])
    return points


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--photos', default='/tmp/photos-faces')
    p.add_argument('refs', nargs='*')
    o = p.parse_args()
    liste = json.loads((Path(__file__).parent / 'faces.json').read_text())
    SORTIE.mkdir(parents=True, exist_ok=True)
    index, vignettes = {}, []
    for cle, s in liste.items():
        marque, ref = s['marque'], cle.split('-')[0]
        sortie = SORTIE / f'{cle}.webp'
        if not o.refs or ref in o.refs or not sortie.exists():
            if s.get('source'):   # image d'une vidéo de la marque, gardée dans le dépôt
                im = Image.open(Path(__file__).parent / 'sources' / s['source']).convert('RGB')
            else:
                im = photo(marque, ref, s.get('photo', 0), Path(o.photos), s.get('adresse'))
            if s.get('cases'):
                face = assembler(im, s['cases'], s['colonnes'], 200 if len(s['cases']) > 1 else 640)
                face.save(sortie, quality=84, method=6)
            elif s.get('blocs'):
                composer(im, s['blocs'], s['ratio'], s['encre']).save(sortie, quality=88, method=6)
        if not s.get('cases') and not s.get('blocs') and (not o.refs or ref in o.refs or not sortie.exists()):
            c = np.array(s['coins'], float) * [[im.width / 100, im.height / 100]]
            w = max(np.hypot(*(c[1] - c[0])), np.hypot(*(c[2] - c[3])))
            h = max(np.hypot(*(c[3] - c[0])), np.hypot(*(c[2] - c[1])))
            ratio = s.get('ratio') or h / w
            w = min(900, round(max(w, h / ratio) * (s.get('k', 1.5) if im.width < 1100 or s.get('aplats') else 1)))
            coins, (haut, bas) = np.array(s['coins'], float), s.get('arc', (0, 0))
            cote = coins[[3, 2]] - coins[[0, 1]]   # les arcs débordent des quatre coins : on relève la zone un peu plus grande
            coins = np.concatenate([coins[:2] - cote * max(0, -haut), coins[[2, 3]] + cote[::-1] * max(0, bas)])
            face = redresser(im, coins.tolist(), w, round(w * ratio))
            if s.get('blanc'):
                face = blanchir(face, s['blanc'])
            if s.get('arc'):
                face = cintrer(face, haut, bas)
            for r in s.get('retouches', []):
                face = retoucher(face, r)
            if s.get('lisse'):
                face = eclairer(face, s['lisse'], bool(s.get('marges')))
            if s.get('cylindre'):
                face = derouler(face, s.get('demi', np.pi / 2))
            if s.get('marges'):
                face = effacer_bords(face, *s['marges'], s['lisse'])
            if s.get('tourne'):
                face = face.rotate(s['tourne'], expand=True)
            face = raviver(face, s['aplats']) if s.get('aplats') else face.filter(ImageFilter.UnsharpMask(1.6, 70, 2))
            if s.get('encre'):
                face = encrer(face, s['encre'])
            if s.get('voile'):
                face = voiler(face)
            face.save(sortie, quality=84, method=6)
        face = Image.open(sortie)
        v = face.copy()
        t = s.get('vignette', VIGNETTE)
        v.thumbnail((t, t * 1.3), Image.LANCZOS)
        vignettes.append((cle, v))
        bord = np.concatenate([np.asarray(face.convert('RGB'))[:, :4].reshape(-1, 3), np.asarray(face.convert('RGB'))[:, -4:].reshape(-1, 3)])
        if s.get('lisse') or ref.startswith('151'):   # étiquette unie : sa couleur se lit dans la bande vide
            z = s.get('lisse') or [.1, .9]
            a = np.asarray(face.convert('RGB'))
            bord = a[int(z[0] * len(a)):int(z[1] * len(a)) + 2, a.shape[1] // 8:-a.shape[1] // 8].reshape(-1, 3)
        index[cle] = {'ratio': round(face.height / face.width, 4), 'bord': '#%02x%02x%02x' % tuple(np.median(bord, 0).astype(int)),
                      **{k: s[k] for k in ('fenetre', 'rond', 'cote', 'pans', 'colonnes') if k in s},
                      **({'cases': len(s['cases'])} if s.get('cases') else {})}
        if s.get('contour'):
            index[cle]['contour'] = s['contour'] if isinstance(s['contour'], list) else contour(face)
    vignettes.sort(key=lambda t: -t[1].height)
    x = y = rang = 0
    for cle, v in vignettes:
        if x + v.width > LARGEUR:
            x, y, rang = 0, y + rang + 2, 0
        index[cle]['vignette'] = [x, y, v.width, v.height]
        x, rang = x + v.width + 2, max(rang, v.height)
    planche = Image.new('RGBA', (LARGEUR, y + rang))
    for cle, v in vignettes:
        planche.paste(v.convert('RGBA'), tuple(index[cle]['vignette'][:2]))
    planche.save(SORTIE / 'planche.webp', quality=86, method=6)
    lignes = ',\n'.join(f'  {json.dumps(c)}: {json.dumps(v)}' for c, v in index.items())
    (SORTIE / 'faces.json').write_text('{\n' + lignes + '\n}\n')
    print(len(index), 'faces,', round(sum(f.stat().st_size for f in SORTIE.glob('*.webp')) / 1024), 'Ko, planche', planche.size)


if __name__ == '__main__':
    sys.exit(main())
