// Ce qu'il y a dans les paquets : sert au déballage (produit en main) et aux petits présentoirs devant les boîtes (en rayon).
// Les contenus Jozz et Senteurs suivent les descriptions du site ; ceux des snacks Physiomins sont représentés d'après les photos du site.
import * as THREE from 'three';

// références du catalogue, « g:… » pour la gamme permanente Jozz
const JOZZ = {
  13440:['11797', '2968'], 13014:['11797', '4022', '4036', '3186', '11769', 'g:silky-shine'], 13048:['4036', '7515', '11797', '10563', '3186'], 13068:['3186', '2968', '4076', '7515'], 13042:['g:silky-shine', 'g:silky-shine#1', 'g:silky-shine'],
  10582:['10507', '7515', '10563', '4076', 'g:velvet-divine', 'g:mirror-kiss', '4036'], 10655:['g:mirror-kiss', '4036', '3186'], 10592:['11797', '4036', '3186'], 10572:['3186', '7515', '4076'], 10558:['g:satin-silk#1', 'g:mirror-kiss', 'g:silky-lip-liner', '11797'],
  10551:['4036', '3186'], 10529:['3186', '11797', '4036'], 10465:['g:silky-shine#1', 'g:silky-shine', 'g:silky-shine#1'], 9735:['g:cheeky-charm#1', 'g:silky-shine#1'], 8496:['g:mirror-kiss', '4022', '2606'], 8490:['g:mirror-kiss', 'g:mirror-kiss#1', 'g:mirror-kiss#3'],
  13027:['3013', '8502', '11966'], 13036:['g:silky-shine', 'g:silky-shine#1', 'g:silky-shine'], 13020:['11797', '7515'], 13053:['3186', '7515', '4036'],
};
const VERNIS = { 8494:['#e85a94', '#3a78c8', '#f0a030', '#d83a3a', '#e8c040'], 3236:['#8f0518', '#d8b060', '#1f6a5c', '#c0c4cc', '#e88aa0', '#2a2a30'] };

