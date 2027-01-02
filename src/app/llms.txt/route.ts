import path from "node:path";
import { profile } from "@/data/portfolio-data";
import { projects } from "@/data/projets-data";
import { saitoPlugins } from "@/data/saito-data";
import { versionEnRetard } from "@/lib/saito-version";
import { TOOL_CATEGORIES, tools } from "@/data/tools-data";
import { readContentDirectory } from "@/lib/content";
import { pageMarque } from "@/data/marques-novi";
import { boutiquesVille } from "@/lib/ville-produits";
import { BASE_URL } from "@/lib/site";

// /llms.txt (https://llmstxt.org) : résumé du site en Markdown pour les assistants IA et moteurs génératifs.
// Généré au build à partir des mêmes données que les pages : le runtime Cloudflare Workers n'a pas accès à content/ via fs.
export const dynamic = "force-static";

export async function GET() {
  const posts = readContentDirectory(path.join(process.cwd(), "content/blog")).sort((a, b) =>
    String(b.frontmatter.publishedAt || "").localeCompare(String(a.frontmatter.publishedAt || "")),
  );

  const lines = [
    `# ${profile.name}`,
    "",
    `> ${profile.title}. ${profile.tagline}`,
    "",
    "Portfolio, extensions open source et articles sur le développement e-commerce (WordPress, WooCommerce, PrestaShop, Next.js), la performance web, le SEO technique et l'IA appliquée. Contenu en français.",
    "",
    "## Extensions Saito (WordPress et PrestaShop, gratuites et open source)",
    "",
    ...saitoPlugins.map(
      (p) => `- [${p.name}](${BASE_URL}/saito/${p.slug}): ${p.tagline} (${p.platforms.join(", ")}, version ${p.version}${versionEnRetard(p) ? ` sur GitHub, ${versionEnRetard(p)} sur WordPress.org` : ""})`,
    ),
    "",
    "## Articles",
    "",
    ...posts.map((post) => {
      const date = post.frontmatter.publishedAt ? ` (${post.frontmatter.publishedAt})` : "";
      const desc = String(post.frontmatter.description || post.frontmatter.summary || "");
      return `- [${post.frontmatter.title}](${BASE_URL}/blog/${post.slug})${date}: ${desc}`;
    }),
    "",
    "## Projets",
    "",
    ...projects.map((p) => `- [${p.title}](${BASE_URL}/projects/${p.id}): ${p.summary}`),
    "",
    "## La ville du Groupe Novi (jeu 3D dans le navigateur)",
    "",
    `- [Jouer](${BASE_URL}/ville/): visite de quatre boutiques en 3D, gratuite, sans compte ni installation. Le paiement y est simulé.`,
    `- [Boutiques et produits](${BASE_URL}/projects/ville-groupe-novi/boutiques): les quatre boutiques et leurs gammes, en texte.`,
    ...boutiquesVille().map((b) => `- [Boutique ${b.nom}](${BASE_URL}${pageMarque(b)}): ${b.resume} ${b.total} produits présentés dans la ville. Site officiel : ${b.url}`),
    "",
    "## Boîte à outils",
    "",
    `Les outils que j'utilise, avec quand et comment : ${BASE_URL}/outils`,
    "",
    ...TOOL_CATEGORIES.flatMap((c) => [
      `### ${c.label}`,
      "",
      ...tools.filter((t) => t.category === c.value).map((t) => `- [${t.name}](${t.url}): ${t.when} ${t.how}`),
      "",
    ]),
    "## Pages",
    "",
    `- [Projets](${BASE_URL}/projects): tous les projets, professionnels et personnels`,
    `- [Extensions Saito](${BASE_URL}/saito): la gamme complète`,
    `- [Compatibilité et veille Saito](${BASE_URL}/saito/veille): versions de WordPress et PrestaShop testées, bulletin mensuel des mises à jour`,
    `- [Blog](${BASE_URL}/blog): tous les articles`,
    `- [CV](${BASE_URL}/cv): expériences, études et compétences`,
    `- [À propos](${BASE_URL}/about): parcours, compétences et expériences`,
    `- [Formations](${BASE_URL}/formations): formations proposées`,
    `- [Simulateur logement](${BASE_URL}/outils/simulateur-logement): comparer des logements avec l'APL et la prime d'activité estimées`,
    `- [Entraînement TOEIC](${BASE_URL}/outils/toeic): tests blancs, questions corrigées, vocabulaire et conseils pour le TOEIC Listening & Reading`,
    `- [Contact](${BASE_URL}/#contact): ${profile.email}`,
    "",
    "## Optional",
    "",
    `- [Flux RSS du blog](${BASE_URL}/feed.xml)`,
    `- [Plan du site](${BASE_URL}/sitemap.xml)`,
    `- [Code source sur GitHub](${profile.github})`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
