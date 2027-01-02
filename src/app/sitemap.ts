import type { MetadataRoute } from "next";
import path from "node:path";
import { readContentDirectory } from "@/lib/content";
import { projects } from "@/data/projets-data";
import { saitoPlugins } from "@/data/saito-data";
import { MARQUES_NOVI, pageMarque } from "@/data/marques-novi";
import competences from "../../content/site/competences.json";
import cv from "../../content/site/cv.json";
import faq from "../../content/site/faq.json";
import formations from "../../content/site/formations.json";
import outils from "../../content/site/outils.json";
import parcours from "../../content/site/parcours.json";
import profil from "../../content/site/profil.json";
import projets from "../../content/site/projets.json";
import toeic from "../../content/site/toeic.json";
import veille from "../../content/site/veille.json";
import { BAREMES_MAJ } from "@/lib/simulateur-logement";
import { BASE_URL } from "@/lib/site";
import { alternatives, LANGUES_TRADUITES } from "@/i18n/langues";

// Dates de dernière modification RÉELLE du contenu de chaque page (AAAA-MM-JJ).
// À mettre à jour quand le contenu visible d'une page change vraiment (pas pour un correctif technique) :
// Les contenus publiés depuis /admin/contenus portent leur propre date (« maj ») : la plus récente des deux est gardée.
// Google ignore les lastmod qui changent à chaque visite, mais exploite ceux qui sont fiables.
const recente = (...dates: string[]) => dates.sort().at(-1)!;

const PAGE_UPDATED = {
  home: recente("2026-12-24", profil.maj, projets.maj, competences.maj, faq.maj),
  about: recente("2026-12-24", profil.maj, parcours.maj, competences.maj),
  projects: recente("2026-12-23", projets.maj), // liste des projets ET pages détail
  formations: recente("2026-12-02", formations.maj),
  saito: "2027-01-01", // page /saito ET pages /saito/[slug] (documentation)
  outils: recente("2026-12-25", outils.maj),
  simulateur: recente("2026-12-25", BAREMES_MAJ),
  toeic: recente("2027-01-02", toeic.maj),
  cv: recente("2026-12-24", cv.maj),
  accessibilite: "2026-11-19",
  mentionsLegales: "2026-12-25",
  confidentialite: "2027-01-02",
  ville: "2026-12-24", // jeu /ville ET pages des boutiques et produits
  forum: "2026-12-23", // pages fixes du forum (les discussions, dynamiques, sont découvertes par les liens)
};

export default function sitemap(): MetadataRoute.Sitemap {
  const blogDir = path.join(process.cwd(), "content/blog");
  const posts = readContentDirectory(blogDir)
    .map((post) => ({ slug: post.slug, date: String(post.frontmatter.updatedAt || post.frontmatter.publishedAt || "") }))
    .filter((post) => post.date);

  const blogRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "yearly",
    priority: 0.7,
  }));

  // La page /blog change quand un article est publié : date du plus récent
  const latestPost = posts.map((post) => post.date).sort().at(-1) ?? PAGE_UPDATED.home;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL,                                lastModified: new Date(PAGE_UPDATED.home),            changeFrequency: "monthly", priority: 1.0 },
    { url: `${BASE_URL}/about`,                     lastModified: new Date(PAGE_UPDATED.about),           changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/projects`,                  lastModified: new Date(PAGE_UPDATED.projects),        changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/formations`,                lastModified: new Date(PAGE_UPDATED.formations),      changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/outils`,                    lastModified: new Date(PAGE_UPDATED.outils),          changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/outils/simulateur-logement`, lastModified: new Date(PAGE_UPDATED.simulateur),   changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/outils/toeic`,               lastModified: new Date(PAGE_UPDATED.toeic),        changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/cv`,                        lastModified: new Date(PAGE_UPDATED.cv),              changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/blog`,                      lastModified: new Date(latestPost),                   changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/blog/forum`,                lastModified: new Date(PAGE_UPDATED.forum),           changeFrequency: "daily",   priority: 0.6 },
    { url: `${BASE_URL}/blog/forum/charte`,         lastModified: new Date(PAGE_UPDATED.forum),           changeFrequency: "yearly",  priority: 0.2 },
    { url: `${BASE_URL}/accessibilite`,            lastModified: new Date(PAGE_UPDATED.accessibilite),   changeFrequency: "yearly",  priority: 0.3 },
    { url: `${BASE_URL}/mentions-legales`,          lastModified: new Date(PAGE_UPDATED.mentionsLegales), changeFrequency: "yearly",  priority: 0.2 },
    { url: `${BASE_URL}/politique-confidentialite`, lastModified: new Date(PAGE_UPDATED.confidentialite), changeFrequency: "yearly",  priority: 0.2 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${BASE_URL}/projects/${p.id}`,
    lastModified: new Date(PAGE_UPDATED.projects),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // La ville (page statique du jeu) et sa version texte : boutiques et produits
  // Barre finale obligatoire : Cloudflare sert public/ville/index.html à /ville/ et y redirige /ville (307)
  const villeRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/ville/`, lastModified: new Date(PAGE_UPDATED.ville), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/ville/en/`, lastModified: new Date(PAGE_UPDATED.ville), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/projects/ville-groupe-novi/boutiques`, lastModified: new Date(PAGE_UPDATED.ville), changeFrequency: "monthly", priority: 0.8 },
    ...MARQUES_NOVI.map((m) => ({ url: `${BASE_URL}${pageMarque(m)}`, lastModified: new Date(PAGE_UPDATED.ville), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];

  const saitoRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/saito`, lastModified: new Date(PAGE_UPDATED.saito), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/saito/veille`, lastModified: new Date(veille.maj), changeFrequency: "monthly", priority: 0.8 },
    ...saitoPlugins.map((p) => ({
      url: `${BASE_URL}/saito/${p.slug}`,
      lastModified: new Date(PAGE_UPDATED.saito),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];

  // Accueil, à propos, CV et projets : une adresse par langue, chacune avec la liste des autres
  const TRADUITES = new Set(["", "/about", "/projects", "/cv"]);
  const parLangue = [...staticRoutes.filter((r) => TRADUITES.has(r.url.slice(BASE_URL.length))), ...projectRoutes].map((r) => ({ r, page: r.url.slice(BASE_URL.length) || "/" }));
  for (const { r, page } of parLangue) r.alternates = { languages: alternatives(page, "fr").languages };
  const traductions: MetadataRoute.Sitemap = LANGUES_TRADUITES.flatMap((langue) => parLangue.map(({ r, page }) => ({ ...r, url: alternatives(page, langue).canonical })));

  return [...staticRoutes, ...saitoRoutes, ...projectRoutes, ...villeRoutes, ...blogRoutes, ...traductions];
}
