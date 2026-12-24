// L'œil de la coloriste (Jozz Beauty) : retrouver cinq vraies teintes de la gamme en dosant six pigments.
import { PIGMENTS, DOSE_MAX, melangerTeinte, ecartTeinte, etoilesTeinte, pourcentTeinte, melanger } from './regles.js';
import { etoiles } from './interface.js';

const MANCHES = 5, VIDE = '#efe6de';
export function creerTeintes({ gamme, monde, ui, fin, groupe, camera:cadrer, son, esc }) {
  const { g, mats } = monde.rouges(); groupe.add(g);
  const choix = gamme.filter(p => ['levres', 'teint'].includes(p.zone)).flatMap(p => (p.teintes || []).map(t => ({ hex:t.hex, nom:`${p.nom.replace(/ !/g, '')}, ${t.nom.replace(/^N°\d+ /, '').toLowerCase()}` })));
  let L = [], n = 0, points = [], doses = {}, P = null;
  const clair = h => parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .59 + parseInt(h.slice(5, 7), 16) * .11 > 140 ? '#1d1b19' : '#fff';
  function ouvrir() { const vus = new Set(); L = melanger(choix).filter(c => !vus.has(c.hex) && vus.add(c.hex)).slice(0, MANCHES); n = 0; points = []; cadrer(g, [0, .2, .46], [0, .085, 0], 36, true); manche(); }
  function manche() {
    doses = {}; const c = L[n]; mats[0].color.set(c.hex); mats[1].color.set(VIDE);
    P = ui.panneau({ cote:true, titre:`Teinte ${n + 1} sur ${MANCHES}`, sous:'Dosez les pigments pour retrouver la couleur de gauche.', fermer:quitter,
      corps:`<div class="qnuan"><div style="background:${c.hex};color:${clair(c.hex)}">Modèle</div><div data-moi>Votre mélange</div></div>${PIGMENTS.map(p => `<label class="qpig" style="--c:${p.hex}"><i></i>${p.nom}<input type="range" min="0" max="${DOSE_MAX}" step="1" value="0" data-p="${p.id}"><output>0</output></label>`).join('')}`,
      pied:'<button class="qb" data-ok type="button" disabled>Valider la teinte</button>' });
    P.$$('[data-p]').forEach(e => e.addEventListener('input', () => { doses[e.dataset.p] = +e.value; e.nextElementSibling.textContent = e.value; peindre(); })); P.$('[data-ok]').addEventListener('click', valider); peindre();
  }
  function peindre() { const h = melangerTeinte(doses), m = P.$('[data-moi]'); m.style.background = h || VIDE; m.style.color = clair(h || VIDE); mats[1].color.set(h || VIDE); P.$('[data-ok]').disabled = !h; }
  function valider() {
    const c = L[n], d = ecartTeinte(melangerTeinte(doses), c.hex), e = etoilesTeinte(d), pc = pourcentTeinte(d); points.push({ e, pc }); son.tone(420 + e * 130, 520 + e * 200, .22, .08, 'triangle'); n++;
    P.$('header h2').innerHTML = `${pc} % de ressemblance<p>${esc(c.nom)}</p>`; P.$$('input').forEach(i => { i.disabled = true; }); const f = P.$('footer'); f.innerHTML = `<button class="qb" type="button">${n < MANCHES ? 'Teinte suivante' : 'Voir mon score'}</button><span style="align-self:center">${etoiles(e)}</span>`; const b = f.firstElementChild; b.addEventListener('click', n < MANCHES ? manche : bilan); b.focus();
  }
  function bilan() {
    const moy = Math.round(points.reduce((s, p) => s + p.pc, 0) / MANCHES), somme = points.reduce((s, p) => s + p.e, 0), e = somme >= 13 ? 3 : somme >= 9 ? 2 : somme >= 4 ? 1 : 0; fin('teintes', e, moy);
    P = ui.panneau({ cote:true, titre:'Votre œil de coloriste', fermer:quitter, corps:`<div class="qres">${etoiles(e)}<div class="grand">${moy} %</div><p class="doux">de ressemblance en moyenne</p></div>${L.map((c, i) => `<div class="qpig" style="--c:${c.hex};grid-template-columns:22px 1fr auto"><i></i><span>${esc(c.nom)}</span><span>${points[i].pc} %</span></div>`).join('')}`, pied:'<button class="qb" data-re type="button">Cinq autres teintes</button><button class="qb clair" data-non type="button">Retour à la boutique</button>' });
    P.$('[data-re]').addEventListener('click', ouvrir); P.$('[data-non]').addEventListener('click', () => ui.clore());
  }
  function quitter() { P = null; mats.forEach(m => m.color.set('#b3263c')); cadrer(null); }
  mats.forEach(m => m.color.set('#b3263c'));
  return { ouvrir, g };
}
