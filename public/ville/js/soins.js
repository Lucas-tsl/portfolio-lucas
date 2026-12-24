// Ce que l'on voit en ouvrant un produit : noisette de crème, trait de couleur, gélules, cuillère de sirop, dose de poudre…
// Et les accessoires Physiomins (roller et brosse) refaits d'après les photos du site.
import * as THREE from 'three';

export function creerSoins({ teintes = () => null, mesh, geo, mat, prof, coussin, textureFrom, liquidMat, fresnelMat, darker, SERIF, SANS }) {
  const G = () => new THREE.Group(), PI = Math.PI, cache = new Map(), une = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  const INOX = () => mat('#d2d5d9', { metalness:1, roughness:.16 }), PORC = () => mat('#fbfaf6', { roughness:.16, envMapIntensity:.8 });
  const plaque = (g, w, d) => { mesh(coussin(w, .0034, d, .30, 26), PORC(), 0, 0, 0, g); return .0034; };   // petite plaque de porcelaine
  function noisette(c, brillant) {   // crème sortie du tube : volute qui se termine en pointe
    const g = G(), y = plaque(g, .046, .036), K = une('noi', () => { const k = new THREE.SphereGeometry(1, 48, 30), P = k.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), t = (P.getY(i) + 1) / 2, a = Math.atan2(z, x), r = Math.pow(1 - t, .62) * (1 + .10 * Math.sin(a + t * 15)) * (1 + .10 * Math.sin(t * 24 + a)); P.setXYZ(i, Math.cos(a) * r + t * t * .22, t * 1.25 + (t > .9 ? (t - .9) * 2.6 : 0), Math.sin(a) * r); } k.computeVertexNormals(); k.type = 'BufferGeometry'; return k; });
    mesh(K, mat(c, { roughness:brillant ? .14 : .34, envMapIntensity:.8 }), -.003, y - .0004, 0, g).scale.set(.0135, .0088, .0125); return fini(g, .046, .036);
  }
  function flaque(c, op, lait) {   // huile, eau micellaire, sérum : une flaque et deux gouttes
    const g = G(), y = plaque(g, .046, .036), m = lait ? mat(c, { roughness:.12, envMapIntensity:.9 }) : new THREE.MeshStandardMaterial({ color:c, transparent:true, opacity:op, roughness:.03, envMapIntensity:1.6, depthWrite:false });
    [[-.003, 0, .0135, .0024], [.0145, .007, .0042, .0018], [.013, -.008, .0026, .0014]].forEach(([x, z, r, h], i) => { const o = mesh(geo('sph', 1, 36, 18), m, x, y, z, g); o.scale.set(r, h, r * (i ? 1 : .82)); }); return fini(g, .046, .036);
  }
  const fini = (g, w, d) => { Object.assign(g.userData, { w, d }); return g; };
  function traits(L, poudre, paillettes) {   // couleur étalée au doigt, sur papier d'essai
    const w = Math.min(.074, .018 + L.length * .0165), g = G(), y = plaque(g, w, .044);
    L.forEach((c, i) => { const m = une('tr' + c + poudre + !!paillettes + i % 3, () => { const t = textureFrom(128, 320, (x, W, H) => { x.fillStyle = c; for (let k = 0; k < 90; k++) { const X = W * .5 + (Math.random() - .5) * W * .62, l = 1 - Math.pow(Math.abs(X / W - .5) * 1.5, 2); x.globalAlpha = poudre ? .62 : .85; x.beginPath(); x.ellipse(X, H * (.42 + (Math.random() - .5) * .08), 9, H * .34 * l * (.8 + Math.random() * .3), (Math.random() - .5) * .05, 0, 7); x.fill(); } x.globalAlpha = 1; if (!poudre) { x.beginPath(); x.ellipse(W / 2, H * .74, W * .30, H * .10, 0, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-atop'; for (let k = 0; k < (poudre ? 700 : 60); k++) { x.fillStyle = k % 2 ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.07)'; x.fillRect(Math.random() * W, Math.random() * H, poudre ? 1.6 : 2, poudre ? 1.6 : 46); } if (paillettes) for (let k = 0; k < 900; k++) { x.fillStyle = ['#fff', '#fff3d8', 'rgba(255,255,255,.6)'][k % 3]; const s = 1 + Math.random() * 1.8; x.fillRect(Math.random() * W, Math.random() * H, s, s); } }); return new THREE.MeshStandardMaterial({ map:t, transparent:true, depthWrite:false, roughness:poudre ? .8 : .2, envMapIntensity:.8 }); });
      const o = mesh(geo('plane', .0135, .034), m, (i - (L.length - 1) / 2) * .0165, y + .0002, 0, g); o.rotation.set(-PI / 2, 0, (i % 2 ? 1 : -1) * .06); if (!poudre) { const v = mesh(geo('sph', 1, 24, 12), mat(c, { roughness:.18, envMapIntensity:.8 }), o.position.x + .0002, y, .0085, g); v.scale.set(.0036, .0014, .0032); } }); return fini(g, w, .044);
  }
  function trait(c, fin) { const g = G(), y = plaque(g, .050, .034), m = mat(c, { roughness:.6 }); [0, 1, 2].forEach(i => { const o = mesh(geo('cap', fin * (1 - i * .25), .026 - i * .003, 4, 10), m, -.002 + i * .002, y + .0001, (i - 1) * .0085, g); o.rotation.z = PI / 2; o.rotation.y = .10; o.scale.z = 1; o.scale.x = .28; }); return fini(g, .05, .034); }
  function gelules(a, b, gomme) {   // gélules à deux tons, ou gommes en dôme
    const g = G(), P = [[-.012, .004, .5], [.004, -.006, 1.9], [.013, .009, 2.7], [-.004, .016, .1], [-.018, -.010, 1.2]];
    if (gomme) { const m = new THREE.MeshPhysicalMaterial({ color:a, roughness:.28, transmission:0, sheen:.4, sheenColor:new THREE.Color('#ffd8dc'), envMapIntensity:.8 }); P.slice(0, 4).forEach(([x, z, r], i) => { const o = mesh(prof('gom', 1, [[0, 0], [.0085, 0], [.0094, .0014], [.0088, .0068], [.0066, .0098], [0, .0106]], 30), m, x * 1.25, 0, z * 1.25, g); o.rotation.y = r; if (i === 3) { o.rotation.set(.0, r, 1.25); o.position.y = .0068; } }); return fini(g, .052, .044); }
    P.forEach(([x, z, r]) => { const c = G(); c.position.set(x, .0038, z); c.rotation.y = r; g.add(c); [[a, -1, .0037], [b, 1, .0040]].forEach(([k, s, R]) => { mesh(geo('cyl', R, R, .0072, 20), mat(k, { roughness:.22, envMapIntensity:.8 }), s * .0036, 0, 0, c).rotation.z = PI / 2; mesh(geo('sph', R, 20, 12), mat(k, { roughness:.22, envMapIntensity:.8 }), s * .0072, 0, 0, c); }); }); return fini(g, .05, .042);
  }
  function cuillere(c) {   // cuillère à soupe pleine de sirop
    const g = G(), q = G(); q.position.set(0, .0050, .012); g.add(q); const bol = une('cui', () => { const k = new THREE.SphereGeometry(1, 40, 20, 0, PI * 2, PI / 2, PI / 2); return k; });
    [[1, THREE.FrontSide], [.965, THREE.BackSide]].forEach(([s, f]) => { const o = mesh(bol, une('ino' + f, () => new THREE.MeshStandardMaterial({ color:'#d2d5d9', metalness:1, roughness:.16, side:f })), 0, .0032, 0, q); o.scale.set(.0165 * s, .0082 * s, .0225 * s); });
    mesh(geo('cyl', 1, 1, .001, 40), new THREE.MeshStandardMaterial({ color:c, transparent:true, opacity:.96, roughness:.10, envMapIntensity:.55 }), 0, .0014, 0, q).scale.set(.0150, 1, .0205);
    const M = une('man', () => { const s = new THREE.Shape(); s.moveTo(-.0036, 0); s.bezierCurveTo(-.0022, .03, -.0022, .055, -.0052, .082); s.quadraticCurveTo(0, .094, .0052, .082); s.bezierCurveTo(.0022, .055, .0022, .03, .0036, 0); return new THREE.ExtrudeGeometry(s, { depth:.0012, bevelEnabled:true, bevelSize:.0006, bevelThickness:.0006, bevelSegments:2 }); }); const m = mesh(M, INOX(), 0, .0040, -.0205, q); m.rotation.x = -PI / 2 - .035; g.rotation.y = .5; const t = G(); t.add(g); return fini(t, .075, .09);
  }
  function dose(c) {   // cuillère-dose blanche et sa poudre
    const g = G(), b = mat('#fbfbf9', { roughness:.35, side:THREE.DoubleSide }); mesh(prof('dos', 1, [[0, 0], [.0125, 0], [.0145, .016], [.0138, .016], [.0119, .0012], [0, .0012]], 36), b, 0, 0, 0, g); const m = mesh(coussin(.008, .003, .062, .35, 16), b, .004, .0128, -.040, g); m.rotation.x = .06;
    const p = une('pou' + c, () => { const t = textureFrom(128, 128, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.25)' : 'rgba(90,60,20,.16)'; x.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }); return new THREE.MeshStandardMaterial({ map:t, bumpMap:t, bumpScale:3, roughness:1 }); });
    mesh(geo('sph', 1, 30, 14), p, 0, .0135, 0, g).scale.set(.0133, .0068, .0133); mesh(geo('cone', 1, 1, 36, 5), p, .017, .0028, .017, g).scale.set(.012, .0060, .010); return fini(g, .06, .07);
  }
  function mouillette(p) {   // touche à parfum imprimée
    const g = G(), m = une('mou' + p.name, () => new THREE.MeshStandardMaterial({ roughness:.85, map:textureFrom(96, 720, (x, w, h) => { x.fillStyle = '#fdfaf3'; x.fillRect(0, 0, w, h); const q = x.createLinearGradient(0, 0, 0, h * .2); q.addColorStop(0, p.c2 || p.color || '#e8d8b0'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = .22; x.fillStyle = q; x.fillRect(0, 0, w, h * .2); x.globalAlpha = 1; x.translate(w / 2, h * .62); x.rotate(-PI / 2); x.fillStyle = '#4a3428'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 30px ${SERIF}`; x.fillText('Les Senteurs Gourmandes', 0, -16, h * .62); x.font = `500 24px ${SANS}`; x.fillText(p.name, 0, 20, h * .6); }) }));
    const q = G(); q.rotation.y = .38 + PI; g.add(q); mesh(geo('box', .013, .0008, .098), mat('#fdfaf3'), 0, .0009, 0, q); mesh(geo('plane', .013, .098), m, 0, .0014, 0, q).rotation.x = -PI / 2; return fini(g, .046, .092);
  }

  function ongles(c, paillettes) {   // trois capsules vernies, comme sur les nuanciers de manucure
    const g = G(), y = plaque(g, .056, .036), m = une('ong' + c + !!paillettes, () => new THREE.MeshStandardMaterial(paillettes ? { roughness:.22, metalness:.35, envMapIntensity:1.2, map:textureFrom(128, 128, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { x.fillStyle = i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(80,50,40,.25)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }) } : { color:c, roughness:.08, envMapIntensity:1.2 }));
    [-1, 0, 1].forEach(i => { const o = mesh(geo('sph', 1, 36, 20), m, i * .0165, y - .0002, Math.abs(i) * .002, g); o.scale.set(.0062, .0030, .0112); }); return fini(g, .056, .036);
  }
  function mousse() {   // savon travaillé avec un peu d'eau
    const g = G(), y = plaque(g, .046, .036), m = mat('#fdfcf9', { roughness:.3, envMapIntensity:.9 }), b = fresnelMat('#ffffff', .10, .6); for (let i = 0; i < 46; i++) { const a = i * 2.39996, d = Math.sqrt(i / 46) * .0125, r = .0022 + (i * 7 % 5) * .0005; mesh(geo('sph', 1, 14, 10), i % 6 === 5 ? b : m, Math.cos(a) * d, y + .0016 + (.0125 - d) * .32, Math.sin(a) * d * .85, g).scale.setScalar(r); } return fini(g, .046, .036);
  }

  const GOMMES = { 'Acti-Sommeil':'#7c1a34', 'Immunité':'#4a2a6c', 'Beauté':'#c8303c' }, POUDRE = { 'Poudre Minceur':'#ead9b4' };
  /** L'échantillon à poser à côté du produit, ou null. */
  function echantillon(p, brand) {
    const n = p.name, f = p.forme, S = p.sorte || '';
    if (p.type === 'jozz') { if (/liner|define/i.test(p.gid) && !/divine/.test(p.gid)) return trait(p.color, .0016); if (/brushset|cubebox/.test(p.gid)) return null; return traits([p.color], /blush-me|bronze|glow-me|cheeky|soft-skin/.test(p.gid)); }
    if (p.type === 'pilljar') return gelules('#efe2c8', '#f7f1e2');
    if (f === 'pilulier') return GOMMES[n] ? gelules(GOMMES[n], '', true) : gelules(p.color, '#f3ecdc');
    if (f === 'pot') return dose(POUDRE[n] || '#e8d8b4');
    if (f === 'sirop' || f === 'siropG' || p.type === 'syrup') return cuillere(/Booster/.test(n) ? '#7a1f06' : '#4a1406');
    if (f === 'palette') return traits((teintes(p) || p.c2.split(';')[0].split(',')).slice(0, 3), true);
    if (f === 'poudrier') return traits((teintes(p) || [p.color]).slice(0, 2), true);
    if (f === 'gloss' || f === 'stick') return traits([p.color]);
    if (f === 'crayon') return trait(p.color, .0014);
    if (f === 'mascara') return /sourcils/i.test(n) ? traits(['#8a6a48']) : trait('#17151a', .0012);
    if (f === 'parfum' || f === 'mini' || p.type === 'lsg') return mouillette(p);
    if (/huile/i.test(n)) return flaque('#e8a83c', .62);
    if (f === 'lotion') return /bi-phase/i.test(n) ? flaque('#3fc0d4', .55) : p.marque === 'physiomins' ? flaque('#fbf6ec', 1, true) : flaque('#e6eef2', .45);
    if (f === 'serum') return flaque('#f0cfa4', .8);
    if (f === 'flaconbrun') return flaque('#f0d890', .5);
    if (f === 'pompeS' && /brume/i.test(n)) return null;
    if (/^(tube|pompe)/.test(f || '')) { if (/gommage|exfoliant/i.test(n)) return noisette('#f4e6d4'); if (/^gel|sculpt|cryo|jambes/i.test(n)) return noisette(/cryo|jambes/i.test(n) ? '#dcecf2' : '#f6e2cc', true); return noisette('#fdf9f1'); }
    return null;
  }

  /* ---------- accessoires ---------- */
  const veine = (c, V) => une('vei' + c + V, () => { const t = textureFrom(256, 512, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(120,76,36,${.05 + Math.random() * .12})`; x.lineWidth = 1 + Math.random() * 2; const X = Math.random() * w; x.beginPath(); x.moveTo(X, 0); x.bezierCurveTo(X + 14, h * .3, X - 14, h * .6, X + 6, h); x.stroke(); } if (V) { x.save(); x.translate(w * .5, h * .5); x.rotate(-PI / 2); x.fillStyle = 'rgba(70,40,18,.85)'; x.font = `700 ${V}px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PHYSIOMINS', 0, 0); x.restore(); } }); return new THREE.MeshStandardMaterial({ map:t, roughness:.58, envMapIntensity:.5 }); });
  function roller(g, p, hq) {   // manche plat en hêtre, en Y, et trois rouleaux blancs à picots sur un axe
    const K = une('yhe' + !!hq, () => { const s = new THREE.Shape(), h = .118; s.moveTo(-.0125, .013); s.bezierCurveTo(-.0125, -.0043, .0125, -.0043, .0125, .013); s.bezierCurveTo(.0125, .028, .0086, .036, .0088, .050); s.bezierCurveTo(.0092, .072, .0365, .076, .0375, .104); s.lineTo(.0378, h); s.quadraticCurveTo(.0344, h + .006, .0310, h); s.lineTo(.0306, .106); s.bezierCurveTo(.029, .088, .013, .082, 0, .082); s.bezierCurveTo(-.013, .082, -.029, .088, -.0306, .106); s.lineTo(-.0310, h); s.quadraticCurveTo(-.0344, h + .006, -.0378, h); s.lineTo(-.0375, .104); s.bezierCurveTo(-.0365, .076, -.0092, .072, -.0088, .050); s.bezierCurveTo(-.0086, .036, -.0125, .028, -.0125, .013);
      const k = new THREE.ExtrudeGeometry(s, { depth:.010, bevelEnabled:true, bevelSize:.0016, bevelThickness:.0016, bevelSegments:hq ? 3 : 1, curveSegments:hq ? 18 : 6 }), U = k.attributes.uv, P = k.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, P.getX(i) / .09 + .5, P.getY(i) / .125); k.translate(0, .0016, -.005); return k; });
    mesh(K, veine('#e3b78f'), 0, 0, 0, g); if (hq) mesh(geo('plane', .0085, .048), une('gra', () => new THREE.MeshStandardMaterial({ transparent:true, roughness:.7, map:textureFrom(96, 560, (x, w, h) => { x.translate(w / 2, h / 2); x.rotate(-PI / 2); x.fillStyle = 'rgba(74,42,18,.9)'; x.font = `700 62px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PHYSIOMINS', 0, 0, h * .94); }) })), 0, .032, .0068, g);
    const ax = mesh(geo('cyl', .0018, .0018, .070, 12), INOX(), 0, .113, 0, g); ax.rotation.z = PI / 2; const b = mat('#f7f7f4', { roughness:.28, envMapIntensity:.7 }), n = hq ? 14 : 7, rg = hq ? 4 : 2, pic = geo('sph', .0021, hq ? 10 : 5, hq ? 8 : 4), M = new THREE.InstancedMesh(pic, b, 3 * n * rg), T = new THREE.Object3D(); let i = 0;
    [-.0196, 0, .0196].forEach(x => { mesh(geo('cyl', .0128, .0128, .0178, hq ? 36 : 12), b, x, .113, 0, g).rotation.z = PI / 2; for (let r = 0; r < rg; r++) for (let k = 0; k < n; k++) { const a = (k + r % 2 * .5) / n * PI * 2; T.position.set(x + (r - (rg - 1) / 2) * .0051 * (4 / rg) * .8, .113 + Math.sin(a) * .0133, Math.cos(a) * .0133); if (hq) { T.scale.setScalar(1); T.updateMatrix(); M.setMatrixAt(i++, T.matrix); } else mesh(pic, b, T.position.x, T.position.y, T.position.z, g); } }); if (hq) { M.computeBoundingBox(); g.add(M); }
  }
  function brosse(g, p, hq) {   // brosse ovale en bois clair, poils crème, sangle de coton
    const S = hq ? 44 : 16; mesh(coussin(.066, .128, .022, .92, S), veine('#e2c08c'), 0, 0, 0, g); mesh(coussin(.060, .120, .004, .95, S), mat('#d8b27a', { roughness:.8 }), 0, .004, .0095, g);
    const m = mat('#f1e6cc', { roughness:.95 }); if (hq) { const L = []; for (let y = -.052; y <= .052; y += .0062) for (let x = -.026; x <= .026; x += .0060) if ((x / .0275) ** 2 + (y / .0560) ** 2 < 1) L.push([x, y]); const M = new THREE.InstancedMesh(geo('cone', .0023, .017, 7), m, L.length * 3), T = new THREE.Object3D(); let i = 0; L.forEach(([x, y]) => { for (let k = 0; k < 3; k++) { const a = k * 2.1 + x * 900; T.position.set(x + Math.cos(a) * .0013, .064 + y + Math.sin(a) * .0013, .0185); T.rotation.set(-PI / 2 + Math.sin(a) * .12, 0, Math.cos(a) * .12); T.scale.setScalar(.9 + ((x * 7919 + k) % .3)); T.updateMatrix(); M.setMatrixAt(i++, T.matrix); } }); M.computeBoundingBox(); g.add(M); }
    else mesh(coussin(.053, .110, .016, .9, S), m, 0, .009, .017, g);
    const sg = mat('#f3ecdc', { roughness:.95, side:THREE.DoubleSide }), s = mesh(une('san' + S, () => { const k = new THREE.CylinderGeometry(.036, .036, .030, hq ? 30 : 10, 1, true, PI / 2, PI); k.rotateX(0); return k; }), sg, 0, .064, -.004, g); s.scale.z = .62; [-1, 1].forEach(q => { mesh(geo('cyl', .0032, .0032, .0024, 14), mat('#c9a45c', { metalness:.8, roughness:.3 }), q * .0335, .064, -.002, g).rotation.z = PI / 2; });
  }
  function gomme(g, p, hq, logo) {   // Gomme Jozzie : coque dorée en feuille, deux coins pointus et deux coins ronds, dessus bombé
    const w = .064, h = .082, e = .026, forme = k => { const f = new THREE.Shape(), a = w / 2 * k, b = h / 2 * k; f.moveTo(-a * .80, -b * .97); f.bezierCurveTo(-a * .2, -b * 1.04, a * .55, -b * .98, a * .80, -b * .35); f.bezierCurveTo(a * 1.0, b * .10, a * 1.0, b * .50, a * .98, b * .84); f.quadraticCurveTo(a * .97, b * .99, a * .72, b); f.bezierCurveTo(-a * .1, b * 1.04, -a * .62, b * .90, -a * .84, b * .35); f.bezierCurveTo(-a * .98, 0, -a * 1.0, -b * .5, -a * .99, -b * .80); f.quadraticCurveTo(-a * .98, -b * .95, -a * .80, -b * .97); return f; };
    const N = hq ? 40 : 14, C = hq ? 9 : 4, bord = forme(1).getSpacedPoints(N).slice(0, N), P = [], U = [], I = [];   // anneaux de plus en plus petits et hauts : un galet lisse
    for (let j = 0; j <= C; j++) { const t = j / C, q = Math.cos(t * Math.PI / 2 * .985), z = e * Math.pow(Math.sin(t * Math.PI / 2), .8); bord.forEach(v => { P.push(v.x * q, v.y * q + h / 2, z); U.push(v.x / w + .5, v.y / h + .5); }); }
    for (let j = 0; j < C; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; I.push(a, b, a + N, b, b + N, a + N); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); mesh(G, mat('#d9ae7c', { metalness:.95, roughness:.16, envMapIntensity:1.1 }), 0, 0, 0, g);
    const dos = new THREE.ShapeGeometry(forme(1), hq ? 16 : 5); dos.rotateY(Math.PI); dos.type = 'BufferGeometry'; const o = mesh(dos, mat('#c9a072', { roughness:.5 }), 0, h / 2, 0, g); o.scale.x = -1; o.material.side = THREE.DoubleSide; mesh(geo('plane', .024, .01224), logo, 0, h * .47, e + .0006, g);
  }
  return { echantillon, roller, brosse, gomme, traits, trait, mouillette, ongles, mousse };
}
