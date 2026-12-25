// Icônes proposées dans l'admin ; les dessins sont associés dans les pages qui les affichent
export const ICONES_APROPOS = [
  { value: "etudes", label: "Diplôme" }, { value: "extension", label: "Pièce de puzzle" }, { value: "robot", label: "Robot" },
  { value: "presentation", label: "Tableau" }, { value: "vagues", label: "Vagues" }, { value: "langues", label: "Langues" },
] as const;
export const ICONES_SAITO = [{ value: "grille", label: "Grille" }, { value: "code", label: "Code" }, { value: "essai", label: "Éprouvette" }] as const;
export type IconeApropos = (typeof ICONES_APROPOS)[number]["value"];
export type IconeSaito = (typeof ICONES_SAITO)[number]["value"];
