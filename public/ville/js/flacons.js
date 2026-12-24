// Flacons Les Senteurs Gourmandes, d'après les photos du site : 100 et 30 ml (étiquette enroulée), 15 ml (trapu, grand bouchon, étiquette verticale).
// Dimensions en mètres : R rayon, H hauteur du verre, fond épaisseur du verre massif, cr/ch rayon et hauteur du bouchon, et étiquette [bas, haut, demi-angle].
import * as THREE from 'three';

// Les proportions de chaque flacon viennent des photos ; leur échelle vient du volume : le verre contient le même rapport de millilitres que l'étiquette.
export const TAILLES = {
  100:{ R:.02405, H:.0809, fond:.0126, cr:.01214, ch:.0279, et:[.0261, .0686, .754], pompe:1 },
  30:{ R:0.01361, H:0.07339, fond:0.00933, cr:0.00904, ch:0.0208, et:[0.0279, 0.05725, 0.8], pompe:0.75816 },
  15:{ R:0.01079, H:0.05868, fond:0.00713, cr:0.01079, ch:0.02532, et:[0.0308, 0.0574, 0.4], pompe:0.67636 },
};
export const HAUTEUR_100 = TAILLES[100].H + TAILLES[100].ch + .0008;   // référence : les trois contenances gardent leur vraie proportion en main

