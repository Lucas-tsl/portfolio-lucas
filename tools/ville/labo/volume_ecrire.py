"""Range la lumière calculée par volume.py dans les fichiers que lit public/ville/js/lumiere.js : python volume_ecrire.py jozz
   volume.webp  lumière dans l'air, étage par étage (voir PLAN)      carte.webp  sol, toit et murs (lampes en haut, jour en bas)      reflets.webp  panorama"""
import json, sys
from pathlib import Path
import bpy
import numpy as np
from PIL import Image
from pyoidn import denoise
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scene import TRAVAIL

SORTIE = Path(__file__).resolve().parents[3] / "public/ville/lumiere" / sys.argv[1]; SORTIE.mkdir(parents=True, exist_ok=True)
Z = np.load(TRAVAIL / "volume.npz"); I = json.loads((TRAVAIL / "volume.json").read_text()); PORTEE, RATIO, REFLETS = 4., 2.5, 16.
racine = lambda v, m: np.round(np.sqrt(np.clip(v / m, 0, 1)) * 255).astype("u1"); LUM = np.array([.3, .6, .1])
nx, ny, nz = I["n"]; bon = Z["bon"].reshape(nz, ny, nx); n = int(bon.sum()) * 6; proche = distance_transform_edt(~bon, return_distances=False, return_indices=True)


def lisser(v, s=.55):                                                  # retire le grain sans compter les points enfermés dans les meubles, qui prennent ensuite la valeur d'à côté
    p = gaussian_filter(bon.astype("f4"), s); r = np.stack([gaussian_filter(v[..., k] * bon, s) for k in range(v.shape[-1])], -1) / np.maximum(p, 1e-4)[..., None]
    return np.where((p > .1)[..., None], r, r[tuple(proche)])


couches, images = {}, []
for nom in ("lampes", "jour"):
    E = Z[nom].astype("f4"); V = np.zeros((nz, ny, nx, 6, 3), "f4"); V[bon] = E[:n].reshape(-1, 6, 3); V = lisser(V.reshape(nz, ny, nx, 18)).reshape(nz, ny, nx, 6, 3)
    m = V.mean(3); l = V @ LUM; d = np.stack([(l[..., 2 * k] - l[..., 2 * k + 1]) / 2 for k in range(3)], -1) / np.maximum(m @ LUM, 1e-4)[..., None]   # moyenne en couleur, puis d'où vient la lumière
    couches[nom] = racine(m, PORTEE), np.round((np.clip(d / RATIO, -1, 1) * .5 + .5) * 255).astype("u1"); print(nom, "99 %", np.percentile(m, 99, (0, 1, 2)), "direction", np.percentile(np.abs(d), 99))
    w, h = I["taille"]; A = np.zeros((h, w, 3), "f4"); o = n
    for x, y, a, b in I["cartes"].values():
        c = E[o:o + a * b].reshape(b, a, 3); q = Z["ok"][o:o + a * b].reshape(b, a) & (c.max(2) > 1e-4); i = distance_transform_edt(~q, return_distances=False, return_indices=True); c = c[tuple(i)]; o += a * b
        A[y:y + b, x:x + a] = np.asarray(denoise(np.ascontiguousarray(c), hdr=True, filter_type="RTLightmap"))
    images.append(racine(A, PORTEE))
L, J = couches["lampes"], couches["jour"]
# PLAN : huit bandes l'une sous l'autre, lampes (couleur), jour (couleur), puis la direction en gris : x, y, z des lampes et x, y, z du jour
COL = 8; rangs = -(-nz // COL)
def etaler(v):                                                         # une tranche de la pièce par case, huit cases par rangée
    A = np.zeros((rangs * ny, COL * nx, 3), "u1"); v = np.broadcast_to(v if v.ndim == 4 else v[..., None], (nz, ny, nx, 3))
    for z in range(nz): A[z // COL * ny:(z // COL + 1) * ny, z % COL * nx:(z % COL + 1) * nx] = v[z]
    return A
bandes = [etaler(L[0]), etaler(J[0])] + [etaler(c[1][..., k]) for c in (L, J) for k in range(3)]
Image.fromarray(np.concatenate(bandes)).save(SORTIE / "volume.webp", quality=93, method=6)
commun = {"n": I["n"], "min": I["vol"]["min"], "max": I["vol"]["max"], "toit": [round(I["faite"], 4), round(I["pente"], 5)], "portee": PORTEE, "ratio": RATIO, "reflets": REFLETS, "colonnes": COL}
f = SORTIE.parent / "mesures.json"                                     # les quatre boutiques ont la même coque : une seule description
if f.exists() and json.loads(f.read_text()) != commun: print("ATTENTION : mesures différentes des autres boutiques", f.read_text(), commun)
f.write_text(json.dumps(commun))
Image.fromarray(np.concatenate(images)).save(SORTIE / "carte.webp", quality=92, method=6)
r = bpy.data.images.load(str(TRAVAIL / "reflets.hdr")); p = np.empty(len(r.pixels), "f4"); r.pixels.foreach_get(p)
Image.fromarray(racine(p.reshape(r.size[1], r.size[0], -1)[::-1, :, :3], REFLETS)).save(SORTIE / "reflets.webp", quality=90, method=6)
for f in SORTIE.iterdir(): print(f.name, f"{f.stat().st_size / 1e3:.0f} Ko")
