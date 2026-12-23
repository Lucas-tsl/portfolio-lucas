"""Étape 2 : trie la boutique en familles et fabrique l'atlas de textures.
   sol, bois, plafond  carrelage et planches (textures répétées)      mur      grandes surfaces, éclairées par une carte de lumière
   objets   petites pièces, lumière par sommet      verre    pièces transparentes      cone, neon  effets lumineux"""
import json
import numpy as np
from PIL import Image
from scene import TRAVAIL, atlas, composantes, lire

S, lots = lire(); F = {k: [] for k in ("sol", "bois", "plafond", "mur", "objets", "verre", "effets")}; utiles = {}
for m, P, N, U, C in lots:
    if m["type"] == "MeshBasicMaterial" and m["hex"] == "000000":                   # fausses ombres peintes : gardées pour la seule version témoin
        if m["bb"][1] > .05: F["effets"].append(dict(P=P, U=U, map=m["map"], add=False, op=m["op"], col=np.zeros((1, 3)), ombre=True))
        continue
    c = P.reshape(-1, 3, 3).mean(1); n = N.reshape(-1, 3, 3).mean(1)
    # faces tournées vers l'extérieur, le dessus du toit ou le dessous du sol : jamais vues de l'intérieur
    garde = ~((c[:, 0] > 6.98) & (n[:, 0] > .5) | (c[:, 0] < -6.98) & (n[:, 0] < -.5) | (c[:, 2] > 5.99) & (n[:, 2] > .5) | (c[:, 2] < -5.99) & (n[:, 2] < -.5) | (c[:, 1] > 5.02) & (n[:, 1] > .3) | (c[:, 1] < .09) & (n[:, 1] < .5))
    g3 = np.repeat(garde, 3); P, N, U, C = P[g3], N[g3], U[g3], C[g3] if C is not None else None
    if not len(P): continue
    U = np.stack([U[:, 0], 1 - U[:, 1] if (m["wrap"] or [0, 1])[1] else U[:, 1]], 1); rep = m["map"] >= 0 and (U.min() < -.01 or U.max() > 1.01)
    emi = np.array(m.get("emi") or [0, 0, 0]) * (m.get("emiI") or 0)
    emi = emi * np.ones((len(P), 1))
    if m["type"] == "MeshBasicMaterial": emi = np.array(m["color"]) * (C if C is not None else 1) * np.ones((len(P), 1))   # ampoules : la couleur est la lumière
    lot = dict(P=P, N=N, U=U, col=np.array(m["color"]) * (C if C is not None else 1) * np.ones((len(P), 1)), rough=m.get("rough", 1), metal=m.get("metal", 0), emi=emi, op=m["op"] if m["tr"] else 1, map=m["map"], ro=m["ro"], k=m["k"], rep=bool(rep), env=m.get("env", 1), base=m["type"] == "MeshBasicMaterial", tri=m["side"])
    if m["add"] or (m["type"] == "MeshBasicMaterial" and m["map"] >= 0): F["effets"].append({**lot, "add": m["add"]}); continue
    T = P.reshape(-1, 3, 3); arete = np.linalg.norm(T - np.roll(T, 1, 1), axis=2).max(1)
    if rep and arete.max() > 1:                                       # grand motif répété : il garde sa propre texture
        if P[:, 1].max() > .05 and m["bb"][0] > -7.5: F["sol" if P[:, 1].max() < .2 else "bois"].append(lot)
        elif n[:, 1].min() < -.3 and m["bb"][1] > 4: s3 = np.repeat(n[garde][:, 1] < -.3, 3); F["plafond"].append({**lot, "P": P[s3], "N": N[s3], "U": U[s3], "col": lot["col"][s3], "emi": lot["emi"][s3]})   # toit qui dépasse des murs : seul le dessous se voit
        continue                                                      # sinon : sol de la place, invisible d'ici
    if m["tr"]: F["verre"].append(lot); utiles[m["map"]] = 1; continue
    q = composantes(P); grand = np.zeros(q.max() + 1); np.maximum.at(grand, q, arete)
    g = grand[q] > .25
    for nom, sel in (("mur", g), ("objets", ~g)):
        if sel.any(): s3 = np.repeat(sel, 3); F[nom].append({**lot, "P": P[s3], "N": N[s3], "U": U[s3], "col": lot["col"][s3], "emi": lot["emi"][s3]}); utiles[m["map"]] = 1
