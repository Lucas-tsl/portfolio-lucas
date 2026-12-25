/**
 * Contenu du CV d'une page (/cv). Textes plus courts que ceux de career-data (page À propos).
 * Textes : content/site/cv.json, modifiables dans /admin/contenus.
 * public/cv.pdf est créé avant chaque build par scripts/cv-pdf.mjs : reporter ici et là-bas un changement de mise en page.
 */
import cv from "../../content/site/cv.json";

type CvEntry = { title: string; detail: string; period?: string; text?: string; points?: string[] };
type CvPair = { label: string; text: string };

export const cvRole = cv.role;
export const cvAvailability = cv.disponibilite;
export const cvExperience: CvEntry[] = cv.experience;
export const cvProjects: CvEntry[] = cv.projets;
export const cvEducation: CvEntry[] = cv.etudes;
export const cvSkills: CvPair[] = cv.competences;
export const cvCertifications = cv.certifications;
export const cvMore: CvPair[] = cv.plus;
export const cvRubriques = cv.rubriques;
