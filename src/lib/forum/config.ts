// Réglages du forum (/blog/forum). Identification : pseudo + Turnstile, sans compte (choix de Lucas, issue #41).
// Un cookie aléatoire (« forum_auteur ») reconnaît un même auteur d'un message à l'autre, sans donnée personnelle :
// son premier message passe en modération, les suivants sont publiés directement une fois un message approuvé.

export const FORUM_CATEGORIES = [
  { id: "wordpress", label: "WordPress & WooCommerce" },
  { id: "prestashop", label: "PrestaShop" },
  { id: "seo-performance", label: "SEO & performance" },
  { id: "ia", label: "IA" },
  { id: "formations", label: "Formations" },
  { id: "divers", label: "Divers" },
] as const;

export type ForumCategory = (typeof FORUM_CATEGORIES)[number]["id"];

export function isForumCategory(value: unknown): value is ForumCategory {
  return FORUM_CATEGORIES.some((c) => c.id === value);
}

export function categoryLabel(id: string): string {
  return FORUM_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export const LIMITS = {
  pseudoMin: 2,
  pseudoMax: 40,
  titleMin: 8,
  titleMax: 120,
  bodyMin: 10,
  bodyMax: 5000,
  /** Messages par adresse IP sur la fenêtre ci-dessous (compteur en base : valable sur tous les isolates) */
  postsPerWindow: 5,
  windowMinutes: 10,
  /** Signalements distincts qui masquent automatiquement un message en attendant la modération */
  reportsToHide: 3,
  threadsPerPage: 20,
  repliesPerPage: 50,
} as const;

/** Durée de conservation de l'adresse IP (LCEN, décret n° 2021-1362 : un an), effacée ensuite */
export const IP_RETENTION_DAYS = 365;

/**
 * Domaines dont les liens sont publiés sans modération (sous-domaines compris).
 * Tout autre lien envoie le message en modération : aucun lien inconnu n'est publié sans relecture.
 */
export const LINK_ALLOWLIST = [
  "lucas-troteseil.fr",
  "wordpress.org",
  "woocommerce.com",
  "prestashop.com",
  "prestashop-project.org",
  "github.com",
  "developer.mozilla.org",
  "web.dev",
  "developers.google.com",
  "support.google.com",
  "w3.org",
  "php.net",
  "nextjs.org",
  "react.dev",
  "stackoverflow.com",
  "wikipedia.org",
  "cnil.fr",
  "legifrance.gouv.fr",
];

/**
 * Liste noire de base (injures, spam courant). Lucas complète la liste depuis /admin/forum, sans redéploiement.
 * Les mots sont comparés après normalisation (accents, majuscules, l33t, lettres séparées) : voir moderation.ts.
 * Mots entiers uniquement : « pd » ne bloque pas « pdf », « pute » ne bloque pas « réputé ».
 */
export const BASE_BANNED_WORDS = [
  "viagra",
  "cialis",
  "casino",
  "porn",
  "porno",
  "xxx",
  "escort",
  "crypto giveaway",
  "bitcoin doubler",
  "connard",
  "connasse",
  "encule",
  "enculer",
  "salope",
  "pute",
  "batard",
  "nique ta mere",
  "fdp",
  "ntm",
  "pd",
  "negre",
  "bougnoule",
];

export const AUTHOR_COOKIE = "forum_auteur";