F["plafond"] = sorted(F["plafond"], key=lambda l: l["P"][:, 1].min())[:1]                # les planches ; les tuiles sont au-dessus
utiles.pop(-1, None); rep = {l["map"] for f in ("sol", "bois", "plafond") for l in F[f]}
print("textures", len(utiles), "répétées", rep, {k: (len(v), sum(len(l["P"]) // 3 for l in v)) for k, v in F.items()})
im = {i: Image.open(TRAVAIL / f"t{i}.png").convert("RGBA") for i in utiles}; monde = {}
for f in ("mur", "objets", "verre"):
    for l in F[f]:
        if l["map"] >= 0: T = l["P"].reshape(-1, 3, 3); monde[l["map"]] = max(monde.get(l["map"], 0), float(np.linalg.norm(T.max(1) - T.min(1), axis=1).max()))
k = 1000.                                                            # points par mètre visés, réduits jusqu'à ce que tout tienne
while True:
    cotes = {}
    for i, x in im.items(): r = min(1, max(24, min(700, monde[i] * k)) / max(x.size)); cotes[i] = (max(4, round(x.width * r)), max(4, round(x.height * r)))
    R = atlas(im, cotes)
    if R: break
    k *= .93
A, cases = R; A.save(TRAVAIL / "atlas.png"); print("atlas à", round(k), "points par mètre")
X, MAT = {}, {}
for nom in ("sol", "bois", "plafond", "mur", "objets", "verre"):
    L = sorted(F[nom], key=lambda l: l["ro"]); n = [len(l["P"]) for l in L]; V = lambda k, d: np.concatenate([np.broadcast_to(np.asarray(l[k], float).reshape(1, -1), (len(l["P"]), d)) for l in L]).astype("f4")
    for l in L:
        if nom not in ("sol", "bois", "plafond"):
            x, y, w, h = cases.get(l["map"], (2 / 2048, 2 / 2048, 2 / 2048, 2 / 2048)); t = l["U"].reshape(-1, 3, 2); u = np.clip(t - np.floor(t.mean(1, keepdims=True)) if l["rep"] else t, 0, 1).reshape(-1, 2); l["U"] = (u if l["map"] >= 0 else u * 0) * [w, h] + [x, y]
    for c in "PNU": X[nom + "_" + c] = np.concatenate([l[c] for l in L]).astype("f4")
    X[nom + "_col"] = np.concatenate([l["col"] for l in L]).astype("f4")
    X[nom + "_emi"] = np.concatenate([l["emi"] for l in L]).astype("f4")
    X[nom + "_lot"] = np.concatenate([np.full((len(l["P"]), 1), i, "f4") for i, l in enumerate(L)])
    MAT[nom] = [dict(col=l["col"][0].tolist(), rough=l["rough"], metal=l["metal"], emi=l["emi"][0].tolist(), base=l["base"], op=l["op"], map=l["map"] >= 0, env=l["env"], ro=l["ro"], cote=l["tri"], verre=nom == "verre") for l in L]
    for c, d in (("rough", 1), ("metal", 1), ("op", 1)): X[nom + "_" + c] = V(c, d)
    # sommets identiques recollés
    K = [k for k in X if k.startswith(nom + "_")]; tout = np.concatenate([np.round(X[k] * 20000) for k in K], 1).astype("i4"); _, un, idx = np.unique(tout, axis=0, return_index=True, return_inverse=True)
    for k in K: X[k] = X[k][un]
    t = idx.reshape(-1, 3); idx = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; X[nom + "_I"] = idx.reshape(-1).astype("i4"); print(nom, len(idx.reshape(-1)) // 3, "triangles", len(un), "sommets")
for i, l in enumerate(F["effets"]): X[f"effet{i}_P"] = l["P"].astype("f4"); X[f"effet{i}_U"] = l["U"].astype("f4")
json.dump({"sol": F["sol"][0]["map"], "bois": F["bois"][0]["map"], "plafond": F["plafond"][0]["map"], "effets": [{"map": l["map"], "add": bool(l["add"]), "op": l["op"], "ombre": l.get("ombre", False), "col": l["col"][0].tolist()} for l in F["effets"]], "matieres": MAT}, open(TRAVAIL / "familles.json", "w"))
np.savez(TRAVAIL / "boutique.npz", **X)
