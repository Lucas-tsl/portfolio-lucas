// Trousses, vanity, cabas, porte-clés et pinceaux Jozz, sachets et pochons : volumes souples d'après les photos du site.
// Un corps est une section arrondie (exposant n) qui suit un profil [hauteur, largeur, profondeur] en proportions, avec ventre, affaissement et plis.
import * as THREE from 'three';

const alea = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const V = (x, y, z) => new THREE.Vector3(x, y, z), TUILE = .12;   // un motif couvre 12 cm de tissu
const POCHETTE = [[0, 0, 0], [0, .55, .5], [.004, .93, .86], [.05, .99, .98], [.25, 1, 1], [.55, .995, .95], [.80, .975, .74], [.93, .93, .44], [.985, .87, .20], [1, .84, .12]];
const MODELES = {
  trousse:{ w:.185, h:.115, d:.075, n:4.5, profil:POCHETTE }, trousseG:{ w:.235, h:.155, d:.09, n:4.5, profil:POCHETTE },
  trousseP:{ w:.2, h:.1, d:.022, n:5, profil:[[0, 0, 0], [0, .9, .1], [.02, .985, .4], [.3, 1, 1], [.7, 1, .95], [.95, .99, .4], [1, .985, .2]] },
  vanity:{ w:.215, h:.15, d:.105, n:5, profil:[[0, 0, 0], [0, .6, .6], [.004, .94, .9], [.05, 1, .98], [.5, 1, 1], [.86, .99, .97], [.96, .95, .88], [.995, .82, .7], [1, 0, 0]] },
};
// réglages par référence : tissu, couleur du zip, étiquette [x, y] en proportions
const TRAITS = {
  13440:{ motif:'velours', c:'#7c2a42', bande:'#d9b978', h:.135 }, 10607:{ motif:'etoiles', c:'#6e1628', et:[-.02, .64], h:.142 }, 13073:{ motif:'sequins', c:'#d9a68e', et:[.44, .40], h:.10, w:.2 }, 13078:{ motif:'sequins', c:'#d9a68e', et:[-.02, .72], h:.166 },
  11925:{ motif:'leopard', c:'#a8705c', passe:'#a8604c', h:.125 }, 11928:{ motif:'leopard', c:'#a8705c', bas:'raphia', passe:'#b5653a' }, 11927:{ motif:'leopard', c:'#a8705c', passe:'#8a5a48' }, 11930:{ motif:'leopard', c:'#a8705c', zip:'#1d1a1a', bande:'#7a4436' },
  8545:{ motif:'estiva', h:.138, et:[0, .59], c:'#fbf6ef', matelasse:true, zip:'#ef6fa6' }, 8556:{ motif:'estiva', c:'#fbf6ef', bande:'#ee4f98', zip:'#ef6fa6' },
};
const PINCEAUX = { 11930:{ manche:'#4a2224', virole:'#6a4038', poil:['#4a2a22', '#e6c0a0'], L:[1, .92, .86, .8] }, 8556:{ manche:'#f6d9d6', virole:'#d9b45c', poil:['#b06a5a', '#e8b8a4'], L:[1, .96, .94, .9, .88, .84] } };

// vraie étoffe, prise sur la photo : [face, largeur réelle du morceau en mètres, réglages de matière]
const SEQUINS = { roughness:.38, metalness:.30, envMapIntensity:.9 }, VELOURS = { roughness:.8, envMapIntensity:.35 }, TOILE = { roughness:.88, envMapIntensity:.5 }, LEOPARD = ['11925-tissu', .158, TOILE];
const ETOFFES = { 11925:LEOPARD, 11928:LEOPARD, 11929:LEOPARD, 11930:LEOPARD, 11927:['11927-tissu', .197, TOILE], 13078:['13078-tissu', .213, SEQUINS], 13073:['13073-tissu', .118, SEQUINS], 10607:['10607-tissu', .194, VELOURS], 13440:['13440-tissu', .029, VELOURS], 8545:['8545-tissu', .174, TOILE], 8556:['8556-tissu', .059, TOILE] };

