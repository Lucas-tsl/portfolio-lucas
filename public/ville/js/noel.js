// Noël sur la place : grand sapin de 12 m, traîneau du Père Noël dans le ciel, guirlandes qui dansent avec la musique, boîte à lumières.
// Tout est dans le groupe de Noël du jeu, qui se cache hors saison.
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';

export const SAPIN = new THREE.Vector3(-14, 0, 14);
const H = 12, R = 3.25;                                  // hauteur, rayon au pied
const NOTES = 5;                                         // notes de musique visibles en même temps dans les guirlandes
let sd = 2412; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const rayon = (y) => R * Math.pow(Math.max(0, 1 - (y - 1) / (H - 1.05)), .92);

/* ---------- Guirlandes : une lumière qui respire, ou qui suit la musique pendant le spectacle ---------- */
export const eclat = { uT:{ value:0 }, uShow:{ value:0 }, uCalme:{ value:0 }, uNotes:{ value:Array.from({ length:NOTES }, () => new THREE.Vector3(99, 0, 0)) } };   // note : âge, hauteur 0 à 1, force
const ECLAT = /* glsl */`
uniform float uT, uShow, uCalme; uniform vec3 uNotes[${NOTES}];
float amEclat(vec3 p) {
  float a = fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 4375.5), doux = .72 + .5 * sin(uT * (1.1 + a * 2.2) + a * 40.) * (1. - uCalme), d = distance(p, vec3(-14., 6., 14.)), s = .10;
  for (int i = 0; i < ${NOTES}; i++) { vec3 q = uNotes[i]; float onde = exp(-pow((d - q.x * 24.) * .28, 2.)), groupe = step(abs(fract(a * 7. - q.y) - .5), .22) * exp(-q.x * 3.2); s += (onde * 1.7 + groupe * 2.3) * q.z * exp(-q.x * .9); }
  return mix(max(.18, doux), s, uShow);
}`;
export function brancherGuirlande(m) {
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, eclat); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + ECLAT).replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb *= amEclat((modelMatrix * instanceMatrix[3]).xyz);\n#endif'); };
  m.customProgramCacheKey = () => 'guirlande'; return m;
}

function texAiguilles() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.lineCap = 'round';
  x.strokeStyle = '#4a3a24'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 64); x.lineTo(246, 64); x.stroke();
  const rameau = (x0, y0, a, L) => { for (let i = 0; i < L; i += 2.2) { const k = 1 - i / L * .55, px = x0 + Math.cos(a) * i, py = y0 + Math.sin(a) * i; for (const s of [-1, 1]) { const b = a + s * (.75 + rnd() * .35), l = (9 + rnd() * 8) * k; x.strokeStyle = `hsl(${138 + rnd() * 18} ${34 + rnd() * 18}% ${15 + rnd() * 17}%)`; x.lineWidth = 1.7 + rnd() * 1.3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); x.stroke(); } } };
  for (let i = 0; i < 9; i++) { const t = i / 9; for (const s of [-1, 1]) rameau(12 + t * 205, 64, s * (.95 - t * .35), 62 * (1 - t * .62)); } rameau(4, 64, 0, 244);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function branche() {                                     // deux lames croisées qui ploient vers le bout ; longueur 1, vers +x
  const lame = (croix) => { const g = new THREE.PlaneGeometry(1, .62, 4, 1).translate(.5, 0, 0); if (!croix) g.rotateX(-Math.PI / 2); else g.scale(1, .62, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i); p.setY(i, p.getY(i) - u * u * .30 + u * .06); } g.computeVertexNormals(); return g; };
  return mergeGeometries([lame(false), lame(true)]);
}
const COUL = ['#ffb84d', '#fff1d0', '#ff4438', '#ffd257', '#57d68a', '#6db7ff'];

