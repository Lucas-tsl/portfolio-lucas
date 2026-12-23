"""Étape 4 : débruite la lumière, compacte la boutique et écrit les fichiers servis au navigateur (public/ville/labo/donnees).
   boutique.bin.gz  géométrie et matières (les trois versions)      lumiere.bin.gz  lumière par sommet et dépliage (versions B et C)
   Chaque fichier : taille de l'en-tête (u32), en-tête JSON, puis tableaux. Lecture : public/ville/labo/commun.js."""
import gzip, json, shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from pyoidn import denoise
from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter, gaussian_filter1d
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scene import TRAVAIL

SORTIE = Path(__file__).resolve().parents[3] / "public/ville/labo/donnees"; shutil.rmtree(SORTIE, ignore_errors=True); SORTIE.mkdir(parents=True)
X = np.load(TRAVAIL / "boutique.npz"); L = np.load(TRAVAIL / "lumiere.npz"); FAM = json.loads((TRAVAIL / "familles.json").read_text())
SURFACES = ("sol", "bois", "plafond", "mur"); PORTEE = 4.                                                            # lumière maximale codée ; au-delà, l'image est déjà blanche
racine = lambda v, m=1.: np.round(np.sqrt(np.clip(v / m, 0, 1)) * 255).astype("u1")   # codage en racine carrée : plus de finesse dans les ombres


class Paquet:
    """Tableaux mis bout à bout. Les différences successives, rangées octet par octet, se compriment bien mieux que les valeurs."""
    def __init__(s): s.t, s.b = {}, bytearray()
    def ajoute(s, nom, v, delta=False):
        v = np.ascontiguousarray(v); forme = v.shape if v.ndim == 2 else (len(v), 1); v = v.reshape(forme); genre = v.dtype.str[1:]
        if delta: v = np.diff(v, axis=0, prepend=np.zeros((1, forme[1]), v.dtype))   # déborde volontairement : le décodeur additionne modulo 2^n
        o = np.frombuffer(v.T.tobytes(), "u1").reshape(-1, v.itemsize).T.tobytes(); s.t[nom] = [genre, *forme, int(delta), len(s.b)]; s.b += o
    def ecrit(s, nom, **k):
        e = json.dumps({"tableaux": s.t, **k}, separators=(",", ":")).encode(); f = SORTIE / nom; f.write_bytes(gzip.compress(len(e).to_bytes(4, "little") + e + bytes(s.b), 9, mtime=0)); print(nom, f"{f.stat().st_size / 1e6:.2f} Mo")


def lisser(v, n):
    """Moyenne la lumière de chaque sommet avec ses voisins de même orientation : retire le grain sans effacer les ombres entre faces."""
    I = X[n + "_I"].reshape(-1, 3); N = X[n + "_N"]; a = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); a = a[(N[a[:, 0]] * N[a[:, 1]]).sum(1) > .8]; a = np.concatenate([a, a[:, ::-1]])
    s = v * 2.; p = np.full((len(v), 1), 2.); np.add.at(s, a[:, 0], v[a[:, 1]]); np.add.at(p, a[:, 0], 1); return s / p


def boucher(k, bon):
    """Remplit les points sans valeur avec la moyenne des points valables d'à côté, ou le plus proche s'il est loin."""
    f = lambda v: gaussian_filter(v, 2.5, axes=(0, 1)); p = f(bon.astype("f4")); i = distance_transform_edt(~bon, return_distances=False, return_indices=True); m = f(k * bon[:, :, None]) / np.maximum(p, 1e-6)[:, :, None]
    return np.where(bon[:, :, None], k, np.where(p[:, :, None] > .02, m, m[i[0], i[1]]))


