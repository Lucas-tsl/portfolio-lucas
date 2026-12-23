// Version C : Babylon.js 9, même boutique et même lumière Blender que la version B.
import * as B from './vendor/babylon.js';
import { lirePaquet, famille, DONNEES, FAMILLES, SURFACES, PIECE, EXPOSITION, CHAMP } from './commun.js';

const v3 = (v) => new B.Vector3(...v);

// PBRMaterial garde ses reflets ; couleur, matière et lumière diffuse viennent des sommets et de la carte de lumière.
// Le « lightmap » intégré de Babylon s'ajoute à l'image sans tenir compte de la couleur des objets, d'où ce greffon.
class LumiereBlender extends B.MaterialPluginBase {
  constructor(m, carte, emax, portee) { super(m, 'LumiereBlender', 200, { LUM0: false, LUM1: false }, false); Object.assign(this, { carte, emax, portee }); this._pluginManager._addPlugin(this); this._enable(true); }
  prepareDefines(d) { d[`LUM${+!!this.carte}`] = true; }
  getClassName() { return 'LumiereBlender'; }
  getAttributes(a) { a.push('col', 'emi', 'reg', 'lum'); }
  getSamplers(s) { if (this.carte) s.push('carteLum'); }
  isReadyForSubMesh() { return !this.carte || this.carte.isReady(); }
  bindForSubMesh(u) { if (this.carte) u.setTexture('carteLum', this.carte); }
  getCustomCode(type) {
    const T = this.carte ? 'vec2' : 'vec3', p = this.portee.toFixed(2);
    if (type === 'vertex') return {
      CUSTOM_VERTEX_DEFINITIONS: `attribute vec3 col; attribute vec3 emi; attribute vec3 reg; attribute ${T} lum; varying vec3 vCol; varying vec3 vEmi; varying vec3 vReg; varying ${T} vLum;`,
      CUSTOM_VERTEX_MAIN_END: `vCol = col * col; vEmi = emi * emi * ${this.emax.toFixed(4)}; vReg = reg; vLum = ${this.carte ? 'lum' : `lum * lum * ${p}`};`,
    };
    return {
      CUSTOM_FRAGMENT_BEGIN: `varying highp vec3 vCol; varying highp vec3 vEmi; varying highp vec3 vReg; varying highp ${T} vLum; ${this.carte ? 'uniform sampler2D carteLum;' : ''}`,
      CUSTOM_FRAGMENT_UPDATE_ALBEDO: 'surfaceAlbedo *= vCol;', CUSTOM_FRAGMENT_UPDATE_ALPHA: 'alpha *= vReg.z;',
      CUSTOM_FRAGMENT_UPDATE_METALLICROUGHNESS: 'metallicRoughness = vec2(vReg.y, vReg.x);',
      CUSTOM_FRAGMENT_BEFORE_FINALCOLORCOMPOSITION: `
        vec3 lumiere = ${this.carte ? `texture2D(carteLum, vLum).rgb; lumiere *= lumiere * ${p}` : 'vLum'};
        finalIrradiance = lumiere * surfaceAlbedo * (1. - vReg.y); finalDiffuse = vec3(0.); finalEmissive = vEmi;
        finalRadianceScaled *= min(1., .2 + dot(lumiere, vec3(.3, .6, .1)) * 2.4);`,
    };
  }
}

