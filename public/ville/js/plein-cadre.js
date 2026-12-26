// Interface « plein cadre » : la 3D occupe tout l'écran, le vendeur parle en sous-titres, et le reste tient dans un seul menu.
// Ce module ne fait qu'appeler les fonctions déjà présentes (voir « creerPleinCadre » dans index.html) et relire leur état.
import * as THREE from 'three';

const AIDE_MS = 14000, CARTON_MS = 3200, REDUIT = matchMedia('(prefers-reduced-motion:reduce)');

export function creerPleinCadre(ctx) {
  const { $, tactile, vendeurs, recherche, quetes, joueur, loupe, reglages } = ctx;
  const el = (n, attrs = {}, html = '') => { const e = document.createElement(n); Object.assign(e, attrs); e.innerHTML = html; return e; };
  const touche = (k) => tactile ? '' : `<kbd>${k}</kbd>`;

  /* ---------- En haut : le lieu, le panier s'il n'est pas vide, le menu ---------- */
  const cadre = el('div', { id: 'cadre', className: 'hidden' }), lieu = el('div', { id: 'cLieu' }, '<b></b><small></small>'), coin = el('nav', { id: 'cCoin' }); coin.setAttribute('aria-label', 'Panier et menu');
  const [nomLieu, sousLieu] = lieu.children;
  const bPanier = el('button', { id: 'cPanier', type: 'button', className: 'hidden' }, `<span>Panier</span><b></b>${touche('B')}`), bMenu = el('button', { id: 'cMenu', type: 'button' }, `<span>Menu</span>${touche('Échap')}`);
  bPanier.addEventListener('click', () => basculer('panier')); bMenu.addEventListener('click', () => ouvert() ? toutFermer(false) : basculer('menu'));
  coin.append(bPanier, bMenu);

  /* ---------- En bas, au centre : le trajet en cours, l'action du moment, et ce que vise le regard ---------- */
  const bas = el('div', { id: 'cBas' }), principal = el('button', { id: 'cAction', type: 'button' }, `${touche('T')}<span></span>`), texteAction = principal.lastChild;
  bas.append($('vendeurSuivi'), principal); if (!tactile) bas.append($('prompt'));
  cadre.append(lieu, coin, bas);
  /* ---------- En entrant quelque part, le nom s'affiche en grand, puis va dans le coin ---------- */
  const carton = el('div', { id: 'carton' }, '<b></b><span></span>'); carton.setAttribute('aria-hidden', 'true');
  document.body.append(cadre, carton);

  /* ---------- Panneau « Visiteurs » : la liste, le chat et le micro déjà en place, réunis ---------- */
  const visiteurs = el('section', { id: 'visiteurs' }, '<header><h2>Visiteurs</h2></header><p id="bSeul">Le salon n’est pas joignable pour l’instant : vous visitez seul.</p>');
  visiteurs.setAttribute('aria-label', 'Visiteurs, chat et micro'); visiteurs.append($('online'), $('chat')); document.body.append(visiteurs); $('online').classList.add('open');
  let amis = false;
  /** Appelé par setFreeMouse : le panneau et la souris libre vont ensemble. */
  function montrerVisiteurs(on) { amis = on; document.body.classList.toggle('bVisiteurs', on); }
  for (const [id, f] of [['plan', ctx.fermerPlan], ['quiz', ctx.fermerFenetre]]) $(id).addEventListener('pointerdown', (e) => { if (e.target.id === id) f(false); });

  /* ---------- Menu unique ---------- */
  const entree = (cle, nom, f) => { const b = el('button', { type: 'button', className: 'gmBtn' }, `<span>${nom}</span><small></small>`); if (cle) b.dataset.b = cle; b.addEventListener('click', f); return b; };
  const parametres = document.querySelector('.gmBtn[data-pane="gmSettings"]'), E = {};
  for (const [cle, nom] of [['recherche', 'Rechercher un produit'], ['plan', 'Plan de la ville'], ['panier', 'Panier'], ['quetes', 'Quêtes'], ['visiteurs', 'Visiteurs et chat']]) parametres.before(E[cle] = entree(cle, nom, () => basculer(cle)));
  parametres.before(entree('', 'Mon personnage', () => $('salonOutils').querySelector('[data-o="perso"]').click()));
  $('aboutBtn2').before(entree('', 'Commandes', () => ctx.commandes()));

  /* ---------- Une seule carte : dans le menu, dans le plan, ou à l'écran si le visiteur l'a choisi ---------- */
  const carte = $('minimap'), liste = $('planList'), volet = el('section', { id: 'gmCarte', className: 'gmPanel hidden' }, '<div></div><p>Touchez une boutique pour y aller.</p>'); $('pause').append(volet); liste.before(carte);
  carte.addEventListener('click', (e) => {   // la boutique (ou la place) la plus proche du point touché
    const r = carte.getBoundingClientRect(), k = 72 / r.width, x = (e.clientX - r.left) * k - 36, z = (e.clientY - r.top) * k - 36, L = ctx.lieux().map((p) => Math.hypot(p.x - x, p.z - z)), i = L.indexOf(Math.min(...L));
    if (!ctx.plan()) { toutFermer(true); ctx.ouvrirPlan(); }
    const b = liste.querySelector(`[data-i="${i}"]`); if (b) b.click();
  });
  function placerCarte() {
    const hote = !$('pause').classList.contains('hidden') ? volet.firstChild : ctx.plan() || !reglages.carte ? null : $('mapWrap');
    if (hote ? carte.parentElement === hote : carte.nextSibling === liste) return;
    if (hote) hote.prepend(carte); else liste.before(carte); ctx.dessinerCarte();
  }

  /* ---------- Ouvrir, fermer ---------- */
  const visible = (id) => !$(id).classList.contains('hidden'), enPause = () => visible('pause') || visible('about');
  const ouvert = () => amis ? 'visiteurs' : enPause() ? 'menu' : ctx.plan() ? 'plan' : quetes.ui && quetes.ui.ouvert ? 'quetes' : recherche.ouvert ? 'recherche' : ctx.fenetre() ? ($('cartClose') ? 'panier' : 'fenetre') : null;
  /** `suite` : autre chose s'ouvre juste après, on ne reprend donc pas la souris. */
  function toutFermer(suite) {
    if (amis) ctx.souris(false, suite);
    if (visible('about')) $('about').classList.add('hidden');
    if (visible('pause')) { if (suite) $('pause').classList.add('hidden'); else $('resume').click(); }
    if (quetes.ui && quetes.ui.ouvert) quetes.ui.clore(suite);
    recherche.fermer(suite); ctx.fermerPlan(suite); ctx.fermerFenetre(suite); ctx.reposer(suite); if (vendeurs.ouvert) vendeurs.fermer(suite);
    if (suite) $('resumeHint').classList.add('hidden');
  }
  const OUVRIR = { recherche: recherche.ouvrir, plan: ctx.ouvrirPlan, quetes: () => quetes.carnet(), visiteurs: () => ctx.souris(true), panier: ctx.ouvrirPanier, menu: ctx.ouvrirMenu };
  function basculer(cle) { if (ouvert() === cle) { toutFermer(false); return; } toutFermer(true); OUVRIR[cle](); maj(); }

  /* ---------- L'action du moment : la touche T, et le bouton du bas quand rien ne la montre déjà (`muet`) ---------- */
  const mene = () => { for (const v of vendeurs.V.values()) if (v.etape && (v.etat === 'mene' || v.etat === 'montre')) return v; return null; };
  function action() {
    if (document.body.classList.contains('qcine') || document.body.classList.contains('qcentre')) return null;   // mini-jeu en cours
    if (ctx.enMain()) return ctx.achat() ? { muet: true, texte: '', f: () => $('insAdd').click() } : null;
    if (vendeurs.ouvert) { const M = $('vendeur').querySelectorAll('.vdMsg.lui'), y = M.length && M[M.length - 1].querySelector('.vdCarte .plein'); return y ? { muet: true, texte: '', f: () => y.click() } : null; }
    if (ouvert()) return null;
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
  addEventListener('keydown', (e) => {   // R : rechercher, sauf produit en main, mini-jeu ou saisie
    if (e.code !== 'KeyR' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !ctx.demarre() || ctx.enMain() || ouvert() || vendeurs.ouvert || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName)) return;
    if (document.querySelector('dialog[open]') || document.body.classList.contains('qcine') || document.body.classList.contains('qcentre')) return;
    e.preventDefault(); basculer('recherche');
  });

  /* ---------- Le vendeur en sous-titres : la dernière réplique, la photo des produits, et le regard qui se tourne vers lui ---------- */
  const dialogue = $('vendeur'), tete = dialogue.querySelector('header'), relire = el('button', { type: 'button', className: 'vdIcone vdRelire hidden' }, 'Relire'), P = new THREE.Vector3();
  relire.addEventListener('click', () => { const tout = dialogue.classList.toggle('tout'), fil = dialogue.querySelector('.vdFil'); relire.textContent = tout ? 'Masquer l’échange' : 'Relire'; fil.scrollTop = fil.scrollHeight; });
  tete.querySelector('.vdIcone').before(relire);
  function habiller() {
    relire.classList.toggle('hidden', dialogue.querySelectorAll('.vdMsg').length < 3);
    for (const c of dialogue.querySelectorAll('.vdCarte:not([data-photo])')) {
      const src = ctx.photo(vendeurs.ouvert, c.dataset.ref); c.dataset.photo = src ? '1' : '0';
      if (src) c.prepend(el('img', { src, alt: '', loading: 'lazy' }));
    }
  }
  let face = null;   // vendeur regardé, temps qu'il reste pour finir le mouvement, et place où l'on se met s'il est loin
  function regarder(dt) {
    const id = vendeurs.ouvert; if (!id) { if (face) { face = null; loupe.serrer(0); } return; }
    if (!face || face.id !== id) { const v = vendeurs.V.get(id); face = { id, reste: 1.8, place: v.etat === 'comptoir' ? ctx.comptoir(v.z) : null }; if (!REDUIT.matches) loupe.serrer(1); }
    if (face.reste <= 0) return; face.reste -= dt;
    const k = REDUIT.matches ? 1 : 1 - Math.exp(-dt * 4), J = joueur.pos;
    vendeurs.V.get(id).p.root.getWorldPosition(P); if (face.place && Math.hypot(P.x - J.x, P.z - J.z) > 2.6) { J.x += (face.place.x - J.x) * k; J.z += (face.place.z - J.z) * k; }
    const dx = P.x - J.x, dz = P.z - J.z, d = Math.hypot(dx, dz);
    const cap = Math.atan2(-dx, -dz), ecart = Math.atan2(Math.sin(cap - joueur.yaw), Math.cos(cap - joueur.yaw));
    joueur.yaw += ecart * k; joueur.pitch += (Math.atan2(P.y + 1.6 - J.y, d) - .24 - joueur.pitch) * k;   // on regarde plus bas que le visage : il reste au-dessus du texte
  }

  /* ---------- Mise à jour : on ne touche à la page que si quelque chose a changé ---------- */
  const vu = {}, change = (cle, v) => vu[cle] !== v && ((vu[cle] = v), true);
  const note = (cle, texte) => { if (change('n' + cle, texte)) E[cle].lastChild.textContent = texte; };
  let montree = false, fin = 0;
  function annoncer(nom, sous) {
    carton.firstChild.textContent = nom; carton.lastChild.textContent = sous; carton.classList.remove('joue'); void carton.offsetWidth; carton.classList.add('joue');
    lieu.classList.add('attend'); clearTimeout(fin); fin = setTimeout(() => { carton.classList.remove('joue'); lieu.classList.remove('attend'); }, CARTON_MS);
  }
  function maj() {
    if (!ctx.demarre()) return;
    if (!montree) { montree = true; cadre.classList.remove('hidden'); document.body.classList.add('pleinCadre'); E.quetes.classList.toggle('hidden', !quetes.ui); setTimeout(() => $('help').classList.add('hidden'), AIDE_MS); }
    const z = ctx.zone(), nom = z ? z.brand.name : 'La place', sous = z ? z.brand.tagline : 'Quatre boutiques autour de la fontaine';
    if (change('lieu', nom)) { nomLieu.textContent = nom; sousLieu.textContent = sous; annoncer(nom, sous); }
    const n = ctx.articles(), gens = ctx.visiteurs(), cours = quetes.ui && quetes.progres.etat.chasse.cours;
    if (n > (vu.articles || 0) && vu.articles !== undefined) { bPanier.classList.remove('pop'); void bPanier.offsetWidth; bPanier.classList.add('pop'); }
    if (change('articles', n)) { bPanier.classList.toggle('hidden', !n); bPanier.querySelector('b').textContent = n; bPanier.setAttribute('aria-label', `Panier, ${n} article${n > 1 ? 's' : ''}`); }
    note('panier', n ? `${n} article${n > 1 ? 's' : ''}` : 'Vide'); note('visiteurs', gens ? `${gens} en ligne` : 'Hors ligne'); note('plan', nom);
    if (quetes.ui) note('quetes', cours ? `${Math.min(cours.n, 4)} sceaux sur 4` : quetes.ui.bouton.classList.contains('neuf') ? 'Du nouveau' : '');
    if (change('connecte', !!gens)) $('bSeul').classList.toggle('hidden', !!gens);
    const o = ouvert(); if (change('ouvert', o)) { document.body.classList.toggle('cPanneau', !!o); bMenu.firstChild.textContent = o ? 'Reprendre la visite' : 'Menu'; }
    placerCarte(); if (vendeurs.ouvert) habiller();
    const a = action(), t = a && !a.muet ? a.texte : ''; if (change('action', t)) { texteAction.textContent = t; principal.classList.toggle('hidden', !t); }
  }
  let t = 0;
  return { visiteurs: montrerVisiteurs, get action() { return vu.action; }, basculer, maj(dt) { regarder(dt); if ((t += dt) > .12) { t = 0; maj(); } } };
}
