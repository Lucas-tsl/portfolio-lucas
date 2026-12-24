// Mouvements et comportements des personnages : démarche, regard, gestes, petits arrêts des passants.
import * as THREE from 'three';

const AMP = .42;                                   // demi-angle de la foulée (rad)
export const PAS = 1.8 * Math.sin(AMP) / Math.PI;  // mètres parcourus par radian de phase : les pieds ne glissent plus
const mix = (a, b, k) => a + (b - a) * k, borne = (v, m) => Math.max(-m, Math.min(m, v)), tour = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Démarche : appui, flexion du genou au passage, bassin qui roule, épaules opposées aux jambes, tête stable. */
export function poseMarche(p, ph, amp = 1) {
  const s = Math.sin(ph), c = Math.cos(ph), A = AMP * amp, st = p.style ||= { bras:.75 + Math.random() * .5, hanches:.7 + Math.random() * .7, dos:Math.random() * .04 }, course = Math.max(0, Math.min(1, (amp - 1.45) / .3));   // en courant, les coudes se plient
  p.legs.forEach((l, i) => { const k = i ? -1 : 1; l.rotation.x = k * s * A - .05 * amp; l.userData.knee.rotation.x = amp * (.07 + Math.max(0, -k * Math.cos(ph + .38)) * .92); });
  p.arms.forEach((a, i) => { const k = i ? 1 : -1, x = k * Math.sin(ph - .18) * .40 * amp * st.bras; a.rotation.x = x - .03; if (a.userData.fore) a.userData.pli = mix(.17 + amp * (.13 + .30 * Math.max(0, -x)), 1.42 + .28 * Math.max(-1, -x * 1.6), course); });
  p.body.position.y = amp * (.012 - .022 * Math.cos(ph * 2 + Math.PI)) - .01 * amp; p.body.position.x = -c * .012 * amp * st.hanches;
  p.body.rotation.set((.035 + st.dos) * amp, s * .075 * amp * st.hanches, c * .022 * amp * st.hanches);
  p.appui = -s * .075 * amp * st.hanches;                                                     // rotation que la tête annule
}
/** Repos : respiration, transfert de poids d'une jambe à l'autre. */
export function poseRepos(p, t, i = 0) {
  const u = t + i * 1.7, w = Math.sin(u * .31), k = Math.sign(w) * Math.min(1, Math.abs(w) * 2.4);
  p.body.position.y = Math.sin(u * 1.6) * .005 - .006; p.body.position.x = k * .022; p.body.rotation.set(Math.sin(u * 1.6) * .008, Math.sin(u * .23) * .10, -k * .020);
  p.legs.forEach((l, j) => { const lib = Math.max(0, (j ? -1 : 1) * -k); l.rotation.set(-.12 * lib, 0, k * .030); l.userData.knee.rotation.x = .02 + .25 * lib; }); p.appui = -p.body.rotation.y;
}
/** Bras au repos : ils pendent, coudes souples, et suivent la respiration ; jamais figés au milieu d'un pas. */
export function poseBras(p, t, i = 0) {
  const u = t + i * 1.7; p.arms.forEach((a, j) => { const s = j ? 1 : -1; a.rotation.x = -.035 + Math.sin(u * .8 + j * 1.9) * .022; a.rotation.z = s * (.085 + Math.sin(u * 1.6) * .008); a.userData.pli = .24 + Math.sin(u * .63 + j * 2.4) * .05; });
}
/** Passe d'une pose à l'autre sans à-coup : k = 0 donne la première, 1 la seconde. */
export function fondre(p, k, poseA, poseB) {
  const lire = () => [p.body.position.x, p.body.position.y, p.body.rotation.x, p.body.rotation.y, p.body.rotation.z, p.appui || 0, ...p.legs.flatMap(l => [l.rotation.x, l.rotation.z, l.userData.knee.rotation.x]), ...p.arms.flatMap(a => [a.rotation.x, a.rotation.z, a.userData.pli ?? .2])];
  poseA(); const A = lire(); poseB(); const X = lire().map((b, i) => mix(A[i], b, k)); let n = 0;
  p.body.position.x = X[n++]; p.body.position.y = X[n++]; p.body.rotation.set(X[n++], X[n++], X[n++]); p.appui = X[n++];
  p.legs.forEach(l => { l.rotation.x = X[n++]; l.rotation.z = X[n++]; l.userData.knee.rotation.x = X[n++]; }); p.arms.forEach(a => { a.rotation.x = X[n++]; a.rotation.z = X[n++]; a.userData.pli = X[n++]; });
}
/** Regard : la tête suit une cible (monde) ou se promène ; les yeux partent un peu avant. */
export function regarder(p, dt, cible, { baisse = 0, max = 1.05 } = {}) {
  const E = p.oeil ||= { y:0, x:0, but:0, t:Math.random() * 3 }; let by, bx = baisse;
  if (cible) { const r = p.root, wp = r.getWorldPosition(E.v ||= new THREE.Vector3()), ry = E.ry ??= 0; let base = r.rotation.y; for (let q = r.parent; q && q.parent; q = q.parent) base += q.rotation.y; by = tour(Math.atan2(cible.x - wp.x, cible.z - wp.z) - base); bx = borne(-Math.atan2(cible.y - wp.y - 1.6 * r.scale.y, Math.hypot(cible.x - wp.x, cible.z - wp.z)), .35); if (Math.abs(by) > 2) by = 0; by = borne(by, max); }
  else { E.t -= dt; if (E.t <= 0) { E.t = 1.2 + Math.random() * 3.5; E.but = Math.random() < .4 ? 0 : (Math.random() - .5) * 1.1; E.bas = (Math.random() - .4) * .16; } by = E.but; bx += E.bas || 0; }
  const e = by - E.y; p.reg = Math.abs(e) > .22 ? Math.sign(e) : 0; const k = 1 - Math.exp(-dt * 5.5); E.y += e * k; E.x += (bx - E.x) * k; p.head.rotation.set(E.x, E.y + (p.appui || 0), -E.y * .10);
}
export function humeur(p, nom, duree) { p.expr = nom; p.exprT = duree; }

