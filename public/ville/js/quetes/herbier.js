// L'herbier (Pur Eden) : retrouver les paires de plantes, et apprendre dans quel soin chacune se cache.
import { melanger, etoilesHerbier } from './regles.js';
import { etoiles, ICONES } from './interface.js';

const PAIRES = 8;
/* ---------- Planches botaniques, dessinées en traits simples (100 × 120) ---------- */
const V = '#5c7f43', V2 = '#86a862', T = '#7a5a38';
const repete = (n, f) => Array.from({ length:n }, (_, i) => f(i)).join(''), el = (x, y, a, b, c, r = 0) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${a}" ry="${b}" fill="${c}"${r ? ` transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}/>`, tige = (d, c = V, w = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const agrume = `${tige('M50 14V30', T)}${el(64, 22, 14, 6, V, -18)}`;
const DESSINS = {
  lavande:() => [[50, 0], [32, -9], [68, 9]].map(([x, r]) => `<g transform="rotate(${r} 50 112)">${tige(`M${x === 50 ? 50 : 50} 112V34`)}${repete(7, i => el(45.5, 24 + i * 7, 5, 3.6, i % 2 ? '#8f78c8' : '#a894da', 28) + el(54.5, 24 + i * 7, 5, 3.6, i % 2 ? '#a894da' : '#8f78c8', -28))}${el(50, 17, 3.6, 5, '#7c65b8')}</g>`).join('') + el(41, 98, 3, 15, V2, -24) + el(59, 98, 3, 15, V2, 24),
  citron:() => `${agrume}${el(50, 62, 27, 33, '#f2d53c')}${el(50, 97, 7, 6, '#e3c12a')}${el(41, 50, 6, 11, '#faeb92', 18)}`,
  romarin:() => tige('M50 114C48 80 52 46 50 14', T) + repete(13, i => { const y = 20 + i * 7, l = 9 + i * .5; return el(50 - l, y, l, 2, i % 2 ? V : '#6f8f66', 26) + el(50 + l, y, l, 2, i % 2 ? '#6f8f66' : V, -26); }) + el(43, 30, 3, 3, '#8fa6e0') + el(57, 44, 3, 3, '#8fa6e0') + el(43, 58, 3, 3, '#8fa6e0'),
  camomille:() => tige('M50 114V48M50 90C40 84 36 78 34 70M50 98C60 92 66 86 68 78') + repete(12, i => { const a = i / 12 * 6.283; return el(50 + Math.cos(a) * 19, 38 + Math.sin(a) * 19, 11, 5.2, '#fff', a * 57.3).replace('/>', ' stroke="#d9d2c0" stroke-width=".8"/>'); }) + el(50, 38, 11, 11, '#eebb2c') + el(47, 35, 4, 4, '#f7d565'),
  aloe:() => [[-52, 40], [52, 40], [-32, 60], [32, 60], [-13, 76], [14, 76], [0, 86]].map(([r, h], i) => `<g transform="rotate(${r} 50 106)"><path d="M42 106Q43 ${106 - h * .6} 50 ${106 - h}Q57 ${106 - h * .6} 58 106Z" fill="${i % 2 ? '#7ba36a' : '#5f8c57'}"/><path d="M50 ${112 - h}V100" stroke="#a9c795" stroke-width="1.6"/></g>`).join('') + el(50, 108, 24, 6, T),
  coco:() => `${el(50, 62, 36, 36, '#6b4527')}${repete(9, i => tige(`M${22 + i * 7} ${40 + Math.abs(4 - i) * 5}q3 18 0 ${44 - Math.abs(4 - i) * 8}`, '#8c6440', 1.3))}${el(56, 68, 26, 25, '#fffdf4')}${el(56, 70, 18, 16, '#e6efe9')}${el(50, 64, 6, 4, '#fff')}`,
  abricot:() => `${agrume}${el(50, 66, 31, 32, '#f3a04a')}${el(38, 58, 10, 14, '#f8bd78', 12)}${tige('M52 34C42 52 44 80 54 97', '#d67f2c', 2.2)}${el(66, 72, 9, 14, '#e67f4d', -12)}`,
  noisette:() => `${[[34, 66, -10], [66, 70, 10]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${el(x, y, 17, 20, '#a8703c')}${el(x - 5, y - 2, 4, 10, '#c79260', 8)}<path d="M${x - 19} ${y - 5}q4 -20 19 -19q15 -1 19 19l-7 -5l-5 7l-7 -7l-7 7l-5 -7z" fill="${V2}"/></g>`).join('')}${tige('M34 43C40 28 48 24 50 14M66 46C60 30 54 26 50 14', T)}${el(72, 24, 18, 11, V, -20)}`,
  cypres:() => `<path d="M50 8C66 34 71 70 62 100H38C29 70 34 34 50 8Z" fill="#48704a"/>${repete(8, i => tige(`M50 ${26 + i * 10}q${i % 2 ? 9 : -9} -2 ${i % 2 ? 12 : -12} -12`, '#6e9468', 2))}${tige('M50 100V114', T, 5)}${el(41, 74, 4, 4, '#94754a')}${el(58, 58, 4, 4, '#94754a')}`,
  rose:() => tige('M50 114V62M50 96C42 92 38 88 36 82') + el(33, 82, 11, 6, V, 30) + el(66, 90, 11, 6, V, -30) + tige('M50 100L62 92') + repete(6, i => { const a = i / 6 * 6.283; return el(50 + Math.cos(a) * 14, 42 + Math.sin(a) * 13, 14, 12, i % 2 ? '#e58aa0' : '#ee9fb2', a * 57.3); }) + repete(5, i => { const a = i / 5 * 6.283 + .5; return el(50 + Math.cos(a) * 7, 42 + Math.sin(a) * 7, 9, 8, i % 2 ? '#d86f8a' : '#e07f98', a * 57.3); }) + tige('M46 42q4 -7 8 -1q0 6 -6 5', '#a84560', 2),
};
export const planche = id => `<svg viewBox="0 0 100 120" aria-hidden="true">${DESSINS[id]()}</svg>`;

export function creerHerbier({ plantes, monde, ui, fin, groupe, camera:cadrer, son, esc, reduit }) {
  const g = monde.pupitre(); groupe.add(g);
  let P, ouvertes, coups, trouvees, temps;
  function ouvrir() {
    const L = melanger(plantes).slice(0, PAIRES), jeu = melanger([...L, ...L]); ouvertes = []; coups = 0; trouvees = 0; clearTimeout(temps); cadrer(g, [0, 1.75, .95], [0, 1.02, 0], 45, false);
    P = ui.panneau({ titre:'L’herbier', sous:'Retournez deux cartes à la fois et réunissez les huit paires.', fermer:quitter, corps:`<div class="qcartes">${jeu.map((p, i) => `<button class="qcarte" type="button" data-i="${i}" aria-label="Carte ${i + 1}, face cachée"><span class="dos"><svg viewBox="0 0 24 24" fill="none" stroke="#e3edd6" stroke-width="1.4" stroke-linecap="round">${ICONES.herbier}</svg></span><span class="face">${planche(p.id)}<em>${p.nom}</em></span></button>`).join('')}</div><p class="qfait doux" aria-live="polite">Chaque paire dit où se cache la plante.</p>` });
    P.$$('.qcarte').forEach((b, i) => b.addEventListener('click', () => retourner(b, jeu[i])));
  }
  function montrer(b, p, vue) { b.classList.toggle('vue', vue); b.setAttribute('aria-label', `Carte ${+b.dataset.i + 1}, ${vue ? p.nom : 'face cachée'}`); }
  function retourner(b, p) {
    if (b.classList.contains('vue') || ouvertes.length === 2) return; montrer(b, p, true); son.noiseBurst(.07, 2600, .8, .1); ouvertes.push({ b, p }); if (ouvertes.length < 2) return; coups++; const [x, y] = ouvertes;
    if (x.p === y.p) { ouvertes = []; trouvees++; [x, y].forEach(o => { o.b.classList.add('ok'); }); son.tone(520 + trouvees * 60, 780 + trouvees * 80, .22, .08, 'triangle'); P.$('.qfait').innerHTML = `<strong>${esc(p.nom)}.</strong> ${esc(p.fait)}`; P.$('.qfait').classList.remove('doux'); if (trouvees === PAIRES) temps = setTimeout(bilan, 1500); }
    else temps = setTimeout(() => { [x, y].forEach(o => montrer(o.b, o.p, false)); ouvertes = []; }, reduit ? 1300 : 950);
  }
  function bilan() {
    const e = etoilesHerbier(coups, PAIRES); fin('herbier', e, coups, true);
    P = ui.panneau({ titre:'Herbier complet', fermer:quitter, corps:`<div class="qres">${etoiles(e)}<div class="grand">${coups} essais</div><p class="doux">${e === 3 ? 'Belle mémoire.' : `Trois étoiles en ${Math.floor(PAIRES * 1.75)} essais ou moins.`}</p></div>`, pied:'<button class="qb" data-re type="button">Rebattre les cartes</button><button class="qb clair" data-non type="button">Retour à la boutique</button>' });
    P.$('[data-re]').addEventListener('click', ouvrir); P.$('[data-non]').addEventListener('click', () => ui.clore());
  }
  function quitter() { clearTimeout(temps); cadrer(null); }
  return { ouvrir, g };
}
