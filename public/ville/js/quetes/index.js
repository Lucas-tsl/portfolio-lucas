// Quêtes et mini-jeux de la ville. Point d'entrée unique : index.html crée l'objet, l'appelle à chaque image et lui passe les clics.
// Règles pures : regles.js. Sauvegarde : progres.js. Textes et données : catalogue/quetes.json.
import * as THREE from 'three';
import { estRef, chrono } from './regles.js';
import { creerProgres, niveau, JEUX, MEDAILLES_JEU, NB_ETOILES } from './progres.js';
import { creerInterface, icone, ICONES, etoiles } from './interface.js';
import { creerMonde } from './monde.js';
import { creerAtelier } from './atelier.js';
import { creerTeintes } from './teintes.js';
import { creerCommande } from './commande.js';
import { creerHerbier } from './herbier.js';
import { creerCourse, PARCOURS } from './course.js';
import { creerChasse } from './chasse.js';

// Étoiles cachées, en mètres dans la ville. Vérifiées par tools/ville/quetes.py : chacune se rejoint à pied.
export const ETOILES = [[0, -5.3], [0, -28], [-26.5, -19.5], [26.5, -20.5], [25, 24.5], [-25, 23.5], [6.1, -17.9], [22.4, 4.9], [5.9, 23.2], [-22.6, -4.4], [9.2, 13.4], [-9.8, -13.4]];
const RIEN = { maj() {}, cadrer:() => false, interagir:() => false, carte() {}, demarrer() {}, get plan() { return false; } };
const PLACES = { parfum:['senteurs', -4.76, 1.056, 2.6, Math.PI / 2], teintes:['jozz', -6.3, .81, 3.16, Math.PI / 2], commande:['physiomins', -4.3, .806, 2.6, Math.PI / 2], herbier:['pureden', -5.9, .1, 2.2, Math.PI / 2] };   // boutique, x, y, z, cap (repère de la boutique)
const ACCUEIL = { parfum:[-3, 2.6], teintes:[-5.2, 3.3], commande:[-4.3, 4.1], herbier:[-5.1, 1.5] };   // où se tient le visiteur
const QUOI = { parfum:'Composez un parfum goutte à goutte pour un client.', teintes:'Retrouvez cinq teintes de la gamme en mélangeant des pigments.', commande:'Trouvez un maximum de produits en rayon en 90 secondes.', herbier:'Réunissez les plantes et découvrez dans quel soin elles se cachent.', course:'Dix portes à franchir, contre la montre et votre fantôme.' };
const VERBE = { parfum:'Composer un parfum', teintes:'Mélanger des teintes', commande:'Prendre une commande minute', herbier:'Ouvrir l’herbier', course:'Lancer la ronde des boutiques' };

