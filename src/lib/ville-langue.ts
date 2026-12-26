// Langue des vendeurs, de la recherche et du micro de la ville : le jeu français (/ville/) ou sa copie anglaise (/ville/en/).
// La copie anglaise est fabriquée par tools/ville/anglais/generer.mjs, avant chaque build et avant les tests.
import gamme from "../../public/ville/catalogue/gamme.json";
import sites from "../../public/ville/catalogue/sites.json";
import conseils from "../../public/ville/catalogue/conseils.json";
import vendeurs from "../../public/ville/catalogue/vendeurs.json";
import jozz from "../../public/essayage/catalogue.json";
import * as vendeur from "../../public/ville/js/vendeur-savoir.js";
import * as recherche from "../../public/ville/js/recherche-savoir.js";
import gammeEn from "../../public/ville/en/catalogue/gamme.json";
import sitesEn from "../../public/ville/en/catalogue/sites.json";
import conseilsEn from "../../public/ville/en/catalogue/conseils.json";
import vendeursEn from "../../public/ville/en/catalogue/vendeurs.json";
import jozzEn from "../../public/essayage/en/catalogue.json";
import * as vendeurEn from "../../public/ville/en/js/vendeur-savoir.js";
import * as rechercheEn from "../../public/ville/en/js/recherche-savoir.js";

export type Langue = "fr" | "en";
/** Tout ce qui n'est pas demandé en anglais reste en français. */
export const lireLangue = (l: unknown): Langue => (l === "en" ? "en" : "fr");

type Savoir = { vendeur: typeof vendeur; recherche: typeof recherche; donnees: Record<string, unknown>; vendeurs: Record<string, { prenom: string }> };
/** Les règles et le catalogue de chaque langue. Les deux versions ont les mêmes fonctions : l'anglaise est la française, traduite. */
export const SAVOIRS: Record<Langue, Savoir> = {
  fr: { vendeur, recherche, donnees: { gamme, sites, conseils, vendeurs, jozz: jozz.produits }, vendeurs: vendeurs as never },
  en: { vendeur: vendeurEn as never, recherche: rechercheEn as never, donnees: { gamme: gammeEn, sites: sitesEn, conseils: conseilsEn, vendeurs: vendeursEn, jozz: jozzEn.produits }, vendeurs: vendeursEn as never },
};
