// Fluidité : garder la ville jouable sur tous les appareils sans jamais vider les rayons.
//  · l'intérieur d'une boutique lointaine (produits, étiquettes) n'est pas dessiné : à cette distance il ne fait que quelques pixels ;
//  · si le jeu ralentit, on réduit d'abord la finesse de l'image, puis seulement les effets, et on remonte quand ça va mieux ;
//  · la mémoire de la carte graphique est rendue en quittant la page, et la page se recharge si le navigateur la reprend de force.
import * as THREE from 'three';

const ENTRE = 15.5, SORT = 17;                          // distance (m) au centre d'une boutique : on montre le détail en deçà, on le cache au-delà
const ECHELLES = [1, .85, .72, .6];                    // finesse de l'image par rapport au réglage de qualité
const BAS = 42, CRITIQUE = 30, HAUT = 57;              // images par seconde

export function creerFluidite({ renderer, taille, baisser }) {
  const boutiques = [];

  /* ---------- Détail des boutiques ---------- */
  function boutique(groupe, stock) {
    const detail = new THREE.Group(), boite = new THREE.Box3(), dim = new THREE.Vector3(), c = new THREE.Vector3(), inv = groupe.matrixWorld.clone().invert(); detail.name = 'detail';
    for (const o of [...groupe.children]) {
      if (o.isLight || (o.userData.kind && o.userData.kind !== 'product')) continue;           // personnages, sièges et panneaux restent visibles de loin
      let invisible = true, skin = false; o.traverse((x) => { if (x.isMesh && x.material.visible !== false) invisible = false; if (x.isSkinnedMesh || x.userData.kind === 'npc') skin = true; });
      if (invisible || skin || boite.setFromObject(o).isEmpty()) continue;
      boite.getSize(dim); boite.getCenter(c).applyMatrix4(inv);
      if (Math.max(dim.x, dim.y, dim.z) < 1.1 && Math.abs(c.x) < 6.8 && Math.abs(c.z) < 5.7 && c.y < 3) detail.add(o);
    }
    groupe.add(detail); detail.updateMatrixWorld(true);
    stock.matrixWorldAutoUpdate = false;               // facings fusionnés : ils ne bougent jamais
    boutiques.push({ groupe, detail, stock, pres:true });
  }
  function alleger(pos) {
    for (const b of boutiques) {
      const m = b.groupe.matrixWorld.elements, d = Math.hypot(pos.x - m[12], pos.z - m[14]);
      if (d < ENTRE) b.pres = true; else if (d > SORT) b.pres = false;
      b.detail.visible = b.stock.visible = b.pres;
    }
  }
  const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

  /* ---------- Finesse de l'image selon la vitesse ---------- */
  let cran = 0, plafond = 0, avant = 0, somme = 0, n = 0, bons = 0, repos = 4000;   // plafond : cran au-dessus duquel on a déjà ralenti
  function regler(c) { cran = c; taille(ECHELLES[c]); somme = n = bons = 0; repos = 1200; }
  function veiller(actif) {
    const t = performance.now(), dt = t - avant; avant = t;
    if (!actif || document.hidden) { somme = n = bons = 0; repos = 2500; return; }
    if (dt > 250) { repos = Math.max(repos, 800); return; }   // un à-coup isolé (chargement, retour sur l'onglet) ne juge pas la machine
    if ((repos -= dt) > 0) return;
    somme += dt; n++; if (somme < 2000) return;
    const ips = n * 1000 / somme; somme = n = 0;
    if (ips < BAS) {
      bons = 0;
      if (cran < ECHELLES.length - 1) { plafond = Math.max(plafond, cran + 1); regler(cran + 1); }
      else if (ips < CRITIQUE && baisser()) regler(1);
    } else if (ips > HAUT && cran > plafond) { if (++bons >= 5) regler(cran - 1); }
  }
  // changement de décor (sortie d'une boutique, réglage manuel) : on redonne sa chance à une image plus fine
  function reessayer() { plafond = 0; regler(0); }

  /* ---------- Mémoire de la carte graphique ---------- */
  let depart = false;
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

  return { boutique, alleger, visible, veiller, reessayer, preparer, avancer, get cran() { return cran; }, boutiques };
}
