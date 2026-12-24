// Manteau de neige, sol mouillé et couleurs de saison : une seule retouche du shader des MeshStandardMaterial, aucun objet en plus.
//  · la neige se pose sur ce qui regarde le ciel ; une carte des hauteurs, vue d'en haut et calculée une fois, dit ce qui est à l'abri ;
//  · la même carte cache la pluie et les flocons sous les toits (precipitations.js) ;
//  · personnages, verre et objets tenus en main ne sont pas concernés.
import * as THREE from 'three';

export const DEMI = 34;                                 // la carte couvre un carré de 68 m, au-delà tout est à l'air libre
export const GLSL_HAUTEUR = /* glsl */`
uniform sampler2D amHaut;
float amHauteur(vec2 p) { return max(abs(p.x), abs(p.y)) > ${DEMI - .5} ? -50. : texture2D(amHaut, vec2(.5 + p.x / ${DEMI * 2}., .5 - p.y / ${DEMI * 2}.)).r; }
`;
const PARS = /* glsl */`
#if defined( OPAQUE ) && ! defined( PHYSICAL )
#define AMBIANCE
varying float amDecor; uniform float amNeige, amMouille, amFin, amFeuK; uniform vec3 amTon, amCiel, amHerbe, amFeuA, amFeuB;
${GLSL_HAUTEUR}
float amHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float amBruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(amHash(i), amHash(i + vec2(1., 0.)), f.x), mix(amHash(i + vec2(0., 1.)), amHash(i + 1.), f.x), f.y); }
#endif
`;
const CALCUL = /* glsl */`
#include <normal_fragment_maps>
#ifdef AMBIANCE
{
  #ifdef USE_COLOR
  if (diffuseColor.g > diffuseColor.r * 1.4 && diffuseColor.g > diffuseColor.b * 1.5) {      // du vert : pelouse claire, feuillage, ou sapin (plus sombre, il ne change pas)
    vec3 amP = (- vViewPosition) * mat3(viewMatrix) + cameraPosition; float amR = diffuseColor.r / diffuseColor.g;
    if (amR > .46) diffuseColor.rgb *= amHerbe;
    else if (amR > .285) { float amV = amHash(floor(amP.xz / 3.) + 7.); diffuseColor.rgb = mix(diffuseColor.rgb, mix(amFeuA, amFeuB, amV) * (.5 + diffuseColor.g * 1.6), amFeuK * smoothstep(.9, 1.6, amP.y)); }
  }
  #endif
  // murs, plafonds et dessous : la neige n'y tient jamais, on s'arrête avant tout calcul
  if (amDecor > .5 && (amMouille > 0. || (amNeige > 0. && dot(nonPerturbedNormal, viewMatrix[1].xyz) > 1.02 - amNeige * .95)) && vViewPosition.z > .9) {
    vec3 amP = (- vViewPosition) * mat3(viewMatrix) + cameraPosition, amG = nonPerturbedNormal * mat3(viewMatrix);
    float amAir = smoothstep(-.3, -.04, amP.y - amHauteur(amP.xz + amG.xz * .08));            // 1 à l'air libre, 0 sous un toit
    if (amAir > 0.) {
      float amB = amBruit(amP.xz * 1.7), amC = amFin > .5 ? amBruit(amP.xz * 7.3) : .5;
      float amPlace = step(amP.y, .05) * step(max(abs(amP.x), abs(amP.z)), 17.);              // les pavés, où l'on marche : la neige y est tassée
      float amPas = amPlace * smoothstep(3.4, 5.2, length(amP.xz)) * (1. - smoothstep(9.4, 12.5, length(amP.xz)));
      float amQ = amNeige * (1. - .12 * amPlace - .46 * amPas);
      float amS = smoothstep(.0, .3, amG.y - 1.02 + amQ * .95 - (1. - amB) * .34 * (1.25 - amQ) - amC * .12) * amAir;
      amS *= smoothstep(0., .12, amNeige);
      if (amS > 0.) {
        diffuseColor.rgb = mix(diffuseColor.rgb, amTon * (.86 + .14 * amC), amS);
        roughnessFactor = mix(roughnessFactor, .9, amS); metalnessFactor *= 1. - amS;
        normal = normalize(mix(normal, nonPerturbedNormal, amS * .8));
        if (amFin > .5 && vViewPosition.z < 9.) {                                             // paillettes : elles changent avec le point de vue
          vec2 amE = floor(amP.xz * 70.); float amH = amHash(amE + floor(cameraPosition.xz * 3.));
          totalEmissiveRadiance += vec3(.8, .9, 1.) * step(.9975, amH) * amS * amCiel * (1. - vViewPosition.z / 9.);
        }
      }
      if (amMouille > 0.) {
        float amM = amMouille * amAir * (1. - amS), amF = amM * smoothstep(.97, .995, amG.y) * smoothstep(.52, .7, amBruit(amP.xz * .45) * .75 + amB * .3);   // flaques
        diffuseColor.rgb *= 1. - amM * (.28 + .2 * step(.6, amG.y));
        roughnessFactor = mix(mix(roughnessFactor, .42, amM), .06, amF);
        normal = normalize(mix(normal, nonPerturbedNormal, amF));
        float amO = 1. - max(dot(normalize(vViewPosition), nonPerturbedNormal), 0.);
        totalEmissiveRadiance += amCiel * (amF * (.06 + .8 * amO * amO * amO * amO) + amM * step(.9, amG.y) * .1 * amO * amO * amO);
      }
    }
  }
}
#endif
`;

