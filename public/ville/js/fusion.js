// Décor fusionné : des centaines de pièces immobiles, quelques appels de dessin.
//  · les pièces de même matière sont réunies dans une seule géométrie indexée : un sommet partagé n'est calculé qu'une fois ;
//  · toutes les matières unies n'en font qu'une : couleur, rugosité, métal et force des reflets passent dans les sommets ;
//  · les gros lots de la place sont coupés en quatre quartiers, pour ne pas dessiner ce qui est dans le dos du visiteur.
import * as THREE from 'three';

const VASTE = 18000;                                    // au-delà (en indices), un lot de la place est coupé en quartiers
const SEC = .3;                                         // un objet posé plus haut ne prend pas la neige (js/manteau.js lit la hauteur de son origine)
function rendre() { this.array = new this.array.constructor(0); }   // une fois sur la carte graphique, le décor n'a plus besoin de sa copie

/** Matière unie dont la couleur peut passer dans les sommets. */
const simple = (m) => m.type === 'MeshStandardMaterial' && !(m.map || m.normalMap || m.bumpMap || m.alphaMap || m.roughnessMap || m.emissiveMap || m.transparent || m.vertexColors || m.userData.ro || m.emissive.getHex() || Object.hasOwn(m, 'onBeforeCompile'));
/** Le manteau de saison ne reteinte que les verts écrits dans les sommets : un objet vert qui ne changeait pas doit garder sa propre matière. */
const vert = ({ r, g, b }) => g > r * 1.4 && g > b * 1.5;

/** Une seule matière pour tout le décor uni : ses réglages sont lus dans les sommets. */
function commune(m) {
  const u = m.clone(); u.color.set('#ffffff'); u.roughness = u.metalness = u.envMapIntensity = 1; u.vertexColors = true;
  u.onBeforeCompile = (s, r) => {
    THREE.MeshStandardMaterial.prototype.onBeforeCompile.call(u, s, r);                       // lumière des boutiques et manteau de saison
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 reglage; varying vec3 vReglage;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvReglage = reglage.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vReglage;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vReglage.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vReglage.y;')
      .replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replaceAll('* envMapIntensity', `* vReglage.z * ${REFLETS.toFixed(1)}`));
  };
  u.customProgramCacheKey = () => 'fusion'; return u;
}
const REFLETS = 4;                                      // envMapIntensity le plus fort que l'on puisse écrire dans un sommet

