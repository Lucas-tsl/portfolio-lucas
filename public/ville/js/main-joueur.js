// Main droite du joueur en vue 1re personne : modèle sculpté (modeles/main.glb), 16 os, poses mélangées par ressorts.
// La main est dessinée à moitié de sa taille, deux fois plus près de l'œil : même image, et elle traverse rarement les murs.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const E = .5;    // échelle de dessin
// flexion en radians [base, milieu, bout] pour index, majeur, annulaire, auriculaire ; pouce : [écart, opposition, flexion 1, flexion 2]
export const POSES = {
  repos:   { d:[[.30, .42, .22], [.40, .52, .28], [.50, .60, .32], [.58, .66, .34]], ecart:[.03, 0, -.02, -.05], p:[.05, .30, .22, .25] },
  ouverte: { d:[[.08, .16, .08], [.06, .14, .08], [.10, .18, .10], [.16, .24, .12]], ecart:[.13, .03, -.06, -.17], p:[-.22, .10, .05, .02] },
  prise:   { d:[[.66, 1.02, .56], [.72, 1.08, .60], [.76, 1.12, .62], [.80, 1.14, .60]], ecart:[.05, .01, -.02, -.06], p:[-.04, 1.0, .42, .44] },
  pince:   { d:[[.78, 1.16, .62], [.84, 1.22, .66], [.90, 1.24, .66], [.94, 1.20, .62]], ecart:[.03, .02, -.02, -.05], p:[.02, 1.12, .50, .50] },
  poing:   { d:[[1.35, 1.55, .85], [1.42, 1.62, .9], [1.44, 1.60, .9], [1.46, 1.52, .85]], ecart:[0, 0, 0, 0], p:[.18, 1.05, .62, .7] },
  index:   { d:[[.04, .10, .05], [1.15, 1.45, .8], [1.25, 1.5, .8], [1.3, 1.45, .8]], ecart:[0, 0, 0, 0], p:[.16, 1.0, .6, .6] },
  salut:   { d:[[-.04, .06, .04], [-.06, .05, .04], [-.04, .06, .04], [.02, .10, .06]], ecart:[.12, .03, -.07, -.18], p:[-.30, .05, 0, 0] },
};
const mel = (a, b, k) => a + (b - a) * k, doux = t => t * t * (3 - 2 * t);