export function creerManteau({ renderer, scene, lumiere }) {
  const cible = new THREE.WebGLRenderTarget(1024, 1024, { type:THREE.HalfFloatType, format:THREE.RedFormat, generateMipmaps:false });
  const U = { amHaut:{ value:cible.texture }, amNeige:{ value:0 }, amMouille:{ value:0 }, amFin:{ value:1 }, amTon:{ value:new THREE.Color() }, amCiel:{ value:new THREE.Color() }, amHerbe:{ value:new THREE.Color(1, 1, 1) }, amFeuK:{ value:0 }, amFeuA:{ value:new THREE.Color() }, amFeuB:{ value:new THREE.Color() } };

  const avant = lumiere.brancher;
  lumiere.brancher = THREE.MeshStandardMaterial.prototype.onBeforeCompile = function (s, r) {
    avant(s, r); if (r !== renderer) return;             // la fiche produit et le miroir ne prennent pas la neige
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float amDecor;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_SKINNING\namDecor = 0.;\n#else\namDecor = modelMatrix[3].y > .3 ? 0. : 1.;\n#endif');   // personnages, bonnets et animaux restent secs : le décor, lui, est fusionné à l'origine
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', PARS + '#include <lights_physical_pars_fragment>').replace('#include <normal_fragment_maps>', CALCUL);
  };

  /** Hauteur de tout ce qui abrite, vue du ciel. À refaire quand le décor change (Noël, saison). */
  function relever() {
    const cam = new THREE.OrthographicCamera(-DEMI, DEMI, DEMI, -DEMI, 1, 80); cam.position.set(0, 24, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    const m = new THREE.ShaderMaterial({ side:THREE.DoubleSide, vertexShader:'varying float vY; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vY = p.y; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader:'varying float vY; void main(){ gl_FragColor = vec4(vY, 0., 0., 1.); }' });
    const caches = []; scene.traverse((o) => {             // ne restent que les volumes pleins et immobiles
      if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.visible && !(o.isMesh && (o.castShadow || o.userData.abri) && !o.isSkinnedMesh && !o.isInstancedMesh && !o.userData.leger)) { caches.push([o, o.layers.mask]); o.layers.mask = 0; }
    });
    const fond = scene.background, ombres = renderer.shadowMap.enabled, rt = renderer.getRenderTarget(), voulue = renderer.shadowMap.needsUpdate;
    scene.background = null; scene.overrideMaterial = m; renderer.shadowMap.enabled = false;
    const c0 = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(); renderer.setClearColor(0, 1);
    renderer.setRenderTarget(cible); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(rt);
    renderer.setClearColor(c0, a0); scene.background = fond; scene.overrideMaterial = null; renderer.shadowMap.enabled = ombres; renderer.shadowMap.needsUpdate = voulue;
    caches.forEach(([o, k]) => { o.layers.mask = k; }); m.dispose();
  }

  const TEINTES = {                                       // herbe (facteur), feuillage : part, deux couleurs
    noel:['#d8d2b0', .75, '#7d6a45', '#5f6b3d'], hiver:['#d8d2b0', .75, '#7d6a45', '#5f6b3d'], printemps:['#f2ffd8', .85, '#ff7fae', '#8fd06a'], ete:['#ffffff', 0, '#ffffff', '#ffffff'], automne:['#f2dc9c', 1, '#e8641c', '#e9b021'],
  };
  function saison(s) { const [h, k, a, b] = TEINTES[s]; U.amHerbe.value.set(h); U.amFeuK.value = k; U.amFeuA.value.set(a); U.amFeuB.value.set(b); }
  return { U, relever, saison };
}
