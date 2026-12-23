// Aménagement des boutiques : arrière-caisse garnie, rails de spots, colonnes, enseigne néon et coin signature de chaque marque.
// Tout est statique : les volumes passent par bAdd (fusion par matière), les produits par la liste « stock » (fusion par boutique).
import * as THREE from 'three';

// Petits produits derrière et sur la caisse : trois rayons par étage (références du catalogue)
export const CAISSE = {
  senteurs:{ comptoir:['673 680', '64055 746', '733'], mur:[['685 614', '651 662', '738 699'], ['57182', '48775', '47828'], ['676 629', '657 674', '58218 50628']] },
  physiomins:{ comptoir:['434 417', '153', '219'], mur:[['390 389 387', '214 339', '386 385 388'], ['420 315', '419 447', '218 219'], ['203 202', '428 424', '172 184']] },
  jozz:{ comptoir:['g:silky-shine', 'g:satin-silk', 'g:mirror-kiss'], mur:[['g:satin-silk', 'g:velvet-divine', 'g:pearly-kiss'], ['g:mirror-kiss', 'g:loving-shine', 'g:silky-shine'], ['g:cheeky-charm', 'g:blush-me-up', 'g:color-crush']] },
  pureden:{ comptoir:['15198 15195', '13100', '15192 15182'], mur:[['13962 14850', '15393 2291', '13096'], ['13058 13066', '16294', '15379 13070'], ['2244 15229', '26295 12943', '13109 13105']] },
};
const NEON = { senteurs:'Sentez, choisissez', physiomins:'Bien dans son assiette', jozz:'Osez la couleur', pureden:'Respirez' };
const TITRE = { senteurs:'À glisser dans le sac', physiomins:'Le petit plus', jozz:'Petits prix lèvres', pureden:'Format sac à main' };

