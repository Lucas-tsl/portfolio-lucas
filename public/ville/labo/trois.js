// Outils Three.js partagés par la version témoin et la version « lumière Blender ».
import * as THREE from 'three';
import { DONNEES, EXPOSITION, CHAMP } from './commun.js';

export const charger = (nom, couleur = true) => new THREE.TextureLoader().loadAsync(DONNEES + nom).then((t) => {
  t.flipY = false; t.colorSpace = couleur ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = couleur ? 8 : 1; return t;
});

export function moteur(toile) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' });
  rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = EXPOSITION;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(CHAMP, 1, .05, 60);
  return {
    rendu, scene, camera,
    taille(l, h, ratio) { rendu.setPixelRatio(ratio); rendu.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix(); },
    rendre(visite) { camera.position.set(...visite.oeil); camera.lookAt(...visite.cible); rendu.render(scene, camera); },
    infos: () => ({ objets: rendu.info.render.calls, triangles: rendu.info.render.triangles, programmes: rendu.info.programs.length }),
  };
}

export async function textures(geo) {
  const [atlas, sol, bois, plafond] = await Promise.all(['atlas.webp', 'sol.webp', 'bois.webp', 'plafond.webp'].map((n) => charger(n)));
  for (const t of [sol, bois, plafond]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const effets = {}; await Promise.all([...new Set(geo.effets.map((e) => e.map))].filter((m) => m >= 0).map(async (m) => { effets[m] = await charger(`effet${m}.webp`); }));
  return { atlas, sol, bois, plafond, effets };
}

// place vue par les fenêtres, néons, halos ; les fausses ombres peintes ne servent qu'à la version témoin
export async function decor(scene, geo, tex, ombres) {
  const dehors = await charger('dehors.webp'), g = new THREE.SphereGeometry(40, 48, 24);
  // centre du panorama vers -z ; la sphère est vue de l'intérieur
  const ciel = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: { value: dehors } }, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D t; varying vec3 d; void main(){ vec3 n = normalize(d); vec2 u = vec2(.5 + atan(n.x, -n.z) / 6.2831853, .5 - asin(n.y) / 3.1415927); gl_FragColor = vec4(textureLod(t, u, 0.).rgb, 1.); \n#include <colorspace_fragment>\n }' }));
  ciel.position.set(0, 1.65, 0); ciel.renderOrder = -10; scene.add(ciel);
  geo.effets.forEach((e, i) => {
    if (e.ombre && !ombres) return;
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(geo.t[`effet${i}_P`], 3)); b.setAttribute('uv', new THREE.BufferAttribute(geo.t[`effet${i}_U`], 2));
    const m = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ map: tex.effets[e.map] ?? null, color: new THREE.Color(...e.col), transparent: true, opacity: e.op, depthWrite: false, side: THREE.DoubleSide, blending: e.add ? THREE.AdditiveBlending : THREE.NormalBlending }));
    m.renderOrder = e.ombre ? 1 : 5; scene.add(m);
  });
}
