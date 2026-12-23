// Ce qu'il y a dans les paquets : sert au déballage (produit en main) et aux petits présentoirs devant les boîtes (en rayon).
// Les contenus Jozz et Senteurs suivent les descriptions du site ; ceux des snacks Physiomins sont représentés d'après les photos du site.
import * as THREE from 'three';

export function creerContenus({ servir, pinceaux, coffrets, mesh, geo, mat, prof, coussin, darker, inkLines, fresnelMat, textureFrom }) {
  const G = () => new THREE.Group();
  function emballee(p) {   // sachet individuel, soudures crantées aux deux bouts
    const g = G(), m = mat(p.color, { roughness:.28, metalness:.35, envMapIntensity:.8 }); mesh(coussin(.112, .022, .038, .62, 22), m, 0, 0, 0, g); [-1, 1].forEach(s => { mesh(geo('box', .014, .0016, .038), m, s * .061, .011, 0, g); for (let i = 0; i < 4; i++) mesh(geo('box', .0012, .0024, .038), mat(darker(p.color, .8), { roughness:.4, metalness:.3 }), s * (.057 + i * .0032), .011, 0, g); });
    const e = mesh(geo('plane', .076, .022), inkLines('emb' + p.ref, 380, 110, new THREE.Color(p.color).getHSL({}).l > .5 ? '#3a241a' : '#fff6e8', [['PHYSIOMINS', '700 $ Georgia, serif', 24, -26], [p.name, '700 $ Geist, system-ui, sans-serif', 30, 16]]), 0, .0226, 0, g); e.rotation.x = -Math.PI / 2; return g;
  }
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
    const plat = servir(p, hq); if (plat) { L.push(plat); if (f === 'barre' && !/gaufrette|biscuit/i.test(p.name)) L.push(emballee(p)); }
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
  return { contenu, boite };
}
