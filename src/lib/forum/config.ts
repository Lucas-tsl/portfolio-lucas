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
 * Liste noire de base, par thème. Lucas complète la liste depuis /admin/forum, sans redéploiement.
 * Comparaison après normalisation (accents, majuscules, l33t, lettres séparées ou répétées, pluriel) : voir moderation.ts.
 * Mots entiers uniquement : « pute » ne bloque pas « réputé ».
 * Un mot trouvé refuse le message : ne pas ajouter seuls les termes courants ici, comme « fdp » (frais de port),
 * « pd » (pandas), « xxx » (valeur masquée dans du code) ou « mongolien » (langue).
 */
export const BASE_BANNED_GROUPS: readonly { label: string; words: readonly string[] }[] = [
  {
    label: "Injures",
    words: [
      "connard", "connasse", "conard", "conasse", "conne", "sale con", "gros con", "pauvre con",
      "espece de con", "bande de cons", "encule", "enculee", "enculer", "salope", "salopard", "salaud",
      "pute", "batard", "batarde", "enfoire", "petasse", "poufiasse", "pouffiasse", "trouduc", "trou du cul",
      "fils de chien", "ta gueule", "va te faire foutre", "va te faire voir", "nique ta mere",
      "nique ta race", "nique ta soeur", "ntm", "sale fdp", "gros fdp", "espece de fdp", "bande de fdp",
      "asshole", "bitch", "whore", "cunt", "motherfucker", "fuck you", "fuck off",
    ],
  },
  {
    label: "Haine et menaces",
    words: [
      "negre", "negresse", "negro", "bougnoule", "bougnoul", "bicot", "youpin", "youtre", "chinetoque",
      "chintok", "niakoue", "bamboula", "nigger", "nigga", "sale arabe", "sale noir", "sale juif",
      "sale musulman", "pede", "sale pd", "gros pd", "espece de pd", "bande de pd", "tarlouze", "tafiole",
      "tantouze", "tapette", "gouine", "travelo", "faggot", "sale gay", "heil hitler", "sieg heil",
      "suicide toi", "va te suicider", "va te pendre", "va crever", "je vais te tuer", "je vais te buter",
      "kill yourself", "kys",
    ],
  },
  {
    label: "Contenu sexuel",
    words: [
      "porn", "porno", "pornhub", "xvideos", "xnxx", "hentai", "pedoporno", "escort", "onlyfans", "sexcam",
      "sex cam", "webcam sexe", "plan cul", "video xxx", "videos xxx", "film xxx", "films xxx", "xxx video",
    ],
  },
  {
    label: "Spam et arnaques",
    words: [
      "viagra", "cialis", "levitra", "kamagra", "casino", "crypto giveaway", "bitcoin doubler",
      "bitcoin giveaway", "double your bitcoin", "free bitcoin", "guaranteed profit", "argent facile",
      "pret entre particuliers", "credit sans justificatif", "voyance gratuite", "voyant marabout",
      "marabout voyant", "retour affectif", "retour de l etre aime", "faux billets", "fausse monnaie",
      "faux papiers", "carte clonee", "cartes clonees",
    ],
  },
];

export const BASE_BANNED_WORDS = BASE_BANNED_GROUPS.flatMap((g) => g.words);

export const AUTHOR_COOKIE = "forum_auteur";
