// Boîte à outils — textes de la page /outils : content/site/outils.json, modifiables dans /admin/contenus.
// Pour chaque outil : à quoi il sert, quand je le sors et comment je l'utilise, avec un lien vers un projet
// ou un article du site qui le montre en situation quand il y en a un.
import outils from "../../content/site/outils.json" with { type: "json" }; // attribut exigé par Node (scripts/tools-logos.mjs)

export type ToolCategory = "dev" | "ia" | "navigateur" | "seo" | "qualite" | "ecommerce" | "plugins" | "infra" | "orga";

export interface Tool {
  name: string;
  /** Site officiel de l'outil (https://…), ou page de ce site pour mes propres outils (/…) */
  url: string;
  category: ToolCategory;
  /** Ce que c'est, en une phrase */
  what: string;
  /** Quand je le sors */
  when: string;
  /** Comment je m'en sers */
  how: string;
  /** Page du site qui le montre en situation */
  related?: { href: string; label: string };
  /**
   * Source du logo, utilisée par scripts/tools-logos.mjs (qui télécharge le logo dans public/images/tools) :
   * "si:<clé Simple Icons>", "cws:<id Chrome Web Store>", "wp:<slug WordPress.org>" ou "img:<URL d'image>".
   * Par défaut : déduite de l'URL (extension WordPress.org ou Chrome Web Store), sinon favicon du site.
   */
  logo?: string;
}

export const TOOLS_UPDATED = outils.maj;

type Famille = { label: string; description: string };
export const TOOL_CATEGORIES = Object.entries(outils.familles as Record<ToolCategory, Famille>).map(([value, f]) => ({ value: value as ToolCategory, ...f }));
export const OUTILS_PAGE = outils.page;

export const tools = outils.outils as Tool[];
