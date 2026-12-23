// Lumière calculée d'avance dans Blender (tools/ville/labo/volume.py), appliquée à tout ce qui se trouve dans une boutique :
// meubles, produits, personnages, objet tenu en main. Rien à préparer dans la scène, c'est la position de chaque pixel qui compte.
//  · dans l'air de la pièce : un relevé tous les 16 cm (couleur moyenne et direction d'où vient la lumière) ;
//  · sur le sol, les murs et le toit : une image plus fine, qui porte les ombres sous les meubles ;
//  · les lampes et le jour sont séparés : le jeu les additionne selon l'heure.
// Tant que les fichiers ne sont pas arrivés, s'ils manquent ou si le visiteur économise ses données, la boutique garde l'éclairage d'origine.
import * as THREE from 'three';

const FONDU = 1.2, PRES = 60;                    // secondes d'apparition ; distance (m) à partir de laquelle on charge
const NUIT = .68;                                // lampes tamisées la nuit : le halo du jeu ajoute déjà sa lumière autour du blanc
const HAUT = 1024;                               // largeur du panorama : même format de reflets que l'environnement de la ville
const vide = (T) => { const t = new T(new Uint8Array(4), 1, 1, ...(T === THREE.Data3DTexture ? [1] : [])); t.format = THREE.RGBAFormat; t.needsUpdate = true; return t; };

const PARS = /* glsl */`
uniform float lbForce, lbPortee, lbRatio; uniform vec3 lbMin, lbMax, lbJour, lbLampes; uniform vec2 lbToit; uniform mat4 lbLocal;
uniform highp sampler3D lbVol0, lbVol1, lbVol2; uniform sampler2D lbCarte, lbEnv;
vec3 lbLire(vec4 c, vec2 uv) {            // une case de l'image des surfaces : lampes en haut, jour en bas
  vec2 t = vec2(630., 572.), p = c.xy + clamp(uv * c.zw, vec2(.5), c.zw - .5);
  vec3 a = texture2D(lbCarte, vec2(p.x / t.x, p.y / t.y * .5)).rgb, b = texture2D(lbCarte, vec2(p.x / t.x, p.y / t.y * .5 + .5)).rgb;
  return (a * a * lbLampes + b * b * lbJour) * lbPortee;
}
vec3 lbLumiere(vec3 p, vec3 n) {
  float toit = lbToit.x - lbToit.y * abs(p.x);
  if (n.y > .9 && p.y < .125) return lbLire(vec4(0., 0., 350., 300.), vec2(p.x / 14. + .5, p.z / 12. + .5));
  if (n.y < -.8 && p.y > toit - .06) return lbLire(vec4(350., 0., 280., 240.), vec2(p.x / 14. + .5, p.z / 12. + .5));
  if (n.z > .9 && p.z < -5.83) return lbLire(vec4(0., 300., 280., 172.), vec2(p.x / 14. + .5, p.y / 8.6));
  if (n.z < -.9 && p.z > 5.83) return lbLire(vec4(280., 300., 280., 172.), vec2(p.x / 14. + .5, p.y / 8.6));
  if (n.x > .9 && p.x < -6.83) return lbLire(vec4(0., 472., 240., 100.), vec2(p.z / 12. + .5, p.y / 5.));
  if (n.x < -.9 && p.x > 6.83) return lbLire(vec4(240., 472., 240., 100.), vec2(p.z / 12. + .5, p.y / 5.));
  vec3 q = (p + n * .16 - lbMin) / (lbMax - lbMin);      // une case devant la surface : jamais dans le meuble ni derrière lui
  vec4 a = texture(lbVol0, q), b = texture(lbVol1, q), c = texture(lbVol2, q);
  vec3 dl = (vec3(a.a, b.a, c.r) * 2. - 1.) * lbRatio, dj = (c.gba * 2. - 1.) * lbRatio;
  return (a.rgb * a.rgb * max(.12, 1. + dot(dl, n)) * lbLampes + b.rgb * b.rgb * max(.12, 1. + dot(dj, n)) * lbJour) * lbPortee;
}
`;
const CALCUL = /* glsl */`
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse ) && defined( RE_IndirectSpecular )
if (lbForce > 0.) {
  mat3 lbRot = mat3(lbLocal);
  vec3 lbP = (lbLocal * vec4((- vViewPosition) * mat3(viewMatrix) + cameraPosition, 1.)).xyz;
  if (abs(lbP.x) < 7. && abs(lbP.z) < 6.1 && lbP.y > .05 && lbP.y < lbToit.x - lbToit.y * abs(lbP.x) + .02) {
    float lbD = lbForce * (1. - smoothstep(5.95, 6.1, abs(lbP.z)));        // on passe à la lumière de la rue sur le seuil
    vec3 lbN = lbRot * (normal * mat3(viewMatrix)), lbL = lbLumiere(lbP, lbN);
    reflectedLight.directDiffuse *= 1. - lbD; reflectedLight.directSpecular *= 1. - lbD; irradiance *= 1. - lbD;
    iblIrradiance = mix(iblIrradiance, lbL * PI, lbD);
    #if defined( ENVMAP_TYPE_CUBE_UV )
      vec3 lbR = normalize(mix(reflect(- geometryViewDir, normal), normal, material.roughness * material.roughness));
      lbR = lbRot * (lbR * mat3(viewMatrix));                              // reflets de la pièce, recalés sur ses murs
      vec3 lbA = (vec3(7., 5., 6.) - lbP) / lbR, lbB = (vec3(-7., 0., -6.) - lbP) / lbR, lbC = max(lbA, lbB);
      vec3 lbS = textureCubeUV(lbEnv, normalize(lbP + lbR * max(min(min(lbC.x, lbC.y), lbC.z), 0.) - vec3(0., 2.5, 0.)), material.roughness).rgb;
      radiance = mix(radiance, lbS * min(1., .2 + dot(lbL, vec3(.3, .6, .1)) * 2.4), lbD);
    #endif
  }
}
#endif
`;

