export type ProjectStatus = "Actif" | "Disponible" | "Déployé" | "En production" | "Archivé";

/** Projet mené dans un cadre professionnel (Groupe NOVI, clients) ou personnel (perso, études) */
export type ProjectContext = "pro" | "perso";

export const PROJECT_CONTEXT_LABELS: Record<ProjectContext, string> = {
  pro: "Professionnel",
  perso: "Personnel",
};

export type ProjectCategory = "WordPress" | "Next.js" | "Node.js" | "Full-stack" | "Portfolio" | "Automatisation" | "Mobile" | "Rénovation";

export interface Profile {
  name: string;
  title: string;
  tagline: string;
  about: string;
  email: string;
  github: string;
  linkedin: string;
  wordpress: string;
  location: string;
  available: boolean;
  /** Note affichée sous le badge de disponibilité (ex. échéance d'alternance, recherche de CDI) */
  availabilityNote?: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  name: string;
  description: string;
  focus: string;
  items: string[];
  /** Niveau de maîtrise 0-100 (indicatif : plus affiché depuis le retrait du radar de l'accueil) */
  level: number;
}

export interface ProjectPhase {
  date: string;
  label: string;
  description?: string;
}

export interface ProjectImage {
  src: string;
  alt: string;
  /** Dimensions réelles du fichier — nécessaires à next/image, et préservent le ratio propre à chaque capture (portrait ou paysage) */
  width: number;
  height: number;
  caption?: string;
}

/** Déclinaison d'un même projet sur une autre plateforme (ex. WordPress / PrestaShop) */
export interface ProjectVariant {
  label: string;
  githubUrl: string;
  liveUrl?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  role: string;
  /** Cadre du projet : obligatoire pour que chaque projet soit classé */
  context: ProjectContext;
  status: ProjectStatus;
  year: string;
  category: ProjectCategory;
  technologies: string[];
  githubUrl: string;
  liveUrl: string;
  highlights: string[];
  challenge?: string;
  result?: string;
  timeline?: ProjectPhase[];
  images?: ProjectImage[];
  /** Outil interne à usage professionnel, dépôt privé — n'affiche ni bouton Repository ni Voir en ligne */
  internal?: boolean;
  /** Quand un même projet existe en plusieurs versions (ex. plugin WordPress + module PrestaShop) */
  variants?: ProjectVariant[];
  /** Projets liés, affichés en lien sur la page détail */
  related?: { id: string; label: string }[];
  /** Carte « Projets phares » de l'accueil : version courte et lisible du projet */
  featured?: {
    /** Une phrase : le problème et le résultat, sans jargon */
    pitch: string;
    /** Chiffre clé mis en avant */
    metric: { value: string; label: string };
    /** 3 points maximum, en langage simple */
    points: string[];
    /** Technologies principales (4 maximum) */
    stack: string[];
    /** Image de couverture 1200×750 (WebP, avec une version AVIF au même nom) */
    cover: ProjectImage;
  };
}

export interface ContactSubject {
  value: string;
  label: string;
  description: string;
  skills: string[];
}