def lisser_bandes(k):
    """Les pièces fines (plinthes, poutres, chants) n'ont que quelques points de large : le débruitage y laisse des taches. On moyenne leur lumière sans déborder sur la pièce voisine."""
    k = k.copy()
    for n in SURFACES:
        T = L["uv_" + n].reshape(-1, 3, 2) * len(k); _, v = np.unique(np.round(T.reshape(-1, 2) * 50).astype("i8"), axis=0, return_inverse=True); t = v.reshape(-1, 3); m = t.max() + 1
        c = connected_components(coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (m, m)), directed=False)[1][t[:, 0]]; o = np.argsort(c, kind="stable")
        for ilot in np.split(T[o], np.flatnonzero(np.diff(c[o])) + 1):
            x0, y0 = np.maximum(np.floor(ilot.min((0, 1))) - 1, 0).astype(int); x1, y1 = np.ceil(ilot.max((0, 1))).astype(int) + 1; a = ilot[:, 1] - ilot[:, 0]; b = ilot[:, 2] - ilot[:, 0]; aire = np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]).sum() / 2
            if aire > 14 * max(x1 - x0, y1 - y0): continue
            im = Image.new("L", (x1 - x0, y1 - y0)); d = ImageDraw.Draw(im); [d.polygon([tuple(q - (x0, y0) - .5) for q in p], fill=1) for p in ilot]
            q = np.asarray(im)[:len(k) - y0, :len(k) - x0].astype("f4"); z = k[y0:y1, x0:x1]; f = lambda v: gaussian_filter(v, 6, axes=(0, 1), mode="constant"); z[q > 0] = (f(z * q[:, :, None]) / np.maximum(f(q), 1e-6)[:, :, None])[q > 0]
    return k


