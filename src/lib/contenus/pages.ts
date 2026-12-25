// Ce qui se modifie depuis une page du site : utilisé par la barre d'admin (src/components/admin/barre-admin.tsx).

import type { Pas } from "./reperes";

export type ContenuDePage =
  | { type: "document"; nom: string; titre: string; /** Une seule partie du document ; tout sinon */ pas?: Pas[] }
  | { type: "article"; nom: string; titre: string };

const doc = (nom: string, titre: string): ContenuDePage => ({ type: "document", nom, titre });

const PAGES: Record<string, ContenuDePage[]> = {
  "/": [doc("profil", "Profil et accueil"), doc("competences", "Compétences"), doc("projets", "Projets"), doc("faq", "Questions fréquentes")],
  "/projects": [doc("projets", "Projets")],
  "/about": [doc("parcours", "Parcours"), doc("competences", "Compétences"), doc("profil", "Profil")],
  "/cv": [doc("cv", "CV")],
  "/formations": [doc("formations", "Formations")],
  "/outils": [doc("outils", "Boîte à outils")],
  "/saito": [doc("saito", "Extensions Saito")],
  "/master": [doc("master", "Mastère")],
  "/master/these": [doc("these", "Mémoire")],
  "/master/these/gestion": [doc("these", "Mémoire")],
};

export function contenusDePage(chemin: string): ContenuDePage[] {
  const page = chemin.replace(/(.)\/$/, "$1");
  const projet = /^\/projects\/([a-z0-9-]+)$/.exec(page)?.[1];
  if (projet) return [{ type: "document", nom: "projets", titre: "Projet", pas: [["projets", projet]] }];
  const extension = /^\/saito\/([a-z0-9-]+)$/.exec(page)?.[1];
  if (extension) return [{ type: "document", nom: "saito", titre: "Extension", pas: [["extensions", extension]] }];
  const article = /^\/blog\/([a-z0-9-]+)$/.exec(page)?.[1];
  if (article && article !== "forum") return [{ type: "article", nom: article, titre: "Article" }];
  return PAGES[page] ?? [];
}