export async function creerQuetes(ctx) {
  let donnees; try { const r = await fetch(new URL('../../catalogue/quetes.json', import.meta.url)); if (!r.ok) throw new Error(r.status); donnees = await r.json(); } catch (e) { console.warn('Quêtes indisponibles', e); return RIEN; }
  const { scene, camera, player, settings, brands, zones, interactables, terrain, esc, son, tactile, solide } = ctx;
  let stockage = null; try { stockage = localStorage; } catch { stockage = { getItem:() => null, setItem() {} }; }
  const progres = creerProgres(stockage), ui = creerInterface({ geler:ctx.geler, tactile }), monde = creerMonde(ctx), dire = (t, x, ms = 4200) => ctx.toast(t, x, ms), zoneDe = id => zones.find(z => z.brand.id === id), v = new THREE.Vector3();
  const reduit = matchMedia('(prefers-reduced-motion:reduce)').matches, pastilles = [];

  /* ---------- Caméra des jeux : un plan fixe, rejoint en douceur ---------- */
  let plan = null; const mat4 = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0);
  function viser(oeil, cible, fov, brusque = false) { if (!oeil) { finPlan(); return; } if (!plan) { plan = { p:new THREE.Vector3(), q:new THREE.Quaternion() }; ctx.cacherJoueur(); } plan.p.copy(oeil); plan.q.setFromRotationMatrix(mat4.lookAt(oeil, cible, Y)); plan.fov = fov; plan.cote = false; plan.vif = brusque; }
  /** Repère de l'objet : l'œil et le point visé suivent la rotation de la boutique. cote : le panneau occupe la droite, on décale l'image. */
  function cadrerObjet(g, oeil, cible, fov, cote) { if (!g) { finPlan(); return; } g.updateWorldMatrix(true, false); viser(g.localToWorld(v.set(...oeil)).clone(), g.localToWorld(v.set(...cible)).clone(), fov); plan.cote = cote; }
  function finPlan() { if (!plan) return; plan = null; camera.clearViewOffset(); camera.fov = settings.fov; camera.updateProjectionMatrix(); }
  function cadrer(dt) {
    if (chasse.cinema(dt)) { if (plan) appliquer(reduit ? 1 : Math.min(1, dt * 5)); return true; } if (plan) { appliquer(reduit ? 1 : 1 - Math.exp(-dt * 6)); return true; } return ui.ouvert;
  }
  function appliquer(k) {
    camera.position.lerp(plan.p, k); camera.quaternion.slerp(plan.q, k); camera.fov += (plan.fov - camera.fov) * k; const w = innerWidth, h = innerHeight;
    if (plan.cote && w > 560) camera.setViewOffset(w, h, w * (w > 960 ? Math.min(460, w * .48) / w / 2 : .27), 0, w, h); else if (plan.cote) camera.setViewOffset(w, h, 0, h * .3, w, h); else if (camera.view) camera.clearViewOffset(); camera.updateProjectionMatrix();
  }

  /* ---------- Récompenses ---------- */
  function recompenser(r, titre, texte) {
    if (!r) return; const plus = [r.niveau ? `Nouveau niveau : ${r.niveau}.` : '', ...r.medailles.map(m => `Médaille « ${m.nom} ».`)].filter(Boolean).join(' '); if (titre || plus) dire(titre || 'Bien joué', `${texte ? texte + ' ' : ''}${plus}`, plus ? 6200 : 5200);
    if (r.niveau || r.medailles.length) { setTimeout(() => [659, 784, 988, 1318].forEach((f, i) => setTimeout(() => son.tone(f, f, .28, .07, 'triangle'), i * 80)), 350); monde.gerbe(v.copy(player.pos).add(new THREE.Vector3(-Math.sin(player.yaw) * 1.6, .2, -Math.cos(player.yaw) * 1.6)), { n:80, force:1.6, taille:.07 }); ui.bouton.classList.add('neuf'); }
  }
  function fin(jeu, n, valeur, petit = false) { const r = progres.finir(jeu, n, valeur, petit); recompenser(r, r.record && jeu !== 'course' ? 'Nouveau record' : '', ''); ctx.compter(jeu === 'course' ? '' : zoneDe(PLACES[jeu][0]).brand.name, JEUX[jeu].replace(/’/g, '\'')); }

  /* ---------- Produits en rayon ---------- */
  function proche(b, ref) { let m = null, d = Infinity; for (const o of interactables) { const u = o.userData; if (u.kind !== 'product' || !u.product || u.brand.id !== b || !estRef(u.product, ref)) continue; const e = o.getWorldPosition(v).distanceTo(player.pos); if (e < d) { d = e; m = o; } } return m && { objet:m, distance:d }; }
  const produit = (b, p) => { if (p.ref) { const o = proche(b, p.ref); return o && o.objet; } return interactables.find(o => o.userData.kind === 'product' && o.userData.product.name === p.nom); };
  const guider = o => ctx.guider(o ? o.objet || o : null);

  /* ---------- Objets dans la ville ---------- */
  const jeux = {};
  function poser(jeu, objet) {   // l'objet du jeu est déjà dans son groupe : on le place, on le rend cliquable, on ajoute sa pastille
    const [b, x, y, z, ry] = PLACES[jeu], s = zoneDe(b).group, detail = ctx.detail(s); objet.position.set(x, y, z); objet.rotation.y = ry; detail.add(objet);
    const m = monde.pastille(ICONES[jeu]); m.position.set(x, y + (jeu === 'herbier' ? 1.75 : .55), z); m.userData.y = m.position.y; detail.add(m); pastilles.push(m); if (!objet.children.some(o => o.material && o.material.visible === false)) monde.prise(objet, .8, .3, .24).position.z = -.07;
    objet.userData = { kind:'quete', libelle:VERBE[jeu], court:'Jouer', action:() => lancer(jeu) }; interactables.push(objet);
  }
  const touche = k => tactile ? '' : ` <kbd>${k}</kbd>`, base = { monde, ui, touche, progres, fin, son, esc, camera:cadrerObjet, reduit }, hors = () => new THREE.Group();
  const g = { parfum:hors(), teintes:hors(), commande:hors(), herbier:hors() };
  jeux.parfum = creerAtelier({ ...base, donnees, groupe:g.parfum, guider:(o, nom) => { ctx.guider(o); dire('Suivez la flèche', `${esc(nom)} vous attend sur l’étagère.`); }, produit });
  jeux.teintes = creerTeintes({ ...base, gamme:ctx.gamme, groupe:g.teintes });
  jeux.commande = creerCommande({ ...base, marque:zoneDe('physiomins').brand, groupe:g.commande, photo:ctx.photo, zone:() => ctx.zone() && ctx.zone().brand, dire });
  jeux.herbier = creerHerbier({ ...base, plantes:donnees.plantes, groupe:g.herbier });
  jeux.course = creerCourse({ ...base, player, hauteur:terrain, marcher:ctx.marcher, dire, fantome:{ pret:null, creer:() => { const p = ctx.personne(); monde.enFantome(p.root); scene.add(p.root); return p; } },
    aller:(x, z, cap) => { player.pos.x = x; player.pos.z = z; player.pos.y = terrain(x, z) + 1.65; if (cap !== null) { player.yaw = cap; player.pitch = -.04; } } });
  for (const k in g) poser(k, g[k]);
  { const p = zoneDe('pureden').group.localToWorld(v.set(PLACES.herbier[1], 0, PLACES.herbier[3])); solide(p.x, p.z, .5, .5, 1.3); }
  const borne = monde.borne(); borne.position.set(-4.5, terrain(-4.5, 5), 5); borne.rotation.y = -.6; borne.userData = { kind:'quete', libelle:VERBE.course, court:'Courir', action:() => lancer('course') }; scene.add(borne); interactables.push(borne); solide(-4.5, 5, .3, .3, 2);
  const coffre = monde.coffre(brands.map(b => b.primary)); coffre.g.position.set(0, terrain(0, 5.15), 5.15); scene.add(coffre.g); solide(0, 5.15, 1.1, .66, .9);
  const mc = monde.pastille(ICONES.chasse, .34); mc.position.set(0, 1.55, 5.15); mc.userData.y = 1.55; scene.add(mc); const mb = monde.pastille(ICONES.course, .34); mb.position.set(-4.5, terrain(-4.5, 5) + 2.4, 5); mb.userData.y = mb.position.y; scene.add(mb); pastilles.push(mc, mb);
  const chasse = creerChasse({ enigmes:donnees.enigmes, marques:brands, monde, ui, touche, progres, recompenser, son, esc, player, coffre, proche, guider, dire, plan:(o, c, f) => viser(o, c, f), zone:() => ctx.zone() && ctx.zone().brand });
  coffre.g.userData = { kind:'quete', libelle:'Examiner le coffre aux quatre sceaux', court:'Ouvrir', action:() => { chasse.toucher(); if (chasse.finale) ctx.geler(true); } }; interactables.push(coffre.g);
  chasse.surDepart(() => {
    const p = ui.panneau({ titre:'Le coffre aux quatre sceaux', sous:'Il est resté devant la fontaine. Personne ne l’a jamais vu ouvert.', corps:'<p>Chaque boutique garde un sceau. Une énigme vous mène à un produit : prenez-le en main, et le sceau est à vous. Réunissez les quatre, puis revenez ici.</p><p class="doux">L’énigme reste affichée pendant que vous marchez. Dans la bonne boutique, une pastille vous dit si vous chauffez.</p>', pied:'<button class="qb" data-go type="button">Commencer la chasse</button><button class="qb clair" data-non type="button">Plus tard</button>' });
    p.$('[data-go]').addEventListener('click', () => { ui.clore(); chasse.commencer(); ctx.compter('', 'Chasse aux sceaux'); }); p.$('[data-non]').addEventListener('click', () => ui.clore());
  });
  const points = ETOILES.map(([x, z]) => ({ x, z, y:terrain(x, z) + 1.25 })), ciel = monde.etoilesCachees(points); progres.etat.etoiles.forEach(i => ciel.cacher(i));

  /* ---------- Lancer, arrêter ---------- */
  const enJeu = () => jeux.commande.actif || jeux.course.actif;
  function lancer(jeu) { if (jeux.commande.actif) jeux.commande.arreter(); if (jeux.course.actif) jeux.course.arreter(); jeux[jeu].ouvrir(); }
  function emmener(jeu) {
    ui.clore(); let but, x, z; if (jeu === 'course' || jeu === 'chasse') { but = (jeu === 'course' ? borne : coffre.g).position; [x, z] = jeu === 'course' ? [-5.2, 7.4] : [0, 7.5]; }
    else { const s = zoneDe(PLACES[jeu][0]).group, a = s.localToWorld(v.set(ACCUEIL[jeu][0], 0, ACCUEIL[jeu][1])).clone(); but = g[jeu].getWorldPosition(new THREE.Vector3()); x = a.x; z = a.z; }
    player.seat = null; player.pos.set(x, terrain(x, z) + 1.65, z); player.yaw = Math.atan2(x - but.x, z - but.z); player.pitch = Math.atan2(but.y + (g[jeu] ? .12 : .5) - player.pos.y, Math.hypot(but.x - x, but.z - z));
  }

  /* ---------- Carnet ---------- */
  const valeur = { parfum:j => `${j.record} %`, teintes:j => `${j.record} %`, commande:j => `${j.record} produit${j.record > 1 ? 's' : ''}`, herbier:j => `${j.record} essais`, course:j => chrono(j.record) };
  const fiole = c => `<svg viewBox="0 0 52 72" aria-hidden="true"><rect x="5" y="22" width="42" height="46" rx="8" fill="${c}"/><rect x="2" y="19" width="48" height="52" rx="10" fill="none" stroke="#1d1b1955" stroke-width="2"/><rect x="17" y="2" width="18" height="17" rx="3" fill="#2b1c14"/></svg>`;
  function carnet() {
    if ((!ctx.libre() || ctx.dialogue()) && !ui.ouvert) return; const e = progres.etat, N = niveau(e.xp), C = e.chasse; ui.bouton.classList.remove('neuf');
    const marque = k => k === 'course' ? '#3d4a63' : zoneDe(PLACES[k][0]).brand.primary, trouves = C.cours ? C.cours.etapes.slice(0, C.cours.n).map(q => q.b) : [];
    const P = ui.panneau({ titre:'Carnet de quêtes', corps:`<div class="qniv"><strong>${N.nom}</strong><span>${N.reste ? `encore ${N.reste} points` : 'niveau le plus haut'}</span><div class="barre"><i style="transform:scaleX(${N.part.toFixed(3)})"></i></div></div>
      <h3>Les quatre sceaux</h3><p class="doux">${C.cours ? C.cours.n < 4 ? `Chasse en cours, ${C.cours.n} sceau${C.cours.n > 1 ? 'x' : ''} sur 4.` : 'Les quatre sceaux sont réunis. Le coffre vous attend.' : C.faites ? `Coffre ouvert ${C.faites} fois. De nouvelles énigmes vous attendent.` : 'Quatre énigmes, une par boutique, pour ouvrir le coffre de la place.'}</p>
      <div class="qsceaux">${brands.map(b => `<i class="${trouves.includes(b.id) ? 'on' : ''}" style="--b:${b.primary}" title="${esc(b.name)}">${esc(b.short[0])}</i>`).join('')}</div>
      <button class="qb petit" data-chasse type="button">${C.cours ? C.cours.n < 4 ? 'Reprendre la chasse' : 'Aller au coffre' : 'Commencer la chasse'}</button>${C.cours ? ' <button class="qb clair petit" data-abandon type="button">Abandonner</button>' : ''}${C.faites ? ' <button class="qb clair petit" data-feu type="button">Revoir le feu d’artifice</button>' : ''}
      <h3>Mini-jeux</h3><div class="qjeux">${Object.keys(JEUX).map(k => { const j = e.jeux[k]; return `<div class="qjeu" style="--b:${marque(k)}"><span class="qpast">${icone(k)}</span><div><strong>${JEUX[k]}</strong><small>${QUOI[k]}</small></div><div class="fin">${j.fois ? `<span>${etoiles(j.etoiles)}</span><small>${j.record ? `Record : ${valeur[k](j)}` : ''}</small>` : ''}<button class="qb clair petit" data-aller="${k}" type="button">M’y emmener</button></div></div>`; }).join('')}</div>
      <h3>Étoiles cachées</h3><p class="doux">${e.etoiles.length} sur ${NB_ETOILES}. ${e.etoiles.length >= NB_ETOILES ? 'Vous les avez toutes trouvées.' : 'Elles tournent sur elles-mêmes dans les recoins de la ville, dedans comme dehors.'}</p>
      ${e.parfums.length ? `<h3>Mes parfums</h3><div class="qparf">${e.parfums.map((p, i) => `<button type="button" data-parfum="${i}" title="Télécharger la fiche">${fiole(p.couleur)}${esc(p.nom)}</button>`).join('')}</div><p class="doux">Touchez un flacon pour enregistrer sa fiche en image.</p>` : ''}
      <h3>Médailles</h3><div class="qmed">${MEDAILLES_JEU.map(m => `<div class="${e.medailles.includes(m.id) ? 'on' : ''}"><i></i><span><strong>${m.nom}</strong>${m.quoi}</span></div>`).join('')}</div>
      <p class="doux" style="margin-top:18px">Votre progression reste sur cet appareil. <button class="qb clair petit" data-effacer type="button">Tout effacer</button></p>` });
    const clic = (s, f) => P.$$(s).forEach(b => b.addEventListener('click', () => f(b)));
    clic('[data-chasse]', () => { if (!C.cours) { ui.clore(); chasse.commencer(); ctx.compter('', 'Chasse aux sceaux'); } else if (C.cours.n < 4) ui.clore(); else emmener('chasse'); }); clic('[data-abandon]', () => { chasse.abandonner(); carnet(); });
    clic('[data-feu]', () => { ui.clore(); ctx.geler(true); chasse.rejouer(); }); clic('[data-aller]', b => emmener(b.dataset.aller)); clic('[data-parfum]', b => jeux.parfum.fiche(progres.etat.parfums[+b.dataset.parfum]));
    clic('[data-effacer]', b => { if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Confirmer l’effacement'; return; } progres.effacer(); location.reload(); });
  }
  ui.bouton.addEventListener('click', carnet);
  ui.hud.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (!q) return; if (q.dataset.q === 'stop') { jeux.commande.arreter(); jeux.course.arreter(); } else chasse.aide(q.dataset.q); });
  addEventListener('keydown', e => {
    if (chasse.finale) { if (!e.repeat) finirCinema(); e.preventDefault(); e.stopImmediatePropagation(); return; } if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') || ctx.dialogue() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyJ' && ctx.libre()) { e.preventDefault(); carnet(); } if (e.code === 'KeyH' && ctx.libre() && chasse.etape() && !enJeu()) chasse.aide(progres.etat.chasse.cours.indice ? 'guide' : 'indice'); if (e.code === 'KeyX' && ctx.libre() && enJeu()) { jeux.commande.arreter(); jeux.course.arreter(); }
  }, true);
  function finirCinema() { if (!chasse.finale || chasse.finale.t < 1.2) return; chasse.terminer(); }
  addEventListener('pointerdown', e => { if (chasse.finale) { e.stopPropagation(); finirCinema(); } }, true);

  /* ---------- À chaque image ---------- */
  let T = 0, cine = false, nuit = 0;
  function maj(dt) {
    T += dt; ciel.cache(!!plan); monde.majParticules(dt); jeux.parfum.maj(dt); pastilles.forEach((m, i) => { m.position.y = m.userData.y + Math.sin(T * 2.2 + i) * .035; }); if (progres.etat.etoiles.length < NB_ETOILES) ciel.maj(T);
    if (cine && !chasse.finale) ctx.geler(false); cine = !!chasse.finale;
    const n = cine && chasse.finale.t > 1.4 ? 1 : 0; if (nuit !== n) { nuit = n ? Math.min(1, nuit + dt / 1.6) : Math.max(0, nuit - dt / 2.5); ctx.nuit(nuit); } document.body.classList.toggle('qcine', cine);
    if (!ctx.libre()) return;
    jeux.commande.maj(dt); jeux.course.maj(dt, T); chasse.maj(dt); if (!enJeu() && !ui.ouvert) ui.objectif(chasse.objectif());
    for (let i = 0; i < points.length; i++) { const p = points[i]; if (Math.abs(p.x - player.pos.x) < 1.1 && Math.abs(p.z - player.pos.z) < 1.1 && !progres.etat.etoiles.includes(i)) { const r = progres.etoile(i); ciel.cacher(i); ciel.maj(T); monde.gerbe(p, { n:70, force:1.7, taille:.08 }); son.tone(988, 1976, .35, .09); recompenser(r, 'Étoile trouvée', `${progres.etat.etoiles.length} sur ${NB_ETOILES}.`); } }
  }
  function interagir(t) {
    const u = t.userData; if (u.kind === 'quete') { u.action(); return true; } if (u.kind !== 'product') return false;
    return jeux.commande.prise(u.product, u.brand) || (!enJeu() && chasse.prise(u.product, u.brand, t));
  }
  function carte(x, X, Z) {   // sur le plan rond : la prochaine porte, ou le coffre
    const c = jeux.course.but, p = c || coffre.g.position; x.beginPath(); x.arc(X(p.x), Z(p.z), c ? 11 : 7, 0, Math.PI * 2); x.fillStyle = '#f2c14e'; x.fill(); x.lineWidth = 3; x.strokeStyle = c ? '#1d1b19' : '#fff'; x.stroke();
  }
  return { maj, cadrer, interagir, carte, demarrer() { ui.bouton.classList.remove('hidden'); }, get plan() { return !!plan; }, jeux, chasse, progres, carnet, lancer, emmener, ui, points, donnees, parcours:PARCOURS };
}
