// Fluidité : garder la ville jouable sur tous les appareils sans jamais vider les rayons.
//  · l'intérieur d'une boutique lointaine (produits, étiquettes) n'est pas dessiné : à cette distance il ne fait que quelques pixels ;
//  · si le jeu ralentit, on réduit d'abord la finesse de l'image, puis seulement les effets, et on remonte quand ça va mieux ;
//  · la mémoire de la carte graphique est rendue en quittant la page, et la page se recharge si le navigateur la reprend de force.
import * as THREE from 'three';

const ENTRE = 15.5, SORT = 17;                          // distance (m) au centre d'une boutique : on montre le détail en deçà, on le cache au-delà
const ECHELLES = [1, .85, .72, .6];                    // finesse de l'image par rapport au réglage de qualité
const ECHELLES_TACTILE = [1, .87, .75];                // sur téléphone on s'arrête plus tôt : en dessous, les produits en rayon deviennent flous
const BAS = 42, CRITIQUE = 30, HAUT = 57;              // images par seconde

const _b = new THREE.Box3(), _d = new THREE.Vector3(), _c = new THREE.Vector3();
/** Petit objet posé à l'intérieur d'une boutique : inutile de le dessiner de loin. inv : inverse de la place de la boutique. */
export function estDetail(o, inv) {
  if (_b.setFromObject(o).isEmpty()) return false;
  _b.getSize(_d); _b.getCenter(_c).applyMatrix4(inv);
  return Math.max(_d.x, _d.y, _d.z) < 1.1 && Math.abs(_c.x) < 6.8 && Math.abs(_c.z) < 5.7 && _c.y < 3;
}

/** Même forme avec moins de triangles : les sommets d'une même case de `pas` mètres n'en font plus qu'un. Les données des sommets sont partagées. */
function silhouette(G, pas) {
  const P = G.attributes.position, I = G.index, cases = new Map(), vers = new Uint32Array(P.count), L = [];
  for (let i = 0; i < P.count; i++) {
    const k = (Math.round(P.getX(i) / pas) + 512) * 1048576 + (Math.round(P.getY(i) / pas) + 512) * 1024 + Math.round(P.getZ(i) / pas) + 512, j = cases.get(k);
    if (j === undefined) cases.set(k, i); vers[i] = j ?? i;
  }
  for (let i = 0; i < I.count; i += 3) { const a = vers[I.getX(i)], b = vers[I.getX(i + 1)], c = vers[I.getX(i + 2)]; if (a !== b && b !== c && a !== c) L.push(a, b, c); }
  const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(L); g.boundingSphere = G.boundingSphere; return g;
}

