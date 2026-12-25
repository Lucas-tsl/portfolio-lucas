/**
 * Thèse professionnelle du Mastère 2 Data & IA (Nexa Digital School, 2026-2027).
 * Sujet retenu le 14/12/2026 : prédiction de l'abandon de panier intégrée à Navi.
 * Textes : content/site/these.json, modifiables dans /admin/contenus.
 * Structure, livrables et compétences : guide des évaluations certificatives (V2 30/09/2026)
 * et référentiel RNCP 37137. Les dates de phase sont un plan de travail, pas des dates de l'école.
 */
import these from "../../content/site/these.json";

export const THESE_SUJET = these.sujet;

export type Statut = "Fait" | "En cours" | "À faire";

export interface Tache {
  titre: string;
  statut: Statut;
  competences: string;
}

export interface Phase {
  id: string;
  nom: string;
  debut: string;
  fin: string;
  objectif: string;
  partie: string;
  jalon?: string;
  taches: Tache[];
}

export const THESE_PHASES = these.phases as Phase[];

export const THESE_PLAN = (these.plan as { partie: string; bloc?: string; pages: number; competences?: string; contenu: string }[]).map((p) => ({ ...p, bloc: p.bloc ?? "", competences: p.competences ?? "" }));

export const THESE_RISQUES = these.risques;

/** Échéances officielles qui rythment le projet (dates de l'école) et jalons de thèse indicatifs. */
export const THESE_ECHEANCES = these.echeances;

export interface Livrable {
  nom: string;
  format: string;
  echeance: string;
  contenu: string[];
}

/** Tout ce qu'il faut restituer à la fin, d'après le guide des évaluations certificatives (V2 30/09/2026). */
export const THESE_LIVRABLES: Livrable[] = these.livrables;
export const THESE_CLES = these.cles;
export const THESE_METHODE = these.methode;
export const THESE_PAGE = these.page;
