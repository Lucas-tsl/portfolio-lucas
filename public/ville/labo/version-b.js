// Version B : Three.js, avec la lumière calculée d'avance dans Blender Cycles. La boutique est fondue en six grands objets.
import * as THREE from 'three';
import { RGBELoader } from './vendor/RGBELoader.js';
import { lirePaquet, famille, DONNEES, FAMILLES, SURFACES, PIECE } from './commun.js';
import { moteur, textures, decor, charger } from './trois.js';

const vec = (v) => `vec3(${v.map((x) => x.toFixed(3)).join(',')})`;

// MeshStandardMaterial garde ses reflets ; couleur, matière et lumière diffuse viennent des sommets et de la carte de lumière
function matiere(map, carte, emax, portee, verre) {
  const m = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, transparent: verre, depthWrite: !verre });
  m.onBeforeCompile = (s) => {
    s.uniforms.carteLum = { value: carte };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 col, emi, reg; attribute ${carte ? 'vec2' : 'vec3'} lum; varying vec3 vCol, vEmi, vReg, vPosM; varying ${carte ? 'vec2' : 'vec3'} vLum;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vCol = col * col; vEmi = emi * emi * ${emax.toFixed(4)}; vReg = reg; vLum = ${carte ? 'lum' : `lum * lum * ${portee.toFixed(2)}`}; vPosM = position;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D carteLum; varying vec3 vCol, vEmi, vReg, vPosM; varying ${carte ? 'vec2' : 'vec3'} vLum;
      // reflets recalés sur les murs : le panorama est pris d'un seul point, on corrige la direction selon l'endroit où l'on est
      vec3 recale(vec3 d) { vec3 a = (${vec(PIECE.max)} - vPosM) / d, b = (${vec(PIECE.min)} - vPosM) / d, c = max(a, b); return vPosM + d * min(min(c.x, c.y), c.z) - ${vec(PIECE.centre)}; }`)
      .replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace('textureCubeUV( envMap, reflectVec, roughness )', 'textureCubeUV( envMap, normalize( recale( reflectVec ) ), roughness )'))
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vCol; diffuseColor.a *= vReg.z;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vReg.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vReg.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vEmi;')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      vec3 lumiere = ${carte ? `texture2D(carteLum, vLum).rgb; lumiere *= lumiere * ${portee.toFixed(2)}` : 'vLum'};
      irradiance = vec3(0.); iblIrradiance = lumiere * PI;              // lumière Blender à la place de l'ambiance générique
      radiance *= min(1., .2 + dot(lumiere, vec3(.3, .6, .1)) * 2.4);   // un recoin sombre ne reflète pas la pièce éclairée`);
  };
  m.customProgramCacheKey = () => `lum${!!carte}`;
  return m;
}

export async function creer(toile) {
  const M = moteur(toile), { rendu, scene } = M;
  const [geo, lum, carte, reflets] = await Promise.all([lirePaquet(DONNEES + 'boutique.bin.gz'), lirePaquet(DONNEES + 'lumiere.bin.gz'), charger('lumiere.webp', false), new RGBELoader().loadAsync(DONNEES + 'reflets.hdr')]);
  const tex = await textures(geo); carte.generateMipmaps = false; carte.minFilter = THREE.LinearFilter;
  reflets.mapping = THREE.EquirectangularReflectionMapping; scene.environment = new THREE.PMREMGenerator(rendu).fromEquirectangular(reflets).texture;
  for (const nom of FAMILLES) {
    const f = famille(geo, nom), l = lum.t[nom + '_lum'], surface = SURFACES.includes(nom), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(f.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(f.N, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(f.U, 2)); g.setIndex(new THREE.BufferAttribute(f.I, 1));
    for (const k of ['col', 'emi', 'reg']) g.setAttribute(k, new THREE.BufferAttribute(f[k], 3, true));
    g.setAttribute('lum', new THREE.BufferAttribute(l, surface ? 2 : 3, true));
    const o = new THREE.Mesh(g, matiere(tex[nom] ?? tex.atlas, surface ? carte : null, geo.emax, lum.portee, nom === 'verre')); o.renderOrder = nom === 'verre' ? 2 : 0; scene.add(o);
  }
  await decor(scene, geo, tex, false);
  return { ...M, plan: geo.plan, nom: 'Three.js, lumière Blender' };
}
