// Les quatre sceaux : une énigme par boutique, un produit à prendre en main, puis le coffre de la place à ouvrir.
import * as THREE from 'three';
import { tirerChasse, estRef, temperature } from './regles.js';

const TEINTES = ['#8fb7d8', '#7fa9e0', '#f0c04a', '#f08a3c', '#ef4b2f'], POINTS = { sceau:15, coffre:60 };
export function creerChasse({ enigmes, marques, monde, ui, touche, progres, recompenser, son, esc, player, plan, zone, proche, guider, dire, coffre }) {
  const E = progres.etat.chasse, marque = b => marques.find(m => m.id === b), fiche = q => enigmes[q.b].find(e => e.ref === q.ref); let tic = 0, temp = null, finale = null;
  if (E.cours && !E.cours.etapes.every(q => marque(q.b) && enigmes[q.b] && fiche(q))) E.cours = null;   // énigme retirée depuis la dernière visite
  const etape = () => E.cours && E.cours.etapes[E.cours.n];
  function sceaux() { marques.forEach((m, i) => coffre.allumer(i, !!E.cours && E.cours.etapes.slice(0, E.cours.n).some(q => q.b === m.id))); }
  function commencer() { E.cours = { etapes:tirerChasse(enigmes, Math.random, E.avant), n:0, indice:false }; progres.sauver(); sceaux(); fermerCoffre(); son.tone(392, 784, .5, .08); dire('La chasse est ouverte', `Le premier sceau est chez ${esc(marque(etape().b).name)}.`); }
  function abandonner() { E.cours = null; progres.sauver(); sceaux(); guider(null); }
  function objectif() {
    if (!E.cours) return ''; const q = etape(); if (!q) return '<b>Les quatre sceaux</b><p>Ils sont tous là. Ouvrez le coffre, devant la fontaine.</p>'; const e = fiche(q), ici = zone() && zone().id === q.b;
    return `<b>Sceau ${E.cours.n + 1} sur 4, ${esc(marque(q.b).short)}</b><p>${esc(e.texte)}</p>${E.cours.indice ? `<p style="margin-top:6px;color:var(--gold)">${esc(e.indice)}</p>` : ''}<div class="ligne">${ici && temp ? `<span class="temp" style="--t:${TEINTES[temp.n]}"><i></i>${temp.mot}</span>` : '<span class="temp" style="--t:transparent"></span>'}<button type="button" data-q="${E.cours.indice ? 'guide' : 'indice'}">${E.cours.indice ? 'Me guider' : 'Indice'}${touche('H')}</button></div>`;
  }
  function aide(quoi) { const q = etape(); if (!q) return; if (quoi === 'indice') { E.cours.indice = true; progres.sauver(); return; } if (!zone() || zone().id !== q.b) { dire(marque(q.b).name, 'Le produit est dans cette boutique. Entrez, puis redemandez : un repère encadrera le produit.'); return; } const o = proche(q.b, q.ref); if (o) guider(o); }
  function maj(dt) { if ((tic -= dt) > 0) return; tic = .25; const q = etape(); if (!q || !zone() || zone().id !== q.b) { temp = null; return; } const o = proche(q.b, q.ref); temp = o ? temperature(o.distance) : null; }
  function prise(p, b, objet) {
    const q = etape(); if (!q || b.id !== q.b || !estRef(p, q.ref)) return false;
    const w = objet.getWorldPosition(new THREE.Vector3()); w.y += .15; monde.gerbe(w, { n:90, couleur:b.primary, force:1.4, taille:.07 }); monde.gerbe(w, { n:60, force:1.1, taille:.06 }); guider(null);
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => son.tone(f, f, .3, .08, 'triangle'), i * 90)); E.cours.n++; E.cours.indice = false; temp = null; sceaux(); const s = etape();
    recompenser({ ...progres.gagner(POINTS.sceau) }, `Sceau ${esc(b.short)} trouvé`, s ? `C’était ${esc(p.name.split(' · ')[0])}. Le suivant est chez ${esc(marque(s.b).name)}.` : `C’était ${esc(p.name.split(' · ')[0])}. Le coffre de la place peut s’ouvrir.`); return true;
  }

  /* ---------- Le coffre ---------- */
  function fermerCoffre() { coffre.couv.rotation.x = 0; coffre.tresor.visible = false; coffre.lum.scale.setScalar(.001); }
  function toucher() {
    if (!E.cours) { panneau(); return; } if (etape()) { const n = E.cours.n; dire('Le coffre aux quatre sceaux', n ? `Il manque encore ${4 - n} sceau${4 - n > 1 ? 'x' : ''}.` : 'Il est bien fermé. Suivez les énigmes pour trouver les quatre sceaux.'); son.noiseBurst(.12, 500, 1.2, .3); return; } ouvrir();
  }
  function ouvrir() { finale = { t:0, f:0 }; ui.objectif(''); coffre.tresor.visible = true; son.noiseBurst(.5, 260, 1.4, .5); }
  const Q = new THREE.Vector3(), oeil = new THREE.Vector3(), vise = new THREE.Vector3(), FEU = ['#ffd76a', '#ff6f6f', '#7fd6ff', '#b08cff', '#8ff0a4', '#ffffff', '#ff9f5a'];
  function artifice() { const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 8; Q.set(Math.cos(a) * r, 11 + Math.random() * 6, -7 + Math.sin(a) * r * .5); const c = FEU[Math.floor(Math.random() * FEU.length)]; monde.gerbe(Q, { n:170, couleur:c, force:8.5, chute:1.3, dur:2.4, taille:.62, sphere:true }); setTimeout(() => { son.noiseBurst(.5, 170, .7, .4); son.noiseBurst(.8, 3800, .5, .06); }, 180); }
  /** Cinématique : le couvercle se lève, le ciel s'allume. Clic, touche ou bouton pour passer. */
  function cinema(dt) {
    if (!finale) return false; const f = finale; f.t += dt; const k = Math.min(1, Math.max(0, (f.t - .6) / 1.3)), e = 1 - (1 - k) ** 3, c = coffre.g.position; coffre.couv.rotation.x = -e * 1.85; coffre.lum.scale.setScalar(.001 + e * (1.7 + Math.sin(f.t * 6) * .12));
    if (f.t > .8 && !f.or) { f.or = true; monde.gerbe(Q.set(c.x, c.y + .6, c.z), { n:220, force:3, chute:2.6, dur:1.8, taille:.09 }); [392, 523, 659, 784, 1046].forEach((n, i) => setTimeout(() => son.tone(n, n, .7, .08, 'triangle'), i * 120)); }
    if (f.t > 3 && f.t > f.f && f.t < 12) { f.f = f.t + .38 + Math.random() * .4; artifice(); }
    const u = Math.min(1, Math.max(0, (f.t - 2.4) / 1.8)), s = u * u * (3 - 2 * u), a = -.35 + f.t * .03; oeil.set(c.x + Math.sin(a) * (2.4 + s * 6), c.y + 1.35 + s * .8, c.z + Math.cos(a) * (2.4 + s * 6)); vise.set(c.x, c.y + .45 + s * 8, c.z - s * 8); plan(oeil, vise, 55 + s * 14);
    if (f.t > 13.5) terminer(); return true;
  }
  function terminer() {
    if (!finale) return; finale = null; plan(null); player.pos.x = coffre.g.position.x; player.pos.z = coffre.g.position.z + 2.3; player.yaw = 0; player.pitch = -.2;
    if (E.cours) { E.avant = E.cours.etapes.map(q => q.ref); E.cours = null; E.faites++; recompenser(progres.gagner(POINTS.coffre), 'Le coffre est ouvert', 'La place vous applaudit. Revenez au coffre pour quatre nouvelles énigmes.'); } sceaux();
  }
  function rejouer() { finale = { t:0, f:0 }; coffre.tresor.visible = true; }
  let panneau = () => {};
  sceaux(); fermerCoffre();
  return { commencer, abandonner, objectif, aide, maj, prise, toucher, cinema, terminer, rejouer, sceaux, artifice, etape, surDepart(f) { panneau = f; }, get enCours() { return !!E.cours; }, get finale() { return finale; } };
}
