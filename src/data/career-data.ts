/**
 * Parcours professionnel et académique de la page À propos (about-tabs).
 * Textes : content/site/parcours.json, modifiables dans /admin/contenus.
 * La page CV (/cv) a ses propres textes, plus courts, dans cv-data.ts.
 */
import parcours from "../../content/site/parcours.json";

/** Date de début du contrat NOVI (1ère alternance) — sert au calcul de l'ancienneté totale */
export const NOVI_SINCE = parcours.debutNovi;
export const noviRoles = parcours.novi;
export const otherExperiences = parcours.autres;
export const education = parcours.etudes;
export const certifications = parcours.certifications;
