// Outils personnels de /admin/outils. Pour en ajouter un : une entrée ici (avec le contrôle de ses données) et une page
// src/app/admin/outils/<id>/page.tsx bâtie sur PageOutil et useDonnees. Jamais de données réelles dans le code, le dépôt est public.
import { lireDonneesCaf, type DonneesCaf } from "./caf";
import { lireDonneesCandidatures, type DonneesCandidatures } from "./candidatures";
import { lireDonneesContrat, lireDonneesPaie, type DonneesContrat, type DonneesPaie } from "./contrat";
import { lireDonneesCourses, type DonneesCourses } from "./courses";
import { lireDonneesEpargne, type DonneesEpargne } from "./epargne";
import { lireDonneesLogement, type DonneesLogement } from "./logement";
import { lireDonneesPermis, type DonneesPermis } from "./permis";
import { lireDonneesToeic, type DonneesToeic } from "./toeic";

export type ToutesDonnees = {
  logement: DonneesLogement;
  paie: DonneesPaie;
  contrat: DonneesContrat;
  caf: DonneesCaf;
  candidatures: DonneesCandidatures;
  permis: DonneesPermis;
  courses: DonneesCourses;
  epargne: DonneesEpargne;
  toeic: DonneesToeic;
};
export type IdOutil = keyof ToutesDonnees;

/** Contrôle et nettoie les données d'un outil ; null si elles ne conviennent pas */
export const LECTEURS: { [K in IdOutil]: (v: unknown) => ToutesDonnees[K] | null } = {
  logement: lireDonneesLogement,
  paie: lireDonneesPaie,
  contrat: lireDonneesContrat,
  caf: lireDonneesCaf,
  candidatures: lireDonneesCandidatures,
  permis: lireDonneesPermis,
  courses: lireDonneesCourses,
  epargne: lireDonneesEpargne,
  toeic: lireDonneesToeic,
};
export const IDS = Object.keys(LECTEURS) as IdOutil[];
export const estOutil = (v: unknown): v is IdOutil => typeof v === "string" && Object.hasOwn(LECTEURS, v);

/** Cartes de /admin/outils. `donnees` : l'outil dont la page utilise les données. */
export const OUTILS_PERSO: { page: string; donnees: IdOutil; titre: string; description: string }[] = [
  { page: "paie", donnees: "paie", titre: "Fiches de paie", description: "Lire une fiche en PDF ou la saisir, et vérifier le brut minimum, le net, l'impôt et le transport." },
  { page: "contrat", donnees: "contrat", titre: "Contrat", description: "Dates, salaire par période, et échéances à ne pas manquer." },
  { page: "caf", donnees: "caf", titre: "CAF", description: "Versements comparés à l'estimation, déclarations et démarches." },
  { page: "candidatures", donnees: "candidatures", titre: "Candidatures", description: "Où en est chaque candidature, et qui relancer." },
  { page: "japon", donnees: "candidatures", titre: "Emploi au Japon", description: "Sites d'offres, visas, salaires, et mes offres repérées." },
  { page: "permis", donnees: "permis", titre: "Permis moto", description: "Séances de conduite, heures faites et restantes, et examens." },
  { page: "toeic", donnees: "toeic", titre: "TOEIC", description: "Tests blancs chronométrés, exercices corrigés en français, vocabulaire et conseils." },
  { page: "courses", donnees: "courses", titre: "Courses", description: "Repas de la semaine, boîtes du midi comprises, puis la liste et son prix estimé." },
  { page: "epargne", donnees: "epargne", titre: "Épargne", description: "Combien garder en sécurité, mettre de côté et investir, et comment font les autres." },
  { page: "logement", donnees: "logement", titre: "Simulateur logement", description: "Comparer jusqu'à six solutions mois par mois, aides comprises." },
];
export const titreDe = (id: IdOutil) => OUTILS_PERSO.find((o) => o.page === id)?.titre ?? id;
