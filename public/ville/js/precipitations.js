// Neige, pluie, pétales, feuilles et lucioles : deux nuages de petites images déplacés par la carte graphique, sans calcul par flocon dans le jeu.
// Un volume de 32 m suit le joueur. Ce qui passe sous un toit est caché grâce à la carte des hauteurs de manteau.js.
import * as THREE from 'three';
import { GLSL_HAUTEUR } from './manteau.js';

const BOITE = new THREE.Vector3(32, 16, 32);
const FORMES = { neige:0, petales:1, feuilles:2, lucioles:3 };
const CHUTE = { neige:-1.1, petales:-.55, feuilles:-.9, lucioles:0 };
const TETE = /* glsl */`
attribute vec4 graine; uniform vec3 uDecal, uBoite, uAxe, uTon; uniform float uGros, uDensite, uTemps, uNuit, uOndule; uniform int uForme;
varying vec2 vQ; varying float vA; varying vec3 vC;
${GLSL_HAUTEUR}
vec3 autour(vec3 p) { vec3 c = cameraPosition + vec3(0., 4., 0.) - uBoite * .5; return mod(p - c, uBoite) + c; }
vec3 lampes(vec3 p) { return vec3(1., .72, .42) * uNuit * .75 * smoothstep(15., 5., length(p.xz)) * smoothstep(7., 3., p.y); }   // reflet des lanternes de la place
`;
const PIED = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';

