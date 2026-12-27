// Vendeurs IA au comptoir : dialogue, visite des rayons, et trajet jusqu'au produit.
// Le savoir et les garde-fous sont dans vendeur-savoir.js, l'IA derrière /api/ville-vendeur (src/lib/ville-vendeur.ts).
// Si l'IA est absente, lente ou au bout de son quota, la réponse tirée du catalogue s'affiche à sa place.
import * as THREE from 'three';
import { poseMarche, poseRepos, regarder, geste, humeur, PAS } from './vie.js';
import { lieuDe } from './repere.js';
import { construireFiches, prixDe, repondre } from './vendeur-savoir.js';
import { phraseRayon, versionDite } from './voix-repliques.js';
import { creerEcoute } from './ecoute.js';

const VITESSE = 1.55, PASG = .2, NX = 67, NZ = 57, X0 = -6.6, Z0 = -5.6;   // grille de marche, en mètres, dans le repère de la boutique
const TOUR = Math.PI * 2, ecart = (a) => ((a + Math.PI * 3) % TOUR) - Math.PI, attendre = (ms) => new Promise((r) => setTimeout(r, ms));

export function creerVendeurs(jeu) {
  const { zones, joueur, bloque, cible: { trouver, objets }, donnees, voix, courtes, bulle, etiquette, ombre, guider, prendre, souris, caisse, quiz, panier, vu, compter, occupe, son, micro, prive } = jeu;
  const V = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3();
  let ouvert = null, mene = null, envoi = null, montre = false;

  for (const z of zones) {
    const D = donnees.vendeurs[z.brand.id]; if (!D || !z.vendor) continue;
    const p = z.vendor; p.voix = D.prenom.toLowerCase(); const S = etiquette(`${D.prenom} · ${D.role}`); S.position.y = 2.16; S.visible = false; p.root.add(S);
    p.root.userData.invite = `Parler à ${D.prenom}, ${D.role[0].toLowerCase() + D.role.slice(1)}`;
    const o = ombre(p.root); o.visible = false;
    V.set(z.brand.id, { z, p, D, S, o, base: p.root.position.clone(), cap: p.root.rotation.y, fil: null, avant: [], dernieres: [], demande: '', etat: 'comptoir', ph: 0, vit: 0, poids: 0, chemin: [], suite: [] });
  }
  const fiches = (v) => v.fiches ||= construireFiches({ boutique: v.z.brand.id, gamme: donnees.gamme, sites: donnees.sites, conseils: donnees.conseils, vendeurs: donnees.vendeurs, jozz: donnees.jozz });

  /* ---------- Se déplacer : grille des places libres, calculée par petits bouts pendant la conversation ---------- */
  const monde = (v, x, z, s) => s.set(x, 0, z).applyMatrix4(v.z.group.matrixWorld), local = (v, P, s) => v.z.group.worldToLocal(s.copy(P));
  function* tracer(v) { const G = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) { monde(v, X0 + i * PASG, Z0 + j * PASG, a); G[j * NX + i] = bloque(a.x, a.z) ? 0 : 1; } yield; } v.grille = G; }
  function avancerGrille(v, ms) { if (v.grille) return; v.trace ||= tracer(v); const t = performance.now(); while (!v.trace.next().done) if (performance.now() - t > ms) return; }
  const X = (k) => X0 + (k % NX) * PASG, Z = (k) => Z0 + Math.floor(k / NX) * PASG;
  function pres(G, x, z) { let m = -1, d = 9; for (let k = 0; k < G.length; k++) if (G[k]) { const e = Math.hypot(X(k) - x, Z(k) - z); if (e < d) { d = e; m = k; } } return m; }
  /** Toutes les places accessibles depuis un point, avec leur prédécesseur. */
  function inonder(G, k0) {
    const P = new Int32Array(NX * NZ).fill(-1), F = [k0]; P[k0] = k0;
    for (let q = 0; q < F.length; q++) { const k = F[q], i = k % NX, j = (k - i) / NX; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = i + di, y = j + dj, n = y * NX + x; if (x < 0 || y < 0 || x >= NX || y >= NZ || P[n] >= 0 || !G[n] || (di && dj && (!G[j * NX + x] || !G[y * NX + i]))) continue; P[n] = k; F.push(n); } }
    return P;
  }
  function droit(G, k, l) { const x = X(k), z = Z(k), dx = X(l) - x, dz = Z(l) - z, n = Math.ceil(Math.hypot(dx, dz) / .1); for (let t = 1; t < n; t++) if (!G[Math.round((z + dz * t / n - Z0) / PASG) * NX + Math.round((x + dx * t / n - X0) / PASG)]) return false; return true; }
  function route(v, choisir) {   // choisir(P) -> case d'arrivée
    avancerGrille(v, 1e9); const G = v.grille, r = v.p.root.position, k0 = pres(G, r.x, r.z); if (k0 < 0) return null;
    const P = inonder(G, k0), fin = choisir(P); if (fin < 0) return null;
    const L = [fin]; while (L[L.length - 1] !== k0) L.push(P[L[L.length - 1]]); L.reverse();
    const C = [k0]; let i = 0; while (i < L.length - 1) { let j = L.length - 1; while (j > i + 1 && !droit(G, L[i], L[j])) j--; C.push(L[j]); i = j; }
    return C.map((k) => ({ x: X(k), z: Z(k) }));
  }
  /** Le visiteur aura la place en face du produit, le vendeur se met à côté. */
  const aCote = (px, pz) => (P) => {
    let f = -1, d = 9; for (let k = 0; k < P.length; k++) if (P[k] >= 0) { const e = Math.abs(Math.hypot(X(k) - px, Z(k) - pz) - .72); if (e < d) { d = e; f = k; } } if (f < 0 || d > 1.6) return -1;
    let m = f, n = 9; for (let k = 0; k < P.length; k++) if (P[k] >= 0) { const e = Math.hypot(X(k) - X(f), Z(k) - Z(f)); if (e < .95 || e > 1.45) continue; const q = Math.hypot(X(k) - px, Z(k) - pz); if (q < n) { n = q; m = k; } } return m;
  };

  // côté vendeur du comptoir, ou vitrine (on ne la prend en main que de la rue) : seulement si le produit n'est nulle part ailleurs
  const c = new THREE.Vector3(), malPlace = (v, P, o) => { local(v, P, c); return o.userData.rayon?.genre === 'vitrine' ? 100 : c.x < -1.8 && c.z < -3 ? 50 : 0; };
  function objetDe(v, ref) {   // l'exemplaire en rayon le plus proche du vendeur
    const p = trouver(v.z.brand, ref); if (!p) return null; let m = null, d = 1e9; v.p.root.getWorldPosition(b);
    for (const o of objets()) { const u = o.userData; if (u.kind !== 'product' || u.brand !== v.z.brand || !(u.product === p || (p.gid ? u.product.gid === p.gid : u.product.name === p.name))) continue; const q = o.getWorldPosition(a), e = q.distanceTo(b) + malPlace(v, q, o); if (e < d) { d = e; m = o; } }
    return m;
  }
  /** Encadre le produit dans la boutique, avec son nom, son rayon et son prix. */
  function viser(v, objet, ref) { const f = fiches(v).find((q) => q.ref === ref); guider(objet, f ? { nom: f.nom, prix: prixDe(f) } : {}); }
  function partir(v, etape) {
    local(v, etape.objet.getWorldPosition(a), b); const C = route(v, aCote(b.x, b.z)); 
    if (!C) { rentrer(v); viser(v, etape.objet, etape.ref); return false; } viser(v, etape.objet, etape.ref);
    Object.assign(v, { etape, chemin: C, i: 1, etat: 'mene', dit: false, attente: 0, appel: 0 }); v.but = { x: b.x, z: b.z }; v.p.occupe = true; v.o.visible = true; mene = v; suivi(); return true;
  }
  function mener(v, refs) {
    const S = refs.map((ref) => ({ ref, objet: objetDe(v, ref) })).filter((e) => e.objet); if (!S.length) return false;
    const f = fiches(v).find((q) => q.ref === S[0].ref); if (!f) return false; v.suite = []; S[0].nom = f.nom; S[0].lieu = lieuDe(S[0].objet); S[0].phrase = `C’est ici${S[0].lieu ? `, ${lieuDe(S[0].objet, true)}` : ''} : ${f.nom}, ${prixDe(f)}.`; partir(v, S[0]); return true;
  }
  function visiter(v) {   // un arrêt par rayon, du plus proche au plus proche
    const R = donnees.gamme[v.z.brand.id].rayons, G = [...R.etageres, R.ilot, R.caisses || R.table].filter(Boolean), S = [];
    for (const [i, [titre, ...L]] of G.entries()) {
      const refs = [...(donnees.gammeJozz && v.z.brand.id === 'jozz' && i < 4 && donnees.gammeJozz[i] ? donnees.gammeJozz[i].map((r) => 'g:' + r) : []), ...L.flat().join(' ').split(' ')].filter(Boolean), F = refs.map((r) => fiches(v).find((f) => f.ref === r)).filter((f) => f && f.stock), f = F.find((q) => !q.sensible) || F[0], objet = f && objetDe(v, f.ref);
      if (objet) S.push({ ref: f.ref, objet, nom: titre, phrase: f.sensible ? `Ici, le rayon ${titre}.` : `Ici, ${titre} : ${f.nom}, ${prixDe(f)}.` });
    }
    const L = []; let x = v.p.root.position.x, z = v.p.root.position.z;
    while (S.length) { let m = 0, d = 1e9; S.forEach((e, i) => { local(v, e.objet.getWorldPosition(a), b); e.x = b.x; e.z = b.z; const q = Math.hypot(b.x - x, b.z - z); if (q < d) { d = q; m = i; } }); const [e] = S.splice(m, 1); x = e.x; z = e.z; L.push(e); }
    if (!L.length) return false; L.forEach((e, i) => { e.dite = phraseRayon(e.nom); e.rang = `${i + 1} sur ${L.length}`; }); v.suite = L; partir(v, v.suite.shift()); return true;
  }
  function rentrer(v) {
    guider(null); if (mene === v) mene = null; suivi(); v.suite = []; if (!v.p.occupe) return;
    const C = route(v, () => pres(v.grille, v.base.x, v.base.z)) || []; Object.assign(v, { chemin: [...C, { x: v.base.x, z: v.base.z }], i: 1, etat: 'retour', etape: null });
  }

  function animer(v, dt, dedans) {
    const p = v.p, r = p.root.position; local(v, joueur.pos, b); const dj = Math.hypot(b.x - r.x, b.z - r.z); let cap = p.root.rotation.y, marche = false, g = null;
    v.temps = (v.temps || 0) + dt;
    if (v.etat === 'mene' || v.etat === 'retour') {
      if (v.etat === 'mene' && dj > 7.5 && !dedans) { rentrer(v); return; }
      const but = v.chemin[v.i], loin = v.etat === 'mene' && dj > (v.pause ? 2.4 : 3.6); v.pause = loin;
      if (!but) { if (v.etat === 'retour') { p.root.position.copy(v.base); p.root.rotation.y = v.cap; p.occupe = false; v.o.visible = false; v.etat = 'comptoir'; p.arms.forEach((m, i) => { m.rotation.z = (i ? 1 : -1) * .08; }); return; } v.etat = 'montre'; v.attente = 0; }
      else if (loin) { cap = Math.atan2(b.x - r.x, b.z - r.z); g = 'salut'; v.appel -= dt; if (v.appel <= 0) { v.appel = 9; bulle(p, courtes.appel); if (son.voix) voix.dire(p, courtes.appel); } }
      else { const dx = but.x - r.x, dz = but.z - r.z, d = Math.hypot(dx, dz), pas = VITESSE * v.vit * dt; cap = Math.atan2(dx, dz); marche = true; if (d <= pas + .02) v.i++; if (d > .001) { r.x += dx / d * Math.min(d, pas); r.z += dz / d * Math.min(d, pas); } }
    }
    if (v.etat === 'montre') {
      const ici = dj < 3.1; v.attente += dt; cap = v.dit && v.attente > 6 && ouvert !== v ? Math.atan2(b.x - r.x, b.z - r.z) : ouvert === v ? Math.atan2(b.x - r.x, b.z - r.z) : Math.atan2(v.but.x - r.x, v.but.z - r.z);
      if (ici && !v.dit) { v.dit = true; v.attente = 0; suivi(); humeur(p, 'joie', 2.5); bulle(p, v.etape.phrase); p.talk = 1.4; if (son.voix) voix.dire(p, voix.existe(p.voix, v.etape.dite) ? v.etape.dite : courtes.ici); }
      if (v.dit && v.attente < 6) g = 'montre';
      if (v.dit && ouvert !== v && v.suite.length && v.attente > 5) { partir(v, v.suite.shift()); return; }
      if (v.dit && v.etape.rang && !v.suite.length && !v.fini && v.attente > 5) { v.fini = true; bulle(p, courtes.tour); if (son.voix) voix.dire(p, courtes.tour); }
      if (ouvert !== v && (!dedans || v.attente > (v.dit ? (v.etape.rang ? 9 : 25) : 45) || (v.dit && dj > 5))) { v.fini = false; rentrer(v); return; }
    }
    v.vit += ((marche ? 1 : 0) - v.vit) * (1 - Math.exp(-dt * 6)); p.root.rotation.y += ecart(cap - p.root.rotation.y) * (1 - Math.exp(-dt * 8)); r.y = .1;
    if (v.vit > .05) { v.ph += VITESSE * v.vit * dt / PAS; poseMarche(p, v.ph, v.vit); } else poseRepos(p, v.temps, 1);
    p.arms.forEach((m, i) => { m.rotation.z = (i ? 1 : -1) * .08; });
    if (!g && p.talk > 0 && !marche) g = 'parle'; if (g) v.g = g; v.poids += ((g ? 1 : 0) - v.poids) * (1 - Math.exp(-dt * 6)); if (v.poids > .02) geste(p, v.g, v.temps, v.poids);
    regarder(p, dt, marche ? null : v.etat === 'montre' && v.dit && v.attente < 2 ? null : joueur.pos);
  }

  /* ---------- Dialogue ---------- */
  const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; };
  const css = el('link'); css.rel = 'stylesheet'; css.href = 'js/vendeurs.css'; document.head.append(css);
  const boite = el('section', 'hidden'); boite.id = 'vendeur'; boite.setAttribute('role', 'dialog');
  const tete = el('header'), pastille = el('span', 'vdRond'), qui = el('div'), nom = el('b'), role = el('small'), bVoix = el('button', 'vdIcone'), fermerB = el('button', 'vdIcone', '×');
  qui.append(nom, role); bVoix.type = fermerB.type = 'button'; fermerB.setAttribute('aria-label', 'Fermer la conversation'); tete.append(pastille, qui, bVoix, fermerB);
  const fil = el('div', 'vdFil'); fil.setAttribute('aria-live', 'polite'); const puces = el('div', 'vdPuces'), form = el('form'), champ = el('input'), ok = el('button', 'vdOk', 'Envoyer');
  Object.assign(champ, { type: 'text', maxLength: 300, placeholder: 'Que cherchez-vous ?', autocomplete: 'off', enterKeyHint: 'send' }); champ.setAttribute('aria-label', 'Votre message au vendeur'); ok.type = 'submit'; form.append(champ, ok);
  const INVITE = champ.placeholder, bMicro = el('button', 'vdMicro'), annonce = el('p', 'vdAnnonce'); bMicro.type = 'button'; annonce.setAttribute('role', 'status'); form.append(annonce);
  bMicro.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const ecoute = creerEcoute({ micro, prive, niveau: (n) => bMicro.style.setProperty('--n', n.toFixed(2)), changer(etat, message) {
    form.dataset.micro = etat; champ.placeholder = message || INVITE; annonce.textContent = message; bMicro.setAttribute('aria-label', etat === 'repos' ? 'Poser la question au micro' : etat === 'ecoute' ? 'J’ai fini de parler' : 'Annuler le micro');
  } });
  if (ecoute.possible) { bMicro.setAttribute('aria-label', 'Poser la question au micro'); champ.after(bMicro); }
  async function parler() {
    const v = ouvert; if (!v || v.attend) return; if (ecoute.etat === 'ecoute') { ecoute.finir(); return; } if (ecoute.etat !== 'repos') { ecoute.annuler(); return; }
    voix.arreter(); champ.value = ''; const texte = await ecoute.ecouter(v.z.brand.id); if (texte && ouvert === v) envoyer(texte, true);
  }
  bMicro.addEventListener('click', parler); champ.addEventListener('input', () => { if (ecoute.etat !== 'repos') ecoute.annuler(); });
  boite.append(tete, fil, puces, form, el('p', 'vdNote', 'Réponses d’une IA ou du catalogue : elles peuvent être fausses, la fiche officielle fait foi. Voix de synthèse. Au micro, votre phrase part vers une IA qui l’écrit. Ne donnez rien de personnel ; rien n’est conservé.'));
  const bande = el('button', 'hidden'); bande.id = 'vendeurSuivi'; bande.type = 'button'; bande.addEventListener('click', () => { if (mene) rentrer(mene); }); document.body.append(boite, bande);

  function suivi() { bande.classList.toggle('hidden', !mene); if (!mene) return; const e = mene.etape; bande.replaceChildren(el('b', '', mene.dit ? 'C’est ici' : `Suivez ${mene.D.prenom}`), el('span', '', `${e.nom}${e.rang ? ` · ${e.rang}` : ''}`), ...(e.lieu ? [el('span', 'vdLieu', e.lieu)] : []), el('small', '', jeu.tactile ? 'Toucher pour arrêter' : `Parlez-lui pour arrêter`)); bande.style.setProperty('--b', mene.z.brand.primary); }
  function icone() { bVoix.textContent = son.voix ? 'Voix : oui' : 'Voix : non'; bVoix.setAttribute('aria-pressed', son.voix); bVoix.classList.toggle('hidden', !!voix.vide); }
  bVoix.addEventListener('click', () => { son.voix = !son.voix; try { localStorage.setItem('novi-vendeur-voix', son.voix ? '1' : '0'); } catch { /* stockage refusé */ } if (!son.voix) voix.arreter(); icone(); });

  /** Pendant la conversation, la carte active et son produit en rayon portent le même repère. */
  function designer(v, carte, objet, ref) { if (ouvert !== v || !carte) return; fil.querySelectorAll('.vdCarte.ici').forEach((c) => c.classList.remove('ici')); carte.classList.add('ici'); montre = true; viser(v, objet, ref); }
  function ligne(v, qui, texte, { refs = [], source } = {}) {
    const m = el('div', 'vdMsg ' + qui); m.append(el('p', '', texte));
    for (const ref of refs) {
      const f = fiches(v).find((q) => q.ref === ref), objet = f && objetDe(v, ref); if (!f) continue;
      const c = el('div', 'vdCarte'), t = el('div'); c.dataset.ref = ref; t.append(el('b', '', f.nom), el('small', '', `${f.type} · ${prixDe(f)}${f.stock ? '' : ' · épuisé en ligne'}`)); if (lieuDe(objet)) t.append(el('small', 'vdLieu', lieuDe(objet))); c.append(t);
      if (objet) for (const e of ['pointerenter', 'focusin']) c.addEventListener(e, () => designer(v, c, objet, ref));
      if (objet) { const y = el('button', 'plein', 'M’y emmener'), o = el('button', '', 'Voir'); y.type = o.type = 'button'; y.setAttribute('aria-label', `M’emmener à ${f.nom}`); o.setAttribute('aria-label', `Prendre ${f.nom} en main`); y.addEventListener('click', () => { fermer(); mener(v, [ref]); }); o.addEventListener('click', () => { fermer(true); prendre(objet); }); c.append(y, o); }
      m.append(c);
    }
    const p = m.querySelector('.vdCarte'), n = p && refs.find((r) => objetDe(v, r)); if (n && ouvert === v) designer(v, [...m.querySelectorAll('.vdCarte')].find((c) => c.dataset.ref === n), objetDe(v, n), n);
    if (source) m.append(el('small', 'vdSource', source)); v.fil.append(m); if (ouvert === v) fil.scrollTop = qui === 'lui' && refs.length ? m.offsetTop - fil.offsetTop - 10 : fil.scrollHeight; return m;
  }
  /** Dit la réponse, ou sa version courte : le texte complet est à l'écran. */
  function parle(v, S) {
    v.p.talk = Math.min(7, 1.2 + S.texte.length * .04); humeur(v.p, 'joie', 1.6); if (!son.voix) return;
    const f = S.refs && fiches(v).find((q) => q.ref === S.refs[0]); voix.arreter(); const d = voix.dire(v.p, versionDite(S, f, courtes, (t) => voix.existe(v.p.voix, t))); if (d) v.p.talk = d;
  }
  function proposer(v) {
    const n = panier(v.z.brand), Q = [...(n ? [[`Passer en caisse (${n})`, () => { fermer(true); caisse(v.z.brand); }]] : []), ...(v.avant.length ? [] : v.D.questions.map((q) => [q, () => envoyer(q)])), ...(v.z.brand.id === 'senteurs' ? [['Faire le quiz', () => { fermer(true); quiz(); }]] : [])];
    if (v.avant.length) Q.push(['Moins cher ?', () => envoyer('Moins cher ?')], ['Autre chose', () => envoyer('Autre chose')], ['Visiter les rayons', () => envoyer('Faites-moi visiter')]);
    puces.replaceChildren(...Q.map(([t, f]) => { const c = el('button', '', t); c.type = 'button'; c.addEventListener('click', f); return c; }));
  }
  async function demanderIA(v, message, avant) {
    envoi = new AbortController(); const stop = setTimeout(() => envoi && envoi.abort(), 6500);
    try { const r = await fetch('/api/ville-vendeur', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: envoi.signal, body: JSON.stringify({ boutique: v.z.brand.id, message, avant, dernieres: v.dernieres }) }); return r.ok ? await r.json() : { mode: 'catalogue', raison: 'indisponible' }; }
    catch { return { mode: 'catalogue', raison: 'indisponible' }; } finally { clearTimeout(stop); envoi = null; }
  }
  async function envoyer(texte, dite = false) {
    const v = ouvert, message = texte.trim().slice(0, 300); if (!v || !message || v.attend) return; ecoute.annuler();
    champ.value = ''; const R = repondre({ boutique: v.z.brand.id, fiches: fiches(v), message, contexte: { dernieres: v.dernieres, vu: vu(v.z.brand), demande: v.demande } });
    ligne(v, 'moi', R.sujet === 'perso' ? (dite ? 'Phrase masquée' : 'Message non envoyé') : message);
    let S = R, source = 'Réponse du catalogue';
    v.attend = true; const points = ligne(v, 'lui attente', '…');
    if (R.sur) await attendre(280);
    else {
      const autre = /^autre chose\W*$/i.test(message) && v.demande, q = await demanderIA(v, autre ? `Autre chose que ce que vous venez de proposer, pour : ${v.demande}`.slice(0, 300) : message, v.avant.slice(-3));
      if (q.mode === 'ia') { S = { ...q, sujet: 'conseil' }; source = 'Écrit par l’IA, vérifié avec le catalogue'; }
      else if (q.raison === 'quota' || q.raison === 'debit') source = 'Réponse du catalogue : l’IA fait une pause';
    }
    points.remove(); v.attend = false;
    if (!['perso', 'detresse', 'sante', 'insulte', 'detourne'].includes(R.sujet)) { v.avant = [...v.avant, message].slice(-3); if (R.sujet === 'conseil' && !/^autre chose/i.test(message)) v.demande = message; }
    if (S.refs.length) v.dernieres = S.refs.slice(0, 3);
    ligne(v, 'lui', S.texte, { refs: S.refs, source }); parle(v, S); if (ouvert !== v) return; proposer(v);
    if (R.action === 'visite') { await attendre(900); if (ouvert === v) { fermer(); if (!visiter(v)) bulle(v.p, 'Les rayons sont autour de vous.'); } }
    else if (R.action === 'mener') { await attendre(900); if (ouvert === v) { fermer(); mener(v, R.refs); } }
    else if (R.action === 'quiz') { await attendre(900); if (ouvert === v) { fermer(true); quiz(); } }
    else if (R.action === 'caisse' && panier(v.z.brand)) { await attendre(1200); if (ouvert === v) { fermer(true); caisse(v.z.brand); } }
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); envoyer(champ.value); });
  boite.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); fermer(false, true); } e.stopPropagation(); });
  fermerB.addEventListener('click', () => fermer());
  addEventListener('keydown', (e) => { if (ouvert && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fermer(false, true); } }, true);
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement && ouvert) fermer(true); });   // un clic dans la ville reprend la visite

  function ouvrir(brand) {
    const v = V.get(brand.id); if (!v || ouvert) return !!v; if (mene === v && v.etat === 'mene') rentrer(v);
    ouvert = v; souris.liberer(); compter(brand);
    boite.style.setProperty('--b', brand.primary); boite.setAttribute('aria-label', `Conversation avec ${v.D.prenom}, ${v.D.role}, ${brand.name}`); pastille.textContent = v.D.prenom[0]; nom.textContent = v.D.prenom; role.textContent = `${v.D.role} · ${brand.name}`; icone();
    if (!v.fil) { v.fil = el('div'); fil.replaceChildren(v.fil); ligne(v, 'lui', v.D.accueil); } else fil.replaceChildren(v.fil);
    proposer(v); boite.classList.remove('hidden'); document.body.classList.add('vdOuvert'); fil.scrollTop = fil.scrollHeight; if (!jeu.tactile) champ.focus(); if (!v.avant.length) parle(v, { texte: v.D.accueil }); return true;
  }
  /** `garder` : une autre fenêtre s'ouvre ou la souris est déjà reprise. */
  function fermer(garder = false, touche = false) { if (!ouvert) return; ouvert = null; ecoute.annuler(); if (montre) { montre = false; if (mene) viser(mene, mene.etape.objet, mene.etape.ref); else guider(null); } if (envoi) envoi.abort(); boite.classList.add('hidden'); document.body.classList.remove('vdOuvert'); champ.blur(); if (!garder) souris.reprendre(touche); }

  return {
    ouvrir, fermer, mener: (id, ref) => mener(V.get(id), [ref]), visiter: (id) => visiter(V.get(id)), envoyer, V, get ouvert() { return ouvert && ouvert.z.brand.id; },
    maj(dt, zone) {
      for (const v of V.values()) { const la = v.z === zone; if (v.S.visible !== la) v.S.visible = la; if (v.p.occupe) animer(v, dt, la); }
      if (!ouvert) return; avancerGrille(ouvert, 1.5);
      if (occupe()) fermer(true); else if (ouvert.z !== zone) fermer();
    },
  };
}
