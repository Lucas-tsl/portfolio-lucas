// La barre du bas : lieu, plan, quêtes, visiteurs, panier, menu, et l'action utile du moment en couleur.
// Elle ne fait qu'appeler les fonctions déjà présentes (voir « creerBarre » dans index.html) et relire leur état.
const ICONES = {
  plan: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>', quetes: '<path d="M5 4h13v16H5zM9 4v16M12 9h3"/>',
  visiteurs: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5.5a3 3 0 0 1 0 5.6M18 14.5c2 .8 3 2.7 3 5.5"/>',
  panier: '<path d="M5 8h14l-1.2 12H6.2zM9 8V6a3 3 0 0 1 6 0v2"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#09090b"/><path fill="#fafafa" d="M6 8h4v12h6v4H6z"/><path fill="#10b981" d="M14 8h12v4h-4v12h-4V12h-4z"/></svg>';
const AIDE_MS = 14000;

export function creerBarre(ctx) {
  const { $, tactile, vendeurs, quetes } = ctx;
  const el = (n, attrs = {}, html = '') => { const e = document.createElement(n); Object.assign(e, attrs); e.innerHTML = html; return e; };

  /* ---------- La barre ---------- */
  const nav = el('nav', { id: 'barre', className: 'hidden' }); nav.setAttribute('aria-label', 'Barre de la ville');
  const retour = el('a', { id: 'bRetour', href: 'https://lucas-troteseil.fr/projects/ville-groupe-novi', title: 'Retour au portfolio' }, LOGO); retour.setAttribute('aria-label', 'Retour au portfolio');
  const lieu = el('div', { id: 'bLieu' }, '<b></b><small></small>'), centre = el('div', { id: 'bItems' }), principal = el('button', { id: 'bAction', type: 'button' }, `<span></span>${tactile ? '' : '<kbd>T</kbd>'}`);
  const [nomLieu, sousLieu] = lieu.children, textePrincipal = principal.firstChild, items = {};
  for (const [cle, nom, touche] of [['plan', 'Plan', 'M'], ['quetes', 'Quêtes', 'J'], ['visiteurs', 'Visiteurs', 'Tab'], ['panier', 'Panier', 'B'], ['menu', 'Menu', 'Échap']]) {
    const b = el('button', { type: 'button', title: tactile ? nom : `${nom} (${touche})` }, `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[cle]}</svg><span>${nom}</span><b></b>`);
    b.dataset.b = cle; b.addEventListener('click', () => basculer(cle)); centre.append(b); items[cle] = { b, nom, n: b.lastChild };
  }
  nav.append(retour, lieu, centre, principal); document.body.append(nav);

  /* ---------- Panneau « Visiteurs » : la liste, le chat et le micro déjà en place, réunis ---------- */
  const visiteurs = el('section', { id: 'visiteurs' }, '<header><h2>Visiteurs</h2><button type="button" class="bFermer">Fermer</button></header><p id="bSeul">Le salon n’est pas joignable pour l’instant : vous visitez seul.</p>');
  visiteurs.setAttribute('aria-label', 'Visiteurs, chat et micro'); visiteurs.append($('online'), $('chat')); document.body.append(visiteurs); $('online').classList.add('open');
  visiteurs.querySelector('.bFermer').addEventListener('click', () => ctx.souris(false));
  let amis = false;
  /** Appelé par setFreeMouse : le panneau et la souris libre vont ensemble. */
  function montrerVisiteurs(on) { amis = on; document.body.classList.toggle('bVisiteurs', on); }

  /* ---------- Plan : la carte entre dans le panneau, et on y choisit une boutique ---------- */
  const carte = $('minimap'), liste = $('planList'); liste.before(carte);
  carte.addEventListener('click', (e) => {   // la boutique (ou la place) la plus proche du point touché
    const r = carte.getBoundingClientRect(), k = 72 / r.width, x = (e.clientX - r.left) * k - 36, z = (e.clientY - r.top) * k - 36, L = ctx.lieux().map((p) => Math.hypot(p.x - x, p.z - z));
    const b = liste.querySelector(`[data-i="${L.indexOf(Math.min(...L))}"]`); if (b) b.click();
  });
  const fermer = (hote, f) => { const b = el('button', { type: 'button', className: 'bFermer' }, 'Fermer'); b.addEventListener('click', f); hote.prepend(b); };
  fermer($('plan').firstElementChild, () => ctx.fermerPlan(false)); fermer($('quiz').firstElementChild, () => ctx.fermerFenetre(false));
  for (const [id, f] of [['plan', ctx.fermerPlan], ['quiz', ctx.fermerFenetre]]) $(id).addEventListener('pointerdown', (e) => { if (e.target.id === id) f(false); });

  /* ---------- Menu ---------- */
  const entree = (nom, f) => { const b = el('button', { type: 'button', className: 'gmBtn' }, nom); b.addEventListener('click', f); return b; };
  $('aboutBtn2').before(entree('Mon personnage', () => $('salonOutils').querySelector('[data-o="perso"]').click()), entree('Commandes', () => ctx.commandes()));

  /* ---------- Ouvrir, fermer ---------- */
  const visible = (id) => !$(id).classList.contains('hidden'), enPause = () => visible('pause') || visible('about');
  const ouvert = () => amis ? 'visiteurs' : enPause() ? 'menu' : ctx.plan() ? 'plan' : quetes.ui && quetes.ui.ouvert ? 'quetes' : ctx.fenetre() ? ($('cartClose') ? 'panier' : 'fenetre') : null;
  /** `suite` : autre chose s'ouvre juste après, on ne reprend donc pas la souris. */
  function toutFermer(suite) {
    if (amis) ctx.souris(false, suite);
    if (visible('about')) $('about').classList.add('hidden');
    if (visible('pause')) { if (suite) $('pause').classList.add('hidden'); else $('resume').click(); }
    if (quetes.ui && quetes.ui.ouvert) quetes.ui.clore(suite);
    ctx.fermerPlan(suite); ctx.fermerFenetre(suite); ctx.reposer(suite); if (vendeurs.ouvert) vendeurs.fermer(suite);
    if (suite) $('resumeHint').classList.add('hidden');
  }
  const OUVRIR = { plan: ctx.ouvrirPlan, quetes: () => quetes.carnet(), visiteurs: () => ctx.souris(true), panier: ctx.ouvrirPanier, menu: ctx.ouvrirMenu };
  function basculer(cle) { if (ouvert() === cle) { toutFermer(false); return; } toutFermer(true); OUVRIR[cle](); maj(); }

  /* ---------- L'action du moment ---------- */
  const mene = () => { for (const v of vendeurs.V.values()) if (v.etape && (v.etat === 'mene' || v.etat === 'montre')) return v; return null; };
  function action() {
    if (document.body.classList.contains('qcine') || document.body.classList.contains('qcentre')) return null;   // mini-jeu en cours
    if (ctx.enMain()) { const a = ctx.achat(); return a ? { texte: `${a.deja ? 'Encore un' : 'Ajouter'} · ${a.prix}`, f: () => $('insAdd').click() } : { texte: 'Reposer', f: () => ctx.reposer(false) }; }
    if (vendeurs.ouvert) {
      const M = $('vendeur').querySelectorAll('.vdMsg.lui'), y = M.length && M[M.length - 1].querySelector('.vdCarte .plein'), id = vendeurs.ouvert;
      return y ? { texte: 'Me montrer le rayon', f: () => y.click() } : { texte: 'Visiter les rayons', f: () => { vendeurs.fermer(); vendeurs.visiter(id); } };
    }
    const o = ouvert();
    if (o === 'menu') return { texte: 'Reprendre la visite', f: () => toutFermer(false) };
    if (o === 'panier') { const P = $('quizOpts').querySelectorAll('[data-pay]'); return P.length === 1 ? { texte: 'Passer en caisse', f: () => P[0].click() } : null; }
    if (o && o !== 'visiteurs') return null;
    const v = mene(); if (v) return { texte: 'Prendre ce produit', f: () => { toutFermer(true); ctx.prendre(v.etape.objet); } };
    const z = ctx.zone(), q = z && vendeurs.V.get(z.brand.id);
    if (q) return { texte: `Parler à ${q.D.prenom}`, f: () => { toutFermer(true); vendeurs.ouvrir(z.brand); } };
    return z ? null : { texte: 'Choisir une boutique', f: () => basculer('plan') };
  }
  principal.addEventListener('click', () => { const a = action(); if (a) { a.f(); maj(); } });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && amis && !document.querySelector('dialog[open]')) { e.preventDefault(); ctx.souris(false); return; }
    if (e.code !== 'KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !ctx.demarre() || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName)) return;
    if (document.querySelector('dialog[open]')) return;
    e.preventDefault(); principal.click();
  });

  /* ---------- Mise à jour : on ne touche à la page que si quelque chose a changé ---------- */
  const vu = {}, change = (cle, v) => vu[cle] !== v && ((vu[cle] = v), true);
  const compteur = (cle, texte, dit) => { if (!change('n' + cle, texte)) return; const { b, n, nom } = items[cle]; n.textContent = texte; b.setAttribute('aria-label', texte ? `${nom}, ${dit}` : nom); };
  let montree = false;
  function maj() {
    if (!ctx.demarre()) return;
    if (!montree) { montree = true; nav.classList.remove('hidden'); document.body.classList.add('avecBarre'); items.quetes.b.classList.toggle('hidden', !quetes.ui); setTimeout(() => $('help').classList.add('hidden'), AIDE_MS); }
    const z = ctx.zone(), nom = z ? z.brand.name : 'La place';
    if (change('lieu', nom)) { nomLieu.textContent = nom; sousLieu.textContent = z ? z.brand.tagline : 'Quatre boutiques autour de la fontaine'; nav.style.setProperty('--b', z ? z.brand.primary : '#09090b'); }
    const n = ctx.articles(), gens = ctx.visiteurs(), cours = quetes.ui && quetes.progres.etat.chasse.cours;
    if (n > (vu.articles || 0) && vu.articles !== undefined) { const c = items.panier.b.classList; c.remove('pop'); void nav.offsetWidth; c.add('pop'); }
    vu.articles = n;
    compteur('panier', n ? String(n) : '', `${n} article${n > 1 ? 's' : ''}`);
    compteur('visiteurs', gens ? String(gens) : '', `${gens} en ligne`);
    compteur('quetes', cours ? `${Math.min(cours.n, 4)}/4` : '', cours ? `${Math.min(cours.n, 4)} sceaux sur 4` : '');
    if (change('connecte', !!gens)) $('bSeul').classList.toggle('hidden', !!gens);
    const o = ouvert(); if (change('ouvert', o)) for (const [cle, { b }] of Object.entries(items)) { b.classList.toggle('on', cle === o); b.setAttribute('aria-expanded', String(cle === o)); }
    if (quetes.ui) items.quetes.b.classList.toggle('neuf', quetes.ui.bouton.classList.contains('neuf'));
    const a = action(), t = a ? a.texte : ''; if (change('action', t)) { textePrincipal.textContent = t; principal.classList.toggle('hidden', !t); }
  }
  let t = 0;
  return { visiteurs: montrerVisiteurs, get haut() { return montree ? nav.offsetHeight : 0; }, get action() { return vu.action; }, basculer, maj(dt) { if ((t += dt) > .12) { t = 0; maj(); } } };
}