export async function creer(toile) {
  const moteur = new B.Engine(toile, true, { useExactSrgbConversions: true, powerPreference: 'high-performance', audioEngine: false }), scene = new B.Scene(moteur);
  scene.useRightHandedSystem = true; scene.clearColor = new B.Color4(0, 0, 0, 1); scene.skipPointerMovePicking = true; scene.detachControl();
  const camera = new B.FreeCamera('c', B.Vector3.Zero(), scene); camera.fov = CHAMP * Math.PI / 180; camera.minZ = .05; camera.maxZ = 60;
  const image = scene.imageProcessingConfiguration; image.toneMappingEnabled = true; image.toneMappingType = B.ImageProcessingConfiguration.TONEMAPPING_ACES;
  image.exposure = EXPOSITION / .6;                                    // Three.js divise par .6 dans son ACES, Babylon non
  const compteur = new B.SceneInstrumentation(scene);

  const charger = (nom, o = {}) => new Promise((ok, non) => { const t = new B.Texture(DONNEES + nom, scene, { invertY: false, samplingMode: B.Texture.TRILINEAR_SAMPLINGMODE, onLoad: () => ok(t), onError: (m) => non(new Error(`${nom} : ${m}`)), ...o }); t.anisotropicFilteringLevel = 8; });
  const [geo, lum, carte, atlas, sol, bois, plafond, dehors, reflets] = await Promise.all([lirePaquet(DONNEES + 'boutique.bin.gz'), lirePaquet(DONNEES + 'lumiere.bin.gz'),
    charger('lumiere.webp', { noMipmap: true, samplingMode: B.Texture.BILINEAR_SAMPLINGMODE }), charger('atlas.webp'), charger('sol.webp'), charger('bois.webp'), charger('plafond.webp'), charger('dehors.webp', { noMipmap: true }),
    new Promise((ok, non) => { const t = new B.HDRCubeTexture(DONNEES + 'reflets.hdr', scene, 256, false, true, false, true, () => ok(t), (m) => non(new Error(m))); })]);
  atlas.hasAlpha = true; scene.environmentTexture = reflets;
  reflets.rotationY = Math.PI / 2;                                     // Babylon place le centre du panorama vers -z, Three.js vers +x
  reflets.boundingBoxPosition = v3(PIECE.centre); reflets.boundingBoxSize = v3(PIECE.max.map((x, i) => x - PIECE.min[i]));   // reflets recalés sur les murs

  const maillage = (nom, P, U, I, N) => {
    const m = new B.Mesh(nom, scene), d = new B.VertexData(); d.positions = P; d.uvs = U; d.indices = I; d.applyToMesh(m);
    if (N) m.setVerticesBuffer(new B.VertexBuffer(moteur, N, B.VertexBuffer.NormalKind, false, false, 3, false, 0, 3, B.VertexBuffer.BYTE, true));
    m.isPickable = false; m.alwaysSelectAsActiveMesh = true; m.freezeWorldMatrix(); return m;
  };
  for (const nom of FAMILLES) {
    const f = famille(geo, nom), surface = SURFACES.includes(nom), verre = nom === 'verre', o = maillage(nom, f.P, f.U, f.I, f.N);
    for (const k of ['col', 'emi', 'reg']) o.setVerticesBuffer(new B.VertexBuffer(moteur, f[k], k, false, false, 3, false, 0, 3, B.VertexBuffer.UNSIGNED_BYTE, true));
    o.setVerticesBuffer(surface ? new B.VertexBuffer(moteur, lum.t[nom + '_lum'], 'lum', false, false, 2, false, 0, 2, B.VertexBuffer.UNSIGNED_SHORT, true)
      : new B.VertexBuffer(moteur, lum.t[nom + '_lum'], 'lum', false, false, 3, false, 0, 3, B.VertexBuffer.UNSIGNED_BYTE, true));
    const m = new B.PBRMaterial(nom, scene); m.albedoTexture = { sol, bois, plafond }[nom] ?? atlas; m.metallic = 1; m.roughness = 1; m.backFaceCulling = false; m.twoSidedLighting = true; m.sideOrientation = 1; m.useRadianceOcclusion = m.useHorizonOcclusion = false; m.useRadianceOverAlpha = m.useSpecularOverAlpha = false;
    m.transparencyMode = verre ? B.PBRMaterial.PBRMATERIAL_ALPHABLEND : B.PBRMaterial.PBRMATERIAL_OPAQUE;
    if (verre) { m.useAlphaFromAlbedoTexture = true; m.disableDepthWrite = true; o.alphaIndex = 1; }
    new LumiereBlender(m, surface ? carte : null, geo.emax, lum.portee); o.material = m;
  }

  // place vue par les fenêtres
  const ciel = maillage('ciel', new Float32Array([-1, -1, 1, 3, -1, 1, -1, 3, 1]), new Float32Array(6), [0, 1, 2]), vue = new B.ShaderMaterial('ciel', scene, {
    vertexSource: 'precision highp float; attribute vec3 position; uniform vec3 oeil, avant, droite, haut; varying vec3 d; void main(){ d = avant + droite * position.x + haut * position.y; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentSource: 'precision highp float; uniform sampler2D t; uniform vec3 oeil; varying vec3 d; void main(){ vec3 n = normalize(d), o = oeil - vec3(0., 1.65, 0.); float b = dot(o, n); n = normalize(o + n * (sqrt(b * b - dot(o, o) + 1600.) - b)); vec2 u = vec2(.5 + atan(n.x, -n.z) / 6.2831853, .5 - asin(n.y) / 3.1415927); gl_FragColor = vec4(texture2D(t, u).rgb, 1.); }',
  }, { attributes: ['position'], uniforms: ['oeil', 'avant', 'droite', 'haut'], samplers: ['t'] });
  vue.setTexture('t', dehors); vue.backFaceCulling = false; vue.disableDepthWrite = true; vue.depthFunction = 515; ciel.material = vue;   // 515 : LEQUAL, dessiné au fond

  // néons et halos ; les fausses ombres peintes n'ont plus lieu d'être
  await Promise.all(geo.effets.map(async (e, i) => {
    if (e.ombre) return;
    const o = maillage('effet' + i, geo.t[`effet${i}_P`], geo.t[`effet${i}_U`], [...Array(geo.t[`effet${i}_P`].length / 3).keys()]), m = new B.PBRMaterial('effet' + i, scene);
    m.unlit = true; m.albedoColor = new B.Color3(...e.col); m.alpha = e.op; m.alphaMode = e.add ? 1 : 2; m.backFaceCulling = false; m.disableDepthWrite = true; m.transparencyMode = B.PBRMaterial.PBRMATERIAL_ALPHABLEND;
    if (e.map >= 0) { m.albedoTexture = await charger(`effet${e.map}.webp`); m.albedoTexture.hasAlpha = true; m.useAlphaFromAlbedoTexture = true; }
    o.material = m; o.alphaIndex = 5;
  }));
  await scene.whenReadyAsync();

  let l = 1, h = 1;
  return {
    nom: 'Babylon.js 9, lumière Blender', plan: geo.plan, moteur, scene,
    taille(L, H, ratio) { l = L; h = H; moteur.setHardwareScalingLevel(1 / ratio); moteur.setSize(Math.round(L * ratio), Math.round(H * ratio)); },
    rendre(visite) {
      camera.position.set(...visite.oeil); camera.setTarget(v3(visite.cible));
      const a = v3(visite.cible).subtract(camera.position).normalize(), d = B.Vector3.Cross(a, B.Vector3.Up()).normalize(), k = Math.tan(camera.fov / 2);
      vue.setVector3('oeil', camera.position); vue.setVector3('avant', a); vue.setVector3('droite', d.scale(k * l / h)); vue.setVector3('haut', B.Vector3.Cross(d, a).scale(k));
      moteur.beginFrame(); scene.render(); moteur.endFrame();
    },
    infos: () => ({ objets: compteur.drawCallsCounter.current, triangles: Math.round(scene.getActiveIndices() / 3), programmes: Object.keys(moteur._compiledEffects).length }),
  };
}
