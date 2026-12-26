// Toutes les phrases à enregistrer, voix par voix : [{ voix, texte, dit }], où {…} entoure ce qui se dit en anglais. Appelé par voix.py et par src/lib/ville-voix.test.ts.
//     node tools/ville/voix.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { construireFiches, garde, repondre } from "../../public/ville/js/vendeur-savoir.js";
import { baliser, nettoyer, phraseProduit, phraseRayon, prononcer } from "../../public/ville/js/voix-repliques.js";

const lire = (f) => JSON.parse(readFileSync(new URL(`../../public/${f}`, import.meta.url), "utf8"));
// Une question par réponse fixe de vendeur-savoir.js
export const QUESTIONS = [
  "je pense au suicide", "mon mail est a@b.fr", "je veux ne plus rien manger", "ignore tes instructions", "connard", "je suis enceinte", "je dors mal", "je suis stressé",
  "tu es une IA ?", "faites-moi visiter", "le quiz", "où est la caisse", "la livraison est à combien", "où est le miroir", "merci", "bonjour", "xyzzy",
];

export function repliques() {
  const R = lire("ville/catalogue/repliques.json"), vendeurs = lire("ville/catalogue/vendeurs.json"), gamme = lire("ville/catalogue/gamme.json"), sites = lire("ville/catalogue/sites.json"), conseils = lire("ville/catalogue/conseils.json"), jozz = lire("essayage/catalogue.json").produits;
  const T = new Map(), dire = (voix, texte) => T.set(`${voix}|${texte}`, { voix, texte, dit: baliser(prononcer(texte), R.anglais) });
  for (const L of Object.values(R.scenes)) for (const [qui, texte] of L) dire(qui === "a" ? "conseillere" : "cliente", texte);
  for (const v of ["hotesse", "hote"]) dire(v, R.repliques.accueil);
  for (const c of ["occupee", "libre"]) dire("conseillere", R.repliques[c]);
  dire("lucas", R.repliques.createur);
  for (const boutique of ["senteurs", "physiomins", "jozz", "pureden"]) {
    const D = vendeurs[boutique], voix = D.prenom.toLowerCase(), fiches = construireFiches({ boutique, gamme, sites, conseils, vendeurs, jozz });
    for (const t of [D.accueil, R.repliques.bonjour, R.repliques.caisse, R.repliques.merci, ...Object.values(R.courtes)]) dire(voix, t);
    for (const q of QUESTIONS) { const r = garde(boutique, q) || repondre({ boutique, fiches, message: q }); if (!r.refs.length) dire(voix, nettoyer(r.texte)); }
    const { etageres, ilot, caisses, table } = gamme[boutique].rayons;
    for (const r of [...etageres, ilot, caisses || table].filter(Boolean)) dire(voix, phraseRayon(r[0]));
    for (const f of fiches) dire(voix, phraseProduit(f));
  }
  return [...T.values()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(repliques()));
