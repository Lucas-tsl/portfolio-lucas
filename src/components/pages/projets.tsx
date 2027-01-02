import type { Metadata } from "next";
import { ALaUne } from "@/components/sections/a-la-une";
import { ProjectsBrowser } from "@/components/sections/projects-browser";
import { LignePage } from "@/components/ui/ligne-page";
import { profile } from "@/data/portfolio-data";
import { projects, projetsListe } from "@/data/projets-data";
import { BASE_URL } from "@/lib/site";
import { PAGES_PROJETS } from "@/data/pages-projets-data";
import { modif } from "@/lib/contenus/reperes";
import { apercu, adresse, alternatives, type Langue } from "@/i18n/langues";
import { traduireEn } from "@/i18n/serveur";

export function metaProjets(langue: Langue): Metadata {
  const t = traduireEn(langue);
  const alternates = alternatives("/projects", langue);
  return {
  title: t("Projets"),
  description:
    t("Découvrez mes réalisations : plugins WordPress, applications Next.js, outils Node.js et projets open-source. Filtrez par catégorie, année ou statut."),
  openGraph: {
    ...apercu(langue),
    title: `${t("Projets")} — ${profile.name}`,
    description:
      t("Découvrez mes réalisations : plugins WordPress, applications Next.js, outils Node.js et projets open-source."),
    url: alternates.canonical,
  },
  alternates,
  };
}

export function PageProjets({ langue }: { langue: Langue }) {
  const t = traduireEn(langue);
  const { liste, une } = t(PAGES_PROJETS);
  // Page de grille : conteneur large (container-site, globals.css) pour profiter des grands écrans
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t("Projets de Lucas Troteseil"),
    itemListElement: projects.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${BASE_URL}${adresse(`/projects/${p.id}`, langue)}`,
      name: t(p.title),
    })),
  };

  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <header {...modif("pages-projets", "liste")} className="mb-10">
        <h1 className="titre titre-page text-zinc-900 dark:text-zinc-100">
          {liste.titre}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
          {liste.intro}
        </p>
      </header>
      <ALaUne
        href="/projects/ville-groupe-novi"
        image="/images/projects/ville-groupe-novi/panorama-jour"
        alt={une.alt}
        titre={une.titre}
        texte={une.texte}
        action={une.bouton}
        repere={modif("pages-projets", "une")}
      />
      <LignePage className="mb-12 mt-8" />
      <ProjectsBrowser projects={t(projetsListe)} />
    </main>
  );
}
