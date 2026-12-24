// Lumière calculée d'avance dans Blender (tools/ville/labo/volume.py), appliquée à tout ce qui se trouve dans une boutique :
// meubles, produits, personnages, objet tenu en main. Rien à préparer dans la scène, c'est la position de chaque pixel qui compte.
//  · les quatre boutiques ont la même coque : leurs relevés sont empilés dans les mêmes textures ;
//  · dans l'air de la pièce : un relevé tous les 16 cm (couleur moyenne et direction d'où vient la lumière) ;
//  · sur le sol, les murs et le toit : une image plus fine, qui porte les ombres sous les meubles ;
//  · les lampes et le jour sont séparés : le jeu les additionne selon l'heure.
// Tant que les fichiers ne sont pas arrivés, s'ils manquent ou si le visiteur économise ses données, la boutique garde l'éclairage d'origine.
import * as THREE from 'three';

const FONDU = 1.2;                               // secondes d'apparition
const NUIT = .74;                                // lampes tamisées la nuit : le halo du jeu ajoute déjà sa lumière autour du blanc
const HAUT = 1024;                               // largeur du panorama : même format de reflets que l'environnement de la ville
const vide = (T) => { const t = new T(new Uint8Array(4), 1, 1, ...(T === THREE.Data3DTexture ? [1] : [])); t.format = THREE.RGBAFormat; t.needsUpdate = true; return t; };

const PARS = /* glsl */`
const float lbSeuil = .45;                 // au-dessus, un blanc commence à perdre son détail
uniform float lbForce[4], lbPortee, lbRatio, lbEtages; uniform vec3 lbMin, lbMax, lbJour, lbLampes; uniform vec2 lbToit; uniform mat4 lbLocal[4]; uniform vec3 lbOu[4];
uniform highp sampler3D lbVol0, lbVol1, lbVol2; uniform sampler2D lbCarte, lbEnv;
vec3 lbLire(int b, vec4 c, vec2 uv) {     // une case de l'image des surfaces : lampes en haut, jour en bas ; quatre boutiques en carré
  vec2 t = vec2(1260., 1144.), p = c.xy + clamp(uv * c.zw, vec2(.5), c.zw - .5) + vec2(b % 2 == 1 ? 630. : 0., 0.);
  float h = b > 1 ? .5 : 0.;
  vec3 j = texture2D(lbCarte, vec2(p.x / t.x, (p.y + 572.) / t.y * .5 + h)).rgb, a = texture2D(lbCarte, vec2(p.x / t.x, p.y / t.y * .5 + h)).rgb;
  return (a * a * lbLampes + j * j * lbJour) * lbPortee;
}
vec3 lbDoux(vec3 c) {                     // tout près d'une rampe, le relevé est très fort : on adoucit le haut sans toucher au reste, sinon étagères et étiquettes sont brûlées
  float l = dot(c, vec3(.3, .6, .1)), d = max(0., l - lbSeuil);
  return c * (min(l, lbSeuil) + d / (1. + d * 2.)) / max(l, .0001);
}
vec3 lbLumiere(int k, vec3 p, vec3 n) {
  float toit = lbToit.x - lbToit.y * abs(p.x);
  if (n.y > .9 && p.y < .125) return lbLire(k, vec4(0., 0., 350., 300.), vec2(p.x / 14. + .5, p.z / 12. + .5));
  if (n.y < -.8 && p.y > toit - .06) return lbLire(k, vec4(350., 0., 280., 240.), vec2(p.x / 14. + .5, p.z / 12. + .5));
  if (n.z > .9 && p.z < -5.844) return lbLire(k, vec4(0., 300., 280., 172.), vec2(p.x / 14. + .5, p.y / 8.6));
  if (n.z < -.9 && p.z > 5.844) return lbLire(k, vec4(280., 300., 280., 172.), vec2(p.x / 14. + .5, p.y / 8.6));
  if (n.x > .9 && p.x < -6.844) return lbLire(k, vec4(0., 472., 240., 100.), vec2(p.z / 12. + .5, p.y / 5.));
  if (n.x < -.9 && p.x > 6.844) return lbLire(k, vec4(240., 472., 240., 100.), vec2(p.z / 12. + .5, p.y / 5.));
  vec3 q = (p + n * .16 - lbMin) / (lbMax - lbMin);      // une case devant la surface : jamais dans le meuble ni derrière lui
  q.y = (float(k) + clamp(q.y, .5 / lbEtages, 1. - .5 / lbEtages)) / 4.;
  vec4 a = texture(lbVol0, q), b = texture(lbVol1, q), c = texture(lbVol2, q);
  vec3 dl = (vec3(a.a, b.a, c.r) * 2. - 1.) * lbRatio, dj = (c.gba * 2. - 1.) * lbRatio;
  return (a.rgb * a.rgb * max(.12, 1. + dot(dl, n)) * lbLampes + b.rgb * b.rgb * max(.12, 1. + dot(dj, n)) * lbJour) * lbPortee;
}
`;
// Avant les lampes du jeu : où est ce pixel ? Dans une boutique éclairée, ni soleil, ni ombre, ni lampe à calculer : c'est le plus gros du travail.
const AVANT = /* glsl */`
int lbK = -1; float lbD = 0.; vec3 lbP, lbN; mat3 lbRot;
vec3 lbM = (- vViewPosition) * mat3(viewMatrix) + cameraPosition;
for (int i = 0; i < 4; i++) if (lbForce[i] > 0. && abs(lbM.x - lbOu[i].x) < 7.2 && abs(lbM.z - lbOu[i].z) < 7.2) lbK = i;
if (lbK >= 0) {
  lbP = (lbLocal[lbK] * vec4(lbM, 1.)).xyz;
  if (abs(lbP.x) < 7. && abs(lbP.z) < 6.1 && lbP.y > .05 && lbP.y < lbToit.x - lbToit.y * abs(lbP.x) + .02) {
    lbD = lbForce[lbK] * (1. - smoothstep(5.95, 6.1, abs(lbP.z)));          // on passe à la lumière de la rue sur le seuil
    lbRot = mat3(lbLocal[lbK]); lbN = lbRot * (normal * mat3(viewMatrix));
  }
}
bool lbReste = lbD < .999;
`;
const LAMPES = AVANT + THREE.ShaderChunk.lights_fragment_begin
  .replaceAll('RE_Direct( directLight,', 'if ( directLight.visible && lbReste ) RE_Direct( directLight,')   // une lampe éteinte ou trop loin ne coûte plus rien
  .replaceAll('directLight.visible && receiveShadow', 'directLight.visible && receiveShadow && lbReste');
