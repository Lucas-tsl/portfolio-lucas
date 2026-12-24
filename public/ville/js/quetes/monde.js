// Objets 3D des quêtes : coffre, pupitres de jeu, étoiles, portes de course, feux d'artifice. Tout est fusionné : une dizaine d'appels de dessin pour toute la ville.
import * as THREE from 'three';

export const OR = '#e2b04a';
export function creerMonde({ mesh, geo, mat, scene, blob }) {
  /** Réunit les pièces d'un groupe : un objet mat, un objet métallique, la couleur dans les sommets. */
  const unies = [new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.62, envMapIntensity:.35 }), new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.28, metalness:.85 })];
  function fondre(g) {
    g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), lots = [[], []], m = new THREE.Matrix4();
    g.traverse(o => { if (o.isMesh) lots[o.material.metalness > .5 ? 1 : 0].push(o); });
    const r = new THREE.Group();
    lots.forEach((L, i) => {
      if (!L.length) return; const pos = [], nor = [], col = [];
      L.forEach(o => { const G = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)), c = o.material.color; for (const v of G.attributes.position.array) pos.push(v); for (const v of G.attributes.normal.array) nor.push(v); for (let k = 0; k < G.attributes.position.count; k++) col.push(c.r, c.g, c.b); G.dispose(); });
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const o = new THREE.Mesh(G, unies[i]); o.castShadow = o.receiveShadow = true; r.add(o);
    });
    return r;
  }
  const bois = c => mat(c, { roughness:.75 }), laiton = () => mat('#c9a45c', { metalness:.85, roughness:.28 }), fer = () => mat('#3a3d42', { metalness:.7, roughness:.4 });
  const cache = new THREE.MeshBasicMaterial({ visible:false });
  /** Zone de prise invisible, plus large que l'objet : facile à viser, au doigt aussi. */
  const prise = (g, w, h, d, y = h / 2) => mesh(geo('box', w, h, d), cache, 0, y, 0, g);

  function toile(w, h, dessin) { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  /** Pastille dorée qui flotte au-dessus d'un jeu. chemin : tracé 24 × 24 de interface.js */
  function pastille(chemin, taille = .26) {
    const t = toile(128, 128, x => { x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(64, 64, 55, 0, 7); x.fill(); x.lineWidth = 7; x.strokeStyle = '#fff'; x.stroke(); x.translate(31, 31); x.scale(2.75, 2.75); x.strokeStyle = '#1d1b19'; x.lineWidth = 2; x.lineCap = x.lineJoin = 'round';
      for (const [, d] of chemin.matchAll(/ d="([^"]+)"/g)) x.stroke(new Path2D(d)); for (const [, a, b, r] of chemin.matchAll(/cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) { x.beginPath(); x.arc(+a, +b, +r, 0, 7); x.stroke(); } });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:t, transparent:true, depthWrite:false })); s.scale.setScalar(taille); s.renderOrder = 19; return s;
  }
  const lueurT = toile(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const lueur = (c, s) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map:lueurT, color:c, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false })); o.scale.setScalar(s); return o; };

  /* ---------- Coffre aux quatre sceaux ---------- */
  function coffre(couleurs) {
    const g = new THREE.Group(), b = new THREE.Group(), l = new THREE.Group(), brun = bois('#7a4a2a'), sombre = bois('#593419');
    for (let i = 0; i < 4; i++) [-1, 1].forEach(s => mesh(geo('box', 1.06, .108, .035), i % 2 ? brun : sombre, 0, .09 + i * .112, s * .3, b));
    [-1, 1].forEach(s => mesh(geo('box', .035, .45, .6), brun, s * .515, .26, 0, b)); mesh(geo('box', 1.06, .04, .62), sombre, 0, .05, 0, b);
    [-.4, .4].forEach(x => [-1, 1].forEach(s => { mesh(geo('box', .075, .46, .012), fer(), x, .27, s * .323, b); [.1, .27, .44].forEach(y => mesh(geo('sph', .014, 8, 6), laiton(), x, y, s * .331, b)); }));
    [-1, 1].forEach(s => { mesh(geo('box', 1.1, .04, .02), fer(), 0, .485, s * .318, b); mesh(geo('tor', .055, .011, 8, 18), fer(), s * .545, .3, 0, b).rotation.y = Math.PI / 2; }); mesh(geo('box', 1.2, .035, .74), bois('#8b8378'), 0, .017, 0, b);
    mesh(geo('cyl', .31, .31, 1.06, 22, 1, false, 0, Math.PI), brun, 0, 0, .31, l).rotation.z = Math.PI / 2; mesh(geo('box', 1.06, .02, .62), sombre, 0, .008, .31, l);
    [-.4, .4].forEach(x => { mesh(geo('cyl', .322, .322, .075, 22, 1, false, 0, Math.PI), fer(), x, 0, .31, l).rotation.z = Math.PI / 2; }); mesh(geo('box', .17, .2, .03), laiton(), 0, .035, .635, l);
    const corps = fondre(b), couv = new THREE.Group(); couv.position.set(0, .5, -.31); couv.add(fondre(l)); g.add(corps, couv);
    // quatre sceaux de cire sur la façade, éteints tant qu'ils ne sont pas trouvés
    const sceaux = couleurs.map((c, i) => { const m = new THREE.MeshStandardMaterial({ color:'#4a3a2e', roughness:.45, emissive:c, emissiveIntensity:0 }), o = mesh(geo('cyl', .062, .066, .024, 24), m, -.225 + i * .15, .27, .334, g); o.rotation.x = Math.PI / 2; o.userData.c = c; return o; });
    const tresor = new THREE.Group(), pieces = new THREE.Group(); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46), o = mesh(geo('cyl', .042, .042, .01, 14), laiton(), Math.cos(a) * r * .42, .40 + (1 - r) * .1, Math.sin(a) * r * .23, pieces); o.rotation.set(Math.sin(i * 1.7) * .5, 0, Math.cos(i * 2.3) * .5); }
    const lum = lueur('#ffd27a', 0); lum.position.set(0, .72, .02); tresor.add(fondre(pieces), lum); tresor.visible = false; g.add(tresor); blob(g, 0, 0, 1.9, 1.4, 0, .45, .012); prise(g, 1.25, .95, .85);
    return { g, couv, sceaux, tresor, lum, allumer(i, on) { const m = sceaux[i].material; m.color.set(on ? sceaux[i].userData.c : '#4a3a2e'); m.emissiveIntensity = on ? .55 : 0; } };
  }

  /* ---------- Orgue à parfums : trois gradins de fioles, une par ingrédient ---------- */
  function orgue(ingredients) {
    const g = new THREE.Group(), p = new THREE.Group(), places = {}, b = bois('#6a3f24'), b2 = bois('#8a5a36');
    ['fond', 'coeur', 'tete'].forEach((e, k) => { const y = .025 + k * .07, z = -.07 * k, L = ingredients.filter(i => i.etage === e); mesh(geo('box', .74, y + .02, .066), k % 2 ? b2 : b, 0, (y + .02) / 2, z, p); mesh(geo('box', .75, .004, .006), laiton(), 0, y + .018, z + .034, p);
      L.forEach((i, n) => { const x = (n - (L.length - 1) / 2) * .088; places[i.id] = new THREE.Vector3(x, y + .02, z); mesh(geo('cyl', .018, .018, .042, 14), mat(i.c, { roughness:.18 }), x, y + .041, z, p); mesh(geo('cyl', .0085, .015, .009, 12), mat(i.c, { roughness:.18 }), x, y + .066, z, p); mesh(geo('cyl', .0105, .0105, .014, 12), laiton(), x, y + .077, z, p); }); });
    g.add(fondre(p)); return { g, places };
  }
  const verre = new THREE.MeshStandardMaterial({ color:'#ffffff', transparent:true, opacity:.24, roughness:.04, metalness:.1, envMapIntensity:1.7, depthWrite:false, side:THREE.DoubleSide });
  /** Verre gradué de l'atelier : remplir(0 à 1), teinte animée. */
  function becher() {
    const g = new THREE.Group(), h = .115, r = .036, liq = new THREE.MeshStandardMaterial({ color:'#f3e6c4', transparent:true, opacity:.86, roughness:.12, envMapIntensity:1 }), L = new THREE.Mesh(new THREE.CylinderGeometry(r - .003, r - .003, 1, 30), liq);
    mesh(geo('cyl', r, r, h, 30, 1, true), verre, 0, h / 2 + .004, 0, g).renderOrder = 3; mesh(geo('cyl', r, r, .004, 30), verre, 0, .003, 0, g); const bord = mesh(geo('tor', r, .0014, 8, 40), verre, 0, h + .004, 0, g); bord.rotation.x = Math.PI / 2;
    const traits = toile(64, 256, (x, w, H) => { x.strokeStyle = x.fillStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 3; x.font = '600 22px system-ui'; for (let i = 0; i <= 10; i++) { const y = H - 14 - i * 22; x.beginPath(); x.moveTo(0, y); x.lineTo(i % 5 ? 14 : 26, y); x.stroke(); if (i % 5 === 0 && i) x.fillText(String(i * 2), 31, y + 8); } });
    const t = mesh(geo('cyl', r + .0006, r + .0006, h * .94, 16, 1, true, -.35, .7), new THREE.MeshBasicMaterial({ map:traits, transparent:true, depthWrite:false }), 0, h * .47 + .006, 0, g); t.renderOrder = 4; L.renderOrder = 2; g.add(L);
    let n = 0, but = 0; const c = new THREE.Color('#f3e6c4');
    return { g, haut:h, remplir(k) { but = k; }, teinter(hex) { c.set(hex); }, get niveau() { return .006 + n * h * .86; }, vider() { n = but = 0; }, maj(dt) { n += (but - n) * Math.min(1, dt * 7); liq.color.lerp(c, Math.min(1, dt * 5)); L.visible = n > .004; const e = Math.max(.001, n * h * .86); L.scale.y = e; L.position.y = .006 + e / 2; } };
  }
  function pipette() {
    const g = new THREE.Group(); mesh(geo('cyl', .0045, .0015, .07, 12), verre, 0, .035, 0, g).renderOrder = 5; mesh(geo('cyl', .0085, .0085, .012, 14), laiton(), 0, .074, 0, g); mesh(geo('cap', .008, .016, 4, 12), mat('#2b2320', { roughness:.7 }), 0, .092, 0, g);
    const goutte = new THREE.Mesh(new THREE.SphereGeometry(.0052, 12, 10), new THREE.MeshStandardMaterial({ roughness:.1 })); goutte.visible = false; return { g, goutte };
  }
  /** Flacon fini : corps en verre, parfum, capot. */
  function flacon(couleur, k = 1) {
    const g = new THREE.Group(); mesh(geo('box', .062, .074, .03), new THREE.MeshStandardMaterial({ color:couleur, transparent:true, opacity:.88, roughness:.1 }), 0, .042, 0, g).renderOrder = 2; mesh(geo('box', .072, .086, .04), verre, 0, .043, 0, g).renderOrder = 3;
    mesh(geo('cyl', .012, .012, .012, 18), laiton(), 0, .092, 0, g); mesh(geo('cyl', .019, .019, .034, 24), mat('#2b1c14', { roughness:.35 }), 0, .114, 0, g); g.scale.setScalar(k); return g;
  }

  /* ---------- Autres pupitres ---------- */
  function rouges() {   // deux rouges à lèvres témoins et une palette de peintre
    const g = new THREE.Group(), p = new THREE.Group(), mats = [0, 1].map(() => new THREE.MeshStandardMaterial({ color:'#e8d8cc', roughness:.42, envMapIntensity:.35 }));
    mesh(geo('box', .3, .012, .13), mat('#f7eee9', { roughness:.4 }), 0, .006, 0, p); [-1, 1].forEach(s => { mesh(geo('cyl', .026, .027, .055, 28), mat('#5e1522', { roughness:.35 }), s * .07, .04, 0, p); mesh(geo('cyl', .0225, .0225, .03, 28), laiton(), s * .07, .08, 0, p); }); g.add(fondre(p));
    const B = new THREE.CylinderGeometry(.0185, .0185, .06, 26, 8), P = B.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), x = P.getX(i); if (y > 0) P.setY(i, y - Math.max(0, (x + .0185) / .037) * y * .75); } B.computeVertexNormals(); B.type = 'BufferGeometry';
    mats.forEach((m, i) => { const o = new THREE.Mesh(B, m); o.position.set(i ? .07 : -.07, .122, 0); g.add(o); }); prise(g, .4, .3, .3); return { g, mats };
  }
  function carnetCommande(couleur) {   // sonnette de comptoir et bon de commande
    const p = new THREE.Group(), g = new THREE.Group(); mesh(geo('box', .2, .012, .28), bois('#9a6b44'), -.1, .006, 0, p); const f = mesh(geo('box', .17, .004, .24), mat('#fffdf6', { roughness:.9 }), -.1, .014, .008, p); f.rotation.y = .02; mesh(geo('box', .07, .012, .025), laiton(), -.1, .02, -.12, p);
    for (let i = 0; i < 6; i++) mesh(geo('box', i % 3 ? .1 : .13, .001, .006), mat(i ? '#8d877c' : couleur), i % 3 ? -.115 : -.1, .0168, -.07 + i * .03, p); mesh(geo('cyl', .062, .066, .014, 28), mat('#2b2a28', { roughness:.5 }), .11, .007, .03, p); mesh(geo('sph', .054, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), laiton(), .11, .014, .03, p); mesh(geo('cyl', .009, .009, .014, 12), laiton(), .11, .072, .03, p);
    g.add(fondre(p)); prise(g, .46, .3, .4); return g;
  }
  function pupitre() {   // lutrin avec un herbier ouvert
    const p = new THREE.Group(), g = new THREE.Group(), b = bois('#a9794c'); mesh(geo('cyl', .2, .23, .05, 24), b, 0, .025, 0, p); mesh(geo('cyl', .03, .038, .98, 14), b, 0, .52, 0, p); const t = new THREE.Group(); t.position.set(0, 1.03, 0); t.rotation.x = .42; p.add(t); mesh(geo('box', .6, .025, .42), b, 0, 0, 0, t); mesh(geo('box', .6, .03, .02), b, 0, .02, .21, t);
    [-1, 1].forEach(s => { const q = mesh(geo('box', .255, .016, .34), mat('#fbf5e4', { roughness:.9 }), s * .13, .026, -.01, t); q.rotation.z = s * .05; [[0, .05, '#6c8f4e'], [.03, -.03, '#8fae66'], [-.035, -.05, '#5d7f45'], [.01, -.09, s > 0 ? '#9a86d0' : '#e8c545']].forEach(([x, z, c]) => { const o = mesh(geo('sph', .026, 10, 6), mat(c, { roughness:.9 }), s * .13 + x, .037, z, t); o.scale.set(.7, .16, 1.5); o.rotation.y = x * 14; }); });
    g.add(fondre(p)); prise(g, .7, .6, .6, 1.05); return g;
  }
  function borne() {   // départ de la course : poteau, fanion et cloche
    const p = new THREE.Group(), g = new THREE.Group(), b = bois('#6b4428'); mesh(geo('cyl', .16, .2, .1, 16), mat('#8b8378', { roughness:.9 }), 0, .05, 0, p); mesh(geo('cyl', .035, .045, 1.95, 12), b, 0, 1.03, 0, p); mesh(geo('sph', .055, 14, 10), laiton(), 0, 2.03, 0, p); mesh(geo('box', .3, .035, .035), b, .15, 1.45, 0, p); mesh(geo('cyl', .025, .075, .1, 18), laiton(), .27, 1.36, 0, p); mesh(geo('sph', .018, 8, 8), fer(), .27, 1.3, 0, p);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) mesh(geo('box', .085, .085, .012), mat((i + j) % 2 ? '#1d1b19' : '#fbf8f3', { roughness:.85 }), -.08 - i * .085, 1.9 - j * .085, Math.sin(i * .9) * .025, p); g.add(fondre(p)); blob(g, 0, 0, .8, .8, 0, .4, .012); prise(g, 1, 2.1, .5); return g;
  }

  /* ---------- Étoiles cachées : un seul objet instancié ---------- */
  function formeEtoile(r, e) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r * .45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const G = new THREE.ExtrudeGeometry(s, { depth:e, bevelEnabled:true, bevelSize:e * .4, bevelThickness:e * .4, bevelSegments:1 }); G.translate(0, 0, -e / 2); return G; }
  function etoilesCachees(points) {
    const im = new THREE.InstancedMesh(formeEtoile(.15, .05), new THREE.MeshStandardMaterial({ color:'#ffd35c', emissive:'#ffae1a', emissiveIntensity:.75, metalness:.3, roughness:.35 }), points.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), un = new THREE.Vector3(), v = new THREE.Vector3(); im.frustumCulled = false; scene.add(im);
    const taille = points.map(() => 1);
    return { im, cache(v) { im.visible = !v; }, cacher(i) { taille[i] = 0; }, montrer(i) { taille[i] = 1; }, maj(t) { points.forEach((p, i) => { q.setFromAxisAngle(Y, t * 1.6 + i); M.compose(v.set(p.x, p.y + Math.sin(t * 2 + i) * .05, p.z), q, un.setScalar(taille[i] || 1e-5)); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; } };
  }

  /* ---------- Portes de la course ---------- */
  function portes() {
    const g = new THREE.Group(), T = new THREE.TorusGeometry(1.12, .055, 10, 48), m1 = new THREE.MeshBasicMaterial({ color:'#ffcf4a', toneMapped:false, transparent:true }), m2 = new THREE.MeshBasicMaterial({ color:'#ffffff', transparent:true, opacity:.32, depthWrite:false }), a = new THREE.Mesh(T, m1), b = new THREE.Mesh(T, m2);
    const phare = lueur('#ffcf4a', 1.1); phare.material.depthTest = false; phare.renderOrder = 18; g.add(a, b, phare); g.visible = false; scene.add(g);
    const poser = (o, p, h) => { o.visible = !!p; if (p) { o.position.set(p.x, h(p.x, p.z) + 1.25, p.z); o.rotation.y = p.cap; } };
    return { g, placer(p, suivante, h) { poser(a, p, h); poser(b, suivante, h); phare.visible = !!p; if (p) phare.position.copy(a.position); }, maj(t) { const k = 1 + Math.sin(t * 5) * .035; a.scale.setScalar(k); phare.scale.setScalar(.75 + Math.sin(t * 5) * .15); } };
  }
  const matFantome = new THREE.MeshBasicMaterial({ color:'#a9dcff', transparent:true, opacity:.34, depthWrite:false });
  function enFantome(root) { root.traverse(o => { if (o.isMesh) { o.material = matFantome; o.castShadow = false; } }); return root; }

  /* ---------- Particules : gerbes, brume et feux d'artifice, dans un seul nuage de points réutilisé ---------- */
  const N = 1500, pos = new Float32Array(N * 3).fill(-999), col = new Float32Array(N * 3), vit = new Float32Array(N * 3), vie = new Float32Array(N), duree = new Float32Array(N).fill(1), base = new Float32Array(N * 3), poids = new Float32Array(N), nuage = new THREE.BufferGeometry(); let tete = 0, actives = 0;
  nuage.setAttribute('position', new THREE.BufferAttribute(pos, 3)); nuage.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const etinc = new THREE.Points(nuage, new THREE.PointsMaterial({ size:.17, map:lueurT, vertexColors:true, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false, toneMapped:false })); etinc.frustumCulled = false; etinc.visible = false; scene.add(etinc); const C = new THREE.Color(), D = new THREE.Vector3();
  function gerbe(p, { n = 60, couleur = '#ffd76a', force = 2, chute = 2.4, dur = 1.1, taille = .17, sphere = false } = {}) {
    etinc.material.size = taille; C.set(couleur);
    for (let i = 0; i < n; i++) { const k = tete; tete = (tete + 1) % N; if (vie[k] <= 0) actives++; D.randomDirection(); const f = force * (sphere ? .86 + Math.random() * .14 : .3 + Math.random() * .7); if (!sphere) D.y = Math.abs(D.y); pos.set([p.x, p.y, p.z], k * 3); vit.set([D.x * f, D.y * f, D.z * f], k * 3); base.set([C.r, C.g, C.b], k * 3); vie[k] = duree[k] = dur * (.7 + Math.random() * .3); poids[k] = chute; }
    etinc.visible = true;
  }
  function majParticules(dt) {
    if (!actives) return; const frein = Math.exp(-dt * 1.5);
    for (let k = 0; k < N; k++) { if (vie[k] <= 0) continue; vie[k] -= dt; const i = k * 3; if (vie[k] <= 0) { actives--; pos[i + 1] = -999; col[i] = col[i + 1] = col[i + 2] = 0; continue; } const f = Math.min(1, vie[k] / duree[k] * 1.6); for (let c = 0; c < 3; c++) { vit[i + c] *= frein; if (c === 1) vit[i + 1] -= poids[k] * dt; pos[i + c] += vit[i + c] * dt; col[i + c] = base[i + c] * f; } }
    nuage.attributes.position.needsUpdate = nuage.attributes.color.needsUpdate = true; etinc.visible = actives > 0;
  }
  return { fondre, pastille, lueur, coffre, orgue, becher, pipette, flacon, rouges, carnetCommande, pupitre, borne, etoilesCachees, portes, enFantome, gerbe, majParticules, prise };
}