geo, lum = Paquet(), Paquet(); lots = {}; base = np.array([-8.5, -1., -8.]); cote = 17.
emax = max(float(X[n + "_emi"].max()) for n in ("sol", "bois", "plafond", "mur", "objets", "verre"))
for n in ("sol", "bois", "plafond", "mur", "objets", "verre"):
    I = X[n + "_I"]; carte = n in SURFACES; nl = len(I); lot = X[n + "_lot"][I[::3], 0].astype(int); o = np.argsort(lot, kind="stable"); boucles = (o[:, None] * 3 + [0, 1, 2]).ravel(); lot = lot[o]
    champs = {"P": np.round((X[n + "_P"] - base) / cote * 65535).astype("u2"), "N": np.round(X[n + "_N"] * 127).astype("i1"), "col": racine(X[n + "_col"]), "emi": racine(X[n + "_emi"], emax), "reg": np.round(np.clip(np.hstack([X[n + "_rough"], X[n + "_metal"], X[n + "_op"]]), 0, 1) * 255).astype("u1")}
    U = X[n + "_U"]; u0 = U.min(0); u1 = U.max(0); champs["U"] = np.round((U - u0) / np.maximum(u1 - u0, 1e-6) * 65535).astype("u2"); champs["lot"] = X[n + "_lot"].astype("u2")
    if not carte: champs["lum"] = racine(lisser(L["lum_" + n], n), PORTEE)
    S = {k: v[I][boucles] for k, v in champs.items()}
    if carte: S["lum"] = np.round(np.clip(L["uv_" + n][boucles], 0, 1) * 65535).astype("u2")
    cle = np.concatenate([v.astype("i4") for v in S.values()], 1); _, un, inv = np.unique(cle, axis=0, return_index=True, return_inverse=True)
    rang = np.argsort(np.argsort(un)); ordre = np.sort(un); idx = rang[inv.ravel()]               # sommets rangés dans l'ordre où les triangles les demandent
    geo.ajoute(n + "_I", idx.astype("u4"), True); S.pop("lot")
    for k, v in S.items(): (lum if k == "lum" else geo).ajoute(f"{n}_{k}", v[ordre], k in "PUNlum")
    b = np.flatnonzero(np.diff(lot, prepend=-1)); lots[n] = [[int(lot[i]), int(i * 3), int(j * 3)] for i, j in zip(b, [*b[1:], nl // 3])]; lots[n + "_uv"] = [*u0.tolist(), *(u1 - u0).tolist()]
    print(n, nl // 3, "triangles", len(ordre), "sommets", len(b), "matières")
eff = []
for i, e in enumerate(FAM["effets"]):
    geo.ajoute(f"effet{i}_P", X[f"effet{i}_P"].astype("f4")); geo.ajoute(f"effet{i}_U", X[f"effet{i}_U"].astype("f4")); eff.append(e)
    if e["map"] >= 0: Image.open(TRAVAIL / f"t{e['map']}.png").convert("RGBA").save(SORTIE / f"effet{e['map']}.webp", quality=88, method=6)

# --- plan au sol : cases de 10 cm occupées entre 25 cm et 1,60 m, pour ne pas traverser les meubles ---
G = np.zeros((120, 140), bool)
for n in ("mur", "objets", "verre"):
    T = X[n + "_P"][X[n + "_I"]].reshape(-1, 3, 3); T = T[(T[:, :, 1].max(1) > .25) & (T[:, :, 1].min(1) < 1.6)]
    for a in np.linspace(0, 1, 41):
        for b in np.linspace(0, 1 - a, max(1, round(41 * (1 - a)))):
            p = T[:, 0] * (1 - a - b) + T[:, 1] * a + T[:, 2] * b; p = p[(p[:, 1] > .25) & (p[:, 1] < 1.6)]; x = np.floor((p[:, 0] + 7) * 10).astype(int); z = np.floor((p[:, 2] + 6) * 10).astype(int); k = (x >= 0) & (x < 140) & (z >= 0) & (z < 120); G[z[k], x[k]] = True
r = np.hypot(*np.mgrid[-2:3, -2:3]) < 2.6; G = binary_dilation(G, r)
geo.ecrit("boutique.bin.gz", base=base.tolist(), cote=cote, emax=emax, lots=lots, matieres=FAM["matieres"], effets=eff, plan=["".join("#" if c else "." for c in l) for l in G])

# --- carte de lumière ---
# Un point tout noir est caché dans un meuble ou entre deux pièces collées. Visible par un interstice d'un pixel, il ferait un pointillé noir : on lui donne la lumière d'à côté.
k = np.mean([np.load(f).astype("f4") for f in sorted(TRAVAIL.glob("lum[0-9].npy"))], 0); bon = (k[:, :, 3] > .5) & (k[:, :, :3].max(2) > .015)
k = boucher(np.asarray(denoise(boucher(k[:, :, :3], bon).astype("f4"), hdr=True, filter_type="RTLightmap")), bon); k = boucher(lisser_bandes(k), bon)
Image.fromarray(racine(k, PORTEE)).save(SORTIE / "lumiere.webp", quality=92, method=6)
lum.ecrit("lumiere.bin.gz", portee=PORTEE)
Image.open(TRAVAIL / "atlas.png").save(SORTIE / "atlas.webp", quality=88, method=6)
for n in ("sol", "bois", "plafond"): Image.open(TRAVAIL / f"t{FAM[n]}.png").convert("RGB").save(SORTIE / f"{n}.webp", quality=88, method=6)
p = np.asarray(Image.open(TRAVAIL / "pano.png").convert("RGB")).copy(); sol = (np.abs(p.astype(int) - p[-1, 0]).sum(2) > 12); y = len(p) - 4 - np.argmax(sol[::-1], 0)   # le sol proche a été coupé avec la boutique
c = gaussian_filter1d(p[y, np.arange(p.shape[1])].astype("f4"), 12, axis=0, mode="wrap"); p = np.where(np.arange(len(p))[:, None, None] > y[None, :, None], c[None], p).astype("u1"); Image.fromarray(p).save(SORTIE / "dehors.webp", quality=80, method=6)
shutil.copy(TRAVAIL / "reflets.hdr", SORTIE)
for f in sorted(SORTIE.iterdir()): print(f"{f.name:20} {f.stat().st_size / 1e3:8.0f} Ko")