async function lire(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url} : ${r.status}`);
  let o = new Uint8Array(await r.arrayBuffer());       // certains serveurs décompressent déjà : on se fie à la signature gzip
  if (o[0] === 0x1f && o[1] === 0x8b) o = new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const k = new DataView(o.buffer).getUint32(0, true), e = JSON.parse(new TextDecoder().decode(o.subarray(4, 4 + k))), [nx, ny, nz] = e.n, N = nx * ny * nz, d = o.subarray(4 + k);
  if (d.length !== N * 12) throw new Error(`${url} : taille inattendue`);
  const vol = [0, 1, 2].map((t) => {
    const v = new Uint8Array(N * 4);
    for (let c = 0; c < 4; c++) { let i = (t * 4 + c) * N, j = c; for (let l = 0; l < ny * nz; l++) for (let x = 0, s = 0; x < nx; x++, j += 4) v[j] = s = (s + d[i++]) & 255; }
    const T = new THREE.Data3DTexture(v, nx, ny, nz); T.format = THREE.RGBAFormat; T.minFilter = T.magFilter = THREE.LinearFilter; T.unpackAlignment = 1; T.needsUpdate = true; return T;
  });
  return { ...e, vol };
}
async function image(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url} : ${r.status}`);
  return createImageBitmap(await r.blob(), { colorSpaceConversion:'none', premultiplyAlpha:'none' });
}
function panorama(img, portee) {                       // image en racine carrée vers une vraie texture de lumière
  const c = document.createElement('canvas'); c.width = HAUT; c.height = HAUT / 2; const x = c.getContext('2d', { willReadFrequently:true }); x.drawImage(img, 0, 0, HAUT, HAUT / 2);
  const p = x.getImageData(0, 0, HAUT, HAUT / 2).data, v = new Uint16Array(p.length), T = new Uint16Array(256).map((_, i) => THREE.DataUtils.toHalfFloat((i / 255) ** 2 * portee)), un = THREE.DataUtils.toHalfFloat(1);
  for (let y = 0; y < HAUT / 2; y++) for (let k = 0; k < HAUT; k++) { const i = (y * HAUT + k) * 4, j = ((HAUT / 2 - 1 - y) * HAUT + k) * 4; v[j] = T[p[i]]; v[j + 1] = T[p[i + 1]]; v[j + 2] = T[p[i + 2]]; v[j + 3] = un; }
  const t = new THREE.DataTexture(v, HAUT, HAUT / 2, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export function creerLumiere({ renderer, pmrem, dossier = './lumiere/' }) {
  const v3 = vide(THREE.Data3DTexture), v2 = vide(THREE.DataTexture);
  const U = { lbForce:0, lbPortee:4, lbRatio:1, lbMin:new THREE.Vector3(), lbMax:new THREE.Vector3(1, 1, 1), lbJour:new THREE.Color(1, 1, 1), lbLampes:new THREE.Color(1, 1, 1), lbToit:new THREE.Vector2(), lbLocal:new THREE.Matrix4(), lbVol0:v3, lbVol1:v3, lbVol2:v3, lbCarte:v2, lbEnv:v2 };
  for (const k in U) U[k] = { value:U[k] };
  let lieu = null, etat = 'attente', cible = 1;         // attente, charge, pret, echec

  // À appeler dans le onBeforeCompile d'une matière qui a déjà le sien ; les autres MeshStandardMaterial passent ici d'elles-mêmes.
  function brancher(s, r) {
    if (r !== renderer) return;                        // la fiche produit et le miroir ont leur propre éclairage
    Object.assign(s.uniforms, U);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + PARS).replace('#include <lights_fragment_maps>', CALCUL);
  }
  THREE.MeshStandardMaterial.prototype.onBeforeCompile = brancher;

  async function charger() {
    etat = 'charge';
    try {
      const d = dossier + lieu.id + '/', [v, carte, ref] = await Promise.all([lire(d + 'volume.bin.gz'), image(d + 'carte.webp'), image(d + 'reflets.webp')]);
      const c = new THREE.Texture(carte); c.flipY = false; c.generateMipmaps = false; c.minFilter = c.magFilter = THREE.LinearFilter; c.needsUpdate = true;
      const p = panorama(ref, v.reflets); U.lbEnv.value = pmrem.fromEquirectangular(p).texture; p.dispose();
      [U.lbVol0.value, U.lbVol1.value, U.lbVol2.value] = v.vol; U.lbCarte.value = c;
      U.lbPortee.value = v.portee; U.lbRatio.value = v.ratio; U.lbMin.value.fromArray(v.min); U.lbMax.value.fromArray(v.max); U.lbToit.value.fromArray(v.toit);
      U.lbLocal.value.copy(lieu.groupe.matrixWorld).invert(); etat = 'pret';
    } catch (e) { etat = 'echec'; console.warn('Lumière Blender indisponible, éclairage habituel conservé :', e.message); }
  }

  return {
    brancher,
    get etat() { return etat; }, get force() { return U.lbForce.value; },
    activer(oui) { cible = oui ? 1 : 0; },
    // ombres : les taches sombres peintes sous les meubles, inutiles quand la vraie ombre est là
    placer({ id, groupe, ombres }) { lieu = { id, groupe, ombres }; },
    /** jour : part de lumière du jour, 0 la nuit à 1 en plein midi ; teinte : couleur du soleil à cette heure */
    avancer(dt, pos, jour, teinte) {
      if (!lieu) return;
      if (etat === 'attente' && cible && !navigator.connection?.saveData) { const m = lieu.groupe.matrixWorld.elements; if (Math.hypot(pos.x - m[12], pos.z - m[14]) < PRES) charger(); return; }
      if (etat !== 'pret') return;
      const f = U.lbForce.value, g = f + Math.sign(cible - f) * Math.min(Math.abs(cible - f), dt / FONDU);
      if (g !== f) { U.lbForce.value = g; if ((g > .5) !== (f > .5)) lieu.ombres.forEach((o) => { o.visible = g <= .5; }); }
      U.lbLampes.value.setScalar(NUIT + (1 - NUIT) * jour);
      U.lbJour.value.copy(teinte).lerp(BLANC, .55).multiplyScalar(jour);
    },
  };
}
const BLANC = new THREE.Color(1, 1, 1);
