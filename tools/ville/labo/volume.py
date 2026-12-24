"""Lumière du vrai jeu, calculée dans la scène de eclairer.py (python eclairer.py --volume), puis rangée par volume_ecrire.py.
   On ne touche pas aux meubles du jeu : on relève la lumière dans l'air de la pièce, tous les 16 cm et dans six directions, et plus finement
   (4 à 5 cm) juste devant le sol, les murs et le toit. Deux relevés séparés, les lampes et le jour, que le jeu additionne selon l'heure."""
import json
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scene import TRAVAIL

PAS = .16
VOL = {"min": [-6.9, .1, -5.9], "max": [6.9, 5.1, 5.9]}                 # le volume s'arrête aux poutres ; plus haut, le jeu garde la dernière couche
TOIT = {"faite": 0., "pente": 0.}                                       # sous-face du toit : y = faite - pente * |x|, mesurée dans la scène
SIX = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], "f8")
B = lambda p: Vector((p[0], -p[2], p[1]))                              # Three.js vers Blender


def grille():
    a, b = np.array(VOL["min"]), np.array(VOL["max"]); n = np.round((b - a) / PAS).astype(int)
    z, y, x = np.meshgrid(*[a[i] + (np.arange(n[i]) + .5) * (b[i] - a[i]) / n[i] for i in (2, 1, 0)], indexing="ij"); return n, np.stack([x, y, z], -1).reshape(-1, 3)


def cartes(faite, pente):
    """Chaque surface : case dans l'image (x, y, largeur, hauteur) et, pour chaque point, sa position et la direction regardée."""
    def plan(x, y, w, h, f, n):
        v, u = np.meshgrid((np.arange(h) + .5) / h, (np.arange(w) + .5) / w, indexing="ij"); P = np.stack(np.broadcast_arrays(*f(u, v)), -1).reshape(-1, 3); return (x, y, w, h), P, np.broadcast_to(n(P), P.shape)
    X = lambda u: -7 + 14 * u; Z = lambda v: -6 + 12 * v; fixe = lambda *d: (lambda P: np.array(d, "f8")); k = np.hypot(1, pente)
    return {"sol": plan(0, 0, 350, 300, lambda u, v: (X(u), .12, Z(v)), fixe(0, 1, 0)),
            "toit": plan(350, 0, 280, 240, lambda u, v: (X(u), faite - pente * np.abs(X(u)) - .03, Z(v)), lambda P: np.stack([-np.sign(P[:, 0]) * pente / k, P[:, 0] * 0 - 1 / k, P[:, 0] * 0], 1)),
            "fond": plan(0, 300, 280, 172, lambda u, v: (X(u), v * 8.6, -5.835), fixe(0, 0, 1)), "face": plan(280, 300, 280, 172, lambda u, v: (X(u), v * 8.6, 5.835), fixe(0, 0, -1)),
            "gauche": plan(0, 472, 240, 100, lambda u, v: (-6.835, v * 5, Z(u)), fixe(1, 0, 0)), "droite": plan(240, 472, 240, 100, lambda u, v: (6.835, v * 5, Z(u)), fixe(-1, 0, 0))}


