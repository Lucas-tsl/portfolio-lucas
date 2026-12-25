// Articles du blog : fichiers Markdown de content/blog, avec un en-tête lu par src/lib/content.ts.
import type { Champ, Valeurs } from "./champs";

export const SLUG_ARTICLE = /^(?=.{3,100}$)[a-z0-9]+(-[a-z0-9]+)*$/;
export const cheminArticle = (slug: string) => `content/blog/${slug}.md`;

export const CHAMPS_ARTICLE: Champ[] = [
  { type: "texte", nom: "title", label: "Titre", requis: true },
  { type: "long", nom: "summary", label: "Résumé", requis: true, aide: "Affiché dans la liste des articles." },
  { type: "texte", nom: "category", label: "Catégorie", requis: true },
  { type: "texte", nom: "publishedAt", label: "Publié le", requis: true, format: "date" },
  { type: "lignes", nom: "tags", label: "Mots-clés", aide: "Un par ligne." },
  { type: "texte", nom: "seoTitle", label: "Titre pour Google", aide: "Environ 60 caractères. Le titre est repris si le champ est vide." },
  { type: "long", nom: "description", label: "Description pour Google", aide: "Environ 155 caractères. Le résumé est repris si le champ est vide." },
  { type: "long", nom: "corps", label: "Texte de l'article", requis: true, markdown: true, aide: "En Markdown : ## pour un titre, ** autour d'un mot important, - pour une liste." },
];

const CLES = CHAMPS_ARTICLE.map((c) => c.nom).filter((n) => n !== "corps");
const sansGuillemets = (v: string) => v.replace(/^"|"$/g, "").replace(/^'|'$/g, "");

/** Sépare les champs connus des autres lignes de l'en-tête, gardées telles quelles */
export function lireArticle(brut: string): { valeurs: Valeurs; autres: string[] } {
  const [, entete = "", corps = brut] = brut.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/) ?? [];
  const valeurs: Valeurs = {};
  const autres: string[] = [];
  for (const ligne of entete.split("\n")) {
    const i = ligne.indexOf(":");
    const cle = ligne.slice(0, i).trim();
    const v = ligne.slice(i + 1).trim();
    if (i === -1 || !CLES.includes(cle)) {
      if (ligne.trim()) autres.push(ligne);
    } else if (cle === "tags") {
      valeurs.tags = v.replace(/^\[|\]$/g, "").split(",").map((t) => sansGuillemets(t.trim())).filter(Boolean);
    } else if (v) valeurs[cle] = sansGuillemets(v);
  }
  return { valeurs: { ...valeurs, corps: corps.trim() }, autres };
}

/** Guillemets droits remplacés : ils fermeraient la valeur dans l'en-tête */
const surUneLigne = (v: unknown) => `"${String(v).replace(/\s+/g, " ").trim().replace(/"([^"]*)"/g, "« $1 »").replace(/"/g, "”")}"`;

export function ecrireArticle(valeurs: Valeurs, autres: string[]): string {
  const lignes = CLES.flatMap((cle) => {
    const v = valeurs[cle];
    if (cle === "tags") return Array.isArray(v) && v.length ? [`tags: [${v.map((t) => surUneLigne(String(t).replace(/,/g, " "))).join(", ")}]`] : [];
    return v ? [`${cle}: ${surUneLigne(v)}`] : [];
  });
  return `---\n${[...lignes, ...autres].join("\n")}\n---\n\n${String(valeurs.corps).trim()}\n`;
}
