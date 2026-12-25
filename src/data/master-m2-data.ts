/**
 * Échéances du Mastère 2 Data & IA (Nexa Digital School, 2026-2027).
 * Textes : content/site/master.json, modifiables dans /admin/contenus.
 * Relevées à la main dans les documents de l'école : guide des évaluations certificatives (V2 30/09/2026),
 * présentation de rentrée (« Les dates clés »), présentation NEX'IN et supports de modules.
 * `date` vide = date non communiquée. `poids` : 3 certifiant, 2 noté, 1 entraînement, 0 facultatif.
 */
import master from "../../content/site/master.json";

export const MASTER_CATEGORIES = ["Épreuve certificative", "Thèse professionnelle", "Module de cours", "Vie étudiante", "Administratif"] as const;
export type MasterCategory = (typeof MASTER_CATEGORIES)[number];

export interface MasterItem {
  id: string;
  titre: string;
  categorie: MasterCategory;
  bloc: string;
  /** AAAA-MM-JJ, ou chaîne vide si non communiquée */
  date: string;
  dateFin: string;
  statutDate: string;
  poids: 0 | 1 | 2 | 3;
  poidsLabel: string;
  modalite: string;
  livrables: string;
  source: string;
  note: string;
}

// Un champ vidé dans l'admin disparaît du fichier
const VIDE = { bloc: "", date: "", dateFin: "", livrables: "", source: "", note: "" };

export const MASTER_ITEMS = (master.echeances as Partial<MasterItem>[]).map((e) => ({ ...VIDE, ...e }) as MasterItem);
export const MASTER_PAGE = master.page;