def capteurs(P, N, cote):
    """Un petit triangle par point de mesure ; dans l'image du calcul, il couvre le centre d'un seul pixel."""
    n = len(P); t = np.where(np.abs(N[:, 1:2]) > .9, [[1., 0, 0]], [[0, 1., 0]]); u = np.cross(t, N); u /= np.linalg.norm(u, axis=1)[:, None]; v = np.cross(N, u); r = .012
    S = np.stack([P + u * r, P - u * r / 2 + v * r * .87, P - u * r / 2 - v * r * .87], 1).reshape(-1, 3); S = np.stack([S[:, 0], -S[:, 2], S[:, 1]], 1)
    g = bpy.data.meshes.new("capteurs"); g.vertices.add(n * 3); g.vertices.foreach_set("co", S.astype("f4").ravel()); g.loops.add(n * 3); g.loops.foreach_set("vertex_index", np.arange(n * 3)); g.polygons.add(n); g.polygons.foreach_set("loop_start", np.arange(0, n * 3, 3, dtype="i4")); g.update(calc_edges=True)
    i = np.arange(n); c = np.stack([i % cote, i // cote], 1)[:, None] + np.array([[.02, .1], [.98, .1], [.5, .98]]); g.uv_layers.new(name="uv").data.foreach_set("uv", (c / cote).astype("f4").ravel())
    q = Vector(g.polygons[0].normal).dot(B(N[0])); assert q > .9, q
    o = bpy.data.objects.new("capteurs", g); bpy.context.collection.objects.link(o); o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = o.visible_shadow = o.visible_volume_scatter = False; return o


def dedans(O, P):
    """Points enfermés dans un meuble : la plupart des rayons y touchent l'envers d'une face. Leur mesure est noire et ne doit pas compter."""
    V, T, k = [], [], 0
    for n in ("bois", "mur", "objets"):
        g = O[n].data; v = np.empty(len(g.vertices) * 3, "f4"); g.vertices.foreach_get("co", v); i = np.empty(len(g.loops), "i4"); g.loops.foreach_get("vertex_index", i); V.append(v.reshape(-1, 3)); T.append(i.reshape(-1, 3) + k); k += len(v) // 3
    A = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(T).tolist()); D = [B(d + np.array([.013, .021, .017])).normalized() for d in SIX]; bon = np.ones(len(P), bool)
    for j, p in enumerate(P):
        q = B(p); envers = 0
        for d in D:
            _, n, _, l = A.ray_cast(q, d, 3.)
            if n is not None and n.dot(d) > 0: envers += 1
        bon[j] = envers < 3
    return bon


def calculer(O, porte, monde, rapide, dit):
    sc = bpy.context.scene; cy = sc.cycles; g = O["plafond"].data; co = np.array([v.co for v in g.vertices]); bas = [p for p in g.polygons if p.normal.z < -.1]
    if bas: S = np.array([g.vertices[i].co for p in bas for i in p.vertices])
    else: S = co
    a = np.polyfit(np.abs(S[:, 0]), S[:, 2], 1); dit("toit", a, "écart", np.abs(np.polyval(a, np.abs(S[:, 0])) - S[:, 2]).max()); faite, pente = float(a[1]), float(-a[0])
    n, P = grille(); K = cartes(faite, pente); dit("grille", n, len(P)); bon = dedans(O, P); dit("points enfermés", int((~bon).sum()))
    PP = [np.repeat(P[bon], 6, 0)]; NN = [np.tile(SIX, (bon.sum(), 1))]
    for _, p, d in K.values(): PP.append(p); NN.append(d)
    ok = [np.ones(len(PP[0]), bool)]
    for k in range(1, len(PP)):                                          # derrière le soubassement en bois ou un cadre : on avance de 13 cm dans la pièce
        q = dedans(O, PP[k] + NN[k] * .01); PP[k] = PP[k] + NN[k] * .13 * ~q[:, None]; q[~q] = dedans(O, PP[k][~q] + NN[k][~q] * .01); ok.append(q)
    ok = np.concatenate(ok); PP, NN = np.concatenate(PP), np.concatenate(NN); cote = int(np.ceil(np.sqrt(len(PP)))); c = capteurs(PP, NN, cote); dit(len(PP), "capteurs, image", cote)
    m = bpy.data.materials.new("mesure"); m.use_nodes = True; im = bpy.data.images.new("mesure", cote, cote, float_buffer=True); t = m.node_tree; i = t.nodes.new("ShaderNodeTexImage"); i.image = im; t.nodes.active = i; c.data.materials.append(m)
    bpy.ops.object.select_all(action="DESELECT"); c.select_set(True); bpy.context.view_layer.objects.active = c; b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; cy.use_denoising = False; cy.samples = 4 if rapide else 24
    fond = next(x for x in monde.node_tree.nodes if x.type == "BACKGROUND"); jour = fond.inputs[1].default_value; lampes = [o for o in bpy.data.objects if o.type == "LIGHT" and o != porte]; E = [next(x for x in q.node_tree.nodes if x.type == "BSDF_PRINCIPLED").inputs["Emission Strength"] for q in bpy.data.materials if q != m]
    R = {"P": P, "bon": bon, "ok": ok, "n": n}
    for nom, nuit in (("lampes", True), ("jour", False)):
        fond.inputs[1].default_value = 0 if nuit else jour; porte.hide_render = nuit
        for l in lampes: l.hide_render = not nuit
        for e in E: e.default_value = 1 if nuit else 0
        bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="IMAGE_TEXTURES", margin=0, use_clear=True)
        p = np.empty(cote * cote * 4, "f4"); im.pixels.foreach_get(p); R[nom] = p.reshape(-1, 4)[:len(PP), :3].astype("f2"); dit(nom, "moyenne", R[nom].astype("f4").mean(0), "nuls", float((R[nom].max(1) <= 0).mean()))
    np.savez(TRAVAIL / "volume.npz", **R); (TRAVAIL / "volume.json").write_text(json.dumps({"faite": faite, "pente": pente, "vol": VOL, "n": n.tolist(), "cartes": {k: list(v[0]) for k, v in K.items()}, "taille": [630, 572]}))
