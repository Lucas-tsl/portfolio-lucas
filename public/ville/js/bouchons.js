// Ce que l'on voit une fois le produit ouvert : goulots filetés, embouts, capuchons à charnière et dessous creux des bouchons.
// Repères : les photos Pûr Eden de tubes ouverts (crème mains, crème riche, gommage corps). Ailleurs les produits sont fermés, et la forme est estimée
// d'après le bouchon.
import * as THREE from 'three';

const PI = Math.PI, HAUT = .9;   // HAUT : au-delà, une facette est tenue pour horizontale

/** Points extrêmes d'une géométrie dans 26 directions : ils suffisent pour connaître la place que prend un objet, sans relire tous ses sommets. */
const DIRS = []; for (let i = 0; i < 27; i++) { const v = [i % 3 - 1, (i / 3 | 0) % 3 - 1, (i / 9 | 0) - 1]; if (v.some(Boolean)) DIRS.push(new THREE.Vector3(...v).normalize()); } for (let i = 0; i < 16; i++) DIRS.push(new THREE.Vector3(Math.cos(i * PI / 8 + .2), 0, Math.sin(i * PI / 8 + .2)));
export function extremes(G) {
  if (G.userData.extremes) return G.userData.extremes; const P = G.attributes.position, m = DIRS.map(() => -Infinity), q = DIRS.map(() => 0);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); for (let k = 0; k < DIRS.length; k++) { const d = DIRS[k], s = x * d.x + y * d.y + z * d.z; if (s > m[k]) { m[k] = s; q[k] = i; } } }
  return G.userData.extremes = [...new Set(q)].map(i => new THREE.Vector3().fromBufferAttribute(P, i));
}