const CALCUL = /* glsl */`
if (lbReste) {
#include <lights_fragment_maps>
}
#if defined( RE_IndirectDiffuse ) && defined( RE_IndirectSpecular )
if (lbD > 0.) {
  vec3 lbL = lbDoux(lbLumiere(lbK, lbP, lbN));
  if (lbP.z > 5.335 && abs(lbP.x) > 2.45 && abs(lbP.x) < 6.05 && lbP.y > .92 && lbP.y < 2.6)   // vitrines : les spots de la boutique n'y arrivent pas, sans cela les produits sont noirs la nuit
    lbL += vec3(1.1, 1., .84) * max(0., .32 * (.55 + .45 * dot(lbN, vec3(0., .6, .8))) - dot(lbL, vec3(.3, .6, .1)));
  reflectedLight.directDiffuse *= 1. - lbD; reflectedLight.directSpecular *= 1. - lbD; irradiance *= 1. - lbD;
  iblIrradiance = mix(iblIrradiance, lbL * PI, lbD);
  #if defined( ENVMAP_TYPE_CUBE_UV )
    vec3 lbR = normalize(mix(reflect(- geometryViewDir, normal), normal, material.roughness * material.roughness));
    lbR = lbRot * (lbR * mat3(viewMatrix));                                // reflets de la pièce, recalés sur ses murs
    vec3 lbA = (vec3(7., 5., 6.) - lbP) / lbR, lbB = (vec3(-7., 0., -6.) - lbP) / lbR, lbC = max(lbA, lbB);
    vec3 lbS = textureCubeUV(lbEnv, normalize(lbP + lbR * max(min(min(lbC.x, lbC.y), lbC.z), 0.) - vec3(0., 2.5, 0.)), material.roughness).rgb;
    radiance = mix(radiance, lbS * min(1., .2 + dot(lbL, vec3(.3, .6, .1)) * 2.4), lbD);
  #endif
}
#endif
`;

