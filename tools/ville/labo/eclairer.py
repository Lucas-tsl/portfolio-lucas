"""Étape 3 : calcule la lumière de la boutique avec Blender Cycles (pip install bpy).
   Options : --rendu, --essai, --reflets, --reprise ; --volume calcule la lumière du vrai jeu (volume.py).
   Sorties : carte de lumière (sol, bois, plafond, mur), lumière par sommet (objets, verre), panorama de reflets, rendu de contrôle."""
import json, os, sys, time
import bpy
import numpy as np
from scene import TRAVAIL

RAPIDE = "--essai" in sys.argv; REPRISE = "--reprise" in sys.argv; TAILLE = 512 if RAPIDE else 2048; PASSES, SOMMETS, SERIES = 24, (24 if RAPIDE else 64), 2   # la carte est débruitée ensuite, pas les sommets
X = dict(np.load(TRAVAIL / "boutique.npz")); FAM = json.loads((TRAVAIL / "familles.json").read_text()); D, H = 12, 5
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; C = bpy.context
sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.max_bounces = 7; cy.diffuse_bounces = 6; cy.sample_clamp_indirect = 4; cy.caustics_reflective = cy.caustics_refractive = False
AXE = lambda P: np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)               # Three.js (y en haut) vers Blender (z en haut)