export function creerNoel({ groupe, scene, textureHalo, reduit }) {
  const G = new THREE.Group(); G.position.copy(SAPIN); groupe.add(G); const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), v = new THREE.Vector3(), s = new THREE.Vector3(), C = new THREE.Color();
  const instances = (g, m, n, f) => { const o = new THREE.InstancedMesh(g, m, n); for (let i = 0; i < n; i++) { const c = f(i); o.setMatrixAt(i, M4.compose(v, q, s)); if (c) o.setColorAt(i, C.set(c)); } o.computeBoundingSphere(); G.add(o); return o; };

  /* ---------- Sapin ---------- */
  const std = (o) => new THREE.MeshStandardMaterial({ roughness:.85, envMapIntensity:.3, ...o });
  const tronc = new THREE.Mesh(new THREE.CylinderGeometry(.08, .34, H - .4, 10).translate(0, (H - .4) / 2, 0), std({ color:'#5b4029' })); tronc.castShadow = true; G.add(tronc);
  const coeur = new THREE.Mesh(new THREE.ConeGeometry(R * .6, H - 2.4, 14, 1, true).translate(0, (H - 2.4) / 2 + 1.7, 0), std({ color:'#12291a', roughness:1, side:THREE.DoubleSide })); coeur.castShadow = true; G.add(coeur);
  const rames = instances(branche(), std({ map:texAiguilles(), alphaTest:.42, side:THREE.DoubleSide }), 640, (i) => {
    const t = Math.pow(i / 640, .74), y = 1.25 + t * (H - 1.75), a = i * 2.39996 + rnd() * .3, L = rayon(y) * (.92 + rnd() * .2) + .32; q.setFromEuler(e.set(0, -a, .10 - t * .1 + rnd() * .10 + (t > .93 ? .8 : 0))); v.set(0, y, 0); s.set(L, L * .8, Math.max(.7, L * .86)); return `hsl(${130 + rnd() * 20} 12% ${82 + rnd() * 18}%)`; });
  rames.castShadow = true;
  const surface = (y, a, k = 1) => { const r = rayon(y) * k + .1; return v.set(Math.cos(a) * r, y - .26 * r / R - .05, Math.sin(a) * r); };
  const ampoules = instances(new THREE.IcosahedronGeometry(.055, 0), brancherGuirlande(new THREE.MeshBasicMaterial({ toneMapped:false })), 1100, (i) => { const t = i / 1100, y = 1.15 + Math.pow(t, .82) * (H - 1.7), a = Math.pow(t, .82) * Math.PI * 2 * 15 + (rnd() - .5) * .1; surface(y, a, 1.0 + (rnd() - .5) * .08); q.identity(); s.setScalar(.8 + rnd() * .5); return COUL[i % 5 < 3 ? i % 2 : i % 6]; });
  const boules = instances(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ roughness:.14, metalness:.92, envMapIntensity:1.5 }), 150, (i) => { const t = i / 150, y = 1.1 + Math.pow(t, .8) * (H - 2.1); surface(y, i * 2.39996 + 1, 1.0); v.y -= .16; s.setScalar(.10 + rnd() * .085); return ['#c8102e', '#e0aa3e', '#c8102e', '#f3ead8', '#1f6b45'][i % 5]; });
  { const pts = []; for (let i = 0; i <= 260; i++) { const t = i / 260, y = 1.5 + t * (H - 2.6), a = t * Math.PI * 2 * 6.5 + .6; pts.push(surface(y, a, 1.05).clone()); }       // ruban doré
    const P = [], N = []; pts.forEach((p, i) => { const l = .13 + .05 * Math.sin(i * .8), n = v.set(p.x, .1, p.z).normalize(); P.push(p.x, p.y + l, p.z, p.x, p.y - l, p.z); N.push(n.x, n.y, n.z, n.x, n.y, n.z); }); const I = []; for (let i = 0; i < 260; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); G.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color:'#b57a1c', metalness:.55, roughness:.38, side:THREE.DoubleSide, envMapIntensity:.7 }))); }
  const forme = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .3 : .78, a = i / 10 * Math.PI * 2 + Math.PI / 2; forme[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const etoile = new THREE.Mesh(new THREE.ExtrudeGeometry(forme, { depth:.08, bevelEnabled:true, bevelSize:.05, bevelThickness:.10, bevelSegments:1 }).translate(0, 0, -.04), new THREE.MeshStandardMaterial({ color:'#ffd76a', emissive:'#ffb52e', emissiveIntensity:1.6, metalness:.5, roughness:.3 })); etoile.position.y = H + .5; G.add(etoile);
  const additif = (o) => ({ map:textureHalo, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false, opacity:0, ...o });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial(additif({ color:'#ffd78a' }))); halo.position.y = H + .5; halo.scale.setScalar(5); G.add(halo);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(17, 17).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(additif({ color:'#ffb45e', polygonOffset:true, polygonOffsetFactor:-3 }))); sol.position.y = .035; G.add(sol);

  /* ---------- Boîte à lumières : lance le spectacle ---------- */
  const boite = new THREE.Group(); boite.position.set(-10.55, 0, 11.6); boite.rotation.y = Math.PI * .72; boite.userData = { kind:'spectacle' }; groupe.add(boite);
  { const p = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; boite.add(o); return o; }, rouge = std({ color:'#a3182a', roughness:.45 }), or = std({ color:'#d9a441', metalness:.7, roughness:.35 });
    p(new THREE.CylinderGeometry(.05, .07, .85, 10), std({ color:'#262a2e', metalness:.6, roughness:.4 }), 0, .42, 0); p(new THREE.BoxGeometry(.46, .40, .26), rouge, 0, 1.02, 0); p(new THREE.BoxGeometry(.52, .05, .32), or, 0, 1.24, 0);
    const c = document.createElement('canvas'); c.width = 256; c.height = 208; const x = c.getContext('2d'); x.fillStyle = '#7d1020'; x.fillRect(0, 0, 256, 208); x.strokeStyle = '#e9c46a'; x.lineWidth = 6; x.strokeRect(10, 10, 236, 188); x.fillStyle = '#ffe9b0'; x.textAlign = 'center'; x.font = '700 38px Georgia, serif'; x.fillText('Spectacle', 128, 66); x.font = '500 26px Georgia, serif'; x.fillText('de lumières', 128, 100);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; p(new THREE.PlaneGeometry(.42, .34), std({ map:t }), 0, 1.02, .132); boite.bouton = p(new THREE.SphereGeometry(.05, 14, 10), new THREE.MeshStandardMaterial({ color:'#ffd76a', emissive:'#ff9d2e', emissiveIntensity:1.4 }), 0, .92, .14); }

  /* ---------- Traîneau ---------- */
  const vol = new THREE.Group(); vol.visible = false; scene.add(vol);
  const teinte = (g, c, m) => { const o = g.index ? g.toNonIndexed() : g; if (m) o.applyMatrix4(m); C.set(c); const n = o.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3); o.setAttribute('color', new THREE.BufferAttribute(a, 3)); o.deleteAttribute('uv'); return o; };
  const T = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const cyl = (r, r2, h) => new THREE.CylinderGeometry(r, r2, h, 7), sph = (r) => new THREE.SphereGeometry(r, 12, 9), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const mv = new THREE.MeshLambertMaterial({ vertexColors:true, fog:false });
  const luit = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * .55;'); }; mv.onBeforeCompile = luit;   // éclairé par sa propre magie : il reste lisible la nuit
  const traineau = new THREE.Mesh(mergeGeometries([   // avance vers +z
    teinte(box(1.15, .5, 1.9), '#b3142a', T(0, .62, 0)), teinte(box(1.2, .75, .14), '#b3142a', T(0, .98, -.92, -.22)), teinte(box(1.18, .42, .12), '#b3142a', T(0, .92, .98, .5)), teinte(box(1.24, .07, 1.96), '#e2b04a', T(0, .87, 0)),
    ...[-.5, .5].flatMap((x) => [teinte(cyl(.045, .045, 2.6), '#e2b04a', T(x, .1, .1, Math.PI / 2)), teinte(new THREE.TorusGeometry(.28, .045, 6, 12, Math.PI), '#e2b04a', T(x, .38, 1.4, 0, Math.PI / 2, -Math.PI / 2)), teinte(cyl(.03, .03, .4), '#e2b04a', T(x, .28, .6)), teinte(cyl(.03, .03, .4), '#e2b04a', T(x, .28, -.6))]),
    teinte(sph(.62), '#6b4a2b', T(0, 1.25, -.62, 0, 0, 0, 1, 1.05, .8)), teinte(cyl(.16, .24, .24), '#5a3c22', T(0, 1.95, -.62)), teinte(box(.34, .34, .34), '#2f8f55', T(.42, 1.05, -.1, 0, .4)), teinte(box(.28, .28, .28), '#e2b04a', T(-.42, 1.02, -.15, 0, .7)),
    teinte(sph(.4), '#c8182f', T(0, 1.15, .28, 0, 0, 0, 1, 1.15, .9)), teinte(new THREE.TorusGeometry(.38, .06, 6, 16), '#f6f3ee', T(0, 1.02, .28, Math.PI / 2, 0, 0, 1, .92, 1)), teinte(sph(.2), '#e9b895', T(0, 1.72, .34)), teinte(sph(.2), '#f6f3ee', T(0, 1.6, .42, 0, 0, 0, 1, 1.05, .7)), teinte(new THREE.ConeGeometry(.19, .46, 12), '#c8182f', T(0, 2.02, .26, -.35)), teinte(new THREE.TorusGeometry(.18, .055, 6, 14), '#f6f3ee', T(0, 1.83, .32, Math.PI / 2 - .3)), teinte(sph(.07), '#f6f3ee', T(0, 2.22, .16)),
    ...[-1, 1].map((k) => teinte(cyl(.1, .1, .62), '#c8182f', T(k * .34, 1.28, .56, 1.15, 0, k * -.2))),
    ...[-.3, .3].map((x) => teinte(cyl(.014, .014, 7.6), '#3a2a1c', T(x, 1.05, 4.6, Math.PI / 2)))]), mv); vol.add(traineau);
  const pattes = (g, k, y) => { const n = g.attributes.position.count; g.setAttribute('patte', new THREE.BufferAttribute(new Float32Array(n * 2).map((_, i) => (i % 2 ? y : k)), 2)); return g; };
  const poil = '#8a5a34', renneG = mergeGeometries([
    teinte(new THREE.CapsuleGeometry(.24, .72, 4, 10), poil, T(0, 1.0, 0, Math.PI / 2)), teinte(cyl(.11, .17, .55), poil, T(0, 1.32, .56, .7)), teinte(sph(.16), poil, T(0, 1.6, .78, 0, 0, 0, .85, .9, 1.35)), teinte(sph(.09), '#f0e4d2', T(0, 1.2, -.62)), teinte(new THREE.TorusGeometry(.2, .035, 6, 14), '#c8182f', T(0, 1.25, .5, .85)),
    ...[-1, 1].flatMap((k) => [teinte(cyl(.018, .028, .46), '#d9c3a0', T(k * .16, 1.92, .7, -.2, 0, k * -.5)), teinte(cyl(.014, .02, .26), '#d9c3a0', T(k * .28, 1.98, .82, .8, 0, k * -.5)), teinte(cyl(.014, .02, .22), '#d9c3a0', T(k * .27, 2.12, .6, -.8, 0, k * -.4)), teinte(new THREE.ConeGeometry(.05, .16, 6), poil, T(k * .17, 1.7, .68, 0, 0, k * -1.2))]),
  ].map((g) => pattes(g, 0, 0)).concat([[-.14, .42, 1], [.14, .42, 1.5], [-.14, -.42, -1], [.14, -.42, -1.5]].map(([x, z, k]) => pattes(teinte(cyl(.05, .035, .8), '#6f4728', T(x, .52, z)), k, z))));
  const temps = { value:0 }, mr = mv.clone(); mr.onBeforeCompile = (sh) => { luit(sh); sh.uniforms.uT = temps; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 patte; uniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nif (patte.x != 0.) { float b = sin(uT * 9. + patte.x * 1.4) * .75, y = transformed.y - .92, z = transformed.z - patte.y; transformed.y = .92 + y * cos(b) - z * sin(b); transformed.z = patte.y + y * sin(b) + z * cos(b); }'); };
  const rennes = new THREE.InstancedMesh(renneG, mr, 6); mr.customProgramCacheKey = () => 'renne'; rennes.frustumCulled = false; vol.add(rennes); traineau.frustumCulled = false;
  const nez = new THREE.Sprite(new THREE.SpriteMaterial(additif({ color:'#ff2a1a', opacity:1 }))); nez.scale.setScalar(1.1); vol.add(nez);
  const TR = 170, trace = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(TR * 3), 3)).setAttribute('k', new THREE.BufferAttribute(new Float32Array(TR * 2).map((_, i) => (i % 2 ? rnd() : (i >> 1) / TR)), 2));
  const poudre = new THREE.Points(trace, new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:{ uT:temps, ech:{ value:500 } }, vertexShader:'attribute vec2 k; uniform float uT, ech; varying float a; void main(){ vec4 m = viewMatrix * vec4(position, 1.); a = (1. - k.x) * (.35 + .65 * pow(.5 + .5 * sin(uT * 14. + k.y * 80.), 2.)); gl_PointSize = max(1.5, (.10 + .26 * k.y) * ech / -m.z); gl_Position = projectionMatrix * m; }', fragmentShader:'varying float a; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1.6, 1.15, .5) * a * pow(max(0., 1. - r), 1.5), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); poudre.frustumCulled = false; poudre.visible = false; scene.add(poudre);
  const ROUTE = new THREE.CatmullRomCurve3([[-70, 14, -40], [-42, 19, -34], [-14, 15, -30], [16, 13.5, -24], [27, 14, 2], [14, 15, 24], [-12, 17.5, 25], [-28, 16, 6], [-20, 15, -20], [6, 18, -36], [46, 26, -50], [74, 34, -56]].map((p) => new THREE.Vector3(...p)), false, 'centripetal'), LONG = ROUTE.getLength(), VITESSE = 8.5;
  let chemin = -1, attente = 14; const p2 = new THREE.Vector3();
  const pose = (d, o, saut) => { const u = THREE.MathUtils.clamp(d / LONG, 0, .999); ROUTE.getPointAt(u, v); ROUTE.getPointAt(Math.min(1, u + .004), p2); v.y += Math.sin(d * .35) * .35 + saut; p2.y += Math.sin(d * .35 + .35 * .004 * LONG) * .35 + saut; o.position.copy(v); o.up.set(0, 1, 0); o.lookAt(p2); return o; };
  const outil = new THREE.Object3D();
  function volMaj(dt, actif, hauteur) {
    if (chemin < 0) { if (actif && !reduit) attente -= dt; if (attente > 0 || !actif || reduit) return; chemin = 0; }
    chemin += dt * VITESSE; if (chemin > LONG + 40 || (!actif && chemin > LONG * .9)) { chemin = -1; attente = 55; vol.visible = poudre.visible = false; return; }
    vol.visible = chemin > 1 && chemin < LONG - 1; poudre.visible = true; poudre.material.uniforms.ech.value = hauteur;
    pose(chemin - 9, outil, 0); traineau.position.copy(outil.position); traineau.quaternion.copy(outil.quaternion); traineau.visible = chemin > 9;
    for (let i = 0; i < 6; i++) { const r = i >> 1; pose(chemin - 5.4 + r * 2.1, outil, .22 * Math.abs(Math.sin(temps.value * 4.5 + r))); outil.translateX(i % 2 ? .48 : -.48); outil.updateMatrix(); rennes.setMatrixAt(i, outil.matrix); if (i === 5) { nez.position.set(0, 1.6, 1.0).applyMatrix4(outil.matrix); } } rennes.instanceMatrix.needsUpdate = true;
    const a = trace.attributes.position.array; for (let i = 0; i < TR; i++) { const d = i * .2, b = trace.attributes.k.array[i * 2 + 1]; ROUTE.getPointAt(THREE.MathUtils.clamp((chemin - 10 - d) / LONG, 0, 1), v); const w = .15 + d * .035; a[i * 3] = v.x + Math.sin(b * 50 + i) * w; a[i * 3 + 1] = v.y + .4 - d * .05 - b * w; a[i * 3 + 2] = v.z + Math.cos(b * 70 + i) * w; } trace.attributes.position.needsUpdate = true;
  }

  let note = 0;
  return {
    sapin:G, boite, vol, ampoules,
    jouer(hauteurNote, force = 1) { const N = eclat.uNotes.value; N[note = (note + 1) % NOTES].set(0, hauteurNote, force); },
    envoler() { if (chemin < 0) attente = 0; }, get enVol() { return chemin >= 0; }, get place() { return traineau.position; },
    maj(dt, { nuit, show, vol:actif, hauteur }) {
      temps.value = (temps.value + dt) % 3600; eclat.uT.value = temps.value; eclat.uShow.value += (show - eclat.uShow.value) * Math.min(1, dt * 1.5); eclat.uCalme.value = reduit ? 1 : 0; let pouls = 0; for (const n of eclat.uNotes.value) { n.x += dt; pouls = Math.max(pouls, n.z * Math.exp(-n.x * 3)); }
      const S = eclat.uShow.value, k = 1 - S + S * (.35 + .9 * pouls); if (!reduit) etoile.rotation.y += dt * .5; etoile.material.emissiveIntensity = (1.1 + 1.3 * nuit) * k; halo.material.opacity = (.12 + .55 * nuit) * k; sol.material.opacity = .5 * nuit * k; boite.bouton.material.emissiveIntensity = 1 + Math.sin(temps.value * 3);
      volMaj(dt, actif, hauteur);
    },
  };
}
