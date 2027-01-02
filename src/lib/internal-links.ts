// Maillage interne projets ↔ extensions Saito ↔ articles de blog.
// Les liens sont déclarés une seule fois (champ `articles` des projets et des extensions),
// le sens inverse (article → projets) est calculé ici. Lecture du filesystem : runtime Node.js uniquement.
import path from "node:path";
import { projects } from "@/data/projets-data";
import { saitoPlugins } from "@/data/saito-data";
import { readContentDocument } from "@/lib/content";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

export type LinkedArticle = { slug: string; title: string; category: string; summary: string };
export type LinkedPage = { href: string; title: string; kind: "Projet" | "Extension Saito" };

/** Articles correspondant aux slugs donnés (les slugs inconnus sont ignorés). */
export function getLinkedArticles(slugs: string[] | undefined): LinkedArticle[] {
  return (slugs ?? []).flatMap((slug) => {
    const doc = readContentDocument(BLOG_DIR, slug);
    if (!doc) return [];
    return [{ slug, title: String(doc.frontmatter.title || slug), category: String(doc.frontmatter.category || ""), summary: String(doc.frontmatter.description || doc.frontmatter.summary || "") }];
  });
}

/** Extensions Saito et projets qui citent cet article. */
export function getPagesLinkingTo(articleSlug: string): LinkedPage[] {
  const fromPlugins: LinkedPage[] = saitoPlugins
    .filter((p) => p.articles?.includes(articleSlug))
    .map((p) => ({ href: `/saito/${p.slug}`, title: p.name, kind: "Extension Saito" }));
  const fromProjects: LinkedPage[] = projects
    .filter((p) => p.articles?.includes(articleSlug))
    .map((p) => ({ href: `/projects/${p.id}`, title: p.title, kind: "Projet" }));
  return [...fromPlugins, ...fromProjects];
}