/** Réunit des pièces { g, m4, c, m } dans une géométrie indexée. couleurs : écrit une couleur par sommet. m : matière d'origine, dont les réglages passent dans les sommets. */
export function reunir(pieces, couleurs) {
  let n = 0, ni = 0; for (const { g } of pieces) { const k = g.attributes.position.count; n += k; ni += g.index ? g.index.count : k; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = couleurs ? new Float32Array(n * 3).fill(1) : null, reg = pieces[0].m ? new Uint16Array(n * 4) : null, idx = new (n > 65535 ? Uint32Array : Uint16Array)(ni);
  const N = new THREE.Matrix3(); let o = 0, q = 0;
  for (const { g, m4, c, m } of pieces) {
    const { position:P, normal:Q, uv:U, color:C } = g.attributes, k = P.count, e = m4.elements, f = N.getNormalMatrix(m4).elements, p = P.array, r = Q.array, I = g.index;
    for (let i = 0, a = 0, d = o * 3; i < k; i++, a += 3, d += 3) {
      const x = p[a], y = p[a + 1], z = p[a + 2], s = r[a], t = r[a + 1], u = r[a + 2];
      pos[d] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[d + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[d + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const nx = f[0] * s + f[3] * t + f[6] * u, ny = f[1] * s + f[4] * t + f[7] * u, nz = f[2] * s + f[5] * t + f[8] * u, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nor[d] = nx / l; nor[d + 1] = ny / l; nor[d + 2] = nz / l;
      if (c) { col[d] = c.r; col[d + 1] = c.g; col[d + 2] = c.b; }
    }
    if (reg) { const v = [m.roughness, m.metalness, m.envMapIntensity / REFLETS].map((x) => Math.round(Math.min(1, x) * 65535)); for (let i = o * 4; i < (o + k) * 4; i += 4) { reg[i] = v[0]; reg[i + 1] = v[1]; reg[i + 2] = v[2]; } }
    if (U) uv.set(U.array, o * 2);
    if (col && C && !c) col.set(C.array, o * 3);
    if (I) { const a = I.array; for (let i = 0; i < a.length; i++) idx[q++] = a[i] + o; } else for (let i = 0; i < k; i++) idx[q++] = o + i;
    o += k;
  }
  const G = new THREE.BufferGeometry(), A = (nom, a, t) => G.setAttribute(nom, new THREE.BufferAttribute(a, t));
  A('position', pos, 3); A('normal', nor, 3); A('uv', uv, 2); if (col) A('color', col, 3); if (reg) G.setAttribute('reglage', new THREE.BufferAttribute(reg, 4, true)); G.setIndex(new THREE.BufferAttribute(idx, 1)); G.computeBoundingSphere(); return G;
}

/** garder : conserve la géométrie en mémoire (tools/ville/labo/extraire.mjs la relit). vastes : groupes posés à l'origine, à couper en quartiers. */
export function creerFusion({ garder, vastes }) {
  const lots = new Map(), unies = new Map(), rangs = new Map();
  /** Une pièce de plus. m4 : sa place dans le groupe. brut : la matière reste telle quelle, sans passer par les sommets. */
  function ajouter(m, g, m4, { group, shadow = true, recoit = true, brut = false }) {
    const k = m.uuid + shadow + recoit + brut + group.uuid; let l = lots.get(k); if (!l) lots.set(k, l = { m, shadow, recoit, brut, group, pieces:[] });
    l.pieces.push({ g, m4, c:null });
  }
  function unir(l) {                                    // la couleur passe dans les sommets
    const m = l.m; if (l.brut || !simple(m)) return;
    const k = [m.side, m.flatShading, m.polygonOffset, m.polygonOffsetFactor, m.depthWrite, m.alphaTest, m.fog, m.toneMapped].join();
    if (!unies.has(k)) unies.set(k, commune(m));
    // deux pièces exactement au même niveau : la dernière dessinée gagne. L'ordre des réglages, fixé à leur première apparition, dit laquelle.
    const q = [m.roughness.toFixed(2), m.metalness.toFixed(2), m.envMapIntensity, k].join(); if (!rangs.has(q)) rangs.set(q, rangs.size);
    for (const p of l.pieces) { p.c = m.color; p.m = m; p.rang = rangs.get(q); } l.m = unies.get(k);
  }
  function quartiers(l) {
    if (!vastes.includes(l.group) || l.m.transparent) return [l.pieces];
    let n = 0; for (const { g } of l.pieces) n += g.index ? g.index.count : g.attributes.position.count; if (n < VASTE) return [l.pieces];
    const Q = [[], [], [], []], v = new THREE.Vector3(); for (const p of l.pieces) { if (!p.g.boundingSphere) p.g.computeBoundingSphere(); v.copy(p.g.boundingSphere.center).applyMatrix4(p.m4); Q[(v.x > 0 ? 1 : 0) + (v.z > 0 ? 2 : 0)].push(p); } return Q.filter((q) => q.length);
  }
  /** Construit les objets fusionnés et les pose dans leurs groupes. */
  function vider() {
    const reunis = new Map();
    lots.forEach((l) => { unir(l); const k = l.m.uuid + l.shadow + l.recoit + l.group.uuid, d = reunis.get(k); if (d) for (const p of l.pieces) d.pieces.push(p); else reunis.set(k, l); });
    reunis.forEach((l) => { if (l.pieces[0].m) l.pieces.sort((a, b) => a.rang - b.rang); });
    reunis.forEach((l) => quartiers(l).forEach((pieces) => {
      const G = reunir(pieces, l.m.vertexColors); if (!garder) { for (const k in G.attributes) G.attributes[k].onUpload(rendre); G.index.onUpload(rendre); }
      const o = new THREE.Mesh(G, l.m); o.renderOrder = l.m.userData.ro || 0; o.castShadow = l.shadow; o.receiveShadow = l.recoit; l.group.add(o);
    }));
    lots.clear();
  }

  /** Une matière pleine, un objet seul et immobile : il peut rejoindre le décor. */
  const fixe = (o) => o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.children.length && o.visible && !Array.isArray(o.material) && o.material.type === 'MeshStandardMaterial' && o.material.visible && !o.material.transparent && !Object.hasOwn(o.material, 'onBeforeCompile') && o.geometry.attributes.normal && o.matrixWorld.determinant() > 0;
  const anime = (o) => o.isBone || o.isLight || o.userData.xmas || (o.userData.kind && o.userData.kind !== 'seat');
  /** Réunit les meubles d'une boutique. L'objet d'origine reste là, invisible : il sert encore aux collisions et au regard.
      sauf : objets qui bougent. detail : vrai pour ce qui ne se dessine que de près (js/fluidite.js). */
  function meubler(s, { sauf, detail }) {
    const places = new Map(), v = new THREE.Vector3();
    const place = (pres, sec) => { const k = pres + '|' + sec; if (!places.has(k)) { const p = new THREE.Group(); p.position.y = sec ? 1 : 0; p.userData.detail = pres; s.add(p); p.updateMatrixWorld(true); places.set(k, { p, inv:p.matrixWorld.clone().invert() }); } return places.get(k); };
    for (const enfant of [...s.children]) {
      if (sauf.has(enfant) || anime(enfant)) continue; const L = []; let vivant = false;
      const voir = (o) => { if (o.isSkinnedMesh || o.isBone) { vivant = true; return; } if (sauf.has(o) || !o.visible || (o !== enfant && anime(o))) return; if (fixe(o)) L.push(o); else o.children.forEach(voir); }; voir(enfant);
      if (vivant || !L.length) continue; const pres = !enfant.userData.kind && detail(enfant);
      for (const o of L) {
        const { p, inv } = place(pres, v.setFromMatrixPosition(o.matrixWorld).y > SEC);
        ajouter(o.material, o.geometry, inv.clone().multiply(o.matrixWorld), { group:p, shadow:o.castShadow, recoit:o.receiveShadow, brut:vert(o.material.color) });
        o.visible = o.matrixWorldAutoUpdate = false;
      }
    }
  }
  /** Réunit les pièces d'un objet animé, articulation par articulation (chien, chat). */
  function tasser(racine) {
    racine.updateMatrixWorld(true); const noeuds = [], v = new THREE.Vector3(); racine.traverse((o) => { if (!o.isMesh) noeuds.push(o); });
    for (const n of noeuds) {
      const L = new Map(); for (const o of n.children) if (fixe(o) && simple(o.material) && !vert(o.material.color)) { const sec = v.setFromMatrixPosition(o.matrixWorld).y > SEC, m = o.material, k = [sec, o.castShadow, o.receiveShadow, m.roughness, m.metalness, m.envMapIntensity].join(); L.has(k) ? L.get(k).push(o) : L.set(k, [o]); L.get(k).sec = sec; }
      L.forEach((T) => {
        if (T.length < 2) return; const m = T[0].material.clone(); m.color.set('#ffffff'); m.vertexColors = true;
        const bas = new THREE.Matrix4().makeTranslation(0, T.sec ? -1 : 0, 0), o = new THREE.Mesh(reunir(T.map((x) => { x.updateMatrix(); return { g:x.geometry, m4:bas.clone().multiply(x.matrix), c:x.material.color }; }), true), m);
        o.position.y = T.sec ? 1 : 0; o.castShadow = T[0].castShadow; o.receiveShadow = T[0].receiveShadow; T.forEach((x) => n.remove(x)); n.add(o);
      });
    }
  }
  return { ajouter, vider, meubler, tasser };
}
