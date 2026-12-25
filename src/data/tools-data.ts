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

export const TOOL_CATEGORIES: { value: ToolCategory; label: string; description: string }[] = [
  { value: "dev", label: "Développement", description: "Écrire, tester et livrer le code." },
  { value: "ia", label: "Intelligence artificielle", description: "Aller plus vite, sans déléguer la validation." },
  { value: "navigateur", label: "Extensions navigateur", description: "Ce qui est installé dans mon Chrome, pro et perso confondus." },
  { value: "seo", label: "SEO, publicité & mesure", description: "Être trouvé, faire venir, puis mesurer ce qui marche." },
  { value: "qualite", label: "Qualité & accessibilité", description: "Vérifier avec les outils de référence avant de livrer." },
  { value: "ecommerce", label: "WordPress & e-commerce", description: "Les plateformes sur lesquelles je construis." },
  { value: "plugins", label: "Extensions WordPress & modules PrestaShop", description: "Ce que j'installe sur les boutiques de marques que je gère." },
  { value: "infra", label: "Hébergement & services", description: "Mettre en ligne, envoyer, protéger." },
  { value: "orga", label: "Organisation, design & contenu", description: "Préparer, documenter, créer et diffuser." },
];

export const tools = outils.outils as Tool[];