const GESTES = {   // [épaule x, épaule z, coude] bras gauche puis droit ; t = temps
  telephone:t => [[-.05, -.08, .2], [-.42, -.10, 1.75 + Math.sin(t * 5) * .02]],
  menton:t => [[-.28, .30, 1.45], [-.70, -.36, 2.22 + Math.sin(t * .9) * .03]],
salut:t => [[-.03, -.08, .2], [-.72, .52 + Math.sin(t * 9) * .20, 2.05 + Math.sin(t * 9 + .5) * .08]],
  parle:t => [[-.30 + Math.sin(t * 2.7) * .16, -.18, 1.15 + Math.sin(t * 3.3) * .30], [-.36 + Math.sin(t * 3.1 + 1) * .20, .18, 1.25 + Math.sin(t * 2.2) * .35]],
  ecoute:() => [[-.32, .34, 1.35], [-.34, -.34, 1.40]],
  montre:() => [[-.04, -.08, .2], [-1.35, .20, .12]],
  hanche:() => [[.25, -.55, 1.30], [-.04, .08, .2]],
};
/** Applique un geste par-dessus la pose courante, avec un fondu (poids 0..1). */
export function geste(p, nom, t, poids) { if (!nom || poids <= 0 || !p.arms[0].userData.fore) return; const G = GESTES[nom](t); p.arms.forEach((a, i) => { a.rotation.x = mix(a.rotation.x, G[i][0], poids); a.rotation.z = mix((i ? 1 : -1) * .08, G[i][1], poids); a.userData.pli = mix(a.userData.pli ?? .2, G[i][2], poids); }); }