export async function creerMain(camera, { peau = '#cf9a78', manche = '#2f4358' } = {}) {
  const [g, J] = await Promise.all([new GLTFLoader().loadAsync('modeles/main.glb'), fetch('modeles/main.json').then(r => r.json())]);
  const root = new THREE.Group(), os = J.articulations.map(() => new THREE.Bone()); root.scale.setScalar(E); camera.add(root); root.visible = false;
  os.forEach((b, i) => { const p = !i ? null : (i - 1) % 3 ? i - 1 : 0; b.rotation.order = 'YXZ'; b.position.fromArray(J.articulations[i]); if (p !== null) { b.position.sub(new THREE.Vector3().fromArray(J.articulations[p])); os[p].add(b); } });
  const bras = new THREE.Group(); root.add(bras); bras.add(os[0]); bras.updateMatrixWorld(true);
  const sq = new THREE.Skeleton(os, J.articulations.map(a => new THREE.Matrix4().makeTranslation(-a[0], -a[1], -a[2]))), G = {}; g.scene.traverse(o => { if (o.isMesh) G[o.name] = o.geometry; });
  { const c = G.main.attributes.color, a = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) { a[i * 3] = Math.min(1.1, c.getX(i) * 1.2); a[i * 3 + 1] = c.getY(i) * 1.2; a[i * 3 + 2] = c.getZ(i) * 1.2; } G.main.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  const mp = new THREE.MeshPhysicalMaterial({ color:peau, vertexColors:true, roughness:.52, sheen:.5, sheenRoughness:.45, sheenColor:new THREE.Color('#ff9d80'), envMapIntensity:.55 }), mm = new THREE.MeshStandardMaterial({ color:manche, vertexColors:true, roughness:.92, envMapIntensity:.35 });
  { const o = new THREE.SkinnedMesh(G.main, mp); o.frustumCulled = false; o.bind(sq, new THREE.Matrix4()); o.raycast = () => {}; bras.add(o); }
  // l'avant-bras pivote au poignet et vise toujours le coude, hors champ : quel que soit le geste, on ne voit jamais le bout de la manche
  const avant = new THREE.Group(), coude = new THREE.Vector3(.34, -.50, .12), axe = new THREE.Vector3(0, 0, 1), dir = new THREE.Vector3(); root.add(avant); { const o = new THREE.Mesh(G.manche, mm); o.frustumCulled = false; o.raycast = () => {}; avant.add(o); }
  const tenue = new THREE.Group(); os[0].add(tenue);   // produit tenu

  const etat = { pose:'repos', vit:9, serre:0, geste:null, t:0, x:[], v:[], retard:new THREE.Vector2(), yaw:null, pitch:0, bob:0, vis:0 };
  const cible = () => { const P = POSES[etat.pose]; return [...P.d.flat(), ...P.ecart, ...P.p]; }; etat.x = cible(); etat.v = etat.x.map(() => 0);
  function doigts(dt) {
    const C = cible(), n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
    for (let s = 0; s < n; s++) for (let i = 0; i < C.length; i++) { const w = etat.vit * (i < 12 ? 1.25 - (i / 3 | 0) * .13 : 1.1); etat.v[i] += ((C[i] - etat.x[i]) * w * w - etat.v[i] * 1.75 * w) * h; etat.x[i] += etat.v[i] * h; }
    const X = etat.x, t = etat.t;
    for (let f = 0; f < 4; f++) { const vie = Math.sin(t * 1.1 + f * 1.3) * .018 + Math.sin(t * .43 + f) * .02; for (let k = 0; k < 3; k++) { const b = os[1 + f * 3 + k]; b.rotation.x = -(X[f * 3 + k] + vie * (k ? .8 : 1)); if (!k) b.rotation.y = X[12 + f] * (1 - Math.min(1, Math.max(0, X[f * 3])) * .8); } }
    const [ec, op, f1, f2] = X.slice(16); os[13].rotation.set(-op * .30, -ec - op * .32, -op * .62); os[14].rotation.set(-f1 * .35, -f1 * .85, 0); os[15].rotation.set(-f2 * .3, -f2 * .9, 0);
  }
  const REPOS = { p:new THREE.Vector3(.225, -.225, -.43), r:new THREE.Euler(.42, .42, -.42) }, P = REPOS.p.clone(), Q = new THREE.Quaternion().setFromEuler(REPOS.r), q2 = new THREE.Quaternion(), v = new THREE.Vector3(), cp = new THREE.Vector3(), cr = new THREE.Euler();
  const api = {
    root, tenue, etat, REPOS,
    visible(o) { etat.voulu = o; },
    pose(n, vit = 9) { etat.pose = n; etat.vit = vit; },
    // geste : liste d'étapes { d, p, r, pose, debut } ; chacune mène la main vers une position et une orientation, avec un arc naturel
    geste(etapes, fin) { etat.geste = { L:etapes, i:0, t:0, p0:P.clone(), q0:Q.clone(), fin }; const e = etapes[0]; if (e.pose) api.pose(e.pose, e.vit); if (e.debut) e.debut(); },
    occupe:() => !!etat.geste,
    maj(dt, { bouge = 0, court = false, phase = 0, survol = false, yaw = 0, pitch = 0 } = {}) {
      etat.t += dt; etat.vis = mel(etat.vis, etat.voulu ? 1 : 0, Math.min(1, dt * 7)); root.visible = etat.vis > .02; if (!root.visible) { etat.yaw = yaw; etat.pitch = pitch; return; }
      // inertie : la main suit le regard avec un léger retard
      if (etat.yaw === null) { etat.yaw = yaw; etat.pitch = pitch; } const dy = Math.atan2(Math.sin(yaw - etat.yaw), Math.cos(yaw - etat.yaw)); etat.yaw = yaw; const dp = pitch - etat.pitch; etat.pitch = pitch;
      etat.retard.x = mel(etat.retard.x + dy * .11, 0, Math.min(1, dt * 7)); etat.retard.y = mel(etat.retard.y - dp * .11, 0, Math.min(1, dt * 7)); etat.retard.clampScalar(-.07, .07); etat.bob = mel(etat.bob, bouge, Math.min(1, dt * 6));
      const G = etat.geste;
      if (G) { const e = G.L[G.i]; G.t += dt; const k = Math.min(1, G.t / e.d), s = e.lin ? k : doux(k);
        if (e.p) { P.lerpVectors(G.p0, typeof e.p === 'function' ? e.p() : e.p, s); P.y += Math.sin(s * Math.PI) * (e.arc || 0); } if (e.r) Q.slerpQuaternions(G.q0, q2.setFromEuler(e.r), s); if (e.pas) e.pas(k);
        if (k >= 1) { if (e.fini) e.fini(); G.i++; G.t = 0; G.p0.copy(P); G.q0.copy(Q); const n = G.L[G.i]; if (n) { if (n.pose) api.pose(n.pose, n.vit); if (n.debut) n.debut(); } else if (etat.geste === G) { etat.geste = null; if (G.fin) G.fin(); } } }
      else { cp.copy(REPOS.p); cr.copy(REPOS.r); if (survol) { cp.x -= .035; cp.y += .045; cp.z -= .05; cr.x -= .10; cr.z -= .10; } const l = Math.min(1, dt * 6); P.lerp(cp, l); Q.slerp(q2.setFromEuler(cr), l); if (etat.pose !== 'repos' && !survol) api.pose('repos', 7); if (survol && etat.pose !== 'ouverte') api.pose('ouverte', 8); }
      const a = etat.bob * (court ? 1.9 : 1), sw = Math.sin(phase), res = Math.sin(etat.t * 1.35) * .0035, cach = (1 - doux(etat.vis)) * -.30;
      bras.position.set(P.x - etat.retard.x + sw * .016 * a, P.y + res + cach - Math.abs(Math.cos(phase)) * .014 * a - etat.retard.y, P.z + sw * .020 * a);
      bras.quaternion.copy(Q).multiply(q2.setFromEuler(cr.set(-etat.retard.y * 1.6 + res * 2 - sw * .05 * a, -etat.retard.x * 2.2, etat.retard.x * 1.5 + sw * .035 * a)));
      avant.position.copy(bras.position); avant.quaternion.setFromUnitVectors(axe, dir.copy(coude).sub(bras.position).normalize());
      doigts(dt);
    },
    // point du monde -> repère de la main (caméra), ramené à portée de bras
    versCamera(monde, max = .62) { camera.worldToLocal(v.copy(monde)); const L = v.length(); return v.clone().multiplyScalar(Math.min(1, max / L)); },
  };
  return api;
}
