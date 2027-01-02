// Maquillage Jozz Beauty du catalogue : palettes, poudriers, mascaras, gloss et crayons.
// Formes, teintes et décors relevés sur les photos officielles ; les données sont dans catalogue/maquillage.json (cotes en millimètres).
// En rayon, l'intérieur d'une palette est un seul dessin rangé dans la planche commune : un appel de dessin, quel que soit le nombre de fards.
import * as THREE from 'three';

const MM = .001, PI = Math.PI, OUVERT = -(PI / 2 + .30);   // angle du couvercle ouvert
const METAUX = { or:'#f2d694', cuivre:'#e0aa88', rose:'#e6b4ac' };
const FARDS = { color:'#d6d6d6', envMapIntensity:.22, roughness:.62 };   // la poudre renvoie peu de lumière
const alea = n => { let s = n * 7919 + 17; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export function creerMaquillage({ faces, donnees, mesh, geo, mat, fresnelMat, atlasPart, uvPart, textureFrom, darker, inkMat, SCRIPT, SERIF, SANS }) {
  const D = { palettes:{}, tubes:{}, gloss:{}, crayons:{}, ...donnees }, cache = new Map(), G = () => new THREE.Group();
  const une = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  const POLICES = { script:['italic 500', SCRIPT], serif:['700', SERIF], logo:['800', SERIF], sans:['500', SANS], fin:['300', SANS], penche:['italic 500', SANS] };
  const teintes = s => s.split(',').map(t => ({ c:t.slice(0, 7), fini:t[7] || '' }));   // « * » pailleté, « + » irisé, « ~ » marbré, rien : mat
  const eclaircir = (c, k) => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), k).getHexString();
  const matiere = (c, o) => c === 'clair' ? fresnelMat('#ffffff', .10, .55) : METAUX[c] ? mat(METAUX[c], { metalness:.86, roughness:.24 }) : mat(c, { roughness:.38, envMapIntensity:.6, ...o });
  const dore = () => mat('#efcf86', { metalness:1, roughness:.13, envMapIntensity:1.1 });   // capot doré poli
  /** Normales légèrement bombées : une face plane ne renvoie qu'un point de la pièce et paraît mate. */
  const bomber = (cle, g, k) => une('bombe' + cle, () => { const q = g.clone(), P = q.attributes.position, N = q.attributes.normal, v = new THREE.Vector3(), b = new THREE.Box3().setFromBufferAttribute(P), t = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); for (let i = 0; i < P.count; i++) { v.set(N.getX(i) + (P.getX(i) - c.x) / t.x * k, N.getY(i) + (P.getY(i) - c.y) / t.y * k * .5, N.getZ(i) + (P.getZ(i) - c.z) / t.z * k).normalize(); N.setXYZ(i, v.x, v.y, v.z); } q.type = 'BufferGeometry'; return q; });
  /** Vrai miroir de palette : chaque point cherche le fard qu'il reflète sur le plateau. Un seul dessin, pas de second rendu. */
  function miroir(gm, plateau, w, d, carte) {
    const m = new THREE.ShaderMaterial({ uniforms:{ carte:{ value:carte }, inv:{ value:new THREE.Matrix4() }, t:{ value:new THREE.Vector2(w, d) } }, vertexShader:'varying vec3 p, n; void main() { vec4 q = modelMatrix * vec4(position, 1.); p = q.xyz; n = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * q; }',
      fragmentShader:`uniform sampler2D carte; uniform mat4 inv; uniform vec2 t; varying vec3 p, n;
      void main() { vec3 r = reflect(normalize(p - cameraPosition), normalize(n)), o = (inv * vec4(p, 1.)).xyz, d = (inv * vec4(r, 0.)).xyz; vec3 c = mix(vec3(.16, .15, .15), vec3(.62, .62, .62), smoothstep(-.5, .9, r.y)); float b = sin((r.x * .8 + r.y) * 13. + 2.); c *= .72 + .62 * smoothstep(-.1, .95, b);   // fenêtre floue : l'œil comprend que c'est un miroir
       
        vec2 u = o.xz - d.xz * (o.y / min(d.y, -1e-4)); u = vec2(u.x / t.x + .5, .5 - u.y / t.y); vec3 f = texture2D(carte, clamp(u, 0., 1.)).rgb * .82; vec2 e = smoothstep(vec2(-.004), vec2(.004), u) * smoothstep(vec2(-.004), vec2(.004), 1. - u);
        gl_FragColor = vec4(mix(c, f, d.y < 0. ? e.x * e.y : 0.), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }), o = new THREE.Mesh(gm, m); o.onBeforeRender = () => m.uniforms.inv.value.copy(plateau.matrixWorld).invert(); return o;
  }
  const estMetal = c => !!METAUX[c];

  /* ---------- volumes ---------- */
  function contour(w, d, r) {
    const s = new THREE.Shape(), a = w / 2, b = d / 2, q = Math.min(r, a, b);
    s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.absarc(a - q, -b + q, q, -PI / 2, 0); s.lineTo(a, b - q); s.absarc(a - q, b - q, q, 0, PI / 2); s.lineTo(-a + q, b); s.absarc(-a + q, b - q, q, PI / 2, PI); s.lineTo(-a, -b + q); s.absarc(-a + q, -b + q, q, PI, PI * 1.5); return s;
  }
  const lisse = r => r > .012 ? 14 : 4;   // segments par coin
  /** Dalle posée sur y = 0. bordure : largeur du cadre quand le milieu est ajouré. */
  function dalle(w, d, ep, r, fin, bordure) {
    return une(`dal${[w, d, ep, r, fin, bordure]}`, () => {
      if (!fin && !bordure) return r * 2 >= w - 1e-4 ? new THREE.CylinderGeometry(r, r, ep, 20).translate(0, ep / 2, 0) : r < .01 ? new THREE.BoxGeometry(w, ep, d).translate(0, ep / 2, 0) : plat(new THREE.ExtrudeGeometry(contour(w, d, r), { depth:ep, bevelEnabled:false, curveSegments:4 }));
      const b = fin ? Math.min(.0009, ep * .3) : 0, s = contour(w - 2 * b, d - 2 * b, Math.max(r - b, .0002)); if (bordure) s.holes.push(contour(w - bordure * 2, d - bordure * 2, Math.max(.002, r - bordure)));
      return plat(new THREE.ExtrudeGeometry(s, { depth:ep - 2 * b, bevelEnabled:!!fin, bevelSize:b, bevelThickness:b, bevelSegments:2, curveSegments:fin ? lisse(r) : 2 }).translate(0, 0, b));
    });
  }
  const plat = g => { g.rotateX(-PI / 2); g.type = 'BufferGeometry'; return g; };
  /** Feuille imprimée, face vers le haut. Le haut du dessin est du côté de la charnière (z négatif). */
  function feuille(w, d, r, fin) {
    const g = r < .002 ? new THREE.PlaneGeometry(w, d) : new THREE.ShapeGeometry(contour(w, d, r), fin ? lisse(r) : 5), P = g.attributes.position, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / w + .5, P.getY(i) / d + .5); return plat(g);
  }
  /** Matière d'un dessin : texture à part quand on tient le produit, planche commune en rayon. */
  function impression(cle, w, h, fin, draw, o = {}, relief, face) {   // face : clé de la vraie face que draw peint, s'il y en a une
    return une(`imp${cle}${fin}`, () => {
      if (!fin) { const L = w > h ? 170 : Math.round(170 * w / h); return atlasPart(L, L * h / w, (x, a, b) => draw(x, a, b)); }
      const L = 1024 * Math.min(1, w / h) | 0, H = Math.round(L * h / w), m = new THREE.MeshStandardMaterial({ map:face ? faces.texture(L, H, face, (x, a, b) => draw(x, a, b)) : textureFrom(L, H, (x, a, b) => draw(x, a, b)), roughness:.5, envMapIntensity:.45, ...o });
      if (relief) { const t = textureFrom(L, H, (x, a, b) => draw(x, a, b, true)); t.colorSpace = THREE.NoColorSpace; m.bumpMap = t; m.bumpScale = 1.4; }
      return { m, u0:0, u1:1, v0:0, v1:1 };
    });
  }

  /* ---------- fards ---------- */
  function trame(x, X, Y, A, B, f, n) {   // grain de la poudre, selon son fini
    const r = alea(n + 3), dens = { '*':.20, '+':.07, '~':.05 }[f.fini] || .025, t = Math.max(1, x.canvas.width / 620), N = Math.min(9000, A * B * dens / t);
    for (let i = 0; i < N; i++) { const v = r(); x.fillStyle = f.fini === '*' ? (v < .42 ? `rgba(255,246,232,${.25 + r() * .6})` : v < .5 ? 'rgba(255,255,255,.95)' : `rgba(50,24,20,${.08 + r() * .22})`) : v < .5 ? `rgba(255,248,240,${.06 + r() * .2})` : 'rgba(60,30,24,.07)'; x.fillRect(X + r() * A, Y + r() * B, t, t); }
    if (f.fini === '~') for (let i = 0; i < 12; i++) { x.strokeStyle = i % 3 ? `rgba(255,240,236,${.35 + r() * .4})` : 'rgba(70,40,42,.4)'; x.lineWidth = A * (.014 + r() * .05); x.beginPath(); const y = Y + B * (i / 11); x.moveTo(X, y); x.bezierCurveTo(X + A * .3, y - B * (.1 + r() * .35), X + A * .6, y + B * (.1 + r() * .35), X + A, y - B * r() * .25); x.stroke(); }
  }
  const DESSUS = {   // motifs embossés dans la poudre
    rose(x, X, Y, A, B, f, n, bump) { const cx = X + A / 2, cy = Y + B / 2, R = A / 2, r = alea(n + 5); for (let k = 5; k >= 0; k--) { const q = R * (.16 + k * .165), P = 5 + (k > 2 ? 1 : 0); for (let i = 0; i < P; i++) { const a = i / P * 2 * PI + k * .8 + r() * .2, px = cx + Math.cos(a) * q * .5, py = cy + Math.sin(a) * q * .5, g = x.createRadialGradient(px, py, q * .1, px, py, q * .72); const [h, b] = bump ? ['#6a6a6a', '#e0e0e0'] : [darker(f.c, .70), eclaircir(f.c, .16)]; g.addColorStop(0, h); g.addColorStop(.86, b); g.addColorStop(1, bump ? '#404040' : darker(f.c, .58)); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, q * .70, q * .56, a + .5, 0, 7); x.fill(); } } },
    facettes(x, X, Y, A, B, f, n, bump) { const r = alea(n + 11), N = 5, p = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) p.push([X + A * (i + (i % N ? (r() - .5) * .8 : 0)) / N, Y + B * (j + (j % N ? (r() - .5) * .8 : 0)) / N]); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = p[i * (N + 1) + j], b = p[(i + 1) * (N + 1) + j], c = p[(i + 1) * (N + 1) + j + 1], d = p[i * (N + 1) + j + 1]; [[a, b, c], [a, c, d]].forEach(T => { const v = r(); x.fillStyle = bump ? `rgb(${70 + v * 150 | 0},${70 + v * 150 | 0},${70 + v * 150 | 0})` : v > .5 ? eclaircir(f.c, (v - .5) * .9) : darker(f.c, .78 + v * .4); x.beginPath(); T.forEach(q => x.lineTo(...q)); x.closePath(); x.fill(); }); } },
    lettres(x, X, Y, A, B, f, n, bump) { x.strokeStyle = bump ? '#a8a8a8' : 'rgba(255,240,225,.22)'; x.lineWidth = A * .012; for (let i = -12; i < 24; i++) { x.beginPath(); x.moveTo(X + i * A / 12, Y); x.lineTo(X + i * A / 12 + A * .5, Y + B / 2); x.lineTo(X + i * A / 12, Y + B); x.stroke(); } x.font = `700 ${B * .86}px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = bump ? '#c8c8c8' : eclaircir(f.c, .16); x.strokeStyle = bump ? '#505050' : darker(f.c, .78); x.lineWidth = A * .02; x.strokeText('jozz'[n % 4], X + A / 2, Y + B * .48); x.fillText('jozz'[n % 4], X + A / 2, Y + B * .48); }
  };
  function fard(x, tracer, [X, Y, A, B], f, n, { relief, cuit, cercle }, bump) {
    const e = x.canvas.width / 1024;
    x.save(); tracer(Math.max(1, A * .03)); x.fillStyle = bump ? '#303030' : cercle || 'rgba(0,0,0,.55)'; x.fill(); if (!bump) { x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = Math.max(.6, 2 * e); x.stroke(); }
    tracer(0); x.clip();
    const g = cuit ? x.createRadialGradient(X + A * .4, Y + B * .32, A * .04, X + A / 2, Y + B / 2, A * .54) : x.createLinearGradient(X, Y, X + A * .4, Y + B);
    if (bump) { g.addColorStop(0, '#909090'); g.addColorStop(1, '#909090'); } else if (cuit) { g.addColorStop(0, eclaircir(f.c, .5)); g.addColorStop(.45, f.c); g.addColorStop(1, darker(f.c, .56)); } else { g.addColorStop(0, eclaircir(f.c, .10)); g.addColorStop(1, darker(f.c, .93)); }
    x.fillStyle = g; x.fillRect(X, Y, A, B); if (relief && DESSUS[relief]) DESSUS[relief](x, X, Y, A, B, f, n, bump); trame(x, X, Y, A, B, f, n);
    if (!bump && !cuit) { x.strokeStyle = 'rgba(0,0,0,.30)'; x.lineWidth = Math.max(1, A * .035); tracer(0); x.stroke(); } x.restore();
  }
  function cases(s, w, d) {   // place de chaque fard, en mm depuis le coin arrière gauche
    if (s.cases) return s.cases; const [nc, nr] = s.grille, b = s.bord || 0, m = s.marge || [4, 4, 4, 4], j = s.jeu || 3, bas = s.noms ? 5 : 0, A = (w - 2 * b - m[1] - m[3] - j * (nc - 1)) / nc, B = (d - 2 * b - m[0] - m[2] - (j + bas) * (nr - 1) - bas) / nr, L = [];
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) { const q = s.forme ? Math.min(A, B) : 0; L.push([b + m[3] + c * (A + j) + (q ? (A - q) / 2 : 0), b + m[0] + r * (B + j + bas) + (q ? (B - q) / 2 : 0), q || A, q || B]); } return L;
  }
  /** Tout l'intérieur d'une palette sur un seul dessin. bump : même dessin en relief, pour l'objet tenu en main. */
  function plateau(x, W, H, s, bump, vrais) {   // vrais : clé des fards photographiés
    const [w, d] = s.taille, k = W / w, F = teintes(s.fards), fond = bump ? '#808080' : s.plateau; x.fillStyle = fond; x.fillRect(0, 0, W, H);
    if (s.plateauMetal && !bump) { const g = x.createLinearGradient(0, 0, W, H); [[0, '#f0dca4'], [.3, '#cfae64'], [.5, '#f3e2b0'], [.75, '#c9a65a'], [1, '#e8d096']].forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    if (s.bordOr && !bump) { const g = x.createLinearGradient(0, 0, W, H); [[0, '#e6cd8e'], [.4, '#c4a258'], [.6, '#ecd9a0'], [1, '#bf9c50']].forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, W, H); const b = s.bord * k; x.fillStyle = s.plateau; x.fillRect(b, b, W - 2 * b, H - 2 * b); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = k * .5; x.strokeRect(b, b, W - 2 * b, H - 2 * b); }
    if (s.rondUnique) { if (vrais) { const R = W / 2 - ((s.bord || 0) + 3) * k; x.save(); x.beginPath(); x.arc(W / 2, H / 2, R, 0, 7); x.clip(); if (bump) x.fillRect(0, 0, W, H); else faces.peindreCase(x, vrais, 0, W / 2 - R, H / 2 - R, 2 * R, 2 * R); x.restore(); } else rondUnique(x, W, H, s, F, bump); return; }
    if (s.croissants) {   // disques qui se recouvrent : il reste des croissants de chaque côté du fard central
      const R = H * .40, L = [[-3, 0], [-2, 1], [-1, 2], [3, 6], [2, 5], [1, 4], [0, 3]];
      L.forEach(([i, n]) => { const cx = W / 2 + i * W * .108, q = R * (i ? .98 : .86); fard(x, m => { x.beginPath(); x.arc(cx, H / 2, q + m, 0, 7); }, [cx - q, H / 2 - q, q * 2, q * 2], F[n], n, { cercle:bump ? 0 : darker(s.plateau, .82) }, bump); }); return;
    }
    cases(s, w, d).forEach((c, i) => {
      const [X, Y, A, B] = c.map(v => v * k), rond = !!s.forme;
      if (vrais) vraiFard(x, vrais, i, [X, Y, A, B], rond, bump ? 0 : s.cercle, k, bump);
      else fard(x, m => { x.beginPath(); if (rond) x.arc(X + A / 2, Y + B / 2, A / 2 + m, 0, 7); else x.roundRect(X - m, Y - m, A + 2 * m, B + 2 * m, Math.max(1, k * .8)); }, [X, Y, A, B], F[i % F.length], i, { relief:s.relief, cuit:s.forme === 'cuit', cercle:s.cercle }, bump);
      if (s.noms && !bump) { x.fillStyle = s.encreNoms; x.font = `600 ${k * 2.9}px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.noms[i], X + A / 2, Y + B + k * 3.4, A * 1.25); }
    });
  }
  function vraiFard(x, cle, i, [X, Y, A, B], rond, cercle, k, bump) {   // la photo du fard, dans un godet légèrement creusé
    const tracer = m => { x.beginPath(); if (rond) x.arc(X + A / 2, Y + B / 2, A / 2 + m, 0, 7); else x.roundRect(X - m, Y - m, A + 2 * m, B + 2 * m, Math.max(1, k * .8)); };
    x.save(); tracer(Math.max(1, A * .03)); x.fillStyle = bump ? '#303030' : cercle || 'rgba(0,0,0,.55)'; x.fill(); tracer(0); x.clip();
    if (bump) { x.fillStyle = '#909090'; x.fillRect(X, Y, A, B); } else faces.peindreCase(x, cle, i, X, Y, A, B); x.restore();
  }
  function rondUnique(x, W, H, s, F, bump) {   // poudriers : un seul grand fard, sculpté
    const R = W / 2 - ((s.bord || 0) + 3) * W / s.taille[0], cx = W / 2, cy = H / 2, type = s.rondUnique, ton = i => bump ? ['#808080', '#b0b0b0', '#989898', '#707070', '#a4a4a4'][i % 5] : F[i % F.length].c;
    fard(x, m => { x.beginPath(); x.arc(cx, cy, R + m, 0, 7); }, [cx - R, cy - R, R * 2, R * 2], F[0], 1, { cercle:bump ? 0 : darker(s.plateau, .72) }, bump); x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip();
    if (type === 'duo') { x.translate(cx, cy); x.rotate(-.85); x.fillStyle = ton(1); x.fillRect(-R, 0, 2 * R, R); x.strokeStyle = bump ? '#404040' : darker(F[1].c, .8); x.lineWidth = R * .012; x.beginPath(); x.moveTo(-R, 0); x.lineTo(R, 0); x.stroke(); }
    if (type === 'rayons') { const y = cy + R * .72, L = R * 2.1; for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? ton(1) : bump ? '#c8c8c8' : eclaircir(F[0].c, .15); x.beginPath(); x.moveTo(cx, y); x.arc(cx, y, L, i / 26 * 2 * PI, (i + 1) / 26 * 2 * PI); x.fill(); } trame(x, cx - R, cy - R, 2 * R, 2 * R, F[0], 2); }
    if (type === 'soleil') { x.strokeStyle = bump ? '#d0d0d0' : eclaircir(F[0].c, .22); x.lineCap = 'round'; const N = 28; for (let i = 0; i < N; i++) { x.save(); x.translate(cx, cy); x.rotate(i / N * 2 * PI); x.lineWidth = R * .035; x.beginPath(); x.moveTo(0, -R * .60); x.bezierCurveTo(R * .10, -R * .70, -R * .10, -R * .78, R * .02, -R * .90); x.stroke(); x.restore(); }
      x.fillStyle = ton(1); x.beginPath(); x.arc(cx, cy, R * .52, 0, 7); x.fill(); x.fillStyle = bump ? '#d0d0d0' : eclaircir(F[1].c, .16); [[.50, .40, 34], [.36, .27, 26]].forEach(([a, b, n]) => { for (let i = 0; i < n; i++) { x.save(); x.translate(cx, cy); x.rotate(i / n * 2 * PI); x.beginPath(); x.moveTo(-R * .02, -R * b); x.lineTo(R * .02, -R * b); x.lineTo(0, -R * a); x.fill(); x.restore(); } }); }
    if (type === 'mosaique') { const P = [0, 1, 0, 2, 3, 4, 0, 1, 2, 3], q = R * .42, disque = (X, Y, c) => { x.fillStyle = c; x.beginPath(); x.arc(X, Y, q, 0, 7); x.fill(); x.strokeStyle = bump ? '#505050' : 'rgba(110,60,40,.35)'; x.lineWidth = R * .012; x.stroke(); }; P.forEach((t, i) => { const a = i / 10 * 2 * PI; disque(cx + Math.cos(a) * R * .74, cy + Math.sin(a) * R * .74, ton(t)); }); [0, 1, 2, 3, 4].forEach(i => { const a = i / 5 * 2 * PI + .3; disque(cx + Math.cos(a) * R * .34, cy + Math.sin(a) * R * .34, ton(i + 1)); }); disque(cx, cy, bump ? '#b8b8b8' : '#ecccb8'); }
    x.restore();
  }

  /* ---------- décor du couvercle ---------- */
  const etoile = (x, X, Y, r, n = 4) => { for (let i = 0; i < n; i++) { x.save(); x.translate(X, Y); x.rotate(i * PI / n); x.beginPath(); x.moveTo(0, -r); x.lineTo(r * .09, 0); x.lineTo(0, r); x.lineTo(-r * .09, 0); x.fill(); x.restore(); } };
  const petale = (x, l, e) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(e, -l * .3, e, -l * .8, 0, -l); x.bezierCurveTo(-e, -l * .8, -e, -l * .3, 0, 0); x.fill(); };
  const MOTIFS = {
    vide() {},
    metal(x, W, H, q) { x.fillStyle = METAUX.or; x.fillRect(0, 0, W, H); if (q.eclats) { x.strokeStyle = q.encre; x.lineWidth = H * .006; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; if (Math.abs(Math.cos(a)) < .2) continue; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * W * .33, H * .52 + Math.sin(a) * H * .34); x.lineTo(W / 2 + Math.cos(a) * W * .41, H * .52 + Math.sin(a) * H * .43); x.stroke(); } } },
    galets(x, W, H, q) { x.fillStyle = q.fond; x.fillRect(0, 0, W, H); [[.5, .48, .42, .40, 0], [.04, .10, .16, .42, 1], [.97, .30, .12, .55, 2], [.12, .95, .20, .24, 0], [.86, 1.0, .22, .22, 1]].forEach(([a, b, l, h, c]) => { x.fillStyle = q.tons[c]; x.beginPath(); x.ellipse(a * W, b * H, l * W, h * H, .25, 0, 7); x.fill(); }); x.strokeStyle = '#dcb878'; x.lineWidth = H * .008; [[0, .7, .3, 1], [.72, 0, 1, .55], [.6, 1, 1, .7]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a * W, b * H); x.quadraticCurveTo((a + c) / 2 * W + H * .1, (b + d) / 2 * H - H * .1, c * W, d * H); x.stroke(); }); },
    rayons(x, W, H, q) { x.fillStyle = q.fond; x.fillRect(0, 0, W, H); x.strokeStyle = q.tons[0]; x.lineWidth = H * .007; for (let i = 0; i < 44; i++) { const a = i / 44 * 2 * PI; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * H * .34, H * .44 + Math.sin(a) * H * .34); x.lineTo(W / 2 + Math.cos(a) * W, H * .44 + Math.sin(a) * W); x.stroke(); } x.fillStyle = q.tons[1]; x.beginPath(); x.ellipse(W / 2, H * .44, H * .42, H * .29, 0, 0, 7); x.fill(); },
    enveloppe(x, W, H, q) { x.fillStyle = q.fond; x.fillRect(0, 0, W, H); x.strokeStyle = '#d9c3b0'; x.lineWidth = H * .005; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI; x.beginPath(); x.moveTo(W / 2, H * .55); x.lineTo(W / 2 + Math.cos(a) * W, H * .55 + Math.sin(a) * W); x.stroke(); } x.fillStyle = q.tons[0]; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, H * .14); x.lineTo(W * .5, H * .48); x.lineTo(0, H * .14); x.fill(); x.fillStyle = q.fond; x.beginPath(); x.ellipse(W / 2, H * .74, H * .30, H * .17, 0, 0, 7); x.fill(); },
    chalet(x, W, H, q) { x.fillStyle = q.fond; x.fillRect(0, 0, W, H); x.strokeStyle = x.fillStyle = q.encre; x.lineWidth = H * .012; const y = H * .94; x.beginPath(); x.moveTo(W * .10, H * .44); x.lineTo(W * .5, H * .08); x.lineTo(W * .90, H * .44); x.stroke(); x.beginPath(); x.moveTo(W * .15, H * .46); x.lineTo(W * .5, H * .15); x.lineTo(W * .85, H * .46); x.stroke(); x.strokeRect(W * .19, H * .44, W * .62, y - H * .44); x.lineWidth = H * .004; for (let i = 0; i < 18; i++) { const Y = H * .46 + i * (y - H * .46) / 18; x.beginPath(); x.moveTo(W * .19, Y); x.lineTo(W * .81, Y); x.stroke(); } for (let i = 0; i < 26; i++) { const X = W * .15 + i * W * .70 / 25; x.fillRect(X, H * .88, W * .008, H * .06); } const r = alea(5); for (let i = 0; i < 46; i++) { const X = r() * W, Y = r() * H * .9; if (X > W * .14 && X < W * .86 && Y > Math.abs(X / W - .5) * H * .9 - H * .02) continue; etoile(x, X, Y, H * (.012 + r() * .03)); } },
    magnolia(x, W, H, q) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f8d4c8'); g.addColorStop(.5, q.fond); g.addColorStop(1, '#f9ddd2'); x.fillStyle = g; x.fillRect(0, 0, W, H); const r = alea(9); [[.07, .24, .3], [.14, .55, -.4], [.93, .22, 2.6], [.86, .70, 3.4], [.72, .92, .2], [.24, .93, .9]].forEach(([a, b, t]) => { x.strokeStyle = '#b08a4c'; x.lineWidth = H * .012; x.beginPath(); x.moveTo(a * W, b * H); x.lineTo(a * W + (a < .5 ? -1 : 1) * H * .22, b * H + H * .24); x.stroke(); for (let i = 0; i < 6; i++) { x.save(); x.translate(a * W, b * H); x.rotate(t + (i - 2.5) * .62); x.fillStyle = i % 2 ? '#fdf0ec' : '#f39cab'; petale(x, H * (.20 + (i % 3) * .03), H * .07); x.restore(); } }); x.fillStyle = '#c9a24e'; for (let i = 0; i < 60; i++) x.fillRect(r() * W, r() * H, H * .012, H * .012); },
    lignes(x, W, H, q) { x.fillStyle = METAUX.cuivre; x.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(90,44,24,${.10 + (i % 3) * .07})`; x.fillRect(0, i * H / 14, W, H / 34); } x.fillStyle = 'rgba(120,64,40,.30)'; x.fillRect(W * .28, H * .08, W * .44, H * .72); },
    eclipse(x, W, H, q) { x.fillStyle = q.fond; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(246,221,207,.55)'; x.lineWidth = H * .012; [-3, -2, -1, 1, 2, 3].forEach(i => { x.beginPath(); x.arc(W / 2 + i * W * .108, H / 2, H * .38, i < 0 ? PI * .6 : -PI * .4, i < 0 ? PI * 1.4 : PI * .4); x.stroke(); }); },
    poudre(x, W, H, q) { x.fillStyle = q.fond; x.fillRect(0, 0, W, H); const r = alea(21), n = Math.max(1, W / 420); for (let i = 0; i < W * H / 70 / n; i++) { const t = Math.pow(r(), 2.4) * .62, Y = q.haut ? t : 1 - t; x.fillStyle = r() < .3 ? '#fbe9b8' : '#d8a850'; x.globalAlpha = .5 + r() * .5; x.fillRect(r() * W, Y * H, n * (1 + r()), n * (1 + r())); } x.globalAlpha = 1; },
    lettre(x, W, H, q) { MOTIFS.poudre(x, W, H, q); x.fillStyle = darker(q.fond, .9); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, H * .42); x.lineTo(W * .56, H * .62); x.quadraticCurveTo(W * .5, H * .65, W * .44, H * .62); x.lineTo(0, H * .42); x.fill(); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = H * .008; x.stroke(); },
    feuilles(x, W, H, q) { x.fillStyle = q.fond; x.fillRect(0, 0, W, H); const r = alea(31); x.strokeStyle = x.fillStyle = q.encre; for (let i = 0; i < 22; i++) { const X = ((i * .381966) % 1) * W, Y = (.05 + (i % 6) * .18) * H; if (Math.abs(X / W - .5) < .36 && Math.abs(Y / H - .44) < .28) continue; x.save(); x.translate(X, Y); x.rotate((r() - .5) * 1.2); const l = H * (.07 + r() * .05); x.lineWidth = H * .006; x.beginPath(); x.moveTo(0, l); x.lineTo(0, -l); for (let k = -3; k < 4; k++) { const e = l * .5 * (1 - Math.abs(k) / 5); x.moveTo(0, k * l / 4); x.lineTo(e, k * l / 4 - e * .7); x.moveTo(0, k * l / 4); x.lineTo(-e, k * l / 4 - e * .7); } x.stroke(); x.restore(); } x.fillStyle = '#fff4e8'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(r() * W, r() * H, H * .006, 0, 7); x.fill(); } },
    etincelles(x, W, H, q) { x.fillStyle = q.encre; const r = alea(41); for (let i = 0; i < 24; i++) etoile(x, r() * W, (r() < .5 ? r() * .24 : .64 + r() * .3) * H, H * (.02 + r() * .035), 2); },
    soleil(x, W, H, q) { x.fillStyle = q.fond; x.fillRect(0, 0, W, H); x.strokeStyle = q.fin ? '#f0cfa0' : darker(q.fond, .84); x.lineCap = 'round'; const N = q.fin ? 90 : 36; for (let i = 0; i < N; i++) { x.save(); x.translate(W / 2, H / 2); x.rotate(i / N * 2 * PI); x.lineWidth = W * (q.fin ? .004 : .008); x.beginPath(); if (q.fin) { x.moveTo(0, -H * .27); x.lineTo(0, -H * (.36 + (i * 7 % 5) * .024)); } else { x.moveTo(0, -H * .34); x.bezierCurveTo(W * .03, -H * .38, -W * .03, -H * .42, W * .01, -H * .47); } x.stroke(); x.restore(); } },
    estiva(x, W, H) { x.fillStyle = '#fff6ee'; x.fillRect(0, 0, W, H); const C = ['#f0509c', '#f7a823', '#2c5cc0', '#f26a30', '#f49ac4', '#f7c04a'], r = alea(51); for (let i = 0; i < 34; i++) { x.save(); x.translate((i % 6 + r() * .8) / 5.6 * W, (Math.floor(i / 6) + r() * .8) / 5.6 * H); x.rotate(r() * 6.3); x.fillStyle = C[i % 6]; const l = H * (.13 + r() * .08); if (i % 4 === 0) for (let k = 0; k < 5; k++) { x.rotate(1.257); petale(x, l * .8, l * .3); } else petale(x, l, l * .45); x.restore(); } }
  };
  function decor(x, W, H, q) {
    MOTIFS[q.motif](x, W, H, q); const U = Math.min(W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const ecrire = halo => q.lignes.forEach(([t, p, taille, y, c]) => { const [g, f] = POLICES[p]; x.font = `${g} ${taille * U}px ${f}`; if (halo) { x.strokeStyle = halo; x.lineWidth = taille * U * .34; x.strokeText(t, W / 2, y * H, W * .88); } else { x.fillStyle = c || q.encre; x.fillText(t, W / 2, y * H, W * .88); } });
    if (q.halo) ecrire(q.halo); ecrire();
  }

  /* ---------- palettes et poudriers ---------- */
  function palette(g, p, fin) {
    const s = D.palettes[p.ref]; if (!s) return false;
    const [w, d, ep] = s.taille.map(v => v * MM), r = s.rayon * MM, corps = matiere(s.boitier), el = Math.max(.0045, ep * .42), clair = s.couvercle === 'clair', dl = .0012, W = w + dl * 2, Dp = d + dl, rl = r > .01 ? r + dl : r;
    mesh(dalle(w, d, ep, r, fin), corps, 0, 0, 0, g);
    const poser = (o, gm, m, x, y, z, q) => mesh(uvPart(gm, o), m || o.m, x, y, z, q);
    const vrais = faces.infos(p.ref + '-fards') && p.ref + '-fards', T = impression('pl' + p.ref, w, d, fin, (x, a, b, bump) => plateau(x, a, b, s, bump, vrais), vrais ? { color:'#f0f0f0', envMapIntensity:.22, roughness:.62 } : FARDS, true, vrais), marge = Math.min(.0016, r * .5 + .0008), pose = poser(recadrer(T, w, d, marge), feuille(w - marge * 2, d - marge * 2, Math.max(0, r - marge), fin), null, 0, ep + .0002, 0, g);
    if (fin && s.forme === 'cuit') domes(g, s, w, d, ep, T);
    if (s.languette) mesh(geo('box', +(w * .34).toFixed(4), +(ep * .5).toFixed(4), .0016), corps, 0, ep * .45, d / 2 + .0004, g);
    if (s.rabat) { const f = une('rabat' + w, () => { const q = new THREE.Shape(); q.moveTo(-w / 2, 0); q.lineTo(w / 2, 0); q.lineTo(w * .47, -d * .16); q.lineTo(w * .05, -d * .36); q.quadraticCurveTo(0, -d * .38, -w * .05, -d * .36); q.lineTo(-w * .47, -d * .16); return plat(new THREE.ExtrudeGeometry(q, { depth:.0016, bevelEnabled:false })); }); mesh(f, corps, 0, .0002, d / 2, g); }
    // couvercle : à plat, il recouvre le plateau ; il tourne autour de l'arête arrière
    const h = G(), dos = matiere(s.couvercle); h.position.set(0, ep + .0006, -d / 2); g.add(h); const c = G(); c.position.set(0, 0, d / 2); h.add(c); const bf = s.fenetre && s.fenetre * MM;
    mesh(dalle(W, Dp, el, rl, fin, bf || (clair ? .003 : 0)), dos, 0, 0, 0, c); if (clair || bf) mesh(feuille(W - .005, Dp - .005, Math.max(0, rl - .003), fin), fresnelMat('#ffffff', .10, .5, { side:THREE.DoubleSide }), 0, el * .8, 0, c);
    if (fin) { const metal = estMetal(s.couvercle) && ['metal', 'lignes'].includes(s.decor.motif), ajoure = clair || !!bf, e = .0012, A = W - e * 2, B = Dp - e * 2, R = Math.max(0, rl - e), dess = (x, a, b) => decor(x, a, b, s.decor);
      const m = !ajoure && faces.matiere(p.ref, true, { roughness:.4 }) || (ajoure ? inkMat('maq' + p.ref, 768, Math.round(768 * B / A), dess) : impression('dc' + p.ref, A, B, true, dess, metal ? { metalness:.86, roughness:.26, envMapIntensity:1 } : { roughness:.36 }).m); mesh(feuille(A, B, R, true), m, 0, el + .0002, 0, c); }
    // intérieur du couvercle : cadre et miroir, ou seconde rangée de fards
    if (!clair && !bf) {
      const dedans = q => { const o = G(); o.rotation.x = PI; o.position.y = -.0002; c.add(o); o.add(q); return q; };   // face tournée vers le plateau
      if (s.dedans) { const S = { ...s, ...s.dedans, noms:null }, o = impression('dd' + p.ref, w, d, fin, (x, a, b, bump) => { plateau(x, a, b, S, bump); const k = a / s.taille[0], [l, t, R, B] = S.miroir; if (!bump) { x.fillStyle = '#e4eaec'; x.fillRect(l * k, t * k, a - (l + R) * k, b - (t + B) * k); } }, FARDS, true); dedans(new THREE.Mesh(uvPart(feuille(w - .003, d - .003, 0, fin), o), o.m)); }
      else {
        const M = Array.isArray(s.miroir) ? s.miroir : [s.miroir, s.miroir, s.miroir, s.miroir], [ml, mt, mr, mb] = M.map(v => v * MM), lw = W - ml - mr, ld = Dp - mt - mb, rr = r > .02 ? r - ml : .001;
        if (s.interieur) dedans(mesh(feuille(W - .003, Dp - .003, 0, false), mat(s.interieur, { roughness:.6 }), 0, 0, 0)); if (s.cadreMiroir) dedans(mesh(feuille(lw + .003, ld + .003, rr, fin), mat(s.cadreMiroir, { roughness:.45 }), 0, .0002, (mt - mb) / 2));
        const glace = fin && T.m.map ? miroir(feuille(lw, ld, rr, fin), pose, w, d, T.m.map) : mesh(feuille(lw, ld, rr, fin), mat('#dfe6ea', { metalness:1, roughness:.05 }), 0, 0, 0); glace.position.set((ml - mr) / 2, .0004, (mt - mb) / 2); dedans(glace);
      }
    }
    h.rotation.x = OUVERT; if (fin) { const y = h.position.y; [-1, 1].forEach(k => { const o = mesh(geo('cyl', .0014, .0014, +(w * .12).toFixed(4), 10), dos, k * w * (r > .01 ? .10 : .3), ep + .0002, -d / 2 - .0008, g); o.rotation.z = PI / 2; }); g.userData.parts = { type:'compact', obj:h, tourner:k => { h.rotation.x = OUVERT * (1 - k); h.position.y = y; } }; }
    return true;
  }
  const recadrer = (o, w, d, e) => { const a = (o.u1 - o.u0) * e / w, b = (o.v1 - o.v0) * e / d; return { m:o.m, u0:o.u0 + a, u1:o.u1 - a, v0:o.v0 + b, v1:o.v1 - b }; };
  function domes(g, s, w, d, y, T) {   // fards cuits : bombés, avec le même dessin
    cases(s, ...s.taille).forEach(c => { const [X, Y, A] = c.map(v => v * MM), q = new THREE.SphereGeometry(A / 2, 26, 6, 0, PI * 2, 0, PI / 2), P = q.attributes.position, U = q.attributes.uv, cx = X + A / 2 - w / 2, cz = Y + A / 2 - d / 2; q.scale(1, .34, 1); for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + cx) / w + .5, .5 - (P.getZ(i) + cz) / d); q.computeVertexNormals(); q.type = 'BufferGeometry'; mesh(q, T.m, cx, y + .0002, cz, g); });
  }

  /* ---------- mascaras, gloss, crayons ---------- */
  const cyl = (r, r2, h, m, y, q, S) => mesh(geo('cyl', +(r2).toFixed(5), +(r).toFixed(5), +(h).toFixed(5), S), m, 0, y + h / 2, 0, q);
  const enrouler = (g, o, r, y, h, S, demi) => mesh(uvPart(new THREE.CylinderGeometry(r, r, h, S, 1, true, -demi, demi * 2), o), o.m, 0, y + h / 2, 0, g);
  function textes(x, W, H, L, encre, corps, demi) {   // le nom monte le long du produit ; W couvre 2 × demi radians
    const u = W / (demi * 2) * 1.5; x.save(); x.translate(W / 2, H); x.rotate(-PI / 2); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = encre;
    L.forEach(([t, p, k, col, dec]) => { const [g, f] = POLICES[p]; x.font = `${g} ${u * .62 * k}px ${f}`; const l = x.measureText(t).width, max = H * Math.min(corps, .90), y = (col ? .42 : -.24) * u; x.save(); x.translate(H * .05 + (dec > 0 ? 0 : dec < 0 ? H * .40 : 0), y); const m = dec ? max * .52 : max; if (l > m) x.scale(m / l, 1); x.fillText(t, 0, 0); x.restore(); }); x.restore();
  }
  const HABIT = {   // décor des capuchons
    traits(x, W, H, c) { const r = alea(3); for (let i = 0; i < 26; i++) { x.fillStyle = c; x.globalAlpha = .35 + r() * .65; x.fillRect(0, H * (i + r() * .6) / 26, W, H * (.004 + r() * .012)); } x.globalAlpha = 1; },
    coup(x, W, H, c, t) { const r = alea(7); x.strokeStyle = t; for (let i = 0; i < 40; i++) { x.lineWidth = H * (.006 + r() * .018); const y = H * (.22 + r() * .5), a = W * (.12 + r() * .1); x.beginPath(); x.moveTo(a, y); x.bezierCurveTo(W * .4, y - H * .14, W * .6, y + H * .16, W * (.8 + r() * .1), y + H * .04); x.stroke(); } },
    ondes(x, W, H, c) { x.strokeStyle = c; x.lineWidth = W * .006; [[.35, .75], [.75, .15]].forEach(([a, b]) => { for (let i = 1; i < 8; i++) { x.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40 * 2 * PI, q = i * W * .045 * (1 + .22 * Math.sin(3 * t + i * .3)); x.lineTo(a * W + Math.cos(t) * q, b * H + Math.sin(t) * q * 1.3); } x.stroke(); } }); },
    losanges(x, W, H, c) { x.strokeStyle = x.fillStyle = c; x.lineWidth = W * .005; const n = 8, l = W / n; for (let i = -6; i < n + 6; i++) [1, -1].forEach(s => { x.beginPath(); x.moveTo(i * l, 0); x.lineTo(i * l + s * H * .55, H); x.stroke(); }); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) etoile(x, i * l, (j + .5) * H / 3, l * .22); }
  };
  function brosse(q, y, [c, forme], tige, S) {   // applicateur, sous le capuchon
    const n = 13, L = .024, m = mat(c, { roughness:.8 }), t = mat(tige || '#17161a', { roughness:.35 }); cyl(.0013, .0013, y - L, t, -(y - L), q, 10);
    for (let i = 0; i < n; i++) { const u = i / (n - 1), r = forme === 'conique' ? .0020 + .0014 * u : .0036 - .0014 * Math.pow(Math.abs(u - .45) * 2, 2), o = mesh(geo('cyl', +(r * .75).toFixed(5), +r.toFixed(5), .0013, 14), m, forme === 'courbe' ? Math.sin(u * PI) * .0022 : 0, -(y - L) - u * L, 0, q); if (forme === 'courbe') o.rotation.z = (.5 - u) * .5; }
    cyl(.0009, .0009, L, m, -y, q, 8);
  }
  function tube(g, p, fin) {
    const s = D.tubes[p.ref]; if (!s) return false; const S = fin ? 44 : 14, h = s.h * MM, r = s.r * MM, hc = h * s.capuchon, hb = h - hc, demi = fin ? PI : 1.35, noir = mat(s.corps, { roughness:.22, envMapIntensity:.9 }), W = r * 2 * demi;
    if (s.verre) { cyl(r * .72, r * .72, hb - .010, mat(s.corps, { roughness:.35, metalness:.35 }), .005, g, S); cyl(r, r, hb - .0006, fresnelMat('#ffffff', .10, .55), 0, g, S); } else cyl(r - .0002, r - .0002, hb - .0006, noir, 0, g, S);
    const vrai = !s.verre && faces.infos(p.ref) && p.ref, vraiCap = faces.infos(p.ref + '-cap') && p.ref + '-cap', demiTour = a => a * PI / (demi * 2);
    const dessin = (x, a, b) => { if (vrai) { faces.enrouler(x, a, b, vrai, demiTour(a), 'uni'); return; } if (!s.verre) { x.fillStyle = s.corps; x.fillRect(0, 0, a, b); } if (s.bague) { x.fillStyle = s.bague; x.fillRect(0, b * (s.couvre ? .14 : 0), a, b * (s.couvre ? .05 : .09)); } const u = a / (demi * 2) * 1.15; x.fillStyle = s.encre; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${u * .72}px ${SERIF}`; x.fillText('jozz', a / 2, b * (s.bague ? .27 : .12)); x.font = `600 ${u * .20}px ${SANS}`; x.fillText('BEAUTY', a / 2, b * (s.bague ? .27 : .12) + u * .5); textes(x, a, b, s.lignes, s.encre, .72, demi); };
    if (s.verre) { if (fin) { mesh(paillettes(r * .74, hb - .011, p.ref), mat('#ffffff', { roughness:.3, metalness:.6 }), 0, .0055, 0, g); mesh(geo('cyl', r + .0002, r + .0002, +hb.toFixed(5), S, 1, true, -demi, demi * 2), inkMat('mt' + p.ref, 512, Math.round(512 * hb / W), dessin), 0, hb / 2, 0, g); } }
    else enrouler(g, impression('tb' + p.ref, W, hb, fin, dessin, { roughness:.24, envMapIntensity:vrai ? .5 : .9 }, false, vrai), r, 0, hb - .0006, S, demi);
    const c = G(); c.position.y = hb; g.add(c); if (s.couvre) { cyl(r + .0003, r + .0003, hc, matiere(s.couvre), 0, c, S); } else { cyl(r - .0002, r - .0002, hc, noir, 0, c, S); enrouler(c, impression('tc' + p.ref, W, hc, fin, (x, a, b) => { if (vraiCap) { faces.enrouler(x, a, b, vraiCap, demiTour(a), 'plis'); return; } x.fillStyle = s.corps; x.fillRect(0, 0, a, b); HABIT[s.motif](x, a, b, s.encre, s.ton); }, { roughness:.24, envMapIntensity:vraiCap ? .5 : .9 }, false, vraiCap), r, 0, hc, S, demi); }
    if (fin) { cyl(r * .62, r * .62, .006, noir, hb - .001, g, 24); brosse(c, hb * .86, s.brosse, s.tige, S); g.userData.parts = { type:'cap', obj:c, lift:hb * .95, aside:.035, twist:true }; }
    return true;
  }
  const paillettes = (r, h, k) => une('pai' + r + h, () => { const q = alea(+k), N = 260, P = []; for (let i = 0; i < N; i++) { const a = q() * 2 * PI, y = q() * h, e = .00035 + q() * .0004, t = [Math.cos(a), Math.sin(a)]; [[-1, -1], [1, -1], [0, 1]].forEach(([u, v]) => P.push(t[0] * r - t[1] * u * e, y + v * e, t[1] * r + t[0] * u * e)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g; });
  function gloss(g, p, fin) {   // flacon carré en verre épais, capuchon doré
    const s = D.gloss[p.ref]; if (!s) return false; const l = s.l * MM, h = s.h * MM, hc = h * s.capuchon, hb = h - hc, or = fin ? dore() : matiere('or'), bloc = (a, b, m, y, q, r = .0012) => mesh(fin ? bomber([a, b, r, m === or], dalle(a, a, b, r, fin), m === or ? 1.5 : .5) : dalle(a, a, b, r, fin), m, 0, y, 0, q);
    const jus = mat(s.couleur, { roughness:.3, metalness:s.paillettes ? .25 : 0 }); mesh(geo('cyl', +(l * .41).toFixed(5), +(l * .37).toFixed(5), +(hb * .88).toFixed(5), fin ? 32 : 10), jus, 0, hb * .55, 0, g); bloc(l, hb - .0005, fresnelMat('#ffffff', .07, .5), 0, g);
    if (fin && s.paillettes) mesh(paillettes(l * .405, hb * .84, p.ref), mat('#ffe9cf', { metalness:.7, roughness:.3 }), 0, hb * .13, 0, g);
    const c = G(); c.position.y = hb; g.add(c); let y = 0; if (s.bague) { bloc(l * .98, hc * .16, or, 0, c); y = hc * .17; } bloc(l, hc - y, or, y, c);
    if (fin) { const H = Math.round(256 * hb / l), m = inkMat('mg' + p.ref, 256, H, (x, a, b) => { if (s.montant) { x.fillStyle = s.encre; x.textAlign = 'left'; x.textBaseline = 'middle'; x.translate(0, b); x.rotate(-PI / 2); s.montant.forEach(([t, q, k, X, de, long]) => { const [gr, f] = POLICES[q]; x.font = `${gr} ${a * k}px ${f}`; x.save(); x.translate(b * de, a * X); x.scale(b * long / x.measureText(t).width, 1); x.fillText(t, 0, 0); x.restore(); }); return; } if (!s.debout) { textes(x, a, b, s.lignes, s.encre, .86, .62); return; } x.fillStyle = s.encre; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${a * .40}px ${SERIF}`; x.fillText('jozz', a / 2, b * .22, a * .9); x.font = `600 ${a * .09}px ${SANS}`; x.fillText('BEAUTY', a / 2, b * .32); s.lignes.forEach(([t, q, k, v]) => { const [gr, f] = POLICES[q]; x.font = `${gr} ${a * k}px ${f}`; x.fillText(t, a / 2, b * (1 - v), a * .92); }); }); mesh(geo('plane', l, +hb.toFixed(5)), m, 0, hb / 2, l / 2 + .0002, g);
      const blanc = mat('#fbfaf8', { roughness:.35 }); cyl(.0016, .0016, hb * .62, blanc, -hb * .62, c, 12); const e = mesh(geo('sph', 1, 16, 12), mat(s.couleur, { roughness:.7 }), 0, -hb * .70, 0, c); e.scale.set(.0026, hb * .13, .0020); g.userData.parts = { type:'cap', obj:c, lift:hb * .9, aside:.035, twist:false }; }
    return true;
  }
  function crayon(g, p, fin) {
    const s = D.crayons[p.ref]; if (!s) return false; const S = fin ? 28 : 10, demi = fin ? PI : 1.35; let y = 0; const ton = c => matiere(c === 'teinte' ? s.teinte : c);
    const empiler = L => L.forEach(([k, a, b, h, c]) => { a *= MM; b *= MM; h *= MM;
      if (k === 'brosse') { const m = mat(c, { roughness:.85 }); cyl(.0008, .0008, h, m, y, g, 6); const n = fin ? 11 : 4; for (let i = 0; i < n; i++) { const o = mesh(geo('cyl', +(a * .7).toFixed(5), +a.toFixed(5), +(h / n * .55).toFixed(5), 10), m, 0, y + (i + .5) * h / n, 0, g); o.rotation.z = (i % 2 - .5) * .35; } }
      else { cyl(a, b, h, ton(c), y, g, S); if (k === 'texte') enrouler(g, impression('cr' + p.ref, a * 2 * demi, h, fin, (x, W, H) => { if (faces.infos(p.ref)) { faces.enrouler(x, W, H, p.ref, W * PI / (demi * 2), 'uni'); return; } x.fillStyle = c; x.fillRect(0, 0, W, H); const u = W / (demi * 2); x.save(); x.translate(W / 2, H * .96); x.rotate(-PI / 2); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = s.encre; x.font = `800 ${u * .9}px ${SERIF}`; x.fillText('jozz', 0, 0); x.font = `${s.script ? 'italic 500' : 600} ${u * (s.script ? 1.0 : .62)}px ${s.script ? SCRIPT : SANS}`; x.fillText(s.texte, H * .26, 0, H * .62); x.restore(); }, { roughness:.32 }, false, faces.infos(p.ref) && p.ref), a + .0001, y, h, S, demi); }
      y += h; });
    empiler(s.corps); if (s.capuchon) { const y0 = y; if (fin && s.pointe) empiler(s.pointe); const [r, h, c] = s.capuchon, q = G(); q.position.y = y0 + .0004; g.add(q); cyl(r * MM, r * MM * .97, h * MM, matiere(c), 0, q, S); if (fin) g.userData.parts = { type:'cap', obj:q, lift:h * MM, aside:.03, twist:false }; }
    return true;
  }

  const FORMES = { palette, poudrier:palette, mascara:tube, gloss, crayon };
  return {
    /** Construit le produit s'il est décrit dans maquillage.json. Renvoie false sinon : l'appelant garde sa forme générique. */
    construire(g, p, fin) { const f = p.ref && FORMES[p.forme]; return !!f && f(g, p, fin); },
    /** Vraies teintes d'un produit, pour les échantillons posés à côté. */
    teintes(p) { const s = D.palettes[p.ref]; return s ? teintes(s.fards).map(t => t.c) : null; }
  };
}