async function image(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url} : ${r.status}`);
  return createImageBitmap(await r.blob(), { colorSpaceConversion:'none', premultiplyAlpha:'none' });
}
function pixels(img, w = img.width, h = img.height) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently:true }); x.drawImage(img, 0, 0, w, h); return x.getImageData(0, 0, w, h).data;
}
function panorama(img, portee) {                       // image en racine carrée vers une vraie texture de lumière
  const h = HAUT / 2, p = pixels(img, HAUT, h), v = new Uint16Array(p.length), T = new Uint16Array(256).map((_, i) => THREE.DataUtils.toHalfFloat((i / 255) ** 2 * portee)), un = THREE.DataUtils.toHalfFloat(1);
  for (let y = 0; y < h; y++) for (let k = 0; k < HAUT; k++) { const i = (y * HAUT + k) * 4, j = ((h - 1 - y) * HAUT + k) * 4; v[j] = T[p[i]]; v[j + 1] = T[p[i + 1]]; v[j + 2] = T[p[i + 2]]; v[j + 3] = un; }
  const t = new THREE.DataTexture(v, HAUT, h, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export function creerLumiere({ renderer, pmrem, dossier = './lumiere/' }) {
  const v3 = vide(THREE.Data3DTexture), v2 = vide(THREE.DataTexture), quatre = (f) => [0, 1, 2, 3].map(f);
  const U = { lbForce:[0, 0, 0, 0], lbPortee:4, lbRatio:1, lbEtages:1, lbMin:new THREE.Vector3(), lbMax:new THREE.Vector3(1, 1, 1), lbJour:new THREE.Color(1, 1, 1), lbLampes:new THREE.Color(1, 1, 1), lbToit:new THREE.Vector2(), lbLocal:quatre(() => new THREE.Matrix4()), lbOu:quatre(() => new THREE.Vector3()), lbVol0:v3, lbVol1:v3, lbVol2:v3, lbCarte:v2, lbEnv:v2 };
  for (const k in U) U[k] = { value:U[k] };
  const possible = !navigator.connection?.saveData, lieux = []; let etat = 'attente', cible = 1, M = null, vol = null, carte = null, dernier = null;   // etat : attente, charge, pret, echec

  // À appeler dans le onBeforeCompile d'une matière qui a déjà le sien ; les autres MeshStandardMaterial passent ici d'elles-mêmes.
  function brancher(s, r) {
    if (r !== renderer) return;                        // la fiche produit et le miroir ont leur propre éclairage
    Object.assign(s.uniforms, U);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + PARS).replace('#include <lights_fragment_begin>', LAMPES).replace('#include <lights_fragment_maps>', CALCUL);
  }
  THREE.MeshStandardMaterial.prototype.onBeforeCompile = brancher;

  function preparer(m) {
    M = m; const [nx, ny, nz] = m.n;
    vol = quatre(() => { const t = new THREE.Data3DTexture(new Uint8Array(nx * ny * 4 * nz * 4), nx, ny * 4, nz); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; return t; }).slice(0, 3);
    const c = document.createElement('canvas'); c.width = 1260; c.height = 2288; carte = new THREE.CanvasTexture(c); carte.flipY = false; carte.generateMipmaps = false; carte.minFilter = carte.magFilter = THREE.LinearFilter;
    U.lbPortee.value = m.portee; U.lbRatio.value = m.ratio; U.lbEtages.value = ny; U.lbMin.value.fromArray(m.min); U.lbMax.value.fromArray(m.max); U.lbToit.value.fromArray(m.toit);
  }
  function ranger(l, img) {                            // l'image déplie la pièce tranche par tranche ; on la remet en volume, à l'étage de la boutique
    const [nx, ny, nz] = M.n, C = M.colonnes, L = nx * C, bande = Math.ceil(nz / C) * ny, p = pixels(img), [a, b, c] = vol.map(t => t.image.data);
    if (img.width !== L || img.height !== bande * 8) throw new Error(`${l.id} : taille inattendue`);
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) {
      let i = ((Math.floor(z / C) * ny + y) * L + (z % C) * nx) * 4, j = ((z * ny * 4 + l.i * ny + y) * nx) * 4; const B = bande * L * 4;
      for (let x = 0; x < nx; x++, i += 4, j += 4) {
        a[j] = p[i]; a[j + 1] = p[i + 1]; a[j + 2] = p[i + 2]; a[j + 3] = p[i + 2 * B];
        b[j] = p[i + B]; b[j + 1] = p[i + B + 1]; b[j + 2] = p[i + B + 2]; b[j + 3] = p[i + 3 * B];
        c[j] = p[i + 4 * B]; c[j + 1] = p[i + 5 * B]; c[j + 2] = p[i + 6 * B]; c[j + 3] = p[i + 7 * B];
      }
    }
  }
  async function charger(l) {
    const d = dossier + l.id + '/', [v, c, r] = await Promise.all(['volume.webp', 'carte.webp', 'reflets.webp'].map(f => image(d + f)));
    ranger(l, v); carte.image.getContext('2d').drawImage(c, l.i % 2 * 630, l.i > 1 ? 1144 : 0);
    const p = panorama(r, M.reflets); l.env = pmrem.fromEquirectangular(p).texture; p.dispose();
    U.lbLocal.value[l.i].copy(l.groupe.matrixWorld).invert(); U.lbOu.value[l.i].setFromMatrixPosition(l.groupe.matrixWorld); l.pret = true;
  }
  function envoyer() { vol.forEach(t => { t.needsUpdate = true; }); carte.needsUpdate = true; [U.lbVol0.value, U.lbVol1.value, U.lbVol2.value] = vol; U.lbCarte.value = carte; }
  async function toutCharger(pos) {                    // la boutique la plus proche d'abord, les autres ensuite, en un seul envoi à la carte graphique
    etat = 'charge'; const rate = e => console.warn('Lumière Blender indisponible, éclairage habituel conservé :', e.message);
    try {
      const r = await fetch(dossier + 'mesures.json'); if (!r.ok) throw new Error(`mesures.json : ${r.status}`); preparer(await r.json());
      const [un, ...reste] = [...lieux].sort((a, b) => ecart(a, pos) - ecart(b, pos));
      await charger(un).catch(rate); if (un.pret) envoyer();
      await Promise.all(reste.map(l => charger(l).catch(rate))); if (reste.some(l => l.pret)) envoyer();
      etat = lieux.some(l => l.pret) ? 'pret' : 'echec';
    } catch (e) { etat = 'echec'; rate(e); }
    lieux.forEach(l => { if (!l.pret) l.lampes.forEach(o => { o.visible = true; }); });
  }
  const ecart = (l, pos) => { const m = l.groupe.matrixWorld.elements; return Math.hypot(pos.x - m[12], pos.z - m[14]); };

  return {
    brancher, lieux,
    get etat() { return etat; }, get forces() { return U.lbForce.value; },
    activer(oui) { cible = oui ? 1 : 0; },
    /** ombres : taches sombres peintes sous les meubles, inutiles quand la vraie ombre est là ; lampes : celles du jeu, rallumées seulement si la lumière Blender manque */
    placer(l) { lieux.push({ ...l, i:lieux.length, pret:false }); if (possible) l.lampes.forEach(o => { o.visible = false; }); },
    /** jour : part de lumière du jour, 0 la nuit à 1 en plein midi ; teinte : couleur du soleil à cette heure */
    avancer(dt, pos, jour, teinte) {
      if (etat === 'attente' && cible && lieux.length && possible) toutCharger(pos);
      const F = U.lbForce.value; let proche = null;
      for (const l of lieux) {
        if (!l.pret || U.lbCarte.value !== carte) continue;
        const f = F[l.i], g = f + Math.sign(cible - f) * Math.min(Math.abs(cible - f), dt / FONDU);
        if (g !== f) { F[l.i] = g; if ((g > .5) !== (f > .5)) l.ombres.forEach(o => { o.visible = g <= .5; }); }
        if (!proche || ecart(l, pos) < ecart(proche, pos)) proche = l;
      }
      if (proche && proche !== dernier) { dernier = proche; U.lbEnv.value = proche.env; }   // un seul panorama à la fois, celui de la boutique la plus proche
      U.lbLampes.value.setScalar(NUIT + (1 - NUIT) * jour);
      U.lbJour.value.copy(teinte).lerp(BLANC, .55).multiplyScalar(jour);
    },
  };
}
const BLANC = new THREE.Color(1, 1, 1);
