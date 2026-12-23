// Version A, témoin : le rendu du jeu actuel. Une matière et un objet par lot, lumières calculées à chaque image, fausses ombres peintes.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { lirePaquet, famille, DONNEES, FAMILLES } from './commun.js';
import { moteur, textures, decor } from './trois.js';

export async function creer(toile) {
  const M = moteur(toile), { rendu, scene } = M, geo = await lirePaquet(DONNEES + 'boutique.bin.gz'), tex = await textures(geo);
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  const pmrem = new THREE.PMREMGenerator(rendu); scene.environment = pmrem.fromScene(new RoomEnvironment(rendu), .04).texture;
  // mêmes lumières que le jeu en journée ; la boutique y est tournée d'un demi-tour. Ombres : même finesse au sol
  scene.add(new THREE.HemisphereLight('#d6eaff', '#b4a088', .78));
  const soleil = new THREE.DirectionalLight('#ffefd6', 2.35); soleil.position.set(-18, 30, -12); soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.bias = -.0004; soleil.shadow.normalBias = .03;
  Object.assign(soleil.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 5, far: 60 }); scene.add(soleil);
  for (const [x, z] of [[-3, 0], [3, -1.5]]) { const l = new THREE.PointLight('#ffe9cc', 17, 16, 1.6); l.position.set(x, 4.4, z); scene.add(l); }

  for (const nom of FAMILLES) {
    const f = famille(geo, nom), carte = tex[nom] ?? tex.atlas;
    const pos = new THREE.BufferAttribute(f.P, 3), nor = new THREE.BufferAttribute(f.N, 3, true), uv = new THREE.BufferAttribute(f.U, 2), lin = new Float32Array(f.col.length);
    for (let i = 0; i < lin.length; i++) lin[i] = (f.col[i] / 255) ** 2;
    const col = new THREE.BufferAttribute(lin, 3), idx = new THREE.BufferAttribute(f.I, 1);
    for (const [lot, debut, fin] of f.lots) {
      const m = f.matieres[lot], g = new THREE.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('uv', uv); g.setAttribute('color', col); g.setIndex(idx); g.setDrawRange(debut, fin - debut);
      const boite = new THREE.Box3(), v = new THREE.Vector3(); for (let i = debut; i < fin; i++) boite.expandByPoint(v.fromBufferAttribute(pos, f.I[i])); g.boundingSphere = boite.getBoundingSphere(new THREE.Sphere());
      const mat = m.base ? new THREE.MeshBasicMaterial({ map: m.map ? carte : null, vertexColors: true, side: m.cote, transparent: m.verre, opacity: m.op, depthWrite: !m.verre }) : new THREE.MeshStandardMaterial({ map: m.map ? carte : null, vertexColors: true, roughness: m.rough, metalness: m.metal, emissive: new THREE.Color(...m.emi), envMapIntensity: m.env, side: m.cote, transparent: m.verre, opacity: m.op, depthWrite: !m.verre });
      const o = new THREE.Mesh(g, mat); o.castShadow = !m.verre; o.receiveShadow = true; o.renderOrder = m.verre ? 2 + m.ro : 0; scene.add(o);
    }
  }
  await decor(scene, geo, tex, true);
  return { ...M, plan: geo.plan, nom: 'Three.js, rendu actuel' };
}