export function creerMaroquinerie({ faces, mesh, geo, mat, prof, textureFrom, logoInk }) {
  const mats = new Map(), or = () => mat('#d8b46a', { metalness:.9, roughness:.24 });
  function tissu(motif, c, hq) {
    const k = motif + c + (hq ? 1 : 0); if (mats.has(k)) return mats.get(k); const N = hq ? 1024 : 256;
    const t = textureFrom(N, N, (x, w) => { const r = alea(7), u = w / 1024; x.fillStyle = c; x.fillRect(0, 0, w, w);
      const partout = (px, py, R, f) => { for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) if (px + dx > -R && px + dx < w + R && py + dy > -R && py + dy < w + R) { x.save(); x.translate(px + dx, py + dy); f(); x.restore(); } };   // motif sans raccord visible
      if (motif === 'leopard') { for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const px = (i + .5 + (j % 2) * .5 + (r() - .5) * .5) * w / 9, py = (j + .5 + (r() - .5) * .5) * w / 9, R = (30 + r() * 20) * u, n = 3 + Math.floor(r() * 2), a0 = r() * 6, rot = r() * 3, el = .7 + r() * .3, sg = Array.from({ length:n }, () => [r() * .3, .75 + r() * .5, (14 + r() * 12) * u]); partout(px, py, R * 2, () => { x.rotate(rot); x.scale(1, el); x.fillStyle = 'rgba(96,48,34,.55)'; x.beginPath(); x.arc(0, 0, R * .8, 0, 7); x.fill(); x.strokeStyle = '#1b1314'; x.lineCap = 'round'; sg.forEach(([o, l, e], q) => { x.lineWidth = e; x.beginPath(); const a = a0 + q / n * 6.283 + o; x.arc(0, 0, R, a, a + l * 6.283 / n * .85); x.stroke(); }); }); if (r() < .7) { const qx = px + w / 18, qy = py + w / 18, s = (7 + r() * 9) * u; partout(qx, qy, 40 * u, () => { x.rotate(rot); x.fillStyle = '#1b1314'; x.beginPath(); x.ellipse(0, 0, s * 1.4, s, 0, 0, 7); x.fill(); }); } } }
      else if (motif === 'sequins') { for (let j = 0; j < 62; j++) for (let i = 0; i < 62; i++) { const px = (i + (j % 2) * .5) * w / 62, py = j * w / 62, v = r(), e = v > .93; x.fillStyle = e ? '#fff6e6' : v > .75 ? '#f3cdb2' : v < .14 ? '#8f5f4c' : v < .35 ? '#b98270' : '#d9a68e'; x.beginPath(); x.arc(px, py, w / 62 * .52, 0, 7); x.fill(); x.fillStyle = 'rgba(80,40,30,.35)'; x.beginPath(); x.arc(px, py - w / 62 * .3, w / 62 * .09, 0, 7); x.fill(); } }
      else if (motif === 'estiva') { const C = ['#f0a92c', '#ef6fa6', '#2f62b8', '#e2622c', '#f7b9cf', '#f3bf3c']; for (let i = 0; i < 26; i++) { const px = (i % 5 + .5 + (r() - .5) * .7) * w / 5, py = (Math.floor(i / 5) + .5 + (r() - .5) * .7) * w / 5, a = r() * 6.3, s = (95 + r() * 70) * u, col = C[i % 6]; partout(px, py, s * 1.6, () => { x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(-s, 0); x.bezierCurveTo(-s, -s * .8, s * .1, -s * .75, s * .2, -s * .1); x.bezierCurveTo(s * .4, -s * .5, s * 1.1, -s * .3, s, s * .15); x.bezierCurveTo(s * .7, s * .7, -s * .9, s * .8, -s, 0); x.fill(); }); } }
      else if (motif === 'raphia') { for (let j = 0; j < 26; j++) { const y = j * w / 26, h = w / 26; x.fillStyle = 'rgba(110,82,44,.55)'; x.fillRect(0, y + h * .86, w, h * .14); for (let i = 0; i < 60; i++) { const v = r(); x.fillStyle = v > .7 ? 'rgba(255,246,222,.55)' : v < .3 ? 'rgba(150,116,66,.35)' : 'rgba(228,205,158,.4)'; x.beginPath(); x.ellipse(i * w / 60 + r() * 6, y + h * .42, w / 95, h * .36, j % 2 ? .5 : -.5, 0, 7); x.fill(); } } }
      else if (motif === 'lin') { x.globalAlpha = .10; for (let i = 0; i < w; i += 3) { x.fillStyle = r() > .5 ? '#fff' : '#6a5a44'; x.fillRect(i, 0, 1.5, w); x.fillStyle = r() > .5 ? '#fff' : '#6a5a44'; x.fillRect(0, i, w, 1.5); } }
      else { for (let i = 0; i < 9000; i++) { x.fillStyle = i % 2 ? 'rgba(255,170,185,.05)' : 'rgba(0,0,0,.09)'; x.fillRect(r() * w, r() * w, 2, 6 * u + 1); }
        if (motif === 'etoiles') for (let i = 0; i < 15; i++) { const s = (13 + r() * 13) * u, a = r(); partout((i % 4 + .3 + r() * .5) * w / 4, (Math.floor(i / 4) + .3 + r() * .5) * w / 4, 40 * u, () => { x.rotate(a); x.strokeStyle = '#e2bd76'; x.lineWidth = 3 * u + .4; for (let q = 0; q < 4; q++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(0, -s * (q % 2 ? .6 : 1)); x.lineTo(0, s * (q % 2 ? .6 : 1)); x.stroke(); } }); } } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; const vel = motif === 'velours' || motif === 'etoiles', seq = motif === 'sequins', o = { map:t, roughness:seq ? .3 : vel ? .7 : .88, metalness:seq ? .55 : 0, envMapIntensity:seq ? 1.1 : .6 }; if (hq && !vel) Object.assign(o, { bumpMap:t, bumpScale:motif === 'raphia' ? 1.6 : seq ? .9 : .25 });
    const m = hq && vel ? new THREE.MeshPhysicalMaterial({ ...o, sheen:1, sheenRoughness:.42, sheenColor:new THREE.Color('#a03050') }) : new THREE.MeshStandardMaterial(o); mats.set(k, m); return m;
  }
  /** Tissu d'un produit : sa vraie étoffe si la photo la montre, sinon le motif dessiné. */
  function caler(o) {   // le milieu du morceau d'étoffe, vu à l'endroit, tombe au milieu de la face avant
    const P = o.geometry.attributes.position, U = o.geometry.attributes.uv, t = o.material.map; let a = 0, b = 0, e = 9, f = 9; if (!t?.userData.face) return;
    for (let i = 0; i < P.count; i++) { if (P.getZ(i) < .005 || Math.abs(U.getY(i)) > 1e-6) continue; const x = P.getX(i); if (Math.abs(x) < e) { e = Math.abs(x); a = i; } if (Math.abs(x - .03) < f) { f = Math.abs(x - .03); b = i; } }
    const envers = U.getX(b) < U.getX(a); t.offset.set((envers ? 1.5 : .5) - t.repeat.x * U.getX(a), .5);
  }
  function etoffe(ref, motif, c, hq) {
    const E = ETOFFES[ref], f = E && faces.infos(E[0]); if (!f) return tissu(motif, c, hq);
    const m = faces.matiere(E[0], hq, { miroir:true, pour:ref, ...E[2] }), k = TUILE / E[1]; m.map.repeat.set(k, k / f.ratio); m.map.userData.face = 1; return m;
  }
  /** Volume souple. front(x, v) donne un point de la face avant, pt(a, v) un point du tour. */
  function forme({ w, h, d, n, profil, pli = .0011, graine = 1, ventre = .10, sag = .022, matelasse, fronce = 0 }) {
    const C = new THREE.CatmullRomCurve3(profil.map(p => V(...p)), false, 'catmullrom', .35), K = V(0, 0, 0);
    const fini = (x, z, v) => { const X = x * w / 2 * K.y, bord = Math.abs(x); let Z = z * d / 2 * K.z, Y = h * K.x; const haut = Math.max(0, (K.x - .55) / .45), corps = Math.sin(Math.PI * Math.min(1, v)); Z *= 1 + ventre * Math.cos(Math.min(1, bord) * Math.PI / 2) * corps; Y -= h * sag * (1 - x * x) * haut * haut;
      const e = pli * corps * (.25 + bord * bord), o = graine * 2.3; Z += Math.sign(z || 1) * Math.min(1, Math.abs(z) * 2) * (e * (Math.sin(X * 95 + Y * 70 + o) + .7 * Math.sin(X * 60 - Y * 150 + o * 2) + .4 * Math.sin(X * 210 + Y * 40 + o * 3)) + (matelasse ? .0021 * corps * (Math.abs(Math.sin(X * Math.PI / .031)) ** .6 - .6) : 0)); Y += pli * .6 * haut * Math.sin(X * 80 + o); return V(X, Math.max(0, Y), Z); };
    const pt = (a, v) => { C.getPoint(v, K); const c = Math.cos(a), s = Math.sin(a), r = Math.pow(Math.abs(c) ** n + Math.abs(s) ** n, -1 / n) * (1 + fronce * Math.sin(a * 16) * Math.max(0, (v - .72) / .28)); return fini(c * r, s * r, v); };
    const front = (x, v) => { C.getPoint(v, K); return fini(x, Math.pow(Math.max(0, 1 - Math.abs(x) ** n), 1 / n), v); };
    const vDe = y => { let b = 0, e = 9; for (let i = 8; i <= 60; i++) { C.getPoint(i / 60, K); const q = Math.abs(K.x - y); if (q < e) { e = q; b = i / 60; } } return b; };
    return { pt, front, vDe, w, h, d };
  }
  function nappe(f, nu, nv, { boucle = false, u0 = 0, u1 = 1, v0 = 0, v1 = 1, ep = 0, uv = 1 } = {}) {   // surface à partir d'une fonction (u, v) → point
    const P = [], U = [], I = [], L = nu + 1; for (let j = 0; j <= nv; j++) { let s = 0, av = null; for (let i = 0; i <= nu; i++) { const q = f(u0 + (u1 - u0) * i / nu, v0 + (v1 - v0) * j / nv); if (av) s += q.distanceTo(av); av = q; P.push(q.x, q.y, q.z); U.push(s, 0); } }
    for (let i = 0; i <= nu; i++) { let s = 0; for (let j = 0; j <= nv; j++) { const k = j * L + i; if (j) s += Math.hypot(P[k * 3] - P[(k - L) * 3], P[k * 3 + 1] - P[(k - L) * 3 + 1], P[k * 3 + 2] - P[(k - L) * 3 + 2]); U[k * 2 + 1] = uv ? s / TUILE : j / nv; } }
    const jm = Math.floor(nv / 2) * L; if (uv) for (let i = 0; i <= nu; i++) { const m = U[(jm + i) * 2 + 1]; for (let j = 0; j <= nv; j++) U[(j * L + i) * 2 + 1] -= m; }   // compté depuis le milieu : le fond, plus long dans les angles, ne penche plus le motif
    const mi = Array.from({ length:L }, (_, i) => U[(jm + i) * 2]); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) U[(j * L + i) * 2] = uv ? mi[i] / TUILE : i / nu;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * L + i; I.push(a, a + 1, a + L, a + 1, a + L + 1, a + L); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); const M = G.attributes.normal;
    if (boucle) for (let j = 0; j <= nv; j++) { const a = j * L, b = a + nu, q = V(M.getX(a) + M.getX(b), M.getY(a) + M.getY(b), M.getZ(a) + M.getZ(b)).normalize(); M.setXYZ(a, q.x, q.y, q.z); M.setXYZ(b, q.x, q.y, q.z); }
    if (ep) { const A = G.attributes.position; for (let i = 0; i < A.count; i++) A.setXYZ(i, A.getX(i) + M.getX(i) * ep, A.getY(i) + M.getY(i) * ep, A.getZ(i) + M.getZ(i) * ep); }
    return G;
  }
  const tour = (F, hq, o = {}) => nappe((u, v) => F.pt(-u * Math.PI * 2 - Math.PI / 2, v), hq ? 120 : 28, hq ? 56 : 11, { boucle:true, ...o });   // départ au dos : le raccord du motif ne se voit pas
  function fil(pts, r, m, g, hq, ferme = false) { const G = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, ferme), hq ? pts.length * 3 : Math.ceil(pts.length / 2), r, hq ? 8 : 3, ferme); G.type = 'BufferGeometry'; return mesh(G, m, 0, 0, 0, g); }
  let dentsM = null; const dents = c => { const k = 'dents' + c; if (mats.has(k)) return mats.get(k); const t = textureFrom(64, 16, (x, w, h) => { x.fillStyle = '#5a4428'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = c; x.fillRect(i * 8 + 1, i % 2 ? 0 : h * .34, 6, h * .66); } }); t.wrapS = THREE.RepeatWrapping; const m = new THREE.MeshStandardMaterial({ map:t, metalness:.75, roughness:.3 }); mats.set(k, m); return m; };
  function zip(g, chemin, c, hq, metal = '#e2c07a') {   // ruban, dents et curseur le long d'un chemin (points et normales)
    const bande = (l, e) => { const P = [], U = [], I = []; let s = 0; chemin.forEach(([p, nn], i) => { if (i) s += p.distanceTo(chemin[i - 1][0]); const a = chemin[Math.max(0, i - 1)][0], b = chemin[Math.min(chemin.length - 1, i + 1)][0], q = b.clone().sub(a).cross(nn).normalize().multiplyScalar(l / 2), o = nn.clone().multiplyScalar(e); [1, -1].forEach(k => { const v = p.clone().add(o).addScaledVector(q, k); P.push(v.x, v.y, v.z); U.push(s / .012, k > 0 ? 1 : 0); }); if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } }); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); return G; };
    const r = mat(c, { roughness:.9, side:THREE.DoubleSide }); mesh(bande(.0125, .0008), r, 0, 0, 0, g); const dm = dents(metal); dm.side = THREE.DoubleSide; mesh(bande(.0046, .0014), dm, 0, 0, 0, g);
  }
  function etiquette(g, F, x, y, hq, taille = 1) {   // écusson crème cousu, posé sur la courbure
    const v = F.vDe(y), p = F.front(x, v), a = F.front(x + .06, v), b = F.front(x, Math.min(.98, v + .04)), n = a.sub(p).cross(b.sub(p)).normalize(); if (n.z < 0) n.negate(); const q = new THREE.Group(); q.position.copy(p).addScaledVector(n, .0026); q.quaternion.setFromUnitVectors(V(0, 0, 1), n); q.scale.setScalar(taille); g.add(q);
    mesh(geo('box', .043, .031, .0013), mat('#f6ecd9', { roughness:.85 }), 0, 0, 0, q); mesh(geo('plane', .030, .0153), logoInk('#a8833f'), 0, .0005, .0009, q); if (hq) { const s = mat('#d9c7a2', { roughness:.9 }); [[0, .0142, .0405, .0004], [0, -.0142, .0405, .0004], [.0202, 0, .0004, .0285], [-.0202, 0, .0004, .0285]].forEach(([X, Y, w, h]) => mesh(geo('box', w, h, .0003), s, X, Y, .0007, q)); }
  }
  function breloque(g, p, hq) {   // tirette et pastille dorée qui pend au bout du zip
    const o = or(); mesh(geo('box', .010, .0045, .0065), o, p.x + .007, p.y + .001, p.z, g); if (hq) { [0, 1, 2].forEach(i => { const a = mesh(new THREE.TorusGeometry(.0022, .0006, 6, 14), o, p.x - .001 - i * .0012, p.y - .001 - i * .0034, p.z + .001, g); a.rotation.y = i % 2 ? Math.PI / 2 : .3; }); }
    const m = mesh(geo('cyl', .0092, .0092, .0014, hq ? 32 : 12), o, p.x - .005, p.y - .0205, p.z + .001, g); m.rotation.set(Math.PI / 2 - .12, 0, .18);
  }
  function sac(g, p, hq) {
    const T = TRAITS[p.ref] || { motif:'velours', c:p.color }, M = MODELES[p.forme], F = forme({ ...M, w:T.w || M.w, h:T.h || M.h, graine:+p.ref % 17, matelasse:T.matelasse, pli:p.forme === 'vanity' ? .0007 : p.forme === 'trousseP' ? .0006 : .0013 }), m = etoffe(p.ref, T.motif, T.c, hq), { w, h, d } = F;
    const passe = mat(T.passe || new THREE.Color(T.c).multiplyScalar(.72).getStyle(), { roughness:.8 });
    if (T.bas) { const v0 = F.vDe(.30); mesh(tour(F, hq, { v1:v0 }), tissu(T.bas, '#e6d3a8', hq), 0, 0, 0, g); mesh(tour(F, hq, { v0 }), m, 0, 0, 0, g); [-.004, .004].forEach(e => fil(Array.from({ length:41 }, (_, i) => { const q = F.pt(i / 40 * Math.PI * 2, v0); return V(q.x * 1.008, q.y + e, q.z * 1.014); }).slice(0, 40), .0016, passe, g, hq, true)); }
    else caler(mesh(tour(F, hq), m, 0, 0, 0, g));
    if (hq && p.forme !== 'trousseP') [.79, Math.PI - .79, Math.PI + .79, -.79].forEach(a => fil(Array.from({ length:18 }, (_, i) => { const q = F.pt(a, .16 + i / 17 * .74); return V(q.x * 1.004, q.y, q.z * 1.004); }), .0011, T.passe ? passe : m, g, hq));   // coutures des angles
    const chemin = []; const pas = hq ? 10 : 4;
    if (p.forme === 'vanity') { const v = F.vDe(.80), N = hq ? 72 : 28; for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + .55 + i / N * (Math.PI * 2 - 1.1), q = F.pt(a, v), e = F.pt(a + .03, v).sub(F.pt(a - .03, v)); chemin.push([q, V(e.z, 0, -e.x).normalize().multiplyScalar(Math.sign(e.z * q.x - e.x * q.z) || 1)]); }
      zip(g, chemin, T.zip || '#8a5a48', hq); breloque(g, V(-w / 2 - .003, h * .80, d * .12), hq);
      const pts = Array.from({ length:15 }, (_, i) => { const t = i / 14 * 2 - 1; return V(t * w * .30, h * .985 + .040 * Math.pow(1 - t * t, .42), 0); }); [-.006, 0, .006].forEach(z => fil(pts.map(q => V(q.x, q.y, z)), .0038, m, g, hq)); [-1, 1].forEach(s => mesh(geo('box', .02, .003, .022), passe, s * w * .30, h * .985, 0, g)); }
    else { const cote = s => Array.from({ length:pas }, (_, i) => { const v = .70 + .285 * i / (pas - 1), q = F.pt(s > 0 ? 0 : Math.PI, v); return [q, V(s * (1 - i / pas), .25 + i / pas, 0).normalize()]; }), N = hq ? 26 : 8, haut = Array.from({ length:N + 1 }, (_, i) => { const x = -1 + 2 * i / N, a = F.front(x * .97, 1); return [V(a.x, a.y, 0), V(0, 1, 0)]; });
      chemin.push(...(p.forme === 'trousseP' ? [] : cote(-1)), ...haut, ...(p.forme === 'trousseP' ? [] : cote(1).reverse())); zip(g, chemin, T.zip || new THREE.Color(T.c).multiplyScalar(.8).getStyle(), hq); const q = haut[0][0]; breloque(g, p.forme === 'trousseP' ? V(q.x - .004, q.y, .004) : V(-w / 2 - .006, h * .86, .006), hq);
      if (hq && p.forme !== 'trousseP') [-1, 1].forEach(s => { const c = F.pt(s > 0 ? 0 : Math.PI, .68); fil([V(c.x, c.y + .006, 0), V(c.x + s * .007, c.y + .003, 0), V(c.x + s * .006, c.y - .006, 0), V(c.x - s * .001, c.y - .009, 0)], .0026, T.passe ? passe : m, g, hq); }); }
    const fourreau = T.bande && faces.matiere(p.ref + '-bande', hq, { roughness:.42, side:THREE.DoubleSide });
    if (fourreau) mesh(nappe((u, v) => F.front(u, v), 14, hq ? 40 : 12, { u0:-.36, u1:.36, v0:.06, v1:.992, ep:.0016, uv:0 }), fourreau, 0, 0, 0, g);
    else if (T.bande) { const B = nappe((u, v) => F.front(u, v), 14, hq ? 40 : 12, { u0:-.2, u1:.2, v0:.13, v1:.985, ep:.0014, uv:0 }); mesh(B, mat(T.bande, { roughness:.45, metalness:T.bande === '#d9b978' ? .55 : 0, side:THREE.DoubleSide }), 0, 0, 0, g); const v = F.vDe(.66), q = F.front(0, v); mesh(geo('plane', .030, .0153), logoInk(T.bande === '#d9b978' ? '#5a1626' : '#ffffff'), 0, q.y, q.z + .0030, g); }
    else etiquette(g, F, ...(T.et || [0, .64]), hq);
    return F;
  }
  function pinceaux(p) {   // rangée de pinceaux debout, comme sur la photo du kit
    const K = PINCEAUX[p.ref]; if (!K) return []; const A = mat(K.manche, { roughness:.25, envMapIntensity:.9 }), B = mat(K.virole, { metalness:.8, roughness:.28 }), a = new THREE.Color(K.poil[0]), b = new THREE.Color(K.poil[1]);
    return K.L.map((l, i) => { const g = new THREE.Group(), H = .078 * l, R = i ? .0034 : .0044, r = i ? .0040 + (i % 3) * .0009 : .0105, hp = i ? .017 + (i % 2) * .003 : .028; mesh(prof('manche' + p.ref + i, 1, [[0, 0], [R * .5, .0005], [R * .8, .004], [R, H * .55], [R * .8, H]], 24), A, 0, 0, 0, g); mesh(prof('virole' + p.ref + i, 1, [[R * .82, 0], [R * 1.02, .001], [R * 1.05, .010], [R * 1.25, .015]], 24), B, 0, H - .002, 0, g);
      const G = new THREE.LatheGeometry([[R * 1.1, 0], [r * .8, hp * .3], [r, hp * .6], [r * .82, hp * .86], [r * .4, hp * .98], [0, hp]].map(q => new THREE.Vector2(...q)), 40), P = G.attributes.position, C = new Float32Array(P.count * 3); for (let k = 0; k < P.count; k++) { const y = P.getY(k) / hp, s = 1 + .035 * Math.sin(k * 12.9); P.setX(k, P.getX(k) * s); P.setZ(k, P.getZ(k) * s); const c = a.clone().lerp(b, Math.min(1, y * y * 1.2)); C.set([c.r, c.g, c.b], k * 3); } G.type = 'BufferGeometry'; G.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.computeVertexNormals(); mesh(G, mat('#ffffff', { roughness:1, vertexColors:true }), 0, H + .012, 0, g); return g; });
  }
  function cabas(g, p, hq) {
    const paille = tissu('raphia', '#e6d3a8', hq), cuir = mat('#a75a2a', { roughness:.55 }), F = forme({ w:.38, h:.25, d:.15, n:2.8, pli:.0025, graine:4, ventre:.04, sag:.05, profil:[[0, 0, 0], [0, .5, .6], [.01, .60, .78], [.1, .66, .84], [.5, .84, .93], [1, 1, 1]] }), m = hq ? paille.clone() : paille; m.side = THREE.DoubleSide; mesh(tour(F, hq), m, 0, 0, 0, g);
    fil(Array.from({ length:48 }, (_, i) => F.pt(i / 48 * Math.PI * 2, 1)), .0034, paille, g, hq, true);
    [1, -1].forEach(s => { const at = x => { const q = F.front(x, .97); return V(q.x, q.y, s * (q.z + .004)); }, A = at(-.32), B = at(.32), f = F.front(0, .35).z + .016, L = s > 0 ? [A.clone().add(V(0, -.03, .001)), A, V(A.x * 1.02, A.y - .06, f * .97), V(A.x * .86, .085, f), V(0, .052, f), V(B.x * .86, .085, f), V(B.x * 1.02, B.y - .06, f * .97), B, B.clone().add(V(0, -.03, .001))] : [A, V(A.x, A.y + .055, A.z * .8), V(A.x * .5, A.y + .098, A.z * .6), V(0, A.y + .108, A.z * .55), V(B.x * .5, B.y + .098, B.z * .6), V(B.x, B.y + .055, B.z * .8), B];
      [-.0045, 0, .0045].forEach(e => fil(L.map(q => V(q.x + e * Math.sign(q.x || 1) * .8, q.y + (Math.abs(q.x) < .01 ? e : 0), q.z)), .0033, cuir, g, hq)); });
    const P = nappe((u, v) => F.front(u, v), 12, 12, { u0:-.24, u1:.24, v0:F.vDe(.70), v1:.995, ep:.0022, uv:0 }); mesh(P, mat('#a75a2a', { roughness:.55, side:THREE.DoubleSide }), 0, 0, 0, g); const R = nappe((u, v) => F.front(u * (1 - (1 - v) * 1.2), v), 12, 6, { u0:-.24, u1:.24, v0:F.vDe(.86), v1:.998, ep:.0045, uv:0 }); mesh(R, mat('#97501f', { roughness:.5, side:THREE.DoubleSide }), 0, 0, 0, g); const q = F.front(0, F.vDe(.885)); mesh(geo('sph', .0052, 16, 10), or(), 0, q.y, q.z + .006, g).scale.z = .5;
  }
  function porteCles(g, p, hq) {   // étui à rouge à lèvres en cuir léopard, cœur miroir, mousqueton
    const m = etoffe(p.ref, 'leopard', '#a8705c', hq), noir = mat('#241a1a', { roughness:.6 }), o = or(), F = forme({ w:.036, h:.086, d:.026, n:7, pli:.0002, ventre:.03, sag:0, profil:[[0, 0, 0], [0, .9, .88], [.02, .99, .98], [.5, 1, 1], [.97, .99, .97], [1, .9, .86], [1, 0, 0]] }); mesh(tour(F, hq), m, 0, 0, 0, g);
    mesh(geo('box', .034, .040, .0022), m, 0, .068, .0148, g); mesh(geo('box', .0345, .0012, .0026), noir, 0, .048, .0148, g); [-.0168, .0168].forEach(x => mesh(geo('box', .0010, .040, .0026), noir, x, .068, .0148, g)); const b = mesh(geo('cyl', .0062, .0066, .0022, 28), o, 0, .056, .0168, g); b.rotation.x = Math.PI / 2;
    const a = mesh(new THREE.TorusGeometry(.012, .0011, 8, 36), o, -.021, .092, .008, g); a.rotation.y = .5; [0, 1, 2].forEach(i => { const l = mesh(new THREE.TorusGeometry(.0040, .0010, 6, 18), o, -.023, .076 - i * .0062, .012, g); l.rotation.y = i % 2 ? 1.4 : .2; });
    const S = k => { const s = new THREE.Shape(); s.moveTo(0, -.017 * k); s.bezierCurveTo(-.026 * k, .002 * k, -.016 * k, .021 * k, 0, .009 * k); s.bezierCurveTo(.016 * k, .021 * k, .026 * k, .002 * k, 0, -.017 * k); return s; }, G = new THREE.ExtrudeGeometry(S(1), { depth:.0028, bevelEnabled:true, bevelSize:.0008, bevelThickness:.0008, bevelSegments:3, curveSegments:18 }); { const U = G.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) / TUILE, U.getY(i) / TUILE); } mesh(G, m, -.026, .036, .013, g); mesh(new THREE.ShapeGeometry(S(.58), 18), mat('#e8edf0', { metalness:1, roughness:.05 }), -.026, .037, .0168, g);
  }
  function pochon(g, p, hq, face) {   // coton froncé par un cordon
    const m = tissu('lin', p.color, hq), F = forme({ w:.13, h:.165, d:.040, n:3.2, pli:.0022, graine:3, ventre:.10, sag:0, fronce:.12, profil:[[0, .97, .02], [.02, .99, .22], [.10, 1, .70], [.35, 1, 1], [.62, .96, .88], [.78, .84, .62], [.85, .76, .46], [.90, .80, .50], [1, .86, .56]] }), M = m.clone(); M.side = THREE.DoubleSide; mesh(tour(F, hq), hq ? M : m, 0, 0, 0, g);
    const c = mat('#efe7d6', { roughness:.95 }), y = .855 * .165, L = Array.from({ length:28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return V(Math.cos(a) * .051, y + Math.sin(a * 3) * .0008, Math.sin(a) * .0115); }); fil(L, .0026, c, g, hq, true); [-1, 1].forEach(s => { fil([V(s * .050, y, .002), V(s * .060, y - .010, .010), V(s * .064, y - .034, .012), V(s * .061, y - .058, .014)], .0024, c, g, hq); mesh(geo('sph', .0046, 12, 8), c, s * .061, y - .060, .014, g); }); if (face) mesh(nappe((u, v) => F.front(u, v), hq ? 26 : 8, hq ? 26 : 8, { u0:-.74, u1:.74, v0:F.vDe(.05), v1:F.vDe(.70), ep:.0007, uv:0 }), face, 0, 0, 0, g); return F;
  }
  function sachet(g, p, hq) {   // sachet souple soudé en haut et en bas
    const m = mat('#f1ebdf', { roughness:.42, envMapIntensity:.7 }), F = forme({ w:.13, h:.165, d:.052, n:3, pli:.0012, graine:+p.ref % 13, ventre:.06, sag:0, profil:[[0, .985, .02], [.035, .99, .06], [.12, 1, .66], [.4, .975, 1], [.7, .98, .86], [.9, .995, .34], [.965, 1, .06], [1, 1, .02]] }); F.etiquette = nappe((u, v) => F.front(u, v), hq ? 20 : 6, hq ? 24 : 8, { u0:-.80, u1:.80, v0:.20, v1:.77, ep:.0007, uv:0 }); mesh(tour(F, hq), m, 0, 0, 0, g);
    const c = mat(p.color, { roughness:.5 }); mesh(geo('box', .1305, .011, .0022), c, 0, .160, 0, g); if (hq) for (let i = 0; i < 4; i++) [.0025, .1565].forEach(y => mesh(geo('box', .131, .0007, .0030), mat('#d8cfbe', { roughness:.6 }), 0, y + i * .0022, 0, g)); return F;
  }
  return { sac, cabas, porteCles, pochon, sachet, pinceaux, tissu };
}
