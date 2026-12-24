// Ce qu'il y a dans les paquets : sert au déballage (produit en main) et aux petits présentoirs devant les boîtes (en rayon).
// Les contenus Jozz et Senteurs suivent les descriptions du site ; ceux des snacks Physiomins sont représentés d'après les photos du site.
import * as THREE from 'three';

const SOCLE = .016;   // hauteur du présentoir d'un aliment en rayon

export function creerContenus({ servir, pinceaux, coffrets, faces, mesh, geo, mat, prof, fresnelMat }) {
  const G = () => new THREE.Group();
  function gelules(p) {   // plaquette de gélules et deux gélules posées
    const g = G(), alu = mat('#d5d8dc', { metalness:.85, roughness:.3 }), a = mat(p.color, { roughness:.35 }), b = mat('#f4efe4', { roughness:.35 }), q = G(); q.rotation.x = -.30; q.position.set(0, .004, 0); g.add(q); mesh(geo('box', .078, .0012, .05), alu, 0, .012, 0, q);
    for (let i = 0; i < 10; i++) { const x = (i % 5 - 2) * .0145, z = i < 5 ? -.012 : .012; mesh(geo('cap', .0045, .009, 4, 10), i % 2 ? a : b, x, .0165, z, q).rotation.x = Math.PI / 2; }
    [[-.02, .3], [.012, 1.1]].forEach(([x, r]) => { const c = G(); c.position.set(x, .0046, .044); c.rotation.set(0, r, 0); g.add(c); [-1, 1].forEach(s => { const m = mesh(geo('cap', .0045, .005, 4, 10), s > 0 ? a : b, s * .0034, 0, 0, c); m.rotation.z = Math.PI / 2; }); }); return g;
  }
  function infusion(p) { const g = tasse(p.c2 || '#b8642c', true); mesh(geo('box', .026, .032, .004), mat('#efe6d2', { roughness:.95 }), .062, .016, .012, g).rotation.x = -.2; mesh(geo('cyl', .0005, .0005, .05, 4), mat('#ffffff'), .05, .045, .006, g).rotation.z = .7; mesh(geo('box', .016, .018, .0006), mat(p.c2 || '#c0392f'), .034, .054, .034, g); return g; }
  function tasse(c, fumee) { const g = G(), b = mat('#fbfaf7', { roughness:.25 }); mesh(prof('tasse', 1, [[0,0],[.022,0],[.03,.012],[.035,.055],[.0335,.055],[.029,.014],[0,.008]], 28), b, 0, 0, 0, g); mesh(geo('cyl', .0332, .0325, .001, 28), mat(c, { roughness:.12, envMapIntensity:.8 }), 0, .047, 0, g); mesh(new THREE.TorusGeometry(.014, .0035, 8, 18, Math.PI * 1.2), b, .034, .03, 0, g).rotation.z = -Math.PI * .6; return g; }

  /** Objets contenus dans le paquet, du plus parlant au moins parlant. [] si le produit n'est pas emballé. */
  function contenu(p, brand, hq = false) {
    const L = [], f = p.forme, K = coffrets.infos(p), fin = hq === 'fin';
    if (K && K.items) return fin && ['boite', 'cracker'].includes(K.forme) ? [coffrets.calage(p, brand)] : coffrets.objets(p, brand, fin);   // coffret : son vrai calage, garni
    const plat = servir(p, hq); if (plat) L.push(plat);
    else if (f === 'etui' || f === 'etuiV') L.push(p.sorte === 'Infusion' ? infusion(p) : gelules(p));
    else if (f === 'trousseP') L.push(...pinceaux(p));
    return L;
  }
  /** Boîte dont le couvercle s'ouvre vraiment. Renvoie le groupe et ses pièces mobiles. */
  function boite(w, h, d, cote, face, dos, vitre) {
    const g = G(), e = .0009, blanc = mat('#f3efe8', { roughness:.8, side:THREE.DoubleSide }); mesh(geo('box', w, e, d), cote, 0, e / 2, 0, g); [-1, 1].forEach(s => mesh(geo('box', e, h, d), cote, s * (w - e) / 2, h / 2, 0, g)); mesh(geo('box', w, h, e), cote, 0, h / 2, -(d - e) / 2, g); if (vitre) { const v = mesh(geo('plane', w - .004, h - .004), fresnelMat('#ffffff', .05, .5), 0, h / 2, d / 2 - .0006, g); v.renderOrder = 4; } else mesh(geo('box', w, h, e), cote, 0, h / 2, (d - e) / 2, g); face.position.z += .0002; g.add(face); if (dos) g.add(dos);
    const r = G(); r.position.set(0, h, -d / 2); g.add(r); mesh(geo('box', w, e, d), cote, 0, 0, d / 2, r); const l = G(); l.position.set(0, 0, d); r.add(l); l.rotation.x = Math.PI / 2; mesh(geo('box', w * .96, e, d * .45), blanc, 0, 0, d * .22, l);
    const cotes = [-1, 1].map(s => { const c = G(); c.position.set(s * w / 2, h - .0012, 0); g.add(c); mesh(geo('box', d * .5, e, d * .86), blanc, -s * d * .25, 0, 0, c); return c; });
    return { g, couvercle:r, ouvrir(t) { r.rotation.x = -2.15 * t; l.rotation.x = Math.PI / 2 * (1 - t * .75); cotes.forEach((c, i) => { c.rotation.z = (i ? -1 : 1) * 2.0 * Math.max(0, t * 1.5 - .5); }); } };
  }
  const sansPaquet = p => ['barre', 'sachet', 'boiteG'].includes(p.forme) && !faces.infos(p.ref);
  /** Aliment dont aucune photo ni vidéo de la marque ne montre l'emballage : il se présente seul, comme sur le site. false si le produit a une vraie face. */
  function seul(g, p, hq) {
    if (!sansPaquet(p)) return false;
    const plat = servir(p, hq); if (!plat) return false;
    if (!hq) plat.scale.setScalar(Math.min(1.45, Math.max(1, .13 / new THREE.Box3().setFromObject(plat).getSize(new THREE.Vector3()).x)));   // une barre seule doit se voir de l'allée
    const b = new THREE.Box3().setFromObject(plat), w = b.max.x - b.min.x, d = b.max.z - b.min.z; plat.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.add(plat);
    if (!hq) { plat.position.y += SOCLE; mesh(geo('box', +(w + .006).toFixed(3), SOCLE, +(d + .006).toFixed(3)), mat('#ffffff', { roughness:.12, envMapIntensity:.7 }), 0, SOCLE / 2, 0, g); }   // en rayon, un petit socle blanc
    return true;
  }
  return { contenu, boite, seul, sansPaquet };
}
