// Traces de pas dans la neige : le joueur et les passants proches. Un seul objet dessiné, les plus vieilles traces laissent leur place.
import * as THREE from 'three';

const N = 320, PAS = .62;
export function creerEmpreintes({ scene, hauteurSol, dehors }) {
  const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(.15, .32).rotateX(-Math.PI / 2), ou = new THREE.InstancedBufferAttribute(new Float32Array(N * 4).fill(-99), 4), ne = new THREE.InstancedBufferAttribute(new Float32Array(N).fill(-1e4), 1);
  g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); g.setAttribute('ou', ou); g.setAttribute('ne', ne); g.instanceCount = N;
  const U = { uT:{ value:0 }, uNeige:{ value:0 }, uTon:{ value:new THREE.Color() } };
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4, uniforms:U,
    vertexShader:'attribute vec4 ou; attribute float ne; uniform float uT; varying vec2 vU; varying float vA; void main(){ vU = uv * 2. - 1.; float c = cos(ou.w), s = sin(ou.w); vec3 q = vec3(position.x * c + position.z * s, 0., -position.x * s + position.z * c) + ou.xyz; vA = 1. - smoothstep(35., 70., uT - ne); vec4 m = viewMatrix * vec4(q, 1.); vA *= smoothstep(22., 12., -m.z); gl_Position = projectionMatrix * m; }',
    fragmentShader:'uniform float uNeige; uniform vec3 uTon; varying vec2 vU; varying float vA; void main(){ float w = .62 + .3 * smoothstep(-.2, .6, vU.y); float sem = 1. - smoothstep(.75, 1., length(vec2(vU.x / w, (vU.y - .32) / .68))), tal = 1. - smoothstep(.7, 1., length(vec2(vU.x / .62, (vU.y + .68) / .32))); float a = max(sem, tal) * vA * uNeige * .5; if (a < .01) discard; gl_FragColor = vec4(uTon, a);\n#include <colorspace_fragment>\n}' }));
  o.frustumCulled = false; o.renderOrder = -2; scene.add(o);
  let i = 0; const suivis = new Map();
  function poser(x, z, cap, cote) { ou.setXYZW(i, x + Math.cos(cap) * .1 * cote, hauteurSol(x, z) + .03, z - Math.sin(cap) * .1 * cote, cap + Math.PI); ne.setX(i, U.uT.value); i = (i + 1) % N; ou.needsUpdate = ne.needsUpdate = true; }
  function suivre(cle, x, z) {
    const s = suivis.get(cle); if (!s) { suivis.set(cle, { x, z, c:1 }); return; }
    const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz); if (d < PAS) return;
    if (d < 2.5 && dehors(x, z)) poser(x, z, Math.atan2(dx, dz), s.c = -s.c); s.x = x; s.z = z;
  }
  return { objet:o, maj(dt, neige, joueur, passants, ton) {
    U.uT.value += dt; U.uNeige.value = Math.min(1, Math.max(0, (neige - .35) * 3)); o.visible = U.uNeige.value > .02; if (!o.visible) return; U.uTon.value.copy(ton);
    if (joueur) suivre('moi', joueur.x, joueur.z); for (const w of passants) { const q = w.g.position; if (Math.abs(q.x - (joueur?.x ?? 0)) < 14 && Math.abs(q.z - (joueur?.z ?? 0)) < 14) suivre(w, q.x, q.z); }
  } };
}
