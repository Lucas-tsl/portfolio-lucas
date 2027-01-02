"use client";

import { createContext, useContext, type ReactNode } from "react";
import { traducteur, type Langue, type Traduire } from "./langues";

// Sans fournisseur (pages françaises), `t` rend le texte tel quel : rien de plus à télécharger.
const Contexte = createContext<{ langue: Langue; t: Traduire }>({ langue: "fr", t: traducteur() });

export const FournisseurLangue = Contexte.Provider;
export const useLangue = () => useContext(Contexte);

/** Texte de l'interface dans un composant serveur partagé */
export function T({ children }: { children: string }): ReactNode {
  return useLangue().t(children);
}
