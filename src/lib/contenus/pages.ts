// Ce qui se modifie depuis une page du site : utilisé par la barre d'admin (src/components/admin/barre-admin.tsx).

export type ContenuDePage =
  | { type: "document"; nom: string; titre: string; element?: { liste: string; cle: string; valeur: string } }
  | { type: "article"; nom: string; titre: string };

const doc = (nom: string, titre: string): ContenuDePage => ({ type: "document", nom, titre });

const PAGES: Record<string, ContenuDePage[]> = {
  "/": [doc("profil", "Profil et accueil"), doc("competences", "Compétences"), doc("projets", "Projets"), doc("faq", "Questions fréquentes")],
  "/projects": [doc("projets", "Projets")],
  "/about": [doc("parcours", "Parcours"), doc("competences", "Compétences"), doc("profil", "Profil")],
  "/cv": [doc("cv", "CV")],
  "/formations": [doc("formations", "Formations")],
  "/outils": [doc("outils", "Boîte à outils")],
};

export function contenusDePage(chemin: string): ContenuDePage[] {
  const page = chemin.replace(/(.)\/$/, "$1");
  const projet = /^\/projects\/([a-z0-9-]+)$/.exec(page)?.[1];
  if (projet) return [{ ...doc("projets", "Projet"), element: { liste: "projets", cle: "id", valeur: projet } } as ContenuDePage];
  const article = /^\/blog\/([a-z0-9-]+)$/.exec(page)?.[1];
  if (article && article !== "forum") return [{ type: "article", nom: article, titre: "Article" }];
  return PAGES[page] ?? [];
}
