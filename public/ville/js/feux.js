// Feu d'artifice au-dessus de la fontaine, le même pour tous les visiteurs (même graine). Un seul appel de dessin : tout le mouvement est calculé par la carte graphique.
import * as THREE from 'three';

const TIRS = 11, GRAINS = 190, MONTEE = 1.0, DUREE = 11;
const TEINTES = ['#ffd36b', '#ff6f7d', '#7fd6ff', '#b792ff', '#8ef0a0', '#ff9d4d', '#ffffff'];

export function creerFeux({ scene, renderer, camera, son }) {
  let pts = null, t = 99, tirs = [], sonnes = 0;
  function preparer() {
    if (pts) return; const n = TIRS * GRAINS, g = new THREE.BufferGeometry();
    for (const [k, d] of [['position', 3], ['cible', 4], ['teinte', 3], ['grain', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * d), d).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, uniforms:{ T:{ value:0 }, px:{ value:1 } },
      vertexShader:`attribute vec4 cible; attribute vec3 teinte; attribute float grain; uniform float T, px; varying vec4 vC;
        void main() { float t = T - cible.w; vec3 p; float a, s = 1.;
          if (t < 0.) { float k = clamp(1. + t / ${MONTEE.toFixed(2)} - grain * .10, 0., 1.); p = mix(vec3(cible.x * .15, 1.2, cible.z * .15), cible.xyz, 1. - pow(1. - k, 2.)); a = step(-${MONTEE.toFixed(2)}, t) * step(grain, .22) * (1. - grain * 4.); s = .7; }
          else { float r = 1. - exp(-2.3 * t); p = cible.xyz + position * r - vec3(0., .55 * t * t, 0.); a = 1. - smoothstep(1.1, 2.5, t + grain * .5); a *= .7 + .3 * sin(T * 34. + grain * 60.); s = 1.25 - .5 * min(1., t); }
          vC = vec4(mix(teinte, vec3(1.), .55 * exp(-max(t, 0.) * 5.)), a); vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = a < .01 ? 0. : clamp(s * 240. * px / max(1., -v.z), 1., 60.); }`,
      fragmentShader:'varying vec4 vC; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = vC.a * (pow(max(0., 1. - d), 1.6) * .7 + smoothstep(.42, .2, d)); if (a < .01) discard; a = min(1., a); gl_FragColor = vec4(vC.rgb * a, a * .75);\n#include <colorspace_fragment>\n}' });
    pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 15; pts.visible = false; scene.add(pts); renderer.compile(pts, camera, scene);
  }
  function lancer(graine) {
    preparer(); let h = graine >>> 0; const R = () => { h = (h + 0x6D2B79F5) >>> 0; let x = Math.imul(h ^ (h >>> 15), 1 | h); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const A = pts.geometry.attributes, c1 = new THREE.Color(), c2 = new THREE.Color(); tirs = []; let i = 0;
    for (let k = 0; k < TIRS; k++) {
      const final = k >= TIRS - 4, t0 = MONTEE + (final ? 6.2 + (k - TIRS + 4) * .22 : k * .85 + R() * .3), an = R() * Math.PI * 2, d = 2 + R() * 6, x = Math.cos(an) * d, z = Math.sin(an) * d, y = 13 + R() * 6, rayon = (final ? 7 : 5) + R() * 1.6, anneau = !final && R() < .3; tirs.push({ t0, x, y, z });
      c1.set(TEINTES[Math.floor(R() * TEINTES.length)]); c2.set(TEINTES[Math.floor(R() * TEINTES.length)]); const bx = R() * .8, bz = R() * .8;
      for (let q = 0; q < GRAINS; q++, i++) {
        const u = R() * 2 - 1, f = R() * Math.PI * 2, s = Math.sqrt(1 - u * u), r = rayon * (anneau ? 1 : .55 + .45 * Math.cbrt(R())); const c = R() < .7 ? c1 : c2;
        if (anneau) A.position.setXYZ(i, Math.cos(f) * r, (Math.cos(f) * bx + Math.sin(f) * bz) * r, Math.sin(f) * r); else A.position.setXYZ(i, s * Math.cos(f) * r, u * r, s * Math.sin(f) * r);
        A.cible.setXYZW(i, x, y, z, t0); A.teinte.setXYZ(i, c.r, c.g, c.b); A.grain.setX(i, R());
      }
    }
    for (const k of ['position', 'cible', 'teinte', 'grain']) A[k].needsUpdate = true; t = 0; sonnes = 0; pts.visible = true;
  }
  function maj(dt) {
    if (!pts || !pts.visible) return; t += dt; if (t > DUREE) { pts.visible = false; return; }
    pts.material.uniforms.T.value = t; pts.material.uniforms.px.value = renderer.getPixelRatio();
    while (sonnes < tirs.length && t >= tirs[sonnes].t0) { const q = tirs[sonnes++]; son(Math.hypot(camera.position.x - q.x, camera.position.y - q.y, camera.position.z - q.z)); }
  }
  return { preparer, lancer, maj, get actif() { return !!pts && pts.visible; } };
}
