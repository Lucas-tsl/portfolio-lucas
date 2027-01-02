export type ProjectStatus = "Actif" | "Disponible" | "Déployé" | "En production" | "Archivé";

/** Projet mené dans un cadre professionnel (Groupe NOVI, clients), personnel ou éducatif (cours, mastère, thèse) */
export type ProjectContext = "pro" | "perso" | "edu";

export const PROJECT_CONTEXT_LABELS: Record<ProjectContext, string> = {
  pro: "Professionnel",
  perso: "Personnel",
  edu: "Éducation",
};

/** Libellé du filtre « Type » de /projects (pluriel) */
export const PROJECT_CONTEXT_FILTER_LABELS: Record<ProjectContext, string> = {
  pro: "Professionnels",
  perso: "Personnels",
  edu: "Éducation",
};

/** Couleur du badge de cadre, sur les cartes et les pages projet */
export const PROJECT_CONTEXT_STYLES: Record<ProjectContext, string> = {
  pro: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300",
  perso: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300",
  edu: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
};

/** Nature du projet (et non sa technologie : les technologies ont leur propre filtre) */
export type ProjectCategory = "Extension" | "Site web" | "Application" | "Data & IA" | "Outil interne" | "Design UX/UI" | "Maison connectée" | "Rénovation";

/** Catégories dans l'ordre d'affichage du filtre de /projects */
export const PROJECT_CATEGORIES: { value: ProjectCategory; label: string; description: string }[] = [
  { value: "Extension",     label: "Extensions WordPress & PrestaShop", description: "Plugins et modules prêts à installer" },
  { value: "Site web",      label: "Sites web",                         description: "Conçus et développés de A à Z" },
  { value: "Application",   label: "Applications",                      description: "Web, mobile et API" },
  { value: "Data & IA",     label: "Data & IA",                         description: "Analyses, bases de données et modèles" },
  { value: "Outil interne", label: "Outils internes & automatisation",  description: "Automates et outils métier" },
  { value: "Design UX/UI",  label: "Design UX/UI",                      description: "Audits, maquettes et refontes de sites" },
  { value: "Maison connectée", label: "Maison connectée",            description: "Domotique et salon piloté depuis le téléphone" },
  { value: "Rénovation",    label: "Rénovation",                        description: "Projets hors code" },
];

export interface Profile {
  name: string;
  title: string;
  tagline: string;
  about: string;
  email: string;
  github: string;
  linkedin: string;
  wordpress: string;
  /** Lien direct pour laisser un avis sur la fiche Google Business */
  googleReview?: string;
  /** Page Buy Me a Coffee : sans elle, aucun bouton « Offrir un café » */
  cafe?: string;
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

export interface ProjectPreviewClip {
  /** Vidéo MP4 (H.264) muette */
  src: string;
  /** Image d'attente sans extension : fichiers .avif et .webp à côté */
  poster: string;
}

export interface ProjectPreview {
  alt: string;
  caption: string;
  width: number;
  height: number;
  clip: ProjectPreviewClip;
  /** Variante saisonnière, du jour `from` au jour `to` inclus (« MM-JJ »), qui peut enjamber le nouvel an */
  seasonal?: ProjectPreviewClip & { from: string; to: string };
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

export interface ProjectResource {
  label: string;
  href: string;
  description?: string;
  /** pdf : document téléchargeable ; page : page du site ; download : fichier externe (ex. Google Drive) */
  kind: "pdf" | "page" | "download";
}

/** Temps de travail affiché par le compteur de la page projet */
export interface ProjectWorkTime {
  /** Total d'heures, arrondi */
  hours: number;
  /** true : chiffre estimé d'après l'historique Git ; false : heures réellement comptées */
  estimated: boolean;
  /** Date du dernier relevé (AAAA-MM-JJ) */
  asOf: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  /** Résumé affiché sur les cartes de /projects : une ou deux phrases, 140 caractères au plus */
  summary: string;
  role: string;
  /** Cadre du projet : obligatoire pour que chaque projet soit classé */
  context: ProjectContext;
  status: ProjectStatus;
  year: string;
  category: ProjectCategory;
  technologies: string[];
  githubUrl: string;
  liveUrl: string;
  /** Libellé du bouton « Voir en ligne » quand il ne convient pas (ex. « Jouer ») */
  liveLabel?: string;
  /** Courte vidéo muette en boucle, affichée en tête de la page détail */
  preview?: ProjectPreview;
  /** Compteur des heures de travail, affiché en tête de la page détail */
  workTime?: ProjectWorkTime;
  highlights: string[];
  challenge?: string;
  result?: string;
  timeline?: ProjectPhase[];
  images?: ProjectImage[];
  /** Outil interne à usage professionnel, dépôt privé — n'affiche ni bouton Repository ni Voir en ligne */
  internal?: boolean;
  /** Fiche retirée du site, textes conservés : à décocher dans l'admin pour la remettre en ligne */
  retired?: boolean;
  /** Quand un même projet existe en plusieurs versions (ex. plugin WordPress + module PrestaShop) */
  variants?: ProjectVariant[];
  /** Documentation et téléchargements (PDF, guide, fichier), affichés sur la page détail */
  resources?: ProjectResource[];
  /** Articles de blog liés (slugs de content/blog), affichés sur la fiche et, en retour, sur l'article */
  articles?: string[];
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