export function creerFlacons({ mesh, mat, geo, prof, fresnelMat, liquidMat, woodMat, labelMat, band, tour, atlasPart, uvPart, textureFrom, marqueSurVerre = () => null }) {
  const tubes = new Map(), etiquettes = new Map();
  function plongeur(ml, T, y1, hq) {   // part du centre de la pompe et descend en courbe jusqu'au coin du fond
    const k = ml + '|' + hq; if (tubes.has(k)) return tubes.get(k);
    const V = (x, y, z) => new THREE.Vector3(x, y, z), y0 = T.fond + .0016, h = y1 - y0, c = new THREE.CatmullRomCurve3([V(0, y1 + .002, 0), V(0, y1 - h * .12, 0), V(T.R * .07, y1 - h * .42, T.R * .03), V(T.R * .26, y1 - h * .74, T.R * .10), V(T.R * .52, y0, T.R * .20)]);
    const G = new THREE.TubeGeometry(c, hq ? 40 : 6, .00095 * Math.max(.8, T.pompe), hq ? 12 : 4); G.type = 'BufferGeometry'; tubes.set(k, G); return G;
  }
  function etiquette15(p, hq) {   // nom en vertical sur papier blanc, nom de la marque imprimé sur le verre
    const k = p.name + hq; if (etiquettes.has(k)) return etiquettes.get(k);
    const nom = p.name.split(' · ')[0].toLowerCase().split(' '), l1 = nom.length > 1 ? nom[0] : '', l2 = nom.length > 1 ? nom.slice(1).join(' ') : nom[0], encre = '#' + new THREE.Color(p.c2 || p.color || '#7a4a2a').lerp(new THREE.Color('#2e1408'), .72).getHexString();
    const papier = (x, w, h) => { x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, w, h); x.translate(w / 2, h / 2); x.rotate(-Math.PI / 2); x.fillStyle = encre; x.textAlign = 'center'; x.textBaseline = 'middle';
      [[l1, 400, -.21], [l2, 700, .19]].forEach(([t, g, y]) => { if (!t) return; let s = w * .40; do { x.font = `${g} ${s}px Geist, system-ui, sans-serif`; s *= .94; } while (x.measureText(t).width > h * .86); x.fillText(t, 0, (l1 ? y : 0) * w); }); };
    const o = hq ? { m:new THREE.MeshStandardMaterial({ map:textureFrom(256, 784, papier), roughness:.6, envMapIntensity:.4 }), u0:0, u1:1, v0:0, v1:1 } : atlasPart(44, 134, papier); etiquettes.set(k, o); return o;
  }
  let marque = null;
  function marqueMat() { if (marque) return marque; const t = textureFrom(512, 150, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#2c1c14'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 62px Georgia, serif'; x.fillText('LES SENTEURS', w / 2, h * .28, w * .96); x.fillText('GOURMANDES', w / 2, h * .74, w * .96); }); marque = new THREE.MeshStandardMaterial({ map:t, transparent:true, depthWrite:false, roughness:.5 }); marque.userData.ro = 3; return marque; }

  return function flacon(g, p, hq, ml = 100) {
    const T = TAILLES[ml] || TAILLES[100], { R, H, fond } = T, S = hq ? 80 : 32, clair = p.name.includes('Monoï'), teinte = new THREE.Color(p.color), hex = c => '#' + c.getHexString(), n = 'lsg' + ml, k = T.pompe, col = .0072 * k;
    // jus, fond de verre massif, puis verre
    mesh(prof(n + 'j', 1, [[0, fond + .0004], [R * .70, fond + .0005], [R * .88, fond + .0011], [R * .953, fond + .0024], [R * .977, fond + .0042], [R * .977, H - .0038], [R * .963, H - .0024], [R * .925, H - .0017], [0, H - .0017]], S), liquidMat(p.color, clair ? .36 : .62), 0, 0, 0, g);
    mesh(prof(n + 'b', 1, [[0, .0003], [R * .869, .0004], [R * .953, .0013], [R * .972, .0029], [R * .972, fond - .0014], [R * .916, fond - .0001], [R * .70, fond - .0001], [0, fond - .0003]], S), fresnelMat(hex(teinte.clone().multiplyScalar(.75)), clair ? .2 : .36, .85), 0, 0, 0, g);
    // pompe laiteuse sous le col, reliée au tuyau
    const lait = mat(hex(new THREE.Color('#f2f1ea').lerp(teinte, .14)), { roughness:.32, envMapIntensity:.7 }), yp = H - .0128 * k;
    mesh(prof(n + 'p', k, [[0, 0], [.0016, 0], [.0019, .0004], [.0019, .0040], [.0034, .0052], [.0034, .0092], [.0058, .0104], [.0058, .0128], [0, .0128]], hq ? 36 : 10), lait, 0, yp, 0, g);
    mesh(plongeur(ml, T, yp, hq), lait, 0, 0, 0, g);
    mesh(prof(n + 'v', 1, [[0, 0], [R * .888, 0], [R * .958, .0004], [R * .99, .0015], [R, .0029], [R, H - .0031], [R * .988, H - .0017], [R * .953, H - .0007], [R * .888, H], [col, H + .0002], [col - .0002, H + .0022], [0, H + .0022]], S), fresnelMat(clair ? '#8fa9b0' : hex(teinte.clone().lerp(new THREE.Color('#fff2d8'), .35)), .04, .6), 0, 0, 0, g);
    // pulvérisateur : bague sertie, poussoir et buse
    const metal = mat('#d8d8d8', { metalness:.95, roughness:.18 }), y1 = H + .0001;
    mesh(prof(n + 'm', k, [[0, 0], [.0079, 0], [.0081, .0003], [.0081, .0038], [.0076, .0043], [0, .0043]], hq ? 40 : 12), metal, 0, y1, 0, g);
    mesh(prof(n + 'a', k, [[0, 0], [.0053, 0], [.0054, .0004], [.0054, .0074], [.0050, .0081], [0, .0079]], hq ? 32 : 12), metal, 0, y1 + .0043 * k, 0, g);
    const yb = y1 + .0090 * k, bz = mesh(geo('cyl', .001 * k, .001 * k, .0004, 14), mat('#26221f'), 0, yb, .0054 * k, g); bz.rotation.x = Math.PI / 2;
    // bouchon en bois
    const cap = new THREE.Group(), c = T.cr, h = T.ch; cap.position.y = H + .0009; g.add(cap); mesh(prof(n + 'c', 1, [[0, 0], [c * .972, 0], [c, .0004], [c, h - .0008], [c * .972, h - .0002], [c * .917, h], [0, h]], S), woodMat(), 0, 0, 0, cap);
    g.userData.parts = { type:'cap', obj:cap, lift:.012 + h, aside:.012 + R * 1.35, twist:false, action:'spray', actionLabel:'Vaporiser', emit:new THREE.Vector3(0, yb, .0060 * k) };
    const [e0, e1, a] = T.et;
    if (ml === 15) { const o = etiquette15(p, hq), G = new THREE.CylinderGeometry(R + .0002, R + .0002, e1 - e0, hq ? 24 : 6, 1, true, -a, a * 2); mesh(uvPart(G, o), o.m, 0, (e0 + e1) / 2, 0, g); if (hq) mesh(new THREE.CylinderGeometry(R + .0002, R + .0002, .0046, 24, 1, true, -.68, 1.36), marqueMat(), 0, .0273, 0, g); }
    else if (p.label) { const K = 1.124e-4; band(g, K, R / K, e0 / K, e1 / K, labelMat(p.label), S, a); }
    else if (marqueSurVerre(p)) {   // petite étiquette blanche, marque imprimée au-dessus sur le verre
      const l = e1 - e0, y0 = e0 + l * .02, y1 = e0 + l * .67, G = new THREE.CylinderGeometry(R + .0002, R + .0002, l * .26, hq ? 24 : 6, 1, true, -.70, 1.40); tour(g, p, hq, R + .00015, y0, y1, a * .80); mesh(G, marqueSurVerre(p), 0, e0 + l * .86, 0, g);
    }
    else tour(g, p, hq, R + .00015, e0, e1, a);
  };
}