export function creerContenus({ servir, pinceaux, mesh, geo, mat, prof, coussin, buildProduct, trouver, GOLD, darker, inkLines, fresnelMat, textureFrom }) {
  const G = () => new THREE.Group(), bruit = new Map();
  // chocolat, céréales, biscuit : matière mouchetée
  function matiere(c, eclats, brillant) {
    const k = c + eclats + brillant; if (bruit.has(k)) return bruit.get(k);
    const t = textureFrom(128, 128, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.fillStyle = i % 3 ? darker(c, .8 + Math.random() * .15) : eclats || darker(c, 1.15); x.globalAlpha = .55; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 3.5, 1 + Math.random() * 2, Math.random() * 3, 0, 7); x.fill(); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.MeshStandardMaterial({ map:t, roughness:brillant ? .32 : .85, envMapIntensity:.6 }); bruit.set(k, m); return m;
  }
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
  function verre(c) { const g = G(); mesh(geo('cyl', .0275, .0225, .088, 26), mat(c, { roughness:.35 }), 0, .048, 0, g); mesh(geo('cyl', .0278, .0278, .008, 26), mat(darker(c, 1.25), { roughness:.9 }), 0, .094, 0, g); mesh(prof('verre', 1, [[0,0],[.0235,0],[.030,.112],[.0288,.112],[.0225,.004],[0,.004]], 28), fresnelMat('#ffffff', .08, .55), 0, 0, 0, g); mesh(geo('cyl', .0022, .0022, .13, 10), mat('#e8506a', { roughness:.4 }), .008, .078, -.004, g).rotation.z = -.18; return g; }
  function bol(c, dessus) { const g = G(); mesh(prof('bol', 1, [[0,0],[.024,0],[.03,.006],[.052,.04],[.0505,.04],[.028,.010],[0,.007]], 30), mat('#f7f3ea', { roughness:.35 }), 0, 0, 0, g); mesh(geo('cyl', .0455, .040, .004, 30), mat(c, { roughness:.4 }), 0, .031, 0, g); dessus(g); return g; }
  const semer = (g, n, f) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / n) * .038; f(Math.cos(a) * r, Math.sin(a) * r, i); } };
  function vernis(c) { const g = G(); mesh(prof('vn', 1, [[0,0],[.0085,0],[.0105,.003],[.0105,.022],[.0075,.028],[0,.028]], 24), mat(c, { roughness:.12, envMapIntensity:.9 }), 0, 0, 0, g); mesh(geo('cyl', .0048, .0062, .030, 20), GOLD(), 0, .043, 0, g); return g; }
  function vaporisateur(c) { const g = G(), m = mat(c, { metalness:.95, roughness:.22 }); mesh(geo('cyl', .0085, .0085, .085, 24), m, 0, .0425, 0, g); mesh(geo('cyl', .0088, .0088, .0012, 24), mat('#8a8a8a', { metalness:.9 }), 0, .052, 0, g); return g; }
  function savon(c) { const g = G(); mesh(geo('cyl', .026, .026, .02, 34), mat('#fbf8f2', { roughness:.5 }), 0, .026, 0, g).rotation.x = Math.PI / 2 - .15; mesh(geo('cyl', .012, .012, .0206, 24), mat(c, { roughness:.6 }), 0, .026, .0004, g).rotation.x = Math.PI / 2 - .15; return g; }
  function lire(brand, r, hq) { const [k, n] = r.split('#'); let p = k.startsWith('g:') ? (brand.gamme || []).filter(q => q.gid === k.slice(2))[+(n || 0)] || trouver(brand, k) : trouver(brand, k); return p ? buildProduct(p, brand, hq === 'fin') : null; }

  /** Objets contenus dans le paquet, du plus parlant au moins parlant. [] si le produit n'est pas emballé. */
  function contenu(p, brand, hq = false) {
    const L = [], f = p.forme;
const plat = servir(p, hq); if (plat) { L.push(plat); if (f === 'barre' && !/gaufrette|biscuit/i.test(p.name)) L.push(emballee(p)); }
    else if (f === 'etui' || f === 'etuiV') L.push(p.sorte === 'Infusion' ? infusion(p) : gelules(p));
    else if (f === 'trousseP') L.push(...pinceaux(p));
    else if (VERNIS[p.ref]) L.push(...VERNIS[p.ref].map(vernis));
    else if (JOZZ[p.ref]) L.push(...JOZZ[p.ref].map(r => lire(brand, r, hq)).filter(Boolean));
    else if (p.marque === 'senteurs' && f === 'coffret') { const n = p.name.replace(/^Coffret /, ''), q = [...brand.catalogue.values()].find(x => x.name === n); if (q) L.push(buildProduct(q, brand, hq === 'fin')); L.push(/Néroli|Mandarine/.test(n) ? savon(p.c2) : vaporisateur(/Bois des Eaux/.test(n) ? '#cfd3d8' : '#d9b45c')); }
    else if (p.marque === 'pureden' && f === 'coffret') L.push(...['13058', '13116', '13054'].map(r => lire(brand, r, hq)).filter(Boolean));
    else if (p.ref === '746') for (let i = 0; i < 6; i++) { const g = G(); mesh(geo('cyl', .0042, .0042, .04, 14), fresnelMat('#ffffff', .1, .6), 0, .02, 0, g); mesh(geo('cyl', .0034, .0034, .03, 12), mat(['#c98b4a', '#7fc0b0', '#e8a07a', '#cdbcd8', '#d8c87a', '#e8c2c6'][i], { transparent:true, opacity:.75 }), 0, .017, 0, g); mesh(geo('cyl', .0046, .0046, .009, 14), mat('#1b1b1d'), 0, .044, 0, g); L.push(g); }
    return L;
  }
  /** Boîte dont le couvercle s'ouvre vraiment. Renvoie le groupe et ses pièces mobiles. */
  function boite(w, h, d, cote, face, dos) {
    const g = G(), e = .0009, blanc = mat('#f3efe8', { roughness:.8, side:THREE.DoubleSide }); mesh(geo('box', w, e, d), cote, 0, e / 2, 0, g); [-1, 1].forEach(s => mesh(geo('box', e, h, d), cote, s * (w - e) / 2, h / 2, 0, g)); mesh(geo('box', w, h, e), cote, 0, h / 2, -(d - e) / 2, g); mesh(geo('box', w, h, e), cote, 0, h / 2, (d - e) / 2, g); face.position.z += .0002; g.add(face); if (dos) g.add(dos);
    const r = G(); r.position.set(0, h, -d / 2); g.add(r); mesh(geo('box', w, e, d), cote, 0, 0, d / 2, r); const l = G(); l.position.set(0, 0, d); r.add(l); l.rotation.x = Math.PI / 2; mesh(geo('box', w * .96, e, d * .45), blanc, 0, 0, d * .22, l);
    const cotes = [-1, 1].map(s => { const c = G(); c.position.set(s * w / 2, h - .0012, 0); g.add(c); mesh(geo('box', d * .5, e, d * .86), blanc, -s * d * .25, 0, 0, c); return c; });
    return { g, ouvrir(t) { r.rotation.x = -2.15 * t; l.rotation.x = Math.PI / 2 * (1 - t * .75); cotes.forEach((c, i) => { c.rotation.z = (i ? -1 : 1) * 2.0 * Math.max(0, t * 1.5 - .5); }); } };
  }
  return { contenu, boite };
}
