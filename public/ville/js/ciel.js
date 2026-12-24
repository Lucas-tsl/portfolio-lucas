// Ciel vivant : nappe de nuages, lune, aurore boréale, arc-en-ciel, éclairs et feux d'artifice.
// Un dôme dessiné après le décor (seuls les pixels de ciel sont calculés), et des points pour les feux.
import * as THREE from 'three';

const SOMMET = 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }';
const DOME = /* glsl */`
varying vec3 vD; uniform float uT, uCouvert, uNuit, uAurore, uArc, uEclair, uFin; uniform vec3 uGris, uLune, uVersArc;
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float br(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
float nappe(vec2 p) { float s = br(p) * .55 + br(p * 2.1 + 3.) * .28; if (uFin > .5) s += br(p * 4.3 + 9.) * .17; else s += .085; return s; }
void main() {
  vec3 d = normalize(vD), c = vec3(0.); float a = 0.; if (d.y < -.06) discard;
  // lune et son halo
  float l = dot(d, uLune); if (uNuit > .3 && l > .9) {
    float n = smoothstep(.3, .9, uNuit), disque = smoothstep(.99905, .99925, l);
    c += vec3(1., .96, .86) * n * (disque * (1.25 - .35 * br(d.xy * 60.)) + pow(l, 900.) * .22 + pow(l, 60.) * .05); a = max(a, disque * n);
  }
  // aurore : rideaux qui ondulent, vert en bas, violet en haut
  if (uAurore > .01 && d.y > .04) {
    float az = atan(d.x, -d.z), v = 0.; vec3 t = vec3(0.);
    for (int i = 0; i < 3; i++) {
      float k = float(i), base = .16 + k * .09 + .07 * sin(az * (2. + k) + uT * .05 + k * 2.) + .03 * sin(az * 7. - uT * .09 + k);
      float y = d.y - base; if (y < -.015 || y > .9 || (uFin < .5 && i == 2)) continue;   // hors du rideau : rien à calculer
      float plis = .45 + .55 * br(vec2(az * (14. + k * 5.) + sin(uT * .11 + k) * 2., uT * .25 + k * 9.));
      float r = smoothstep(-.015, .02, y) * exp(-max(y, 0.) * (7. - k)) * plis * smoothstep(.15, .6, br(vec2(az * 1.3 + k * 4., uT * .03)));
      t += mix(vec3(.10, .95, .45), vec3(.55, .18, .85), smoothstep(.02, .26, y)) * r;
    }
    c += t * uAurore * .46;
  }
  // arc-en-ciel
  if (uArc > .01) { float g = acos(clamp(dot(d, uVersArc), -1., 1.)), b = (g - .66) / .06; if (b > 0. && b < 1.) c += clamp(vec3(1.3 - abs(b * 4. - 3.3), 1.05 - abs(b * 4. - 2.1), .9 - abs(b * 4. - .9)) + vec3(.5, 0., .45) * smoothstep(.3, .0, b), 0., 1.) * sin(b * 3.1416) * uArc * .26 * smoothstep(0., .12, d.y); }
  // nuages : plus le temps est couvert, plus la nappe se referme
  vec2 p = d.xz / (max(d.y, 0.) + .16) * .9 + vec2(uT * .012, uT * .005);
  float n = 0., k = 0.; if (uCouvert > .02) { n = nappe(p); k = smoothstep(1. - uCouvert * 1.02, 1.32 - uCouvert * 1.02, n + uCouvert * .22) * mix(smoothstep(.0, .2, d.y), 1., smoothstep(.6, .95, uCouvert)) * .97; }
  vec3 g = vec3(0.); if (k > 0.) g = uGris * (.72 + .5 * smoothstep(.3, .8, nappe(p + .22))) + vec3(.65, .7, 1.) * uEclair * (.25 + n);
  gl_FragColor = vec4(c * (1. - k) + g * k, 1. - (1. - a) * (1. - k));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const PETITS = 230;                                      // étincelles par fusée
export function creerCiel({ scene, camera }) {
  const U = { uT:{ value:0 }, uCouvert:{ value:0 }, uNuit:{ value:0 }, uAurore:{ value:0 }, uArc:{ value:0 }, uEclair:{ value:0 }, uFin:{ value:1 }, uGris:{ value:new THREE.Color() }, uLune:{ value:new THREE.Vector3(-.42, .40, -.62).normalize() }, uVersArc:{ value:new THREE.Vector3(-.75, -.12, -.6).normalize() } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 40, 20), new THREE.ShaderMaterial({ side:THREE.BackSide, transparent:true, premultipliedAlpha:true, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, depthWrite:false, uniforms:U, vertexShader:SOMMET, fragmentShader:DOME }));
  dome.frustumCulled = false; dome.renderOrder = -9; scene.add(dome);

  /* ---------- Éclairs ---------- */
  const foudre = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color:'#dfe6ff', toneMapped:false, fog:false, side:THREE.DoubleSide, transparent:true })); foudre.visible = false; foudre.frustumCulled = false; scene.add(foudre);
  let eclair = 0, age = 9;
  function frapper() {                                   // un trait brisé et ses branches, à l'horizon ; renvoie la distance pour le retard du tonnerre
    const a = Math.random() * 6.283, D = 62, P = [], cote = [Math.cos(a), -Math.sin(a)];
    const trait = (x, y, bas, e, pente) => { while (y > bas) { const h = 2 + Math.random() * 2.6, x2 = x + (Math.random() - .5) * 3.4 + pente, y2 = Math.max(bas, y - h), e2 = e * .93; const S = [[x - e, y], [x + e, y], [x2 + e2, y2], [x - e, y], [x2 + e2, y2], [x2 - e2, y2]]; for (const [u, v] of S) P.push(Math.sin(a) * D + cote[0] * u, v, Math.cos(a) * D + cote[1] * u);
      if (e > .1 && Math.random() < .3) trait(x2, y2, y2 - 7 - Math.random() * 6, e * .5, pente + (Math.random() < .5 ? -1.6 : 1.6)); x = x2; y = y2; e = e2; } };
    trait(0, 44, 2, .22, (Math.random() - .5) * .8); foudre.geometry.dispose(); foudre.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); age = 0; return 1 + Math.random() * 1.6;
  }

  /* ---------- Feux d'artifice ---------- */
  const COULEURS = [['#ff4d5e', '#ffd9a0'], ['#ffd257', '#fff4d0'], ['#4fd67f', '#e8ffd9'], ['#66b7ff', '#ffffff'], ['#d982ff', '#ffc4e6'], ['#ffffff', '#ffcf6b']];
  const depart = new Float32Array(PETITS * 4); for (let i = 0; i < PETITS; i++) { const y = 1 - (i + .5) / PETITS * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996; depart.set([Math.cos(t) * r, y, Math.sin(t) * r, Math.random()], i * 4); }
  const fusees = [0, 1, 2, 3, 4].map(() => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PETITS * 3), 3)); g.setAttribute('d', new THREE.BufferAttribute(depart, 4));
    const u = { t:{ value:9 }, o:{ value:new THREE.Vector3() }, a:{ value:new THREE.Color() }, b:{ value:new THREE.Color() }, rayon:{ value:9 }, ech:{ value:500 } };
    const m = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:u,
      vertexShader:`attribute vec4 d; uniform float t, rayon, ech; uniform vec3 o, a, b; varying vec3 vC; void main(){ vec3 p; float k, s;
        if (t < 0.) { float q = clamp(1. + t / 1.1 - d.w * .16, 0., 1.); p = vec3(o.x + sin(q * 9.) * .15, mix(2., o.y, 1. - (1. - q) * (1. - q)), o.z); k = (1. - d.w) * .5; s = .16; vC = vec3(1., .75, .4) * k; }
        else { float e = 1. - exp(-2.4 * t); p = o + d.xyz * rayon * e * (.82 + .26 * d.w); p.y -= .9 * t * t; float vie = 1. - smoothstep(1.2 + d.w, 2.3 + d.w * .7, t); k = vie * (t > 1. ? .55 + .45 * sin(t * 38. + d.w * 90.) : 1.); s = .52; vC = mix(b, a, smoothstep(0., .5, t)) * k * 2.2; }
        vec4 mv = viewMatrix * vec4(p, 1.); gl_PointSize = max(1.5, s * ech / -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader:'varying vec3 vC; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC * pow(max(0., 1. - r), 1.6), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.visible = false; scene.add(o); return o;
  });
  const lueur = new THREE.Color(); let feu = 0;
  function tirer() { const f = fusees.find(q => !q.visible); if (!f) return false; const a = Math.random() * 6.283, r = 24 + Math.random() * 14, u = f.material.uniforms, c = COULEURS[Math.floor(Math.random() * COULEURS.length)]; u.o.value.set(Math.cos(a) * r, 21 + Math.random() * 9, Math.sin(a) * r); u.a.value.set(c[0]); u.b.value.set(c[1]); u.rayon.value = 6.5 + Math.random() * 5; u.t.value = -1.1; f.visible = true; return true; }

  return {
    U, dome, frapper, tirer, fusees, eclate:null,
    maj(dt, hauteur) {
      U.uT.value = (U.uT.value + dt) % 36000; dome.position.copy(camera.position);
      age += dt; eclair = age < .5 ? Math.max(0, Math.exp(-age * 9) + (age > .16 && age < .24 ? .6 : 0)) : 0; U.uEclair.value = eclair; foudre.visible = age < .3; foudre.material.opacity = Math.min(1, eclair * 1.6);
      feu = Math.max(0, feu - dt * 1.4);
      for (const f of fusees) if (f.visible) { const u = f.material.uniforms, t = u.t.value; u.t.value += dt; u.ech.value = hauteur * camera.projectionMatrix.elements[5] * .5; if (t < 0 && u.t.value >= 0) { feu = 1; lueur.copy(u.a.value); this.eclate?.(); } if (u.t.value > 3.2) f.visible = false; }
    },
    get eclair() { return eclair; }, get feu() { return feu; }, lueur,
  };
}
