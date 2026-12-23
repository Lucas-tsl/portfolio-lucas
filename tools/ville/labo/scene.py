"""Lit la boutique exportée par extraire.mjs et la met en tableaux : une ligne par sommet, un triangle tous les trois sommets."""
import json, os, pathlib
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

TRAVAIL = pathlib.Path(os.environ.get("LABO", "/tmp/labo"))
ATLAS, BORD = 2048, 2


def composantes(P):
    """Numéro de pièce de chaque triangle : deux triangles qui partagent un sommet sont dans la même pièce."""
    _, v = np.unique(np.round(P.reshape(-1, 3) * 2000).astype(np.int64), axis=0, return_inverse=True)
    t = v.reshape(-1, 3); n = v.max() + 1
    a = np.concatenate([t[:, 0], t[:, 1]]); b = np.concatenate([t[:, 1], t[:, 2]])
    return connected_components(coo_matrix((np.ones(len(a)), (a, b)), (n, n)), directed=False)[1][t[:, 0]]


def atlas(images, cotes):
    """Range les textures par étagères dans une seule image ; la première case est blanche (matières sans texture)."""
    ordre = sorted(images, key=lambda i: -cotes[i][1]); A = Image.new("RGBA", (ATLAS, ATLAS), (255, 255, 255, 0))
    A.paste((255, 255, 255, 255), (0, 0, 8, 8)); x, y, h, cases = 12, 0, 8, {}
    for i in ordre:
        w, k = cotes[i]
        if x + w + 2 * BORD > ATLAS: x, y, h = 0, y + h, 0
        if y + k + 2 * BORD > ATLAS: return None
        im = images[i].resize((w, k), Image.LANCZOS)
        A.paste(im.resize((w + 2 * BORD, k + 2 * BORD)), (x, y)); A.paste(im, (x + BORD, y + BORD))
        cases[i] = ((x + BORD) / ATLAS, (y + BORD) / ATLAS, w / ATLAS, k / ATLAS); x += w + 2 * BORD; h = max(h, k + 2 * BORD)
    return A, cases


def lire():
    S = json.loads((TRAVAIL / "scene.json").read_text()); brut = np.concatenate([np.fromfile(f, "<f4") for f in sorted(TRAVAIL.glob("geo*.bin"))])
    o, lots = 0, []
    for m in S["out"]:
        n = m["tri"] * 3; L = [n * 3, n * 3, n * 2, n * 3 if m["vc"] else 0]; T = []
        for k in L: T.append(brut[o:o + k]); o += k
        lots.append((m, T[0].reshape(-1, 3), T[1].reshape(-1, 3), T[2].reshape(-1, 2), T[3].reshape(-1, 3) if m["vc"] else None))
    assert o == len(brut)
    return S, lots
