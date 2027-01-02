"use client";

import type { ReactNode } from "react";
import textes from "../../../content/traductions/en.json";
import { FournisseurLangue } from "../contexte";
import { traducteur } from "../langues";

const valeur = { langue: "en" as const, t: traducteur(textes) };
export default function Fournisseur({ children }: { children: ReactNode }) {
  return <FournisseurLangue value={valeur}>{children}</FournisseurLangue>;
}