export function creerDecors({ mesh, geo, mat, bAdd, garnir, gammeSlot, buildProduct, sizeOf, textureFrom, solid, blob, darker, enseigne, prof, dims }) {
  const { W, D, H } = dims;
  // cône de lumière : dégradé peint, additif, une seule matière pour tous
  const coneM = new THREE.MeshBasicMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, fog:false, color:'#ffe2b4', opacity:.065, map:textureFrom(8, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#777777'); g.addColorStop(1, '#000000'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) });
  const led = () => mat('#fff4de', { emissive:'#ffe6bf', emissiveIntensity:1.7 }), noir = () => mat('#23211f', { metalness:.4, roughness:.45 }), laiton = () => mat('#c9a45c', { metalness:.85, roughness:.28 });

  function neon(s, texte, couleur, x, y, z, ry, w) {
    const t = textureFrom(1024, 256, (c, a, b) => { c.clearRect(0, 0, a, b); c.textAlign = 'center'; c.textBaseline = 'middle'; let k = 130; do { c.font = `italic 600 ${k}px Georgia, serif`; k -= 6; } while (c.measureText(texte).width > a - 90); c.lineJoin = 'round'; c.shadowColor = couleur; [34, 16].forEach(r => { c.shadowBlur = r; c.strokeStyle = couleur; c.lineWidth = 7; c.strokeText(texte, a / 2, b / 2); }); c.shadowBlur = 5; c.strokeStyle = '#fffaf2'; c.lineWidth = 2.5; c.strokeText(texte, a / 2, b / 2); });
    const o = mesh(geo('plane', w, w / 4), new THREE.MeshBasicMaterial({ map:t, transparent:true, depthWrite:false, toneMapped:false }), x, y, z, s); o.rotation.y = ry; return o;
  }
  function spot(base, x, z, vers) {   // projecteur sur rail, incliné vers « vers » (−1, 0, 1 sur chaque axe)
    const y = 3.62, rx = -vers[1] * .5, rz = vers[0] * .5, o = { base, shadow:false };
    bAdd(noir(), geo('cyl', .012, .012, .12, 6), x, y + .1, z, o); bAdd(noir(), geo('cyl', .055, .062, .17, 16), x, y, z, { ...o, rx, rz });
    const dx = Math.sin(rz), dz = -Math.sin(rx), dy = Math.cos(.5); bAdd(led(), geo('cyl', .05, .05, .006, 16), x + dx * .088, y - dy * .088, z + dz * .088, { ...o, rx, rz });
    bAdd(coneM, geo('cone', .52, 1.9, 18, 1, true), x + dx * 1.03, y - dy * 1.03, z + dz * 1.03, { ...o, rx, rz });
  }
  function rail(base, x0, z0, x1, z1, n, vers) {
    const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0); bAdd(noir(), geo('box', .045, .04, +L.toFixed(3)), (x0 + x1) / 2, 3.78, (z0 + z1) / 2, { base, ry, shadow:false });
    [0, 1].forEach(k => bAdd(noir(), geo('cyl', .006, .006, H - 3.8, 5), x0 + (x1 - x0) * (.12 + k * .76), (H + 3.8) / 2, z0 + (z1 - z0) * (.12 + k * .76), { base, shadow:false }));
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; spot(base, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, vers); }
  }
  function colonne(s, base, brand, x, z) {   // poteau habillé : socle, fût bagué, chapiteau lumineux
    const bois = brand.id === 'pureden' || brand.id === 'senteurs', fut = bois ? mat('#9a6a42', { roughness:.7 }) : mat('#fbfaf8', { roughness:.35 }), bague = brand.id === 'physiomins' ? mat(brand.primary, { roughness:.45 }) : laiton();
    bAdd(mat(darker(brand.primary, .75), { roughness:.55 }), geo('cyl', .24, .27, .28, 28), x, .24, z, { base }); bAdd(fut, geo('cyl', .15, .17, 3.1, 28), x, 1.93, z, { base });
    [.40, 1.25, 1.31, 3.42].forEach(y => bAdd(bague, geo('cyl', .182, .182, .03, 28), x, y, z, { base, shadow:false }));
    bAdd(led(), geo('cyl', .205, .205, .035, 28), x, 3.47, z, { base, shadow:false }); bAdd(fut, geo('cyl', .3, .17, .22, 28), x, 3.6, z, { base }); bAdd(fut, geo('cyl', .15, .15, H - 3.7, 20), x, (H + 3.7) / 2, z, { base });
    solid(s, x, z, .5, .5, 0, 3); blob(s, x, z, 1, 1, 0, .45, .107);
  }
  function arriereCaisse(s, base, brand, stock) {
    const C = CAISSE[brand.id], g = new THREE.Group(), x = -3.72, z = -D / 2 + .37, w = 3.04, d = .4, sombre = mat(darker(brand.primary, brand.id === 'jozz' ? .8 : .62), { roughness:.6 }), plan = mat((brand.style && brand.style.shelfWood) || '#f4f1ea', { roughness:.5 }); g.position.set(x, 0, z); s.add(g);
    const fixe = []; const p = (...a) => { const o = mesh(...a, g); fixe.push(o); return o; };
    p(geo('box', w, .82, d), sombre, 0, .51, 0); p(geo('box', w + .04, .03, d + .03), plan, 0, .935, 0); for (let i = 0; i < 4; i++) { p(geo('box', w / 4 - .03, .7, .012), sombre, (i - 1.5) * w / 4, .53, d / 2 + .006); p(geo('box', .12, .012, .02), laiton(), (i - 1.5) * w / 4, .83, d / 2 + .02); }
    p(geo('box', w, 1.14, .02), mat(brand.accent, { roughness:.8, emissive:brand.accent, emissiveIntensity:.18 }), 0, 1.52, -d / 2 + .02);
    [1.31, 1.67].forEach(y => { p(geo('box', w, .02, .26), plan, 0, y, -.05); p(geo('box', w - .1, .007, .01), led(), 0, y - .014, .068); }); p(geo('box', w + .04, .03, .3), plan, 0, 2.05, -.05); p(geo('box', w - .1, .007, .012), led(), 0, 2.03, .085);
    [-.5, -1 / 6, 1 / 6, .5].forEach(k => p(geo('box', .022, 1.12, .27), plan, k * w, 1.49, -.05)); solid(s, x, z, w, d, 0, 2); stock.push(...fixe);
    C.mur.forEach((L, r) => L.forEach((refs, i) => { const q = { x:x + (i - 1) * w / 3, y:[.951, 1.321, 1.681][r], z:z + (r ? .078 : .19) };
      if (refs.startsWith('g:')) { gammeSlot(s, { ...q, z:q.z - .19 }, refs.slice(2), brand, stock); return; } garnir(s, { ...q, w:.86, bord:true, max:4 }, refs, brand, stock, ''); }));
    // sur le comptoir : trois petits présentoirs en gradins, juste devant le client
    C.comptoir.forEach((refs, i) => { const cx = [-4.95, -3.98, -3.02][i], u = new THREE.Group(); u.position.set(cx, 1.11, -2.36); s.add(u); const f = [], q = (...a) => { const o = mesh(...a, u); f.push(o); return o; };
      q(geo('box', .5, .05, .2), plan, 0, .025, 0); q(geo('box', .52, .012, .22), laiton(), 0, .006, 0); q(geo('box', .5, .2, .012), mat(brand.primary, { roughness:.5 }), 0, .1, -.1); stock.push(...f);
      garnir(s, { x:cx, y:1.16, z:-2.26, w:.46, bord:true, max:3 }, refs, brand, stock, ''); });
    const e = new THREE.Group(); e.position.set(-3.98, 0, -2.47); s.add(e); enseigne(e, TITRE[brand.id], brand, .46, 1.345, false); stock.push(...e.children);
  }
  function geant(s, brand, x, y, z, ry, p, haut) {   // le produit vedette en version géante, posé sur le socle
    if (!p) return; const g = buildProduct(p, brand), k = haut / sizeOf(p, brand).y; g.scale.setScalar(k); g.position.set(x, y, z); g.rotation.y = ry; s.add(g); return g;
  }
  const feuille = (base, x, y, z, r, c, i) => bAdd(mat(c, { roughness:.85 }), geo('sph', 1, 10, 7), x, y, z, { base, sx:r, sy:r * .32, sz:r * .62, ry:i * 1.3, rx:.5 * Math.sin(i * 2.1), rz:.6 * Math.cos(i * 1.7), shadow:false });
  const fleur = (base, x, y, z, r, c, i) => { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + i; bAdd(mat(c, { roughness:.75 }), geo('sph', 1, 8, 6), x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, z, { base, sx:r * .5, sy:r * .5, sz:r * .22, shadow:false }); } bAdd(mat('#f3c64c', { roughness:.7 }), geo('sph', 1, 8, 6), x, y, z + r * .12, { base, s:r * .26, shadow:false }); };
  // coin signature, au fond à droite entre les deux murs d'étagères
  function signature(s, base, brand) {
    const x = 5.75, z = -4.75, ry = -Math.PI / 4, gamme = id => (brand.gamme || []).find(q => q.gid === id), ref = r => brand.catalogue && brand.catalogue.get(r), socle = c => { bAdd(mat(c, { roughness:.5 }), geo('cyl', .72, .78, .34, 44), x, .27, z, { base }); bAdd(led(), geo('cyl', .79, .79, .02, 44), x, .12, z, { base, shadow:false }); solid(s, x, z, 1.4, 1.4, 0, 2.4); blob(s, x, z, 2.4, 2.4, 0, .5, .107); };
    if (brand.id === 'senteurs') {   // flacon géant sous une arche de fleurs
      socle('#8a5a3b'); geant(s, brand, x, .44, z, ry, brand.products[0], 1.25); const C = ['#f2a7b5', '#f7d9c4', '#e8734f', '#fff3e2', '#d9688a'];
      for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI, u = Math.cos(a) * .92, v = .45 + Math.sin(a) * 1.85, j = Math.sin(i * 7.3) * .07, px = x + Math.cos(ry) * u - .25 * Math.sin(-ry) + j, pz = z - Math.sin(ry) * u - .25 * Math.cos(ry) - j; feuille(base, px, v, pz, .17, i % 2 ? '#5d8a4a' : '#7aa35c', i); if (i % 2 === 0) fleur(base, px + .06, v + j, pz + .1, .11 + (i % 3) * .025, C[i % 5], i); }
    } else if (brand.id === 'jozz') {   // rouge à lèvres et gloss géants, halo lumineux
      socle('#f6d9e0'); geant(s, brand, x - .22, .44, z + .1, ry, gamme('velvet-divine') || brand.products[0], 1.5); geant(s, brand, x + .26, .44, z + .28, ry + .3, gamme('mirror-kiss'), 1.05); geant(s, brand, x + .12, .44, z - .3, ry, gamme('satin-silk'), 1.2);
      const r = mesh(new THREE.TorusGeometry(.95, .022, 10, 64), mat('#ffd9e4', { emissive:'#ff6f9f', emissiveIntensity:2.2 }), x + .32, 1.55, z - .32, s); r.rotation.y = ry; bAdd(mat(brand.primary, { roughness:.6 }), geo('cyl', .93, .93, .03, 48), x + .36, 1.55, z - .36, { base, rx:Math.PI / 2, ry:0, shadow:false });
    } else if (brand.id === 'physiomins') {   // mur végétal, shaker et gourde géants
      socle('#ffffff'); geant(s, brand, x - .2, .44, z + .1, ry, ref('214'), 1.15); geant(s, brand, x + .3, .44, z + .25, ry, ref('339'), .95);
      const V = ['#4f8a45', '#6aa556', '#86bb62', '#3d7340', '#a3c96b']; bAdd(mat('#4a3a2a', { roughness:.9 }), geo('box', 1.9, 2.3, .08), x + .1, 1.75, -D / 2 + .2, { base });
      const h = n => Math.abs(Math.sin(n * 127.1) * 43758.5) % 1; for (let i = 0; i < 150; i++) feuille(base, x - .80 + ((i % 15) + h(i)) / 15 * 1.8, .66 + (Math.floor(i / 15) + h(i + 200)) / 10 * 2.16, -D / 2 + .27 + (i % 3) * .03, .12 + (i % 4) * .022, V[i % 5], i);
    } else {   // galets, eau et branches autour du sérum
      socle('#b9b2a5'); geant(s, brand, x, .5, z, ry, ref('13962') || brand.products[0], 1.15); bAdd(mat('#8fc1b5', { roughness:.08, metalness:.1 }), geo('cyl', .66, .66, .02, 44), x, .45, z, { base, shadow:false });
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; bAdd(mat(['#8f8a80', '#a9a398', '#c4beb2'][i % 3], { roughness:.75 }), geo('sph', 1, 12, 9), x + Math.cos(a) * .62, .47, z + Math.sin(a) * .62, { base, sx:.12 + (i % 3) * .02, sy:.055, sz:.09, ry:a, shadow:false }); }
      for (let k = 0; k < 5; k++) { const a = -.9 + k * .45, bx = x + .3 + Math.cos(a) * .3, bz = z - .45 + Math.sin(a) * .1; bAdd(mat('#7a5a3c', { roughness:.85 }), geo('cyl', .012, .02, 2, 6), bx + a * .18, 1.4, bz, { base, rz:-a * .28, shadow:false }); for (let i = 0; i < 9; i++) feuille(base, bx + a * (.05 + i * .045) + (i % 2 ? .09 : -.09), .9 + i * .18, bz, .11, i % 2 ? '#7fa86a' : '#5d9650', i + k); }
    }
  }
  // élément suspendu au-dessus de l'espace de la marque (à gauche)
  function suspendu(s, base, brand) {
    const x = -4.25, z = 2.6;
    if (brand.id === 'senteurs') { mesh(new THREE.TorusGeometry(1.05, .018, 8, 60), laiton(), x, 3.35, z, s).rotation.x = Math.PI / 2; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, px = x + Math.cos(a) * 1.05, pz = z + Math.sin(a) * 1.05; feuille(base, px, 3.3 + (i % 3) * .05, pz, .16, i % 2 ? '#7aa35c' : '#5d8a4a', i); if (i % 2) fleur(base, px, 3.3, pz + .06, .1, ['#f2a7b5', '#f7d9c4', '#e8734f'][i % 3], i); } [0, 1, 2].forEach(k => bAdd(laiton(), geo('cyl', .004, .004, H - 3.35, 4), x + Math.cos(k * 2.1) * 1.05, (H + 3.35) / 2, z + Math.sin(k * 2.1) * 1.05, { base, shadow:false })); }
    else if (brand.id === 'jozz') [[.95, 3.35], [.62, 3.62]].forEach(([r, y]) => { mesh(new THREE.TorusGeometry(r, .02, 8, 60), mat('#fff0e2', { emissive:'#ffd7c0', emissiveIntensity:2 }), x + .4, y, z + .3, s).rotation.x = Math.PI / 2; [0, 2].forEach(k => bAdd(laiton(), geo('cyl', .003, .003, H - y, 4), x + .4 + Math.cos(k * 1.57) * r, (H + y) / 2, z + .3 + Math.sin(k * 1.57) * r, { base, shadow:false })); });
    else if (brand.id === 'physiomins') { for (let i = 0; i < 7; i++) bAdd(mat(i % 2 ? brand.primary : '#a9cf9c', { roughness:.95 }), geo('box', .05, .3 + .06 * Math.sin(i), 2.4), x - 1.2 + i * .4, 3.62, z, { base, shadow:false }); [-1, 1].forEach(k => bAdd(noir(), geo('box', 2.6, .03, .03), x, 3.86, z + k * .9, { base, shadow:false })); }
    else { const b = mat('#b98a58', { roughness:.8 }); [-1, 1].forEach(k => bAdd(b, geo('box', 2.9, .11, .08), x, 3.2, z + k * 1.05, { base, shadow:false })); for (let i = 0; i < 9; i++) bAdd(b, geo('box', .07, .09, 2.6), x - 1.28 + i * .32, 3.29, z, { base, shadow:false }); for (let i = 0; i < 40; i++) feuille(base, x - 1.35 + (i * .618 % 1) * 2.7, 3.3 - (i * .387 % 1) * .42, z - 1.2 + (i * .75 % 1) * 2.4, .13, ['#5d9650', '#7fb06a', '#88b77a'][i % 3], i); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => bAdd(noir(), geo('cyl', .005, .005, H - 3.25, 4), x + a * 1.3, (H + 3.25) / 2, z + c * 1.05, { base, shadow:false })); }
  }
  return function amenager(s, brand, stock) {
    const base = s.matrixWorld, N = { senteurs:'#ff9d5c', physiomins:'#5fd07a', jozz:'#ff4f86', pureden:'#7fd6b4' };
    arriereCaisse(s, base, brand, stock);
    rail(base, -.4, -4.35, 4.5, -4.35, 5, [0, -1]); rail(base, 5.0, -2.5, 5.0, 2.6, 5, [1, 0]); rail(base, -5.1, -4.4, -2.4, -4.4, 3, [0, -1]); rail(base, -5.4, -1.3, -5.4, .7, 2, [-1, 0]);
    colonne(s, base, brand, -1.05, -2.62); colonne(s, base, brand, 3.2, 3.62);
    // soubassement coloré : casse le blanc des murs
    const lam = mat((brand.style && brand.style.shelfSide) || '#d9cfc0', { roughness:.75 }); bAdd(lam, geo('box', .03, 1.05, D - .4), -W / 2 + .165, .62, 0, { base, shadow:false }); bAdd(lam, geo('box', W - .4, 1.05, .03), 0, .62, -D / 2 + .165, { base, shadow:false });
    bAdd(laiton(), geo('box', .04, .02, D - .4), -W / 2 + .17, 1.15, 0, { base, shadow:false }); bAdd(laiton(), geo('box', W - .4, .02, .04), 0, 1.15, -D / 2 + .17, { base, shadow:false });
    neon(s, NEON[brand.id], N[brand.id], -W / 2 + .2, 3.2, -.3, Math.PI / 2, 2.7);
    signature(s, base, brand); suspendu(s, base, brand);
  };
}
