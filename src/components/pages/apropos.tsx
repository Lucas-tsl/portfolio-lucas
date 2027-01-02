import type { Metadata } from "next";
import { AboutContent } from "@/components/sections/about-tabs";
import { apercu, alternatives, type Langue } from "@/i18n/langues";
import { traduireEn } from "@/i18n/serveur";

export function metaApropos(langue: Langue): Metadata {
  const t = traduireEn(langue);
  const alternates = alternatives("/about", langue);
  return {
    title: t("À propos"),
    description: t("Parcours professionnel et académique de Lucas Troteseil — Chef de projet Data / IA en alternance chez Groupe NOVI, étudiant en Master Data & IA à Nexa Digital School."),
    alternates,
    openGraph: {
      ...apercu(langue),
      url: alternates.canonical,
      title: `${t("À propos")} — Lucas Troteseil`,
      description: t("Parcours professionnel et académique — Chef de projet Data / IA en alternance, Master Data & IA, Bordeaux."),
    },
  };
}

export const PageApropos = AboutContent;
