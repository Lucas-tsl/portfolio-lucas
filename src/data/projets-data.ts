import type { Project } from "@/types/portfolio.types";
import profil from "../../content/site/profil.json";
import projets from "../../content/site/projets.json";

// À part de portfolio-data.ts : ces textes pèsent lourd, et un composant client qui les importe les fait télécharger au visiteur.
// Un composant client les reçoit donc en propriété, réduits à ce qu'il affiche (la palette de recherche, chargée à l'usage, fait exception).
// Une fiche retirée (« Retirer du site » dans l'admin) garde ses textes mais n'apparaît nulle part.
export const projects = (projets.projets as Project[]).filter((p) => !p.retired);

export const metrics = profil.chiffres.map((m) => ({ ...m, value: m.value.replace("{projets}", String(projects.length)) }));
export type Metric = (typeof metrics)[number];

/** Ce que la liste des projets affiche ou parcourt */
export type ProjetListe = Pick<Project, "id" | "title" | "role" | "summary" | "description" | "technologies" | "category" | "context" | "internal" | "status" | "year" | "variants" | "liveUrl" | "liveLabel" | "githubUrl">;
export const projetsListe: ProjetListe[] = projects.map(
  ({ id, title, role, summary, description, technologies, category, context, internal, status, year, variants, liveUrl, liveLabel, githubUrl }) =>
    ({ id, title, role, summary, description, technologies, category, context, internal, status, year, variants, liveUrl, liveLabel, githubUrl })
);

/** Ce que l'accueil affiche d'un projet mis en avant : sa version courte est dans le champ `featured` */
export type ProjetAccueil = Pick<Project, "id" | "title" | "role" | "year" | "variants" | "liveUrl" | "liveLabel"> & { featured: NonNullable<Project["featured"]> };
const SUR_ACCUEIL = ["kaizen-formations", "ville-groupe-novi"];
export const projetsAccueil: ProjetAccueil[] = SUR_ACCUEIL.flatMap((cle) => {
  const p = projects.find((x) => x.id === cle);
  return p?.featured ? [{ id: p.id, title: p.title, role: p.role, year: p.year, variants: p.variants, liveUrl: p.liveUrl, liveLabel: p.liveLabel, featured: p.featured }] : [];
});