/** Vie des passants de la place. walkers : { p, g, r, a, w, lead } ; joueur : position monde. */
export function creerPassants({ walkers, joueur, lance, telephone }) {
  let T = 0; const oeilJoueur = new THREE.Vector3(), v = new THREE.Vector3();
  walkers.forEach((k, i) => { Object.assign(k, { vit:1, etat:'marche', reste:0, suite:5 + i * 2.6, poids:0, ph:i, salue:0, id:i }); });
  const cadre = k => Math.abs(k.w) * k.r, arret = (k, etat, duree) => { k.etat = etat; k.reste = duree; };
  function choisir(k) {   // de quoi s'arrêter un instant
    if (!k.child && walkers.some(q => q.lead === k)) { arret(k, 'vitrine', 4 + Math.random() * 3); return; }
    const u = Math.random(); if (u < .4) arret(k, 'vitrine', 5 + Math.random() * 4); else if (u < .7) arret(k, 'telephone', 5 + Math.random() * 5); else arret(k, 'photo', 4 + Math.random() * 2);
  }
  return function maj(dt) {
    T += dt; const J = joueur(); oeilJoueur.set(J.x, J.y - .05, J.z);
    // deux connaissances se croisent : elles s'arrêtent pour discuter
    for (let i = 0; i < walkers.length; i++) for (let j = i + 1; j < walkers.length; j++) { const a = walkers[i], b = walkers[j]; if (a.child || b.child || a.etat !== 'marche' || b.etat !== 'marche' || a.suite > 0 || b.suite > 0 || a.w * b.w > 0) continue;
      if (a.g.position.distanceTo(b.g.position) < 1.5) { const d = 7 + Math.random() * 5; arret(a, 'discute', d); arret(b, 'discute', d); a.ami = b; b.ami = a; a.tour = 0; b.tour = 1; } }
    walkers.forEach(k => {
      const p = k.p, pos = k.g.position, dj = lance() ? Math.hypot(J.x - pos.x, J.z - pos.z) : 99; k.suite -= dt; k.salue -= dt;
      if (k.lead) { if (k.etat === 'marche' && k.lead.etat !== 'marche') arret(k, 'attend', 1); if (k.etat === 'attend') { k.reste = 1; if (k.lead.etat === 'marche') k.etat = 'marche'; } }
      else if (k.etat === 'marche') { if (dj < 1.5) arret(k, 'joueur', 1.2); else if (k.suite <= 0) { choisir(k); } }
      if (k.etat !== 'marche') { k.reste -= dt; if (k.etat === 'joueur' && dj < 1.7) k.reste = Math.max(k.reste, .4); if (k.reste <= 0) { k.etat = 'marche'; k.suite = 9 + Math.random() * 16; k.ami = null; } }
      if (dj < 4 && k.salue <= 0 && k.etat !== 'discute') { k.salue = 22 + Math.random() * 20; k.signe = Math.random() < .6 ? 2.2 : 0; humeur(p, 'joie', 2.8); }   // il remarque le joueur
      const va = k.etat === 'marche' ? 1 : 0; k.vit = mix(k.vit, va, 1 - Math.exp(-dt * (va ? 2.6 : 5))); if (k.vit < .02 && !va) k.vit = 0;
      if (k.lead) { const but = k.lead.a + .03 * Math.sign(k.w), av = but - k.a; k.a = but; k.ph += Math.abs(av) * k.r / (PAS * (k.g.scale.y || 1)); }
      else { k.a += k.w * dt * k.vit; k.ph += cadre(k) * dt * k.vit / (PAS * (k.g.scale.y || 1)); }
      pos.set(Math.cos(k.a) * k.r, pos.y * 0, Math.sin(k.a) * k.r);
      const marche = Math.atan2(-Math.sin(k.a) * Math.sign(k.w), Math.cos(k.a) * Math.sign(k.w)), dehors = Math.atan2(Math.cos(k.a), Math.sin(k.a)); let cap = marche;
      if (k.etat === 'vitrine') cap = dehors; else if (k.etat === 'photo') cap = dehors + Math.PI; else if (k.etat === 'joueur') cap = Math.atan2(J.x - pos.x, J.z - pos.z); else if (k.etat === 'discute' && k.ami) cap = Math.atan2(k.ami.g.position.x - pos.x, k.ami.g.position.z - pos.z); else if (k.etat === 'attend') cap = k.lead.g.rotation.y;
      k.g.rotation.y += tour(cap - k.g.rotation.y) * (1 - Math.exp(-dt * (k.etat === 'marche' ? 7 : 4)));
      if (k.vit > .05) poseMarche(p, k.ph, k.vit); else poseRepos(p, T, k.id);
      let g = null; if (k.signe > 0) { k.signe -= dt; g = 'salut'; } else if (k.etat === 'telephone' || k.etat === 'photo') g = 'telephone'; else if (k.etat === 'vitrine') g = k.id % 2 ? 'menton' : 'hanche';
      else if (k.etat === 'discute') { const parle = Math.floor(T / 2.4) % 2 === k.tour; g = parle ? 'parle' : 'ecoute'; if (parle) p.talk = .3; else if (Math.random() < dt * .25) humeur(p, 'joie', 1.6); }
      if (g !== k.g0 && g) { if (k.poids < .08 || !k.g0) k.g0 = g; } k.poids = mix(k.poids, g && g === k.g0 ? 1 : 0, 1 - Math.exp(-dt * 6)); if (!g && k.poids < .03) { k.g0 = null; k.poids = 0; } geste(p, k.g0, T + k.id, k.poids);
      if (telephone) { const on = k.g0 === 'telephone' && k.poids > .35; if (on && !k.tel) k.tel = telephone(p); if (k.tel) k.tel.visible = on; }
      if (k.poids === 0) p.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .08; });
      const ami = k.etat === 'discute' && k.ami; regarder(p, dt, ami ? v.copy(k.ami.g.position).setY(1.62) : dj < 4.5 && k.etat !== 'telephone' ? oeilJoueur : null, { baisse:k.g0 === 'telephone' ? .34 : k.etat === 'vitrine' ? .10 : 0 });
    });
  };
}
