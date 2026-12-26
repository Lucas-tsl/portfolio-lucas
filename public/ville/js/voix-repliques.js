// Ce que chaque personnage dit à voix haute. Fonctions pures, partagées par le jeu, tools/ville/voix.mjs et les tests.
// Les voix sont enregistrées d'avance (tools/ville/voix.py). Une réponse trop variable pour l'être (prix, comparaison,
// texte de l'IA) s'affiche en entier, et le vendeur en dit une version courte. Aucun prix n'est dit : il peut changer.

/** Présente un produit, sans le recommander : la phrase sert aussi aux compléments alimentaires demandés par leur nom. */
export const phraseProduit = (f) => `J’ai trouvé : ${f.glose || f.nom}.`;
export const phraseRayon = (titre) => `Ici, vous avez : ${titre}.`;
/** Le texte sans la mention légale, qui reste à l'écran, ni les guillemets. */
export const nettoyer = (t) => t.replace(/ Un complément alimentaire ne remplace.*$/, '').replace(/[«»]/g, '').replace(/\s+/g, ' ').trim();

const PRODUIT = new Set(['conseil', 'fiche', 'extreme']);
/** La phrase à dire pour une réponse : elle-même si elle est enregistrée, sinon sa version courte.
 *  `existe(phrase)` : enregistrée dans la voix du vendeur. `fiche` : premier produit de la réponse. */
export function versionDite({ sujet, texte }, fiche, courtes, existe) {
  const t = nettoyer(texte); if (existe(t)) return t;
  if (sujet === 'mener') return courtes.mener;
  if (fiche && PRODUIT.has(sujet) && existe(phraseProduit(fiche))) return phraseProduit(fiche);
  return fiche && (PRODUIT.has(sujet) || sujet === 'moins') ? courtes.trouve : courtes.affiche;
}

/** Comment prononcer ce qui s'écrit autrement. Ne change pas le texte affiché. */
const DIRE = [
  [/\b3114\b/g, 'trente-et-un quatorze'], [/\b112\b/g, 'cent douze'], [/\ble 15\b/g, 'le quinze'],
  [/(\d+)\s*€/g, '$1 euros'], [/(\d+)\s*ml\b/g, '$1 millilitres'], [/\s&\s/g, ' et '], [/\bIA\b/g, 'intelligence artificielle'], [/\bN°\s*/g, 'numéro '],
  [/\b24H\b/g, '24 heures'], [/ \+(?=[.\s])/g, ' plus'], [/\b3 Wishes/g, 'Three Wishes'], [/\bSPF\b/g, 'S P F'], [/\bTrio Yeux\b/g, 'trio pour les yeux'], [/\bTrio Teint\b/g, 'trio pour le teint'], [/\bSOS\b/g, 'esse o esse'],
  [/\s+([:.])/g, '$1'], [/’/g, "'"],
];
export const prononcer = (t) => DIRE.reduce((s, [de, vers]) => s.replace(de, vers), t);
/** Entoure d'accolades les noms à dire en anglais : « Coffret {Eyessentials}. » `noms` : `anglais` de repliques.json. */
export function baliser(t, noms) {
  const L = [...noms].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return L.length ? t.replace(new RegExp(`(?<![\\p{L}\\d])(?:${L.join('|')})(?![\\p{L}\\d])`, 'gu'), '{$&}') : t;
}
