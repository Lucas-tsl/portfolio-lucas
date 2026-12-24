// Fiche produit : lumière de studio, plateau qui porte le produit (ombres vraies), zoom naturel vers le détail visé.
import * as THREE from 'three';
import { extremes } from './bouchons.js';

/** Rendu des couleurs de la fiche produit. Le réglage « cinéma » du jeu ternit les teintes vives ; celui-ci (Khronos PBR Neutral, fait pour
    la vente en ligne) laisse la couleur de l'emballage telle qu'elle est et ne comprime que les reflets. */
export const COULEURS_VRAIES = THREE.CustomToneMapping;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
vec3 CustomToneMapping( vec3 color ) {
  const float debut = .8 - .04, gris = .15; color *= toneMappingExposure;
  float x = min( color.r, min( color.g, color.b ) ), o = x < .08 ? x - 6.25 * x * x : .04; color -= o;
  float pic = max( color.r, max( color.g, color.b ) ); if ( pic < debut ) return color;
  float d = 1. - debut, neuf = 1. - d * d / ( pic + d - debut ); color *= neuf / pic;
  return mix( color, vec3( neuf ), 1. - 1. / ( gris * ( pic - neuf ) + 1. ) );
}`);

/** Éclairage de studio : boîtes à lumière étirées, dont le reflet dessine les arêtes du verre et des capots laqués. */
export function studio(renderer) {
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), panneau = (w, h, k, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color:new THREE.Color(c).multiplyScalar(k), side:THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side:THREE.BackSide, vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader:'varying vec3 p;void main(){vec3 a=vec3(.30,.27,.24),b=vec3(.50,.50,.52),c=vec3(.95,.94,.92);float t=p.y;gl_FragColor=vec4(t<0.?mix(b,a,min(1.,-t*1.6)):mix(b,c,t),1.);}' })));
  panneau(3.2, 11, 7, '#fff6ea', -9, 3, 5); panneau(1.6, 10, 9, '#f2f6ff', 10, 2, 3); panneau(10, 6, 5, '#ffffff', 0, 11, 1); panneau(1.2, 8, 5, '#ffe6cc', 5, 2, -10); panneau(5, 2.2, 1.6, '#ffffff', 1, 5, 11);
  const t = pm.fromScene(s, .012).texture; pm.dispose(); return t;
}

/** Grain du carton et légère ondulation : relief partagé par toutes les boîtes tenues en main. */
export function grainCarton(textureFrom) {
  const t = textureFrom(512, 512, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const X = Math.random() * w, Y = Math.random() * h, r = 60 + Math.random() * 120, g = x.createRadialGradient(X, Y, 0, X, Y, r), v = i % 2 ? '150,150,150' : '104,104,104'; g.addColorStop(0, `rgba(${v},.35)`); g.addColorStop(1, `rgba(${v},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    for (let i = 0; i < 15000; i++) { const v = 105 + Math.random() * 50 | 0; x.strokeStyle = `rgba(${v},${v},${v},.5)`; const X = Math.random() * w, Y = Math.random() * h, a = Math.random() * 6.3; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 5, Y + Math.sin(a) * 5); x.stroke(); } });
  t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

