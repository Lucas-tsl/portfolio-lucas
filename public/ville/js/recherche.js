// Recherche dans toute la ville : le visiteur décrit une envie, le jeu montre les produits et l'emmène devant.
// Le sens de la phrase est compris par le serveur (/api/ville-recherche) : rien à télécharger, même sur téléphone.
// Garde-fous et classement : recherche-savoir.js, partagé avec le serveur. Sans réponse, le jeu cherche avec les mots.
import { lieuDe } from './repere.js';
import { classer, regles } from './recherche-savoir.js';
import { construireFiches, prixDe } from './vendeur-savoir.js';

const EXEMPLES = ['Un truc doux pour l’hiver', 'Une odeur de gâteau', 'Un petit cadeau pour une amie', 'Quelque chose de salé devant un film', 'J’ai la peau qui tiraille'];
const DELAI_MS = 4500;

/** jeu : { marques, donnees, tactile, geler(on, clavier), libre(), objet(marque, ref), photo(marque, ref), aller(marque, objet), prendre(marque, objet), compter() } */
export function creerRecherche(jeu) {
  const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; };
  const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./recherche.css', import.meta.url).href; document.head.append(css);
  const boite = el('section', 'hidden'); boite.id = 'recherche'; boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-modal', 'true'); boite.setAttribute('aria-labelledby', 'rcTitre');
  const titre = el('h2', '', 'Que cherchez-vous ?'), sortir = el('button', 'rcFermer', 'Fermer'), form = el('form'), champ = el('input'), ok = el('button', 'rcOk', 'Chercher'), puces = el('div', 'rcPuces'), etat = el('p', 'rcEtat'), liste = el('ul', 'rcListe');
  titre.id = 'rcTitre'; sortir.type = 'button'; ok.type = 'submit'; form.setAttribute('role', 'search'); etat.setAttribute('role', 'status');
  Object.assign(champ, { type: 'text', maxLength: 200, placeholder: 'Décrivez votre envie', autocomplete: 'off', enterKeyHint: 'search' }); champ.setAttribute('aria-label', 'Votre envie, avec vos mots');
  form.append(champ, ok); const tete = el('header'); tete.append(titre, sortir);
  boite.append(tete, form, puces, etat, liste, el('p', 'rcNote', 'Une IA rapproche votre phrase des produits des quatre boutiques : elle peut se tromper. N’écrivez rien de personnel ; rien n’est conservé.'));
  document.body.append(boite);

  let ouvert = false, demande = 0, envoi = null, parBoutique = null;
  const fiches = () => parBoutique ||= Object.fromEntries(jeu.marques.map((m) => [m.id, construireFiches({ boutique: m.id, ...jeu.donnees })]));

  for (const t of EXEMPLES) { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => { champ.value = t; chercher(t); }); puces.append(b); }

  function carte(f) {
    const marque = jeu.marques.find((m) => m.id === f.boutique), objet = jeu.objet(marque, f.ref), li = el('li'), src = jeu.photo(marque, f.ref), texte = el('div'), actions = el('div', 'rcActions');
    if (!objet) return null;
    const image = el('img'); image.alt = ''; image.loading = 'lazy'; if (src) image.src = src; image.addEventListener('error', () => image.removeAttribute('src'));
    const chez = el('span', 'rcMarque', marque.name); chez.style.setProperty('--b', marque.primary);
    texte.append(chez, el('b', '', f.nom), el('small', '', `${f.type} · ${prixDe(f)}${f.stock ? '' : ' · épuisé en ligne'}`)); const lieu = lieuDe(objet); if (lieu) texte.append(el('small', '', lieu));
    const y = el('button', 'plein', 'Y aller'), v = el('button', '', 'Voir'); y.type = v.type = 'button'; y.setAttribute('aria-label', `Aller devant ${f.nom}, ${marque.name}`); v.setAttribute('aria-label', `Prendre ${f.nom} en main`);
    y.addEventListener('click', () => { fermer(false); jeu.aller(marque, objet, { nom: f.nom, prix: prixDe(f) }); });
    v.addEventListener('click', () => { fermer(true); jeu.prendre(marque, objet, { nom: f.nom, prix: prixDe(f) }); });
    actions.append(y, v); li.append(image, texte, actions); return li;
  }

  async function demander(message) {
    envoi = new AbortController(); const moi = envoi, stop = setTimeout(() => moi.abort(), DELAI_MS);
    try { const r = await fetch('/api/ville-recherche', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: moi.signal, body: JSON.stringify({ message }) }); return r.ok ? await r.json() : { mode: 'mots' }; }
    catch { return { mode: 'mots' }; } finally { clearTimeout(stop); }
  }

  async function chercher(texte) {
    const message = texte.trim().slice(0, 200); if (message.length < 2) return;
    if (envoi) envoi.abort(); const n = ++demande; liste.replaceChildren(); if (jeu.tactile) champ.blur();
    const r = regles(fiches(), message); if (r.stop) { etat.textContent = r.stop; return; }   // le message ne part pas
    etat.textContent = 'Je cherche dans les quatre boutiques…'; boite.classList.add('rcAttend');
    const q = await demander(message); if (n !== demande) return; boite.classList.remove('rcAttend'); if (!ouvert) return;
    if (q.mode === 'stop') { etat.textContent = q.texte; return; }
    const L = q.mode === 'sens' ? q.produits.map((p) => fiches()[p.boutique]?.find((f) => f.ref === p.ref)).filter(Boolean) : classer({ parBoutique: fiches(), message, fermees: r.fermees });
    const cartes = L.map(carte).filter(Boolean); liste.replaceChildren(...cartes); boite.scrollTop = 0;
    const suite = [q.mode !== 'sens' && 'Recherche par mots : l’IA ne répond pas pour l’instant.', q.note || r.note].filter(Boolean).join(' ');
    etat.textContent = [cartes.length ? `${cartes.length} produit${cartes.length > 1 ? 's' : ''} pour « ${message} ».` : 'Je n’ai rien trouvé de proche dans les boutiques. Essayez une odeur, un goût, une occasion ou un budget.', suite].filter(Boolean).join(' ');
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); chercher(champ.value); });
  sortir.addEventListener('click', () => fermer(false));
  boite.addEventListener('pointerdown', (e) => { if (e.target === boite) fermer(false); });
  addEventListener('keydown', (e) => {
    if (!ouvert) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fermer(false, true); return; }
    if (e.key === 'Tab') {   // le focus reste dans le panneau
      const L = [...boite.querySelectorAll('button, input')].filter((b) => b.offsetParent), a = document.activeElement, bout = e.shiftKey ? L[0] : L[L.length - 1];
      if (a === bout || !boite.contains(a)) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); }
    }
    e.stopImmediatePropagation();   // ni déplacement ni raccourci du jeu pendant la recherche
  }, true);

  function ouvrir() {
    if (ouvert || !jeu.libre()) return; ouvert = true; jeu.geler(true); boite.classList.remove('hidden'); jeu.compter();
    if (!jeu.tactile) { champ.focus(); champ.select(); }
  }
  /** `garder` : une autre fenêtre s'ouvre, on ne reprend pas la souris. `clavier` : fermé par Échap. */
  function fermer(garder, clavier = false) {
    if (!ouvert) return; ouvert = false; demande++; if (envoi) envoi.abort(); boite.classList.remove('rcAttend'); boite.classList.add('hidden'); champ.blur(); jeu.geler(false, clavier, garder);
  }
  return { ouvrir, fermer, chercher: (t) => { champ.value = t; return chercher(t); }, get ouvert() { return ouvert; } };
}
