// La commande minute (Physiomins) : trouver en rayon le plus de produits possible avant la fin du temps.
import { melanger, estRef, etoilesCommande } from './regles.js';
import { etoiles } from './interface.js';

const DUREE = 90, BONUS = 6, FAUTE = 4;
export function creerCommande({ marque, monde, touche, ui, fin, groupe, son, esc, photo, zone, dire }) {
  const g = monde.carnetCommande(marque.primary); groupe.add(g);
  const R = marque.rayons || {}, rayon = {}; const noter = (titre, L) => L.forEach(s => String(s).split(' ').forEach(r => { if (r && r[0] !== '*' && !rayon[r]) rayon[r] = titre; }));
  (R.etageres || []).forEach(([t, L]) => noter(t, L)); for (const k of ['ilot', 'tour', 'niches', 'caisses', 'table']) if (R[k]) noter(R[k][0], R[k].slice(1));
  const produits = [...marque.catalogue.values()].filter(p => rayon[p.ref]);
  let jeu = null;
  function ouvrir() {
    const P = ui.panneau({ titre:'La commande minute', sous:'Une cliente pressée, une liste, quatre-vingt-dix secondes.', corps:`<p>Un produit s’affiche en haut de l’écran, avec le nom de son rayon. Trouvez-le dans la boutique et prenez-le : le suivant arrive aussitôt.</p><p>Un bon produit rend ${BONUS} secondes. Une erreur en coûte ${FAUTE}.</p>`, pied:'<button class="qb" data-go type="button">Prendre la commande</button><button class="qb clair" data-non type="button">Plus tard</button>' });
    P.$('[data-go]').addEventListener('click', () => { ui.clore(); demarrer(); }); P.$('[data-non]').addEventListener('click', () => ui.clore());
  }
  function demarrer() { jeu = { t:DUREE, n:0, file:melanger(produits), s:-1, sorti:0 }; suivant(); son.tone(880, 1320, .3, .09); }
  function suivant() { if (!jeu.file.length) jeu.file = melanger(produits); jeu.p = jeu.file.pop(); jeu.s = -1; }
  function afficher() {
    const s = Math.ceil(jeu.t); if (s === jeu.s) return; jeu.s = s; const im = photo(marque, jeu.p);
    ui.objectif(`${im ? `<img class="photo" src="${esc(im)}" alt="">` : ''}<b>Rayon ${esc(rayon[jeu.p.ref])}</b><p style="font-weight:700;font-size:15px">${esc(jeu.p.name)}</p><div class="ligne"><span class="gros">${s} s</span><span>${jeu.n} trouvé${jeu.n > 1 ? 's' : ''}</span><button type="button" data-q="stop">Arrêter${touche('X')}</button></div>`, true);
    if (s <= 5) son.tone(700, 690, .07, .05, 'square');
  }
  function maj(dt) {
    if (!jeu) return; jeu.t -= dt; jeu.sorti = zone() === marque ? 0 : jeu.sorti + dt;
    if (jeu.sorti > 8) { arreter(); dire('Commande abandonnée', 'Vous avez quitté la boutique Physiomins.'); return; } if (jeu.t <= 0) { bilan(); return; } afficher();
  }
  /** Vrai si la prise compte pour le jeu : la fiche produit ne s'ouvre pas. */
  function prise(p, b) {
    if (!jeu || b !== marque) return false;
    if (estRef(p, jeu.p.ref)) { jeu.n++; jeu.t = Math.min(DUREE, jeu.t + BONUS); son.tone(660, 990, .16, .09, 'triangle'); suivant(); } else { jeu.t -= FAUTE; jeu.s = -1; ui.secouer(); son.tone(220, 140, .2, .09, 'sawtooth'); }
    afficher(); return true;
  }
  function arreter() { jeu = null; ui.objectif(''); }
  function bilan() {
    const n = jeu.n, e = etoilesCommande(n); arreter(); son.tone(520, 260, .5, .09); fin('commande', e, n);
    const P = ui.panneau({ titre:'Commande terminée', corps:`<div class="qres">${etoiles(e)}<div class="grand">${n} produit${n > 1 ? 's' : ''}</div><p class="doux">${e === 3 ? 'La cliente repart sans avoir attendu.' : `Trois étoiles à partir de neuf produits.`}</p></div>`, pied:'<button class="qb" data-re type="button">Nouvelle commande</button><button class="qb clair" data-non type="button">Retour à la boutique</button>' });
    P.$('[data-re]').addEventListener('click', () => { ui.clore(); demarrer(); }); P.$('[data-non]').addEventListener('click', () => ui.clore());
  }
  return { ouvrir, demarrer, maj, prise, arreter, get actif() { return !!jeu; }, get jeu() { return jeu; }, g };
}
