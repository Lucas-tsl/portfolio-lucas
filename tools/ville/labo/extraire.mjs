// Étape 1 : ouvre le vrai jeu dans un navigateur et recopie la boutique Jozz Beauty telle qu'il la construit.
// Sorties dans $LABO (/tmp/labo par défaut) : scene.json (matières), geo*.bin (triangles), t*.png (textures), pano.png (la place, vue de la boutique).
// Lancer : node tools/ville/labo/extraire.mjs   (demande Playwright ; $CHROMIUM pour choisir le navigateur)
//          avec --place pour ne refaire que pano.png ; $BOUTIQUE = senteurs, physiomins ou pureden pour une autre boutique que jozz
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '../../../public'), SORTIE = process.env.LABO ?? '/tmp/labo';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
mkdirSync(SORTIE, { recursive: true });
const PLACE = process.argv.includes('--place'), BOUTIQUE = process.env.BOUTIQUE ?? 'jozz';
for (const f of PLACE ? [] : readdirSync(SORTIE)) if (/^(geo\d+\.bin|t\d+\.png)$/.test(f)) rmSync(join(SORTIE, f));   // restes d'une extraction précédente

const serveur = createServer((q, r) => {
  try { const f = join(PUBLIC, normalize(new URL(q.url, 'http://x').pathname)), o = readFileSync(f); r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(o); } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => serveur.listen(0, ok));
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await nav.newPage({ viewport: { width: 1120, height: 630 } });
await page.exposeFunction('ecrire', (nom, b64) => writeFileSync(join(SORTIE, nom), Buffer.from(b64, 'base64')));
await page.goto(`http://localhost:${serveur.address().port}/ville/index.html?garder`);
await page.waitForFunction("window.__game && !document.getElementById('start').classList.contains('hidden')", null, { timeout: 150000 });
await page.evaluate("__game.settings.quality='high';__game.applySettings()"); await page.waitForTimeout(500);
await page.evaluate('window.requestAnimationFrame=()=>0');             // jeu figé : sans carte graphique, il occuperait tout le processeur

const scene = await page.evaluate(async ([placeSeule, boutique]) => {
  const T = await import('three'), G = __game; let racine = G.shelves[0]; while (racine.parent) racine = racine.parent; racine.updateMatrixWorld(true);
  // repère de la boutique : origine au centre du sol, porte vers +z
  const place = G.lumiere.lieux.find((l) => l.id === boutique).groupe.matrixWorld, versBoutique = place.clone().invert(), centre = new T.Vector3().setFromMatrixPosition(place);
  const b64 = (u) => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
  const matieres = new Map(), images = new Map(), ignores = {}, M = new T.Matrix4(), IM = new T.Matrix4(), N = new T.Matrix3(), q = [new T.Vector3(), new T.Vector3(), new T.Vector3()], w = new T.Vector3(), uv = new T.Vector2(), teinte = new T.Color();
  if (!placeSeule) racine.traverse((o) => {
    if (!o.isMesh) return;
    let p = o, visible = true, main = false; while (p) { visible &&= p.visible; main ||= p === G.camera; p = p.parent; }
    const m = o.material; if (!visible || main || Array.isArray(m) || m.visible === false) return;
    if (o.isSkinnedMesh || m.opacity === 0 || m.type === 'ShaderMaterial') { const k = o.isSkinnedMesh ? 'personnages' : m.type; ignores[k] = (ignores[k] ?? 0) + 1; return; }
    const g = o.geometry, P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv, C = m.vertexColors && g.attributes.color, I = g.index, n = I ? I.count : P.count, teintes = o.isInstancedMesh && o.instanceColor;
    if (!g.boundingBox) g.computeBoundingBox();
    for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
      M.multiplyMatrices(versBoutique, o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, IM); M.multiply(IM); }
      const bb = g.boundingBox.clone().applyMatrix4(M); if (bb.min.x > 7.2 || bb.max.x < -7.2 || bb.min.z > 6.1 || bb.max.z < -6.1) continue;
      N.getNormalMatrix(M); const miroir = M.determinant() < 0, t = m.map; if (t) t.updateMatrix();
      if (teintes) o.getColorAt(k, teinte); else teinte.setRGB(1, 1, 1);
      let E = matieres.get(m.uuid + !!teintes); if (!E) matieres.set(m.uuid + !!teintes, E = { m, p: [], n: [], u: [], c: [], vc: !!(C || teintes), ro: o.renderOrder });
      for (let i = 0; i < n; i += 3) {
        const id = [0, 1, 2].map((j) => I ? I.getX(i + j) : i + j); if (miroir) id.reverse(); id.forEach((x, j) => q[j].fromBufferAttribute(P, x).applyMatrix4(M));
        const cx = (q[0].x + q[1].x + q[2].x) / 3, cy = (q[0].y + q[1].y + q[2].y) / 3, cz = (q[0].z + q[1].z + q[2].z) / 3; if (Math.abs(cx) > 7.2 || cz > 6.06 || cz < -6.001 || cy < -.05 || cy > 9) continue;
        id.forEach((x, j) => {
          E.p.push(q[j].x, q[j].y, q[j].z); w.fromBufferAttribute(Q, x).applyMatrix3(N).normalize(); E.n.push(w.x, w.y, w.z);
          if (U) { uv.fromBufferAttribute(U, x); if (t) uv.applyMatrix3(t.matrix); E.u.push(uv.x, uv.y); } else E.u.push(0, 0);
          if (E.vc) E.c.push(teinte.r * (C ? C.getX(x) : 1), teinte.g * (C ? C.getY(x) : 1), teinte.b * (C ? C.getZ(x) : 1));
        });
      }
    }
  });
  const tout = [], out = [], lin = (c) => c ? [c.r, c.g, c.b] : null;
  for (const E of matieres.values()) {
    if (!E.p.length) continue;
    const m = E.m; let map = -1; if (m.map?.image) { const im = m.map.image; if (!images.has(im)) images.set(im, images.size); map = images.get(im); }
    tout.push(new Float32Array(E.p), new Float32Array(E.n), new Float32Array(E.u), new Float32Array(E.c));
    const bb = [9, 9, 9, -9, -9, -9]; for (let i = 0; i < E.p.length; i += 3) for (let j = 0; j < 3; j++) { bb[j] = Math.min(bb[j], E.p[i + j]); bb[3 + j] = Math.max(bb[3 + j], E.p[i + j]); }
    out.push({ k: out.length, type: m.type, tri: E.p.length / 9, color: lin(m.color), rough: m.roughness, metal: m.metalness, emi: lin(m.emissive), emiI: m.emissiveIntensity, op: m.opacity, tr: m.transparent, side: m.side, add: m.blending === T.AdditiveBlending, map, env: m.envMapIntensity, vc: E.vc, ro: E.ro, wrap: m.map ? [m.map.wrapS === T.RepeatWrapping, m.map.flipY] : null, hex: m.color?.getHexString(), bb: bb.map((v) => +v.toFixed(2)) });
  }
  const gros = new Float32Array(tout.reduce((a, x) => a + x.length, 0)); { let i = 0; for (const x of tout) { gros.set(x, i); i += x.length; } }
  for (let i = 0; i < gros.length; i += 4e6) await ecrire(`geo${String(i / 4e6).padStart(2, '0')}.bin`, b64(gros.slice(i, i + 4e6).buffer));
  for (const [im, i] of images) {
    const s = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); await ecrire(`t${i}.png`, c.toDataURL('image/png').split(',')[1]);
  }
  // panorama de la place pris du milieu de la boutique ; tout ce qui est à moins de 8,9 m, donc la boutique, est coupé
  const cube = new T.WebGLCubeRenderTarget(1024), cc = new T.CubeCamera(8.9, 190, cube); cc.position.set(centre.x, 1.65 + centre.y, centre.z); racine.add(cc);
  const ton = G.renderer.toneMapping; G.renderer.toneMapping = T.NoToneMapping; cc.update(G.renderer, racine); G.renderer.toneMapping = ton;
  const plat = new T.Scene(), rt = new T.WebGLRenderTarget(2048, 1024), px = new Uint8Array(2048 * 1024 * 4);
  plat.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { t: { value: cube.texture } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'uniform samplerCube t; varying vec2 v; void main(){ float a = (.5 - v.x) * 6.2831853, b = (v.y - .5) * 3.14159265; vec3 c = textureCube(t, vec3(sin(a) * cos(b), sin(b), cos(a) * cos(b))).rgb; gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }' })));
  G.renderer.setRenderTarget(rt); G.renderer.render(plat, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)); G.renderer.readRenderTargetPixels(rt, 0, 0, 2048, 1024, px); G.renderer.setRenderTarget(null);
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'), id = x.createImageData(2048, 1024);
  for (let y = 0; y < 1024; y++) id.data.set(px.subarray((1023 - y) * 8192, (1024 - y) * 8192), y * 8192); for (let i = 3; i < id.data.length; i += 4) id.data[i] = 255;
  x.putImageData(id, 0, 0); await ecrire('pano.png', c.toDataURL('image/png').split(',')[1]);
  return { out, ignores };
}, [PLACE, BOUTIQUE]);
if (!PLACE) writeFileSync(join(SORTIE, 'scene.json'), JSON.stringify(scene));
console.log(scene.out.length, 'matières', scene.out.reduce((a, x) => a + x.tri, 0), 'triangles, ignorés :', scene.ignores);
await nav.close(); serveur.close();