export function creerBouchons({ mesh, mat }) {
  const lathe = (pts, S) => { const G = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), S); G.type = 'BufferGeometry'; return G; };
  const filets = (r, a, b, n, e) => { const P = [], d = (b - a) / n; for (let i = 0; i < n; i++) { const y = a + i * d; P.push([r, y + d * .12], [r + e, y + d * .34], [r + e, y + d * .56], [r, y + d * .78]); } return P; };

  /** Goulot fileté posé en y. sens -1 : tête en bas (tubes). trou : part du goulot qui est ouverte ; contenu : ce que l'on voit dedans. */
  function goulot(g, y, { r, h, sens = 1, trou = .3, m, contenu = '#4b4643', fond = .35, epaule = 0, tours = 3, S = 48 }) {
    const q = new THREE.Group(); q.position.y = y; q.scale.y = sens; g.add(q); const t = r * trou, e = Math.min(.0009, r * .1), P = epaule ? [[epaule, 0], [epaule * .97, h * .05], [r * 1.15, h * .16]] : [[r, 0]];
    P.push(...filets(r, h * (epaule ? .20 : .10), h * .82, tours, e), [r, h * .95], [r * .97, h * .99], [r * .92, h], [t + (r - t) * .12, h], [t, h * .985], [t, h * fond]);
    mesh(lathe(P, S), m, 0, 0, 0, q); mesh(lathe([[t, h * fond], [0, h * fond + .00001]], S), contenu.isMaterial ? contenu : mat(contenu, { roughness:.35, side:THREE.DoubleSide }), 0, 0, 0, q); return q;
  }

  /** Capuchon à charnière : une base qui reste sur le produit, avec son bec, et un couvercle qui bascule vers l'arrière.
      y : bas du capuchon ; la base est du côté du produit (en haut pour un tube posé sur sa tête, sens -1). Renvoie les réglages de l'ouverture. */
  function charniere(g, y, { bas, haut, h, sens = 1, m, contenu, S = 48 }) {   // bas et haut : rayons du capuchon, côté table et côté ciel
    const kB = .70, hb = h * kB, hc = h - hb, yj = sens > 0 ? y + hb : y + hc, rj = sens > 0 ? bas + (haut - bas) * kB : bas + (haut - bas) * (1 - kB), rp = sens > 0 ? bas : haut, rt = sens > 0 ? haut : bas, bec = Math.min(.0042, rj * .28), e = Math.max(.0011, rj * .07);
    const b = new THREE.Group(); b.position.y = yj; b.scale.y = sens; g.add(b);   // la base, vue depuis le joint : le dessus est légèrement creusé, le bec dépasse
    mesh(lathe([[rp, -hb], [rj, -.0002], [rj - .0003, 0], [rj - e, 0], [rj - e, -.0012], [bec * 1.9, -.0012], [bec * 1.7, -.0004], [bec, .0012], [bec * .92, .0030], [bec * .5, .0033], [bec * .42, .0030], [bec * .42, .0006]], S), m, 0, 0, 0, b);
    mesh(lathe([[bec * .42, .0006], [0, .00061]], 20), mat(contenu || '#6b6560', { roughness:.4, side:THREE.DoubleSide }), 0, 0, 0, b);
    const q = new THREE.Group(); q.position.set(0, yj, -rj); g.add(q); const c = new THREE.Group(); c.position.z = rj; c.scale.y = sens; q.add(c);   // le couvercle tourne autour de l'arrière du joint
    mesh(lathe([[0, .0014], [bec * 1.02, .0014], [bec * 1.02, .0002], [bec * 1.35, .0002], [bec * 1.35, .0016], [rt - e * 1.3, .0016 + hc * .25], [rt - e, .0009], [rj - e, .0002], [rj - .0003, .0002], [rj, .0004], [rt, hc - .0010], [rt - .0010, hc], [0, hc]].map(([a, v]) => [a, v]), S), m, 0, 0, 0, c);
    const o = mesh(new THREE.SphereGeometry(rj * .42, 20, 12), m, 0, -hb * .16, rj * .80, b); o.scale.set(1, .30, .52);   // prise du pouce
    mesh(new THREE.BoxGeometry(rj * .62, .0016, .0012), m, 0, yj, -rj + .0001, g);   // la charnière
    return { type:'cap', obj:q, lift:0, aside:0, twist:false, charniere:sens > 0 ? -1.95 : 1.75, leve:sens > 0 ? 0 : rj * 2 + .004 };
  }

  /** Creuse le dessous d'un bouchon plein : bord, paroi intérieure filetée et fond. La géométrie partagée avec les rayons n'est pas touchée. */
  function evider(cap, sens = 1) {   // sens 1 : ouverture vers le bas
    cap.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(cap.matrixWorld).invert(), M = new THREE.Matrix4(), v = [0, 1, 2].map(() => new THREE.Vector3()), n = new THREE.Vector3(), u = new THREE.Vector3(), F = []; let haut = -Infinity;
    cap.traverse(o => { if (!o.isMesh || !o.visible || o.material.transparent || Array.isArray(o.material)) return; const G = o.geometry, P = G.attributes.position, I = G.index, N = I ? I.count : P.count; M.multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < N; i += 3) { for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(M); v[k].y *= sens; haut = Math.max(haut, v[k].y); } n.crossVectors(u.subVectors(v[1], v[0]), v[2].clone().sub(v[0])); const l = n.length(); if (l < 1e-14 || Math.abs(n.y / l) < HAUT) continue; F.push({ o, i, y:(v[0].y + v[1].y + v[2].y) / 3, a:l / 2, p:v.map(q => [q.x, q.z]) }); } });
    if (!F.length) return false; const plans = new Map(); F.forEach(f => { const k = Math.round(f.y / .0003); plans.set(k, (plans.get(k) || 0) + f.a); }); const max = Math.max(...plans.values()), large = f => Math.max(...f.p.map(p => Math.hypot(...p))), RM = Math.max(...F.map(large)); let k0 = Math.min(...[...plans].filter(([, a]) => a > max * .5).map(([k]) => k)); if (haut - k0 * .0003 < .004) k0 = Math.min(...F.filter(f => large(f) > RM * .85).map(f => Math.round(f.y / .0003)));   // dessous déjà ouvert : seul le bord est plat
    const y0 = k0 * .0003, ouverts = F.filter(f => Math.abs(f.y - y0) < .0004);
    if (haut - y0 < .004) return false; const bord = enveloppe(ouverts.flatMap(f => f.p)); if (bord.length < 4) return false;
    const cx = (Math.min(...bord.map(p => p[0])) + Math.max(...bord.map(p => p[0]))) / 2, cz = (Math.min(...bord.map(p => p[1])) + Math.max(...bord.map(p => p[1]))) / 2, R = Math.min(...bord.map((p, i) => { const q = bord[(i + 1) % bord.length], dx = q[0] - p[0], dz = q[1] - p[1]; return Math.abs((cx - p[0]) * dz - (cz - p[1]) * dx) / Math.hypot(dx, dz); })), e = Math.min(.0016, R * .14), ri = R - e, libre = sommet(cap, inv, sens, cx, cz, ri) - y0 - .0008, prof = Math.min((haut - y0) * .78, R * 3.2, libre); if (prof < .003) return false;
    const parMesh = new Map(); F.filter(f => f.y > y0 - .0004 && f.y < y0 + prof && (Math.abs(f.y - y0) < .0004 || Math.hypot((f.p[0][0] + f.p[1][0] + f.p[2][0]) / 3 - cx, (f.p[0][1] + f.p[1][1] + f.p[2][1]) / 3 - cz) < ri)).forEach(f => { if (tige(f, ri)) return; (parMesh.get(f.o) || parMesh.set(f.o, new Set()).get(f.o)).add(f.i); });
    parMesh.forEach((ote, o) => { const G = o.geometry.clone(), I = G.index, N = I ? I.count : G.attributes.position.count, L = []; for (let i = 0; i < N; i += 3) if (!ote.has(i)) for (let k = 0; k < 3; k++) L.push(I ? I.getX(i + k) : i + k); G.setIndex(L); G.type = 'BufferGeometry'; G.userData = {}; o.geometry = G; });
    const M0 = ouverts[0].o.material, metal = M0.metalness > .5, teinte = metal ? new THREE.Color('#d8d6d1') : M0.map ? new THREE.Color('#d8d6d1') : M0.color.clone(), dedans = new THREE.MeshStandardMaterial({ color:teinte, roughness:.55, envMapIntensity:.5, vertexColors:true, side:THREE.DoubleSide });
    const q = new THREE.Group(); q.position.set(cx, y0 * sens, cz); q.scale.y = sens; cap.add(q);
    const forme = new THREE.Shape(bord.map(p => new THREE.Vector2(p[0] - cx, -(p[1] - cz)))), trou = new THREE.Path(); trou.absarc(0, 0, ri, 0, PI * 2, true); forme.holes.push(trou); const A = new THREE.ShapeGeometry(forme, 48); A.rotateX(-PI / 2); mesh(A, M0.map ? dedansClair(M0) : double(M0), 0, 0, 0, q);
    const f = Math.min(.0006, R * .06), W = lathe([[ri, 0], [ri, prof * .12], ...filets(ri, prof * .14, prof * .62, 3, -f), [ri, prof * .7], [ri, prof], [ri * .7, prof], [ri * .68, prof * .93], [ri * .6, prof * .93], [ri * .58, prof], [0, prof + .00001]], 48); ombrer(W, prof); mesh(W, dedans, 0, 0, 0, q); return { y:y0 * sens, R, cx, cz, sens, prof };
  }
  /** Ajoute un goulot aux flacons dont le dessus est resté plat : rien ne dépasse du corps à l'endroit que le bouchon cachait. */
  function completer(g, P, { y, R, cx, cz, sens, prof }) {
    g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), M = new THREE.Matrix4(), v = new THREE.Vector3(), plan = P.obj.position.y + y; let bout = -Infinity;
    const lire = o => { if (o === P.obj || !o.visible) return; if (o.isMesh) { M.multiplyMatrices(inv, o.matrixWorld); extremes(o.geometry).forEach(p => { v.copy(p).applyMatrix4(M); bout = Math.max(bout, (v.y - plan) * sens); }); } o.children.forEach(lire); }; g.children.forEach(lire);
    if (bout > .0016 || bout < -.02) return; const r = R * .58, h = Math.min(prof * .8, R * .95, .008); goulot(g, plan + Math.min(0, bout) * sens, { r, h, sens, trou:.62, m:mat('#ece9e4', { roughness:.35 }), epaule:sens < 0 ? R * .85 : 0, contenu:'#3c3431', tours:2, S:40 }).position.x = P.obj.position.x + cx;
  }
  const clairs = new Map(), double = m => { if (!clairs.has(m)) { const c = m.clone(); c.side = THREE.DoubleSide; clairs.set(m, c); } return clairs.get(m); }, dedansClair = m => { if (!clairs.has(m)) clairs.set(m, new THREE.MeshStandardMaterial({ color:'#d8d6d1', roughness:.5, side:THREE.DoubleSide })); return clairs.get(m); };
  function ombrer(G, prof) { const P = G.attributes.position, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const k = .95 - .55 * Math.pow(Math.min(1, P.getY(i) / prof), .7); C.fill(k, i * 3, i * 3 + 3); } G.setAttribute('color', new THREE.BufferAttribute(C, 3)); }
  /** Hauteur jusqu'où le bouchon reste au moins aussi large que r : au-dessus, une poire ou un bouton ne cache plus le creux. */
  function sommet(cap, inv, sens, cx, cz, r) { const M = new THREE.Matrix4(), v = new THREE.Vector3(); let y = -Infinity; cap.traverse(o => { if (!o.isMesh || !o.visible || o.material.transparent) return; M.multiplyMatrices(inv, o.matrixWorld); const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); if (Math.hypot(v.x - cx, v.z - cz) > r) y = Math.max(y, v.y * sens); } }); return y; }
  const tige = (f, ri) => Math.max(...f.p.map(p => Math.hypot(...p))) < ri * .5;   // applicateur fixé sous le bouchon : il reste
  function enveloppe(P) {   // contour convexe
    const L = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), t = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), demi = S => { const H = []; S.forEach(p => { while (H.length > 1 && t(H[H.length - 2], H[H.length - 1], p) <= 1e-12) H.pop(); H.push(p); }); H.pop(); return H; }; return demi(L).concat(demi(L.reverse()));
  }
  return { goulot, charniere, evider, completer };
}