const PRES = 1.05, LOIN = 3.6;   // distance de la caméra, de tout près à la vue d'ensemble
export function creerPresentation(ins, { mat, changer, textureFrom }) {
  const socle = new THREE.Group(), bois = new THREE.MeshStandardMaterial({ color:'#d8cbb8', roughness:.6, envMapIntensity:.5 }), profil = [[0, 0], [.93, 0], [.985, -.008], [1, -.024], [.985, -.040], [0, -.044]].map(([x, y]) => new THREE.Vector2(x, y)).reverse();
  const plateau = new THREE.Mesh(new THREE.LatheGeometry(profil, 96), bois); plateau.receiveShadow = true; socle.add(plateau); socle.visible = false; ins.scene.add(socle);
  const tache = document.createElement('canvas'); tache.width = tache.height = 128; { const x = tache.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(40,26,14,.62)'); g.addColorStop(.55, 'rgba(40,26,14,.30)'); g.addColorStop(1, 'rgba(40,26,14,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map:new THREE.CanvasTexture(tache), transparent:true, depthWrite:false })); contact.rotation.x = -Math.PI / 2; socle.add(contact);
  const cle = ins.scene.children.find(o => o.isDirectionalLight); cle.castShadow = true; cle.shadow.mapSize.set(1024, 1024); cle.shadow.bias = -.0006; cle.shadow.normalBias = .012; cle.shadow.radius = 5; Object.assign(cle.shadow.camera, { left:-1.7, right:1.7, top:1.7, bottom:-1.7, near:.5, far:11 }); cle.shadow.camera.updateProjectionMatrix();
  const b = new THREE.Box3(), but = new THREE.Box3(), inv = new THREE.Matrix4(), m = new THREE.Matrix4(), vis = { x:0, z:0, a:0, b:0, cx:0, cz:0, ca:0, cb:0, bas:0, haut:0 }, foyer = new THREE.Vector3(), regard = new THREE.Vector3(), v = new THREE.Vector3(), rayon = new THREE.Raycaster();
  let base = 0, neuf = true, demo = null, rang = null, echelle = 0, z = 0, zBut = 0;
  /** Encombrement de ce qui est visible, dans le repère du produit. seuil : ne garder que ce qui touche le plateau. */
  function emprise(seuil) {
    but.makeEmpty(); inv.copy(ins.obj.matrixWorld).invert();
    const lire = o => { if (!o.visible) return; if (o.isMesh && o.material.visible !== false) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)); if (seuil == null || b.min.y < seuil) but.union(b); } o.children.forEach(lire); };
    lire(ins.obj); return but;
  }
  /** Plus petit ovale qui contient tout ce qui est visible vu de dessus, bouchon posé à côté compris, avec une marge. */
  function ovale() {
    let bas = Infinity, haut = -Infinity; const L = []; inv.copy(ins.obj.matrixWorld).invert();
    const lire = o => { if (!o.visible) return; if (o.isMesh && o.material.visible !== false) { m.multiplyMatrices(inv, o.matrixWorld); extremes(o.geometry).forEach(p => { v.copy(p).applyMatrix4(m); L.push(v.x, v.z); bas = Math.min(bas, v.y); haut = Math.max(haut, v.y); }); } o.children.forEach(lire); }; lire(ins.obj);
    if (demo && demo.visible) { const { w, d, k } = demo.userData; [-1, 1].forEach(i => [-1, 1].forEach(j => L.push(demo.position.x + i * w / 2 * k, demo.position.z + j * d / 2 * k))); }
    if (rang && rang.userData.k > .02) rang.children.forEach(o => { const { r, k } = o.userData, x = o.position.x, z = o.position.z; L.push(x - r, z, x + r, z, x, z - r, x, z + r * 1.9); });
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let i = 0; i < L.length; i += 2) { x0 = Math.min(x0, L[i]); x1 = Math.max(x1, L[i]); z0 = Math.min(z0, L[i + 1]); z1 = Math.max(z1, L[i + 1]); }
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2, a = Math.max((x1 - x0) / 2, .004), b = Math.max((z1 - z0) / 2, a * .36); let s = 1; for (let i = 0; i < L.length; i += 2) s = Math.max(s, Math.hypot((L[i] - x) / a, (L[i + 1] - z) / b)); return { x, z, a:a * s * 1.10 + .007, b:b * s * 1.10 + .007, bas, haut };
  }
  function poser(g) {   // nouveau produit sur le plateau
    if (demo) { socle.remove(demo); demo = null; } if (rang) { socle.remove(rang); rang = null; } echelle = 0;
    ins.obj.rotation.set(0, 0, 0); ins.obj.updateMatrixWorld(true); const e = emprise(); base = e.min.y; neuf = true; ins.oy = 0; zoom(0, true); foyer.set(0, 0, 0); socle.visible = true;
    g.traverse(o => { if (!o.isMesh) return; const M = o.material; o.castShadow = !M.transparent || M.opacity > .5 && M.opacity < 1; o.receiveShadow = !M.transparent; });
  }
  function ajouterDemo(d, x, y0, zz, g) { if (demo) socle.remove(demo); demo = d; d.position.set(x + g.position.x, y0 + g.position.y, zz + g.position.z); d.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } }); socle.add(d); d.userData.k = 0; d.scale.setScalar(.001); }
  /** Les autres contenances du même parfum, à la même échelle, à côté du flacon choisi. hauteur : celle du plus grand ; la caméra
      garde ce cadre pour toutes, sinon elle s'approche des petits et les fait paraître aussi grands. L : [{ g, ml, r }], le flacon choisi en premier. */
  function comparer(hauteur, L, y0) {
    echelle = hauteur; if (L.length < 2) return; rang = new THREE.Group(); rang.userData.k = 1; socle.add(rang); const [ici, ...A] = L; A.sort((a, b) => a.ml - b.ml);
    const poserUn = (o, x) => { const q = new THREE.Group(); q.position.set(x, y0, 0); q.userData = { r:o.r }; if (o !== ici) q.add(o.g); const p = new THREE.Mesh(new THREE.BoxGeometry(.021, .0095, .0008), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? pancarte(o.ml, o === ici) : mat('#fbf8f2', { roughness:.7 }))); p.position.set(0, .0050, o.r + .0075); p.rotation.x = -.28; p.castShadow = true; q.add(p); rang.add(q); };
    poserUn(ici, 0); let g = ici.r, d = ici.r; const suivant = (o, u, bord) => { poserUn(o, u * (bord + .012 + o.r)); return bord + .012 + o.r * 2; };   // du plus petit au plus grand, de gauche à droite
    A.filter(o => o.ml < ici.ml).reverse().forEach(o => { g = suivant(o, -1, g); }); A.filter(o => o.ml > ici.ml).forEach(o => { d = suivant(o, 1, d); });
    rang.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent || o.material.opacity > .5 && o.material.opacity < 1; o.receiveShadow = !o.material.transparent; } });
  }
  const pancartes = new Map();
  function pancarte(ml, choisi) { const k = ml + '|' + choisi; if (!pancartes.has(k)) pancartes.set(k, new THREE.MeshStandardMaterial({ roughness:.7, map:textureFrom(336, 152, (x, w, h) => { x.fillStyle = choisi ? '#3a2417' : '#fbf8f2'; x.fillRect(0, 0, w, h); x.fillStyle = choisi ? '#fff8ec' : '#3a2417'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 92px Geist, system-ui, sans-serif'; x.fillText(ml + ' ml', w / 2, h * .54); }) })); return pancartes.get(k); }
  function zoom(k, net) { zBut = Math.max(0, Math.min(1, k)); if (net) z = zBut; changer(zBut); }
  /** Vise le point du produit sous le curseur : on s'en approche, comme quand on rapproche l'objet de ses yeux. */
  function viser(cx, cy) {
    const r = ins.renderer.domElement.getBoundingClientRect(); rayon.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1), ins.camera); const h = rayon.intersectObject(ins.obj, true).find(i => i.object.visible); if (!h) return false; foyer.copy(ins.obj.worldToLocal(h.point.clone())); return true;
  }
  function etiquette(point) { foyer.copy(point); ins.rx = .04; ins.ry = Math.round(ins.ry / (Math.PI * 2)) * Math.PI * 2; ins.vy = 0; }
  function maj(dt) {
    ins.obj.position.y = ins.y0 + (ins.oy || 0); ins.obj.updateMatrixWorld(true); socle.position.set(ins.obj.position.x, ins.y0, ins.obj.position.z); 
    let bouge = false; if (rang) { const u = rang.userData, but = ins.isOpen || ins.ouvre ? 0 : 1, k = u.k; u.k += (but - k) * Math.min(1, dt * 9); if (Math.abs(but - u.k) < .004) u.k = but; bouge = u.k !== k; rang.visible = u.k > .02; rang.children.forEach(o => o.scale.setScalar(Math.max(.001, u.k))); }
    // les flacons voisins ne tournent pas avec celui qu'on tient : ils passeraient devant lui
    const tour = rang ? Math.atan2(Math.sin(ins.ry), Math.cos(ins.ry)) * (1 - rang.userData.k) : ins.ry; socle.rotation.set(ins.rx, tour, 0); socle.scale.copy(ins.obj.scale);
    if (demo) { const ouvert = ins.isOpen || ins.ouvre, k = !ins.parts || (ins.parts.type === 'compact' ? !ouvert : ouvert);   /* une palette est présentée ouverte */ demo.userData.k += ((k ? 1 : 0) - demo.userData.k) * Math.min(1, dt * 7); demo.scale.setScalar(Math.max(.001, demo.userData.k)); demo.visible = demo.userData.k > .02; }
    if (!ins.rz && (neuf || bouge || ins.busy || demo && demo.userData.k < .99 || vis.vif > 0)) {
      const e = emprise(), s = Math.max(.012, (e.max.y - e.min.y) * .10), c = emprise(base + s), T = { ...ovale(), cx:(c.min.x + c.max.x) / 2, cz:(c.min.z + c.max.z) / 2, ca:(c.max.x - c.min.x) * 1.32, cb:(c.max.z - c.min.z) * 1.5 + .006 }, k = neuf ? 1 : Math.min(1, dt * 9);
      for (const n in T) if (Number.isFinite(T[n])) vis[n] += (T[n] - vis[n]) * k; vis.vif = ins.busy || demo && demo.userData.k < .99 ? .6 : (vis.vif || .6) - dt; neuf = false;
    }
    plateau.position.set(vis.x, base - .0004, vis.z); plateau.scale.set(vis.a, .11, vis.b); contact.position.set(vis.cx, base + .0003, vis.cz); contact.scale.set(vis.ca, vis.cb, 1); contact.material.opacity = Math.max(0, 1 - Math.abs(ins.rz || 0) * 2);
    z += (zBut - z) * Math.min(1, dt * 8); const e = ins.obj.scale.x, leve = ins.rz ? 0 : Math.max(0, ins.oy || 0), y0 = Math.min(vis.bas, base) * e, y1 = Math.max(vis.haut * e + leve, y0 + echelle), large = Math.max(echelle ? 1.24 : 0, (y1 - y0) / 1.18, vis.a * 2 * ins.obj.scale.x / 1.62), loin = LOIN * large * (ins.recul || 1), dist = loin * Math.pow(PRES / loin, z), q = Math.min(1, z * 1.7), cx = vis.x * ins.obj.scale.x * Math.cos(tour) * (1 - q); ins.obj.localToWorld(v.copy(foyer)); regard.set(v.x * q + cx, v.y * q + ((y0 + y1) / 2 - leve + ins.y0 - .12) * (1 - q), v.z * q * .8);
    ins.camera.position.set(regard.x, regard.y, dist + regard.z); ins.camera.lookAt(regard); ins.zoom = z;
  }
  return { socle, poser, comparer, ajouterDemo, zoom, viser, etiquette, maj, emprise, get but() { return zBut; }, get base() { return base; } };
}
