// Raccourcis pour décrire les champs des contenus (documents.ts, documents-pages.ts)
import type { Champ } from "./champs";

type Texte = Extract<Champ, { type: "texte" | "long" }>;

export const facultatif = { requis: false } as const;
export const texte = (nom: string, label: string, plus: Partial<Texte> = {}): Champ => ({ type: "texte", nom, label, requis: true, ...plus });
export const long = (nom: string, label: string, plus: Partial<Texte> = {}): Champ => ({ ...texte(nom, label, plus), type: "long" }) as Champ;
export const lien = (nom: string, label: string, plus = {}): Champ => texte(nom, label, { format: "lien", ...plus });
export const lignes = (nom: string, label: string, plus: Partial<Extract<Champ, { type: "lignes" }>> = {}): Champ => ({ type: "lignes", nom, label, requis: true, aide: "Un élément par ligne.", ...plus });
export const choix = (nom: string, label: string, valeurs: readonly string[]): Champ => ({ type: "choix", nom, label, requis: true, options: valeurs.map((v) => ({ value: v, label: v })) });
export const jour = (nom: string, label: string, plus = {}) => texte(nom, label, { format: "date", ...plus });
export const objet = (nom: string, label: string, champs: Champ[], aide?: string): Champ => ({ type: "objet", nom, label, requis: true, champs, ...(aide && { aide }) });
export const liste = (nom: string, label: string, element: string, titre: string, champs: Champ[], unique?: string): Champ => ({ type: "liste", nom, label, element, titre, requis: true, champs, ...(unique && { unique }) });

/** Fichier, description et dimensions : remplis ensemble par « Choisir une photo » */
export const photo: Champ[] = [
  lien("src", "Fichier", { photo: true, aide: "Rempli tout seul quand on choisit une photo." }),
  long("alt", "Description de l'image", { aide: "Lue par les lecteurs d'écran et par Google." }),
  { type: "nombre", nom: "width", label: "Largeur (pixels)", requis: true },
  { type: "nombre", nom: "height", label: "Hauteur (pixels)", requis: true },
];

export const QUESTIONS = liste("questions", "Questions", "question", "question", [texte("question", "Question"), long("answer", "Réponse")]);

/** Texte affiché par <Riche> ou <Paragraphes> (src/components/ui/texte-riche.tsx) */
export const riche = (nom: string, label: string, aide = ""): Champ =>
  long(nom, label, { aide: `${aide && `${aide} `}Mise en forme : **gras**, *italique*, [texte](lien).` });
