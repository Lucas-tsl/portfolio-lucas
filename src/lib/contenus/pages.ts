// Ce qui se modifie depuis une page du site : utilisé par la barre d'admin (src/components/admin/barre-admin.tsx).

import { MARQUES_NOVI } from "@/data/marques-novi";
import type { Pas } from "./reperes";

export type ContenuDePage =
  | { type: "document"; nom: string; titre: string; /** Une seule partie du document ; tout sinon */ pas?: Pas[] }
  | { type: "article"; nom: string; titre: string };

const doc = (nom: string, titre: string, ...pas: Pas[]): ContenuDePage => ({ type: "document", nom, titre, ...(pas.length ? { pas } : {}) });

const BOUTIQUES = "/projects/ville-groupe-novi/boutiques";

const PAGES: Record<string, ContenuDePage[]> = {
  "/": [doc("accueil", "Textes de l'accueil"), doc("profil", "Profil et accueil"), doc("competences", "Compétences"), doc("projets", "Projets"), doc("faq", "Questions fréquentes"), doc("commun", "Menu et pied de page")],
  "/projects": [doc("projets", "Projets"), doc("pages-projets", "Textes de la page")],
  "/about": [doc("apropos", "Textes de la page"), doc("parcours", "Parcours"), doc("competences", "Compétences"), doc("profil", "Profil")],
  "/cv": [doc("cv", "CV")],
  "/formations": [doc("formations", "Formations")],
  "/outils": [doc("outils", "Boîte à outils")],
  "/outils/simulateur-logement": [doc("simulateur", "Textes du simulateur")],
  "/outils/toeic": [doc("toeic", "Textes de la page")],
  "/blog": [doc("blog", "Textes de la page", "page")],
  "/blog/forum": [doc("blog", "Textes du forum", "forum")],
  "/blog/forum/nouvelle": [doc("blog", "Textes de la page", "nouvelle")],
  "/blog/forum/charte": [doc("blog", "Charte du forum", "charte")],
  "/mentions-legales": [doc("legal", "Mentions légales", "mentions")],
  "/politique-confidentialite": [doc("legal", "Politique de confidentialité", "confidentialite")],
  "/accessibilite": [doc("legal", "Déclaration d'accessibilité", "accessibilite")],
  [BOUTIQUES]: [doc("boutiques", "Boutiques")],
  "/saito": [doc("saito", "Extensions Saito")],
  "/saito/veille": [doc("veille", "Veille Saito")],
  "/master": [doc("master", "Mastère")],
  "/master/these": [doc("these", "Mémoire")],
  "/master/these/gestion": [doc("these", "Mémoire")],
};

export function contenusDePage(chemin: string): ContenuDePage[] {
  const page = chemin.replace(/(.)\/$/, "$1");
  const projet = /^\/projects\/([a-z0-9-]+)$/.exec(page)?.[1];
  if (projet) return [doc("projets", "Projet", ["projets", projet]), doc("pages-projets", "Titres communs aux projets", "fiche")];
  const extension = /^\/saito\/([a-z0-9-]+)$/.exec(page)?.[1];
  if (extension && !PAGES[page]) {
    return [doc("saito", "Extension", ["extensions", extension]), doc("saito-docs", "Documentation", ["documentations", extension]), doc("saito", "Titres communs aux extensions", "fiche")];
  }
  const boutique = page.startsWith(`${BOUTIQUES}/`) && MARQUES_NOVI.find((m) => page === `${BOUTIQUES}/${m.slug}`);
  if (boutique) return [doc("boutiques", "Boutique", "marques", boutique.id), doc("boutiques", "Titres communs aux boutiques", "fiche")];
  const article = /^\/blog\/([a-z0-9-]+)$/.exec(page)?.[1];
  if (article && article !== "forum") return [{ type: "article", nom: article, titre: "Article" }];
  return PAGES[page] ?? [];
}
