// Catalogue des formations — textes de la page /formations : content/site/formations.json, modifiables dans /admin/contenus.
// Formations gratuites (bénévolat, pas de structure commerciale) : le bouton de chaque formation ouvre le formulaire de contact pré-rempli.
import formations from "../../content/site/formations.json";

export type FormationModule = {
  title: string;
  items: string[];
};

export type Formation = {
  id: string;
  title: string;
  tagline: string;
  audience: string;
  duration: string;
  /** Durée en ISO 8601 pour les données structurées (ex. PT7H = 7 heures) */
  workload: string;
  prerequisites: string;
  objectives: string[];
  modules: FormationModule[];
};

export const FORMATIONS: Formation[] = formations.formations;
export const FORMATION_FORMATS = formations.formats;
/** Présentation du formateur (section « Votre formateur » de /formations) */
export const TRAINER = formations.formateur;
export const FORMATION_STEPS = formations.etapes;
export const FORMATION_FAQ = formations.questions;
export const FORMATIONS_PAGE = formations.page;