def matiere(nom, image=None, rep=False, verre=False):
    m = bpy.data.materials.new(nom); m.use_nodes = True; t = m.node_tree; b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); L = t.links.new
    def att(n): a = t.nodes.new("ShaderNodeAttribute"); a.attribute_name = n; return a
    c = att("couleur"); e = att("emi"); r = att("reglages")
    if image:
        i = t.nodes.new("ShaderNodeTexImage"); i.image = image; u = t.nodes.new("ShaderNodeUVMap"); u.uv_map = "tex"; L(u.outputs[0], i.inputs[0])
        x = t.nodes.new("ShaderNodeVectorMath"); x.operation = "MULTIPLY"; L(c.outputs["Color"], x.inputs[0]); L(i.outputs[0], x.inputs[1]); L(x.outputs[0], b.inputs["Base Color"])
        if verre: a = t.nodes.new("ShaderNodeMath"); a.operation = "MULTIPLY"; L(i.outputs[1], a.inputs[0]); L(r.outputs["Alpha"], a.inputs[1]); L(a.outputs[0], b.inputs["Alpha"])
    s = t.nodes.new("ShaderNodeSeparateColor"); L(r.outputs["Color"], s.inputs[0]); L(s.outputs[0], b.inputs["Roughness"]); m["metal"] = 1
    L(s.outputs[1], b.inputs["Metallic"]); L(e.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1
    return m


def objet(nom, m):
    P, N, U, I = (X[nom + "_" + k] for k in "PNUI"); n, b = len(P), len(I); g = bpy.data.meshes.new(nom)
    g.vertices.add(n); g.vertices.foreach_set("co", AXE(P).astype("f4").ravel()); g.loops.add(b); g.loops.foreach_set("vertex_index", I); g.polygons.add(b // 3); g.polygons.foreach_set("loop_start", np.arange(0, b, 3, dtype="i4"))
    g.update(calc_edges=True); g.normals_split_custom_set_from_vertices(AXE(N).astype("f4"))
    u = g.uv_layers.new(name="tex"); u.data.foreach_set("uv", np.stack([U[I, 0], 1 - U[I, 1]], 1).astype("f4").ravel())
    un = np.ones((n, 1), "f4")
    for k, v in (("couleur", np.hstack([X[nom + "_col"], un])), ("emi", np.hstack([X[nom + "_emi"], un])), ("reglages", np.hstack([X[nom + "_rough"], X[nom + "_metal"], un * 0, X[nom + "_op"]]))):
        g.color_attributes.new(k, "FLOAT_COLOR", "POINT").data.foreach_set("color", v.astype("f4").ravel())
    o = bpy.data.objects.new(nom, g); g.materials.append(m); C.collection.objects.link(o); return o


def image(f): i = bpy.data.images.load(str(TRAVAIL / f)); return i
A = image("atlas.png")
O = {"sol": objet("sol", matiere("sol", image(f"t{FAM['sol']}.png"))), "bois": objet("bois", matiere("bois", image(f"t{FAM['bois']}.png"))), "plafond": objet("plafond", matiere("plafond", image(f"t{FAM['plafond']}.png"))), "mur": objet("mur", matiere("mur", A)), "objets": objet("objets", matiere("objets", A)), "verre": objet("verre", matiere("verre", A, verre=True))}
O["verre"].visible_shadow = O["verre"].visible_diffuse = False

# --- lumières, aux mêmes endroits que les luminaires du jeu (decors.js, interiorDetails) ---
def lampe(type_, pos, puissance, couleur, taille=.05, vers=None, angle=1.2):
    l = bpy.data.lights.new("l", type_); l.energy = puissance; l.color = couleur; o = bpy.data.objects.new("l", l); C.collection.objects.link(o); p = np.array([pos[0], -pos[2], pos[1]]); o.location = p
    if type_ == "SPOT": l.spot_size = angle; l.spot_blend = .7; l.shadow_soft_size = taille
    elif type_ == "AREA": l.shape = "RECTANGLE"; l.size, l.size_y = taille
    else: l.shadow_soft_size = taille
    if vers is not None:
        import mathutils; o.rotation_euler = mathutils.Vector((vers[0], -vers[2], vers[1])).to_track_quat("-Z", "Y").to_euler()
    return o
NEON = {"jozz": (1, .16, .38), "senteurs": (1, .34, .11), "physiomins": (.12, .63, .2), "pureden": (.21, .67, .46)}[os.environ.get("BOUTIQUE", "jozz")]   # couleurs des néons de decors.js
CHAUD, DOUX = (1, .80, .58), (1, .88, .74)
def rail(x0, z0, x1, z1, n, v):
    for i in range(n):
        t = (i + .5) / n; d = (v[0] * .48, -.88, v[1] * .48); lampe("SPOT", (x0 + (x1 - x0) * t + d[0] * .16, 3.62 + d[1] * .16, z0 + (z1 - z0) * t + d[2] * .16), 330, CHAUD, .05, d)
rail(-.4, -4.35, 4.5, -4.35, 5, (0, -1)); rail(5, -2.5, 5, 2.6, 5, (1, 0)); rail(-5.1, -4.4, -2.4, -4.4, 3, (0, -1)); rail(-5.4, -1.3, -5.4, .7, 2, (-1, 0))
for x, z in ((0, 2.6), (4.6, -.4), (-1.2, -1.2)): lampe("POINT", (x, H - 1.42, z), 95, CHAUD, .09)
lampe("AREA", (-6.7, 3.2, -.3), 16, NEON, (2.5, .4), (1, 0, 0)); lampe("AREA", (0, 4.7, .3), 60, DOUX, (9, 6), (0, -1, 0))
W = bpy.data.worlds.new("ciel"); sc.world = W; W.use_nodes = True; f = next(n for n in W.node_tree.nodes if n.type == "BACKGROUND"); f.inputs[0].default_value = (.72, .86, 1, 1); f.inputs[1].default_value = 1.4
PORTE = lampe("AREA", (0, 1.8, D / 2 + .3), 170, (.82, .92, 1), (3, 3), (0, -.25, -1))   # jour qui entre par la porte

def rendre(nom, pos, vers, pano=False, taille=(640, 360), passes=20):
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); C.collection.objects.link(o); o.location = (pos[0], -pos[2], pos[1]); import mathutils
    o.rotation_euler = mathutils.Vector((vers[0] - pos[0], -(vers[2] - pos[2]), vers[1] - pos[1])).to_track_quat("-Z", "Y").to_euler(); sc.camera = o
    if pano: c.type = "PANO"; c.panorama_type = "EQUIRECTANGULAR"
    else: c.sensor_fit = "VERTICAL"; c.angle = np.radians(70)
    r = sc.render; r.resolution_x, r.resolution_y = taille; r.resolution_percentage = 100; cy.samples = passes; cy.use_denoising = True; r.filepath = str(TRAVAIL / nom); s = r.image_settings
    s.file_format = "HDR" if pano else "JPEG"; sc.view_settings.view_transform = "Standard" if pano else "AgX"; bpy.ops.render.render(write_still=True)

t0 = time.time(); dit = lambda *a: print(f"[{time.time() - t0:.0f} s]", *a, flush=True)
if "--rendu" in sys.argv: rendre("controle.jpg", (-1.2, 1.75, 3.2), (-2.5, 1.7, -4)); dit("rendu de contrôle"); sys.exit()
# pris du centre de la pièce, centre de l'image vers +x : c'est la convention de Three.js et de Babylon.js
if not REPRISE and "--volume" not in sys.argv: rendre("reflets.hdr", (0, H / 2, 0), (5, H / 2, 0), True, (512, 256), 64 if RAPIDE else 128); dit("reflets")
if "--reflets" in sys.argv: sys.exit()

def mater():
    """Un métal n'a pas de lumière diffuse : on le calcule comme un mat."""
    for m in bpy.data.materials:
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); [m.node_tree.links.remove(l) for l in list(b.inputs["Metallic"].links)]; b.inputs["Metallic"].default_value = 0
        [m.node_tree.links.remove(l) for l in list(b.inputs["Alpha"].links)]

