import type { ProjectImage } from "@/types/portfolio.types";
import saito from "../../content/site/saito.json";

/**
 * Gamme Saito : extensions WordPress (et module PrestaShop) de Lucas.
 * Textes : content/site/saito.json, modifiables dans /admin/contenus.
 * Une entrée = une page /saito/[slug] ; la documentation détaillée est dans content/docs/saito/[slug].md.
 * Versions : celles publiées (WordPress.org, sinon « Stable tag » du readme.txt du dépôt). À mettre à jour à chaque release.
 */

export type SaitoPlatform = "WordPress" | "PrestaShop";
export type WooCommerceNeed = "requis" | "optionnel" | "non";

export type SaitoGroup = "engagement" | "catalogue" | "contenu" | "performance";

export const SAITO_GROUPS: { value: SaitoGroup; label: string; description: string }[] = [
  { value: "engagement", label: "Engagement & conversion",   description: "Retenir le visiteur et l'aider à commander" },
  { value: "catalogue",  label: "Fiches produit",            description: "Mieux présenter et expliquer les produits" },
  { value: "contenu",    label: "Contenu, SEO & conformité", description: "Être trouvé localement et rester transparent" },
  { value: "performance", label: "Performance",              description: "Des pages servies plus vite" },
];

/** Licence par défaut des extensions WordPress */
export const GPL2 = { label: "GPL v2 ou plus", url: "https://www.gnu.org/licenses/gpl-2.0.html" };

export interface SaitoPlugin {
  slug: string;
  name: string;
  /** Une phrase, affichée sur les cartes et en sous-titre */
  tagline: string;
  /** Deux ou trois phrases pour l'en-tête et la meta description */
  description: string;
  group: SaitoGroup;
  platforms: SaitoPlatform[];
  version: string;
  woocommerce: WooCommerceNeed;
  requirements: string[];
  /** Publiée sur le répertoire officiel WordPress.org */
  wordpressOrg?: string;
  githubUrl: string;
  /** Zip au nom fixe de la dernière release (module seul, sans WordPress.org) */
  downloadUrl?: string;
  /** Licence, si différente de la GPL v2 */
  license?: { label: string; url: string };
  /** Module PrestaShop équivalent (même esprit, implémentation dédiée) */
  prestashop?: {
    githubUrl: string;
    requirements: string[];
    /** Version du module, quand elle diffère de celle de l'extension WordPress */
    version?: string;
    /** Zip au nom fixe de la dernière release (lien stable d'une version à l'autre) */
    downloadUrl?: string;
  };
  /** Essai dans WordPress Playground : extensions installées depuis WordPress.org, page ouverte au lancement */
  playground?: { plugins: string[]; url: string };
  features: { title: string; text: string }[];
  /** Shortcodes et blocs, affichés en tableau */
  shortcodes?: { code: string; effect: string }[];
  screenshots: ProjectImage[];
  /** Articles de blog liés (slugs de content/blog) */
  articles?: string[];
  /** Étude de cas liée dans /projects */
  projectId?: string;
}

/** Module PrestaShop seul (pas de version WordPress) */
export const isPrestaShopOnly = (p: SaitoPlugin) => p.platforms.length === 1 && p.platforms[0] === "PrestaShop";

export const saitoPlugins = saito.extensions as SaitoPlugin[];

export function getSaitoPlugin(slug: string) {
  return saitoPlugins.find((p) => p.slug === slug);
}

/** Lien WordPress Playground : WordPress complet dans le navigateur, extensions installées depuis WordPress.org */
export function playgroundUrl(p: SaitoPlugin): string | null {
  if (!p.playground) return null;
  const params = p.playground.plugins.map((slug) => `plugin=${encodeURIComponent(slug)}`);
  params.push(`url=${encodeURIComponent(p.playground.url)}`);
  return `https://playground.wordpress.net/?${params.join("&")}`;
}