export function creerPrecipitations({ scene, haut }) {
  const nuage = (n, vertex, fragment, plus = {}) => {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), s = new Float32Array(n * 4); for (let i = 0; i < s.length; i++) s[i] = Math.random();
    g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('graine', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
    const u = { amHaut:haut, uDecal:{ value:new THREE.Vector3() }, uBoite:{ value:BOITE }, uAxe:{ value:new THREE.Vector3(0, -1, 0) }, uTon:{ value:new THREE.Color() }, uDensite:{ value:0 }, uTemps:{ value:0 }, uNuit:{ value:0 }, uOndule:{ value:.35 }, uGros:{ value:1 }, uForme:{ value:0 }, ...plus };
    const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:u, vertexShader:TETE + vertex, fragmentShader:'varying vec2 vQ; varying float vA; varying vec3 vC; uniform int uForme;\nvoid main(){' + fragment + PIED }));
    o.frustumCulled = false; o.renderOrder = -1; o.visible = false; o.max = n; scene.add(o); return o;
  };

  const flocons = nuage(7000, /* glsl */`
  void main() {
    vQ = position.xy * 2.; float v = floor(graine.w * 3.) * .25 + .75, t = uTemps * (.6 + graine.x), a = graine.w * 61.;
    vec3 p = graine.xyz * uBoite + uDecal * v;
    p.xz += vec2(sin(t + a), cos(t * .8 + a * 1.7)) * uOndule * (uForme == 0 ? 1. : 2.4);
    if (uForme == 3) p.y += sin(t * .7 + a) * .6;
    p = autour(p); if (uForme == 3) p.y = .3 + graine.y * 2.6 + sin(t * .7 + a) * .3;
    vec4 mv = viewMatrix * vec4(p, 1.); float loin = -mv.z;
    float ici = step(fract(graine.w * 97.31), uDensite) * step(amHauteur(p.xz) + .02, p.y) * step(.35, loin);
    vA = smoothstep(16., 11., length(p.xz - cameraPosition.xz)) * smoothstep(.35, 1.3, loin);
    vC = uTon + lampes(p);
    if (uForme == 0) { float s = max(mix(.034, .085, graine.x * graine.x), loin * .0062) * uGros; mv.xy += position.xy * s; vA *= .95; }
    else if (uForme == 3) { mv.xy += position.xy * .22; vA *= pow(.5 + .5 * sin(t * 1.9 + a), 3.); vC = vec3(1.5, 1.35, .35); }
    else {
      float s = uForme == 1 ? .085 : .17, r = t * 1.6 + a, k = sin(t * 1.3 + a) * 1.2; vec2 q = mat2(cos(r), sin(r), -sin(r), cos(r)) * position.xy * s;
      mv.xyz += vec3(q.x, q.y * cos(k), q.y * sin(k));
      vec3 c = uForme == 1 ? mix(vec3(1., .62, .74), vec3(1., .86, .9), graine.x) : mix(vec3(.75, .14, .03), vec3(.95, .55, .06), graine.x); vC *= c * (.72 + .28 * cos(k));
    }
    gl_Position = ici > .5 ? projectionMatrix * mv : vec4(2., 2., 2., 0.);
  }`, /* glsl */`
    float r = length(vQ), a;
    if (uForme == 0) a = 1. - smoothstep(.35, 1., r);
    else if (uForme == 3) a = pow(max(0., 1. - r), 2.5) + step(r, .12);
    else { float w = uForme == 1 ? .62 : .5; a = 1. - smoothstep(.85, 1., length(vec2(vQ.x / (w * (1.05 - .35 * vQ.y)), vQ.y))); if (uForme == 2) a *= 1. - .35 * (1. - smoothstep(.02, .07, abs(vQ.x))); }
    a *= vA; if (a < .02) discard; gl_FragColor = vec4(vC, a);`);

  const pluie = nuage(5200, /* glsl */`
  void main() {
    vQ = position.xy * 2.; vec3 p = autour(graine.xyz * uBoite + uDecal * (floor(graine.w * 3.) * .25 + .75)), vue = cameraPosition - p; float loin = length(vue);
    float ici = step(fract(graine.w * 97.31), uDensite) * step(amHauteur(p.xz) + .1, p.y) * step(.6, loin);
    vA = smoothstep(16., 10., length(vue.xz)) * smoothstep(.6, 2., loin) * .62; vC = uTon + lampes(p);
    p += normalize(cross(uAxe, vue)) * position.x * max(.012, loin * .0021) + uAxe * position.y * .8;
    gl_Position = ici > .5 ? projectionMatrix * viewMatrix * vec4(p, 1.) : vec4(2., 2., 2., 0.);
  }`, 'gl_FragColor = vec4(vC, vA * (1. - abs(vQ.x)) * smoothstep(-1., .6, vQ.y) );');

  const eclats = nuage(900, /* glsl */`
  void main() {
    vQ = position.xy * 2.; float t = uTemps * 2.4 + graine.w * 9., k = floor(t), f = fract(t); vec2 h = fract(graine.xz + vec2(k * .7548, k * .5698));
    vec3 p = vec3(h.x * 26., 0., h.y * 26.); vec2 c = cameraPosition.xz - 13.; p.xz = mod(p.xz - c, 26.) + c; p.y = max(amHauteur(p.xz), 0.) + .025;
    float ici = step(graine.y, uDensite); vA = (1. - f) * .55 * smoothstep(13., 8., length(p.xz - cameraPosition.xz)); vC = uTon + lampes(p);
    p.xz += position.xy * (.05 + .2 * f);
    gl_Position = ici > .5 ? projectionMatrix * viewMatrix * vec4(p, 1.) : vec4(2., 2., 2., 0.);
  }`, 'float r = length(vQ); gl_FragColor = vec4(vC, vA * smoothstep(.6, .8, r) * (1. - smoothstep(.85, 1., r)));');

  const avancer = (o, dt, vx, vy, vz) => { const d = o.material.uniforms.uDecal.value; d.set((d.x + vx * dt) % (BOITE.x * 4), (d.y + vy * dt) % (BOITE.y * 4), (d.z + vz * dt) % (BOITE.z * 4)); };
  let forme = 'neige', part = 1, T = 0;
  return {
    objets:[flocons, pluie, eclats],
    qualite(p) { part = p; for (const o of [flocons, pluie, eclats]) o.geometry.instanceCount = Math.round(o.max * p); },
    /** voulu : [forme, densité] ; e : état du ciel lissé par meteo.js ; ton : lumière ambiante */
    maj(dt, voulu, e, nuit, ton) {
      T = (T + dt) % 3600; const F = flocons.material.uniforms;
      if (voulu[0] !== forme && F.uDensite.value < .004) forme = voulu[0];                    // on laisse retomber les flocons avant de lâcher les feuilles
      F.uDensite.value += ((voulu[0] === forme ? voulu[1] : 0) - F.uDensite.value) * Math.min(1, dt * .9); F.uForme.value = FORMES[forme];
      F.uGros.value = 1 + Math.min(.6, e.vent * .08); F.uOndule.value = .35 + Math.min(.5, e.vent * .08); pluie.material.uniforms.uDensite.value = e.pluie; eclats.material.uniforms.uDensite.value = e.pluie * .9;
      flocons.visible = F.uDensite.value > .003; pluie.visible = eclats.visible = e.pluie > .01;
      const v = forme === 'lucioles' ? 0 : e.vent; avancer(flocons, dt, v, CHUTE[forme] * (1 + e.vent * .12), v * .45); avancer(pluie, dt, e.vent * 1.3, -13, e.vent * .6);
      pluie.material.uniforms.uAxe.value.set(e.vent * 1.3, -13, e.vent * .6).normalize();
      for (const o of [flocons, pluie, eclats]) { const u = o.material.uniforms; u.uTemps.value = T; u.uNuit.value = nuit; u.uTon.value.copy(ton); }
    },
    get densite() { return flocons.material.uniforms.uDensite.value; }, get forme() { return forme; },
  };
}