if "--volume" in sys.argv:                                              # lumière du vrai jeu : voir volume.py
    import volume; mater(); volume.calculer(O, PORTE, W, RAPIDE, dit); sys.exit()

# --- dépliage : une seule carte pour les grandes surfaces ---
bpy.ops.object.select_all(action="DESELECT")
G = [O["sol"], O["bois"], O["plafond"], O["mur"]]
for o in G: v = o.data.uv_layers.new(name="lum"); o.data.uv_layers.active = v; v.active_render = False; o.select_set(True)
C.view_layer.objects.active = O["mur"]
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT");
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0012, area_weight=0, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode="OBJECT"); dit("dépliage")

mater()
K = bpy.data.images.new("lum", TAILLE, TAILLE, float_buffer=True, alpha=True); K.generated_color = (0, 0, 0, 0)
for o in G: t = o.data.materials[0].node_tree; i = t.nodes.new("ShaderNodeTexImage"); i.image = K; t.nodes.active = i
B = sc.render.bake; B.use_pass_direct = B.use_pass_indirect = True; B.use_pass_color = False; B.margin = 6; cy.use_denoising = False
bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in G]; C.view_layer.objects.active = G[0]
if not REPRISE: [f.unlink() for f in TRAVAIL.glob("lum[0-9].npy")]
for k in range(1 if RAPIDE else SERIES):                               # plusieurs séries courtes, dont assembler.py fait la moyenne
    f = TRAVAIL / f"lum{k}.npy"
    if REPRISE and f.exists(): continue
    cy.samples, cy.seed = PASSES, k; bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="IMAGE_TEXTURES", margin=6, use_clear=True)
    p = np.empty(TAILLE * TAILLE * 4, "f4"); K.pixels.foreach_get(p); np.save(f, p.reshape(TAILLE, TAILLE, 4)[::-1].astype("f2")); dit("carte de lumière, série", k + 1)
cy.seed = 0
S = {}   # le dépliage, puis la lumière de chaque sommet
for o in G: u = np.empty(len(o.data.loops) * 2, "f4"); o.data.uv_layers["lum"].data.foreach_get("uv", u); S["uv_" + o.name] = u.reshape(-1, 2) * [1, -1] + [0, 1]
if REPRISE and (TRAVAIL / "lumiere.npz").exists():                      # --reprise : garde ce qui est déjà calculé
    V = np.load(TRAVAIL / "lumiere.npz"); print("dépliage identique :", all(np.array_equal(V[k], S[k]) for k in S)); sys.exit()
for n in ("objets", "verre"):
    o = O[n]; bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); C.view_layer.objects.active = o; a = o.data.color_attributes.new("lum", "FLOAT_COLOR", "POINT"); o.data.color_attributes.active_color = a
    cy.samples = SOMMETS; bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="VERTEX_COLORS"); v = np.empty(len(o.data.vertices) * 4, "f4"); o.data.color_attributes["lum"].data.foreach_get("color", v); S["lum_" + n] = v.reshape(-1, 4)[:, :3]; dit("lumière par sommet :", n)
np.savez(TRAVAIL / "lumiere.npz", **S); print({k: (v.shape, float(v.mean()), float(np.percentile(v, 99))) for k, v in S.items()})
