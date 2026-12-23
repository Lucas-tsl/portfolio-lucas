"""Étape 2 bis : retire les triangles qu'aucun visiteur ne peut voir (dos des meubles, dessus du plafond, intérieur des boîtes).
   Seules les grandes surfaces sont triées : sur les petits objets, le gain est de 5 % et le risque de trou réel."""
from multiprocessing import Pool
import bpy  # rend mathutils disponible
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scene import TRAVAIL

X = dict(np.load(TRAVAIL / "boutique.npz")); OPAQUES = ("sol", "bois", "plafond", "mur", "objets")
P, T, o = [], [], 0
for f in OPAQUES: P.append(X[f + "_P"]); T.append(X[f + "_I"].reshape(-1, 3) + o); o += len(P[-1])
ARBRE = BVHTree.FromPolygons(np.concatenate(P).tolist(), np.concatenate(T).tolist(), all_triangles=True)
A = np.random.default_rng(7)
# allées où l'on marche (x, z), à trois hauteurs de regard
ALLEES = [(-1.2, 3.2), (0, 5), (3.2, -2.3), (-.8, -2.4), (5.2, -2.6), (5.1, 0), (5.1, 2.6), (3.2, 1.2), (.2, 1.1), (-4.2, .5), (-4.6, 2.2), (-5, 4.8), (4.6, 4.6), (1.5, -3.8), (4, -4), (-1.6, -4), (-3.8, -1.2), (-1, 0)]
YEUX = [Vector((x, y, z)) for x, z in ALLEES for y in (1.05, 1.65, 2.1)] + [Vector((x, 1.65, z)) for x, z in A.uniform((-5, -4), (5, 5), (14, 2))]

POIDS = A.dirichlet((1, 1, 1), 24)

def vus(Q):
    r = np.zeros(len(Q), bool)
    for i, t in enumerate(Q):
        c = t.mean(0)
        for q in (c, *(c + (t - c) * .93), *(POIDS @ t)):
            v = Vector(q)
            for e in YEUX:
                d = v - e; L = d.length
                if L < .01 or ARBRE.ray_cast(e, d / L, L - .004)[0] is None: r[i] = True; break
            if r[i]: break
    return r

if __name__ == "__main__":
    with Pool(4) as pool:
        for f in ("bois", "mur"):
            I = X[f + "_I"].reshape(-1, 3); Q = X[f + "_P"][I]; v = np.concatenate(pool.map(vus, np.array_split(Q, 64)))
            I = I[v]; u, J = np.unique(I, return_inverse=True); print(f, len(v), "->", len(I), "triangles", flush=True)
            for k in [k for k in X if k.startswith(f + "_") and k != f + "_I"]: X[k] = X[k][u]
            X[f + "_I"] = J.reshape(-1).astype("i4")
    np.savez(TRAVAIL / "boutique.npz", **X)
