"use client";

import type { ReactNode } from "react";
import textes from "../../../content/traductions/es.json";
import { FournisseurLangue } from "../contexte";
import { traducteur } from "../langues";

const valeur = { langue: "es" as const, t: traducteur(textes) };
export default function Fournisseur({ children }: { children: ReactNode }) {
  return <FournisseurLangue value={valeur}>{children}</FournisseurLangue>;
}
