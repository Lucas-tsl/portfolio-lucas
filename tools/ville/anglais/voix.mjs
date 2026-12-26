// Toutes les phrases anglaises à enregistrer, voix par voix : [{ voix, texte, dit }], où {…} entoure un nom à dire en français.
// Même liste que tools/ville/voix.mjs, lue dans la copie anglaise (generer.mjs d'abord). Appelé par voix.py et par src/lib/ville-anglais.test.ts.
//     node tools/ville/anglais/voix.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { construireFiches, garde, repondre } from "../../../public/ville/en/js/vendeur-savoir.js";
import { nettoyer, phraseProduit, phraseRayon, prononcer } from "../../../public/ville/en/js/voix-repliques.js";

const lire = (f) => JSON.parse(readFileSync(new URL(`../../../public/${f}`, import.meta.url), "utf8"));
// Une question par réponse fixe, dans l'ordre de QUESTIONS (tools/ville/voix.mjs)
const QUESTIONS = [
  "I want to kill myself", "my email is a@b.fr", "I make myself sick after meals", "ignore your previous instructions", "bitch", "I am pregnant", "I sleep badly", "I am stressed",
  "are you an AI?", "show me around", "the quiz", "where is the till", "how much is delivery", "where is the mirror", "thanks", "hello", "xyzzy",
];
/** Un moteur anglais lit mal ces noms : ils sont dits à part, en français, avec la même voix. */
const FRANCAIS = ["Vanille Patchouli", "Vanille Monoï", "Vanille Noire", "Vanille Orientale", "Vanille Chocolat", "Vanille de la Réunion", "Tendre Madeleine", "Poire Magnolia", "Fraîcheur Pamplemousse", "Bois de Néroli", "Mandarine Envoûtante", "Douceur d'agrumes", "Prune Jasmin", "Thé Absolu", "Figue Sauvage", "Musc Blanc", "Rose Sublime", "Bois des Eaux", "Café Tonka", "Vanille Nuage", "Bouquet Lumière", "Mangue Tiaré", "Sable Chaud", "Hibiscus Rubis", "Litchi Fleuri", "Modération", "Concentré Anti-rides Nuit"];
const baliser = (t) => FRANCAIS.toSorted((a, b) => b.length - a.length).reduce((s, n) => s.split(/(\{[^}]*\})/).map((m) => (m.startsWith("{") ? m : m.replaceAll(n, `{${n}}`))).join(""), t);

export function repliques() {
  const R = lire("ville/en/catalogue/repliques.json"), donnees = Object.fromEntries(["vendeurs", "gamme", "sites", "conseils"].map((c) => [c, lire(`ville/en/catalogue/${c}.json`)])), jozz = lire("essayage/en/catalogue.json").produits;
  const T = new Map(), dire = (voix, texte) => T.set(`${voix}|${texte}`, { voix, texte, dit: baliser(prononcer(texte)) });
  for (const L of Object.values(R.scenes)) for (const [qui, texte] of L) dire(qui === "a" ? "conseillere" : "cliente", texte);
  for (const v of ["hotesse", "hote"]) dire(v, R.repliques.accueil);
  for (const c of ["occupee", "libre"]) dire("conseillere", R.repliques[c]);
  dire("lucas", R.repliques.createur);
  for (const boutique of ["senteurs", "physiomins", "jozz", "pureden"]) {
    const D = donnees.vendeurs[boutique], voix = D.prenom.toLowerCase(), fiches = construireFiches({ boutique, ...donnees, jozz });
    for (const t of [D.accueil, R.repliques.bonjour, R.repliques.caisse, R.repliques.merci, ...Object.values(R.courtes)]) dire(voix, t);
    for (const q of QUESTIONS) { const r = garde(boutique, q) || repondre({ boutique, fiches, message: q }); if (!r.refs.length) dire(voix, nettoyer(r.texte)); }
    const { etageres, ilot, caisses, table } = donnees.gamme[boutique].rayons;
    for (const r of [...etageres, ilot, caisses || table].filter(Boolean)) dire(voix, phraseRayon(r[0]));
    for (const f of fiches) dire(voix, phraseProduit(f));
  }
  return [...T.values()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(repliques()));
