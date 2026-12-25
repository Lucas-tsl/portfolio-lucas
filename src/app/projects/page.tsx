import type { Metadata } from "next";
import { ALaUne } from "@/components/sections/a-la-une";
import { ProjectsBrowser } from "@/components/sections/projects-browser";
import { LignePage } from "@/components/ui/ligne-page";
import { profile, projects } from "@/data/portfolio-data";
import { BASE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projets",
  description:
    "Découvrez mes réalisations : plugins WordPress, applications Next.js, outils Node.js et projets open-source. Filtrez par catégorie, année ou statut.",
  openGraph: {
    title: `Projets — ${profile.name}`,
    description:
      "Découvrez mes réalisations : plugins WordPress, applications Next.js, outils Node.js et projets open-source.",
    url: `${BASE_URL}/projects`,
  },
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  // Page de grille : conteneur large (container-site, globals.css) pour profiter des grands écrans
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Projets de Lucas Troteseil",
    itemListElement: projects.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${BASE_URL}/projects/${p.id}`,
      name: p.title,
    })),
  };

  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <header className="mb-10">
        <h1 className="titre titre-page text-zinc-900 dark:text-zinc-100">
          Projets
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Réalisations open-source, projets client et explorations personnelles. Chaque projet répond
          à un besoin concret — performance, automatisation ou expérience utilisateur.
        </p>
      </header>
      <ALaUne
        href="/projects/ville-groupe-novi"
        image="/images/projects/ville-groupe-novi/panorama-jour"
        alt="La place de Noël de la ville en 3D : les boutiques Jozz et Pur Eden, le grand sapin et la fontaine sous la neige"
        titre="La ville du Groupe Novi"
        texte="Quatre boutiques à visiter en 3D dans le navigateur, avec plus de 220 vrais produits à prendre en main."
        action="Voir le projet"
      />
      <LignePage className="mb-12 mt-8" />
      <ProjectsBrowser />
    </main>
  );
}
