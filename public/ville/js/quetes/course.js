// La ronde des boutiques : dix portes à franchir, contre la montre et contre le fantôme de son meilleur passage.
import { chrono, medaille, etoilesCourse, fantomeA, MEDAILLES } from './regles.js';
import { etoiles } from './interface.js';

export const PARCOURS = [[7.6, 7.6], [10.4, 0], [16.6, 0], [7.6, -7.6], [0, -16.6], [-7.6, -7.6], [-16.6, 0], [-7.6, 7.6], [0, 16.6], [0, 9.4]];
export const DEPART = { x:-1.4, z:8.7, cap:-Math.PI / 2 };
const PAS = .1, RAYON = 1.55, SAUT = 2.5;
export function creerCourse({ monde, touche, ui, progres, fin, son, player, aller, hauteur, fantome, marcher, dire }) {
  const portes = monde.portes(), P = PARCOURS.map(([x, z], i) => { const a = PARCOURS[i - 1] || [DEPART.x, DEPART.z], b = PARCOURS[i + 1] || [x + (x - a[0]), z + (z - a[1])]; return { x, z, cap:Math.atan2(b[0] - a[0], b[1] - a[1]) }; });
  let c = null, F = null, ph = 0;
  function ouvrir() {
    const j = progres.etat.jeux.course, p = ui.panneau({ titre:'La ronde des boutiques', sous:'Un tour de place, un détour par chaque boutique, dix portes dorées.', corps:`<p>Franchissez les portes dans l’ordre en courant : maintenez Maj, ou touchez l’icône de course. Le plan rond montre la prochaine.</p><p>${MEDAILLES.map(([n, s]) => `${n} en ${s} s`).join(', ').replace(/^./, l => l.toUpperCase())}.${j.record ? ` Votre record : <strong>${chrono(j.record)}</strong>. Son fantôme court avec vous.` : ' Votre premier passage laissera un fantôme à battre.'}</p>`, pied:'<button class="qb" data-go type="button">Au départ</button><button class="qb clair" data-non type="button">Plus tard</button>' });
    p.$('[data-go]').addEventListener('click', () => { ui.clore(); demarrer(); }); p.$('[data-non]').addEventListener('click', () => ui.clore());
  }
  function demarrer() { aller(DEPART.x, DEPART.z, DEPART.cap); c = { n:0, t:-3, trace:[], s:0, d:-1, x:DEPART.x, z:DEPART.z }; portes.g.visible = true; portes.placer(P[0], P[1], hauteur); F = progres.etat.trace; if (F && !fantome.pret) fantome.pret = fantome.creer(); }
  function afficher() { ui.objectif(`<b>Porte ${Math.min(c.n + 1, P.length)} sur ${P.length}</b><div class="ligne" style="margin:0"><span class="gros" style="min-width:112px">${chrono(Math.max(0, c.t)).replace(/\d s$/, ' s')}</span><button type="button" data-q="stop">Arrêter${touche('X')}</button></div>`, true); }
  function maj(dt, T) {
    if (!c) return; portes.maj(T); const saut = Math.hypot(player.pos.x - c.x, player.pos.z - c.z);
    if (c.t < 0) { aller(DEPART.x, DEPART.z, null); const s = Math.ceil(-c.t); if (s !== c.d) { c.d = s; ui.compter(s); son.tone(440, 440, .14, .09, 'square'); } c.t += dt; if (c.t >= 0) { c.t = 0; ui.compter('Go'); setTimeout(() => ui.compter(''), 650); son.tone(880, 880, .4, .09, 'square'); } c.x = DEPART.x; c.z = DEPART.z; afficher(); return; }
    if (saut > SAUT) { arreter(); dire('Course annulée', 'Le plan permet d’aller plus vite, mais pas de gagner.'); return; } c.x = player.pos.x; c.z = player.pos.z; c.t += dt;
    if (c.t >= c.s) { c.s += PAS; c.trace.push(+player.pos.x.toFixed(2), +player.pos.z.toFixed(2), +player.yaw.toFixed(2)); }
    const f = F && fantomeA(F, c.t, PAS); if (fantome.pret) { const r = fantome.pret.root; r.visible = !!f; if (f) { r.position.set(f.x, hauteur(f.x, f.z), f.z); r.rotation.y = f.cap + Math.PI; ph += dt * Math.min(11, f.v * 2.6); marcher(fantome.pret, ph, f.v > .3 ? 1 : 0); } }
    const p = P[c.n]; if (Math.hypot(player.pos.x - p.x, player.pos.z - p.z) < RAYON) { c.n++; son.tone(620 + c.n * 45, 930 + c.n * 60, .16, .08, 'triangle'); monde.gerbe({ x:p.x, y:hauteur(p.x, p.z) + 1.3, z:p.z }, { n:36, force:2.2 }); if (c.n === P.length) { arrivee(); return; } portes.placer(P[c.n], P[c.n + 1], hauteur); } afficher();
  }
  function arreter() { c = null; portes.g.visible = false; if (fantome.pret) fantome.pret.root.visible = false; ui.objectif(''); ui.compter(''); }
  function arrivee() {
    const t = Math.round(c.t * 100) / 100, trace = c.trace, avant = progres.etat.jeux.course.record, m = medaille(t), e = etoilesCourse(t); if (avant === null || t < avant) progres.etat.trace = trace; arreter(); fin('course', e, t, true);
    const p = ui.panneau({ titre:m ? `Médaille ${m === 'or' ? 'd’or' : m === 'argent' ? 'd’argent' : 'de bronze'}` : 'Tour bouclé', corps:`<div class="qres">${etoiles(e)}<div class="grand">${chrono(t)}</div><p class="doux">${avant === null ? 'Votre fantôme est enregistré. À vous de le battre.' : t < avant ? `Record battu de ${chrono(avant - t)}.` : `Votre record tient toujours : ${chrono(avant)}.`}</p></div>`, pied:'<button class="qb" data-re type="button">Repartir</button><button class="qb clair" data-non type="button">Souffler un peu</button>' });
    p.$('[data-re]').addEventListener('click', () => { ui.clore(); demarrer(); }); p.$('[data-non]').addEventListener('click', () => ui.clore());
  }
  return { ouvrir, demarrer, maj, arreter, get actif() { return !!c; }, get etat() { return c; }, get but() { return c && P[c.n]; } };
}
