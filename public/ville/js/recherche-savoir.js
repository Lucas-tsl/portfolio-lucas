// Recherche dans les quatre boutiques à la fois : garde-fous et classement. Fonctions pures, sans Three.js ni réseau.
// Le serveur (src/lib/ville-recherche.ts) classe avec le sens de la phrase ; le jeu classe avec les mots seuls quand le serveur ne répond pas.
// Tests : src/lib/ville-recherche.test.ts.
import { chercher, criteres, developper, garde, mots, nommes, plat, racine } from './vendeur-savoir.js';

export const cle = (f) => f.boutique + '/' + f.ref;
const LIMITE = 8, PAR_TYPE = 3;
/** Proximité de sens (écart à la moyenne du produit) : en dessous de SEUIL, on ne propose rien ; entre les deux, il faut aussi des mots en commun. Réglé avec tools/ville/envies.py --essai. */
const SEUIL = .17, SEUIL_MOTS = .1, POIDS_MOTS = .06;
const CORPS = /poids|\bkilos?\b|regime|calorie|ventre|graisse|digest|transit|appetit|articul|immunit/;
const APPARENCE = /regard|cerne|poche|yeux|mine|teint|visage|\bpeau\b|maquill|parfum|odeur|sentir/;

/**
 * Ce qu'on a le droit de chercher. { stop } : message à afficher à la place des résultats.
 * Sinon { fermees, note } : boutiques écartées, car la demande parle de santé, et phrase qui l'explique.
 */
export function regles(parBoutique, message) {
  const tous = garde('jozz', message);   // les règles qui valent partout : détresse, coordonnées, avis médical, insultes…
  if (tous) return { stop: tous.texte, sujet: tous.sujet, fermees: [] };
  const fermees = Object.keys(parBoutique).filter((b) => garde(b, message, nommes(parBoutique[b], message)));
  if (!fermees.length) return { fermees };
  const note = 'Je ne choisis aucun produit pour un besoin de santé : un médecin ou un pharmacien saura vous répondre.';
  const p = plat(message);
  return CORPS.test(p) || (fermees.includes('pureden') && !APPARENCE.test(p)) ? { stop: note, sujet: 'sante', fermees } : { fermees, note };
}

/** L'envie seule, sans budget ni refus : un modèle de sens comprend « pas trop sucré » comme « sucré ». */
export function propos(message) {
  return message
    .replace(/(?:à |a |de |pour )?(?:moins de|max(?:imum)?|budget(?: de| max)?|jusqu['’]à|pas plus de|en dessous de|sous(?: les)?|plus de|au moins|à partir de)\s*\d+(?:[.,]\d+)?\s*(?:€|euros?)?/gi, ' ')
    .replace(/\b\d+\s*(?:€|euros?)(?:\s*(?:max|maxi|maximum|ou moins))?/gi, ' ')
    .replace(/[,;]?\s*(?:mais |et )?(?:\bpas (?:trop |du tout |de |d['’])*|\bsans |\bje n['’]aime pas (?:le |la |les |l['’])?|\bje déteste (?:le |la |les |l['’])?)[\p{L}-]{3,}/giu, ' ')
    .replace(/\s+/g, ' ').replace(/^[\s,;.]+|[\s,;.]+$/g, '');
}

/**
 * Classe les fiches de toutes les boutiques, la meilleure d'abord.
 * `sens` : Map cle(fiche) -> proximité de sens, calculée par le serveur ; absent, seuls les mots comptent.
 */
export function classer({ parBoutique, message, fermees = [], sens = null }) {
  const ouvertes = Object.entries(parBoutique).filter(([b]) => !fermees.includes(b)), { max, min, non } = criteres(message), notes = new Map(), nommees = [], envie = propos(message);   // sans les chiffres du budget, qui se retrouvent dans « 15g de protéines »
  for (const [, fiches] of ouvertes) {
    for (const { f, note } of chercher(fiches, envie, { limite: 999 })) notes.set(cle(f), note);
    nommees.push(...nommes(fiches, message));
  }
  // le nom entier : le visiteur veut ce produit ; une partie du nom (« gift ») n'est qu'un indice
  const dits = new Set(plat(message).split(' ').map(racine)), entier = (f) => plat(f.nom).split(' ').map(racine).every((m) => m.length < 3 || dits.has(m));
  const haut = Math.max(0, ...notes.values()) || 1, voulus = mots(envie), R = [];
  for (const [boutique, fiches] of ouvertes) { const refus = non.length ? [...developper(boutique, non).keys()] : []; for (const f of fiches) {
    const cite = nommees.includes(f), nomme = cite && entier(f); if (!nomme && ((max && f.cents > max) || (min && f.cents < min))) continue;
    const parMots = (notes.get(cle(f)) || 0) / haut; let note;
    // un complément ou un roll-on ne sort que si le visiteur le nomme, ou nomme son type en entier (« infusion »)
    if (f.sensible && !cite && (/^coffret/i.test(f.type) || !mots(f.type).every((m) => voulus.includes(m)))) continue;
    const tout = voulus.length > 0 && voulus.every((m) => f.sac.has(m));   // la fiche contient tous les mots demandés
    if (nomme) note = 1 + parMots;
    else if (!sens || !sens.size) { if (voulus.length && parMots < .35 && !cite) continue; note = parMots; }
    else {
      const s = sens.get(cle(f)) ?? 0; if (s < SEUIL && !tout && !((cite || parMots >= .5) && s >= SEUIL_MOTS)) continue;
      note = (tout ? Math.max(s, SEUIL) : s) + POIDS_MOTS * parMots;
      if (!f.stock) note -= .04;
    }
    if (!nomme && refus.some((m) => f.sac.has(m))) note -= sens && sens.size ? .15 : .5;
    R.push({ f, note, nomme });
  } }
  R.sort((a, b) => b.note - a.note || a.f.cents - b.f.cents);
  const vus = new Set(), types = new Map(), S = [], seuil = sens && sens.size ? (R.find((r) => !r.nomme)?.note ?? 0) * .55 : 0;
  for (const { f, note } of R) {
    const n = plat(f.nom), t = f.boutique + f.type; if (note < seuil || vus.has(n) || (types.get(t) || 0) >= PAR_TYPE) continue;
    vus.add(n); types.set(t, (types.get(t) || 0) + 1); S.push(f); if (S.length === LIMITE) break;
  }
  return S;
}
