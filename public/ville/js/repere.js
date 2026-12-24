// Repère d'un produit : un cadre autour du produit exact, avec son nom, son rayon et son prix.
// Hors de la vue, une pastille au bord de l'écran dit de quel côté se tourner.
// Dessiné en HTML par-dessus la ville : toujours net, de taille constante, et rien ne cache le produit.
import * as THREE from 'three';

const OU = { etagere:['Étagère', 'sur l’étagère'], ilot:['Îlot', 'sur l’îlot'], colonne:['Colonne', 'sur la colonne'], niches:['Niches', 'dans les niches'], table:['Table', 'sur la table'], caisses:['Caisses', 'dans les caisses'], podium:['Podium', 'sur le podium'], bar:['Bar', 'sur le bar'], comptoir:['Comptoir', 'sur le comptoir'], mur:['Derrière le comptoir', 'derrière le comptoir'], vitrine:['Vitrine', 'en vitrine'] };
/** Où se trouve un objet en rayon : « Table « Nouveautés » », ou en phrase « sur la table « Nouveautés » ». Vide si on ne sait pas. */
export function lieuDe(objet, phrase = false) { const r = objet && objet.userData.rayon; return r ? OU[r.genre][phrase ? 1 : 0] + (r.titre ? ` «\u00a0${r.titre}\u00a0»` : '') : ''; }

const MARGE = 12, MINI = 34, LOIN = 3;   // pixels autour du produit, plus petit cadre, distance affichée au-delà (mètres)

export function creerRepere({ camera, joueur, libre }) {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'js/repere.css'; document.head.append(css);
  const el = (n, id) => { const e = document.createElement(n); if (id) e.id = id; return e; };
  const cadre = el('div', 'repCadre'), carte = el('div', 'repCarte'), nom = el('b'), info = el('small'), bord = el('div', 'repBord'), fleche = el('i'), dit = el('span'), quoi = el('b'), ou = el('small'), lieu = el('small');
  for (let i = 0; i < 4; i++) cadre.append(el('i')); carte.append(nom, info); dit.append(quoi, ou, lieu); bord.append(fleche, dit);
  const T = [cadre, carte, bord]; for (const e of T) { e.hidden = true; e.className = 'repere'; } document.body.append(...T);
  const boite = new THREE.Box3(), coin = new THREE.Vector3(), centre = new THREE.Vector3();
  let objet = null, infos = {}, large = 0, haut = 0, dernier = '';

  const montrer = (e, oui) => { if (e.hidden === oui) e.hidden = !oui; };
  const ecrire = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  function viser(o, plus = {}) {
    objet = o || null; if (!objet) { T.forEach((e) => montrer(e, false)); return; }
    const u = objet.userData; infos = { nom: u.product.name.split(' · ')[0], prix: '', lieu: lieuDe(objet), ...plus };
    boite.setFromObject(objet); if (boite.isEmpty()) boite.setFromCenterAndSize(objet.getWorldPosition(centre), new THREE.Vector3(.1, .1, .1));
    for (const e of T) e.style.setProperty('--b', u.brand.primary); nom.textContent = quoi.textContent = infos.nom; lieu.textContent = infos.lieu; dernier = '';
    cadre.classList.remove('neuf'); void cadre.offsetWidth; cadre.classList.add('neuf');
  }
  /** Place laissée libre par la conversation : à droite sur grand écran, en bas sur téléphone tenu droit. */
  function place() {
    const L = innerWidth, H = innerHeight, d = document.body.classList.contains('vdOuvert') && document.getElementById('vendeur'), r = d && d.getBoundingClientRect();
    return !r ? [L, H] : r.width > L * .8 ? [L, r.top] : [r.left, H];
  }
  function maj() {
    if (!objet) return; if (!libre()) { T.forEach((e) => montrer(e, false)); return; }
    const [L, H] = place(), k = innerHeight / 2, m = innerWidth / 2; camera.updateMatrixWorld();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, devant = true;
    for (let i = 0; i < 8; i++) {
      coin.set(i & 1 ? boite.max.x : boite.min.x, i & 2 ? boite.max.y : boite.min.y, i & 4 ? boite.max.z : boite.min.z).applyMatrix4(camera.matrixWorldInverse); if (coin.z > -.05) { devant = false; break; }
      coin.applyMatrix4(camera.projectionMatrix); const x = m + coin.x * m, y = k - coin.y * k; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    boite.getCenter(centre); const d = Math.hypot(centre.x - joueur.pos.x, centre.z - joueur.pos.z), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const vu = devant && cx > 10 && cx < L - 10 && cy > 10 && cy < H - 10; montrer(cadre, vu); montrer(carte, vu); montrer(bord, !vu);
    if (vu) {
      const w = Math.max(MINI, x1 - x0 + MARGE * 2), h = Math.max(MINI, y1 - y0 + MARGE * 2), gx = cx - w / 2, gy = cy - h / 2;
      cadre.style.transform = `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px)`; cadre.style.width = w.toFixed(1) + 'px'; cadre.style.height = h.toFixed(1) + 'px';
      const t = [infos.lieu, infos.prix, d > LOIN ? `à ${Math.round(d)} m` : ''].filter(Boolean).join(' · ');
      if (t !== dernier) { dernier = t; info.textContent = t; large = carte.offsetWidth; haut = carte.offsetHeight; }
      const px = Math.max(8, Math.min(L - large - 8, cx - large / 2)), dessus = gy - haut - 8, py = dessus > 8 ? dessus : Math.min(H - haut - 8, gy + h + 8);
      carte.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
    } else {
      dernier = ''; centre.applyMatrix4(camera.matrixWorldInverse); const cote = Math.abs(centre.x) > Math.abs(centre.y) || centre.z > 0, sens = cote ? (centre.x < 0 ? 'gauche' : 'droite') : centre.y > 0 ? 'haut' : 'bas';
      if (bord.dataset.sens !== sens) bord.dataset.sens = sens;
      ecrire(ou, { gauche: centre.z > 0 ? 'Derrière vous, à gauche' : 'À votre gauche', droite: centre.z > 0 ? 'Derrière vous, à droite' : 'À votre droite', haut: 'Plus haut', bas: 'Plus bas' }[sens]);
      const w = bord.offsetWidth, h = bord.offsetHeight, x = sens === 'gauche' ? 14 : sens === 'droite' ? L - w - 14 : (L - w) / 2, y = sens === 'haut' ? 14 : sens === 'bas' ? H - h - 120 : Math.min(H - h - 8, Math.max(300, H * .5 - h / 2));
      bord.style.transform = `translate(${Math.max(8, x).toFixed(0)}px,${Math.max(8, y).toFixed(0)}px)`;
    }
  }
  return { viser, maj, get objet() { return objet; } };
}
