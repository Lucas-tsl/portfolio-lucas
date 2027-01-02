"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { langueDe } from "./langues";

// Un dictionnaire par fichier : seules les pages traduites le téléchargent
const FOURNISSEURS = {
  en: dynamic(() => import("./fournisseurs/en")),
  ja: dynamic(() => import("./fournisseurs/ja")),
  es: dynamic(() => import("./fournisseurs/es")),
};

/** Balise <html> dans la langue de la page : la mise en page est commune à toutes, et seule l'adresse la donne */
export function Html(props: ComponentProps<"html">) {
  return <html {...props} lang={langueDe(usePathname())} />;
}

export function CadreLangue({ children }: { children: ReactNode }) {
  const langue = langueDe(usePathname());
  if (langue === "fr") return children;
  const Fournisseur = FOURNISSEURS[langue];
  return <Fournisseur>{children}</Fournisseur>;
}