export function creerFluidite({ renderer, tactile, taille, baisser }) {
  const echelles = tactile ? ECHELLES_TACTILE : ECHELLES;
  const boutiques = [];

  /* ---------- Détail des boutiques ---------- */
  function boutique(groupe, stock) {
    const detail = new THREE.Group(), inv = groupe.matrixWorld.clone().invert(); detail.name = 'detail';
    for (const o of [...groupe.children]) {
      if (o.userData.detail !== undefined) { if (o.userData.detail) detail.add(o); continue; }   // meubles déjà réunis et triés (js/fusion.js)
      if (o.isLight || (o.userData.kind && o.userData.kind !== 'product')) continue;           // personnages, sièges et panneaux restent visibles de loin
      let invisible = true, skin = false; o.traverse((x) => { if (x.isMesh && x.material.visible !== false) invisible = false; if (x.isSkinnedMesh || x.userData.kind === 'npc') skin = true; });
      if (!invisible && !skin && estDetail(o, inv)) detail.add(o);
    }
    groupe.add(detail); detail.updateMatrixWorld(true);
    stock.matrixWorldAutoUpdate = false;               // facings fusionnés : ils ne bougent jamais
    boutiques.push({ groupe, detail, stock, pres:true });
  }
  function alleger(pos) {
    for (const b of boutiques) {
      const m = b.groupe.matrixWorld.elements, d = Math.hypot(pos.x - m[12], pos.z - m[14]);
      if (d < ENTRE) b.pres = true; else if (d > SORT) b.pres = false;
      b.detail.visible = b.stock.visible = b.detail.matrixWorldAutoUpdate = b.pres;
    }
  }
  const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

  /* ---------- Personnages lointains : quatre à six fois moins de triangles, la différence fait moins d'un pixel ---------- */
  const PAS = [.022, .048], gens = [];                 // taille des détails effacés, en mètres : de loin, de très loin
  let tourGens = 0; const _p = new THREE.Vector3();
  function personnage(m) { gens.push({ m, fin:m.geometry, legers:[], vu:false }); }
  function simplifier(camera, scene) {                 // une partie de la liste à chaque image ; au plus une silhouette à calculer
    const parMetre = innerHeight * renderer.getPixelRatio() * camera.projectionMatrix.elements[5] / 2; let fait = false;
    for (let n = Math.min(gens.length, 24); n > 0; n--) {
      const i = tourGens++ % gens.length, g = gens[i], r = g.m.parent; let haut = r; while (haut?.parent) haut = haut.parent;
      if (haut !== scene) { if (g.vu) { g.legers.forEach((q) => q.dispose()); gens.splice(i, 1); if (!gens.length) return; } continue; } g.vu = true;   // figé dans le décor ou visiteur parti
      const parPixel = Math.max(.1, _p.setFromMatrixPosition(r.matrixWorld).distanceTo(camera.position)) / parMetre, avant = g.legers.indexOf(g.m.geometry);
      let k = PAS.length - 1; while (k >= 0 && PAS[k] > parPixel * (k <= avant ? 1.15 : 1)) k--;      // un peu de marge, pour ne pas hésiter à la limite
      if (k >= 0 && !g.legers[k]) { if (fait) continue; g.legers[k] = silhouette(g.fin, PAS[k]); fait = true; }
      g.m.geometry = k < 0 ? g.fin : g.legers[k];
    }
  }

  /* ---------- Finesse de l'image selon la vitesse ---------- */
  let cran = 0, plafond = 0, avant = 0, somme = 0, n = 0, bons = 0, repos = 4000;   // plafond : cran au-dessus duquel on a déjà ralenti
  function regler(c) { cran = c; taille(echelles[c]); somme = n = bons = 0; repos = 1200; }
  function veiller(actif) {
    const t = performance.now(), dt = t - avant; avant = t;
    if (!actif || document.hidden) { somme = n = bons = 0; repos = 2500; return; }
    if (dt > 250) { repos = Math.max(repos, 800); return; }   // un à-coup isolé (chargement, retour sur l'onglet) ne juge pas la machine
    if ((repos -= dt) > 0) return;
    somme += dt; n++; if (somme < 2000) return;
    const ips = n * 1000 / somme; somme = n = 0;
    if (ips < BAS) {
      bons = 0;
      if (cran < echelles.length - 1) { plafond = Math.max(plafond, cran + 1); regler(cran + 1); }
      else if (ips < CRITIQUE && baisser()) regler(1);
    } else if (ips > HAUT && cran > plafond) { if (++bons >= 5) regler(cran - 1); }
  }
  // changement de décor (sortie d'une boutique, réglage manuel) : on redonne sa chance à une image plus fine
  function reessayer() { plafond = 0; regler(0); }

  /* ---------- Mémoire de la carte graphique ---------- */
  let depart = false;
  function dejaPerdu() { try { return !!sessionStorage.getItem('novi-recharge'); } catch { return false; } }
  const toile = renderer.domElement;
  toile.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); if (depart) return;
    let recent = false; try { recent = Date.now() - +(sessionStorage.getItem('novi-recharge') || 0) < 60000; sessionStorage.setItem('novi-recharge', Date.now()); } catch { recent = true; }
    if (!recent) { location.reload(); return; }        // une seule reprise automatique par minute, pour ne pas tourner en boucle
    const p = document.createElement('div'); p.setAttribute('role', 'alert'); p.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-content:center;gap:16px;text-align:center;padding:24px;background:#1c1714;color:#fff;font:500 17px/1.5 system-ui,sans-serif';
    p.innerHTML = '<div>Votre navigateur a manqué de mémoire graphique.<br>Fermez les autres onglets 3D, puis relancez la ville.</div>';
    const b = document.createElement('button'); b.textContent = 'Relancer la ville'; b.style.cssText = 'justify-self:center;min-height:48px;padding:0 22px;border:0;border-radius:24px;background:#fff;color:#1c1714;font:600 16px system-ui,sans-serif;cursor:pointer';
    b.addEventListener('click', () => location.reload()); p.append(b); document.body.append(p); b.focus();
  });
  addEventListener('pagehide', () => { depart = true; renderer.forceContextLoss(); });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });   // retour arrière : la page gardée en réserve n'a plus d'image

  /* ---------- Textures envoyées petit à petit ---------- */
  let file = null;
  function preparer(scene) {
    const vues = new Set(); scene.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap']) if (m[k]?.image && m[k].version > 0) vues.add(m[k]); });
    file = [...vues];
  }
  function avancer() {                                 // au plus 3 ms par image : sans cela, chaque boutique saccade la première fois qu'on la regarde
    if (!file) return; const t = performance.now();
    while (file.length && performance.now() - t < 3) renderer.initTexture(file.pop());
    if (!file.length) file = null;
  }

  return { boutique, alleger, personnage, simplifier, visible, veiller, reessayer, dejaPerdu, preparer, avancer, get cran() { return cran; }, boutiques };
}
