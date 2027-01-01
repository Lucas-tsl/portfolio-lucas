import veille from "../../content/site/veille.json";

/** Page /saito/veille : compatibilité des extensions et bulletins. Textes : content/site/veille.json, modifiables dans /admin/contenus. */
export const NIVEAUX_VEILLE = [
  { value: "urgent", label: "À faire maintenant" },
  { value: "prevoir", label: "À prévoir" },
  { value: "info", label: "Bon à savoir" },
] as const;
export type NiveauVeille = (typeof NIVEAUX_VEILLE)[number]["value"];

export type PlateformeTestee = {
  nom: string;
  testeLe: string;
  versions: string[];
  modules: { extension: string; compatibles?: string[]; incompatibles?: string[] }[];
};
export type Bulletin = {
  id: string;
  titre: string;
  date: string;
  intro: string;
  sujets: { titre: string; niveau: NiveauVeille; change: string; concerne: string; faire: string; sources: { titre: string; lien: string }[] }[];
};

export const VEILLE_PAGE = veille.page;
export const plateformesTestees = veille.plateformes as PlateformeTestee[];
/** Le plus récent d'abord, quel que soit l'ordre de saisie */
export const bulletins = (veille.bulletins as Bulletin[]).toSorted((a, b) => b.id.localeCompare(a.id));

export type Resultat = "compatible" | "incompatible" | "non-teste";
export const resultat = (m: PlateformeTestee["modules"][number], version: string): Resultat =>
  m.incompatibles?.includes(version) ? "incompatible" : m.compatibles?.includes(version) ? "compatible" : "non-teste";
