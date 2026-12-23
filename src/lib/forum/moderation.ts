// Filtres automatiques du forum : liste noire de mots et liens. Fonctions pures (testées dans moderation.test.ts).

import { BASE_BANNED_WORDS, LINK_ALLOWLIST } from "./config";

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i", "€": "e" };

/** Minuscules, sans accents, chiffres et symboles « l33t » remplacés, ponctuation transformée en espaces */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[013457@$!€]/g, (c) => LEET[c] ?? c)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** « v i a g r a » ou « v.i.a.g.r.a » : les suites d'au moins 3 lettres isolées sont recollées */
function joinSpacedLetters(normalized: string): string {
  return normalized.replace(/\b(?:[a-z0-9] ){2,}[a-z0-9]\b/g, (m) => m.replace(/ /g, ""));
}

/** « viaaagra » → « viagra » : les lettres répétées sont réduites à une seule (appliqué au texte et aux mots) */
function squeeze(s: string): string {
  return s.replace(/([a-z])\1+/g, "$1");
}

/**
 * Premier mot interdit trouvé dans le texte (mot entier, après normalisation), ou null.
 * `extraWords` : mots ajoutés par Lucas dans /admin/forum.
 */
export function findBannedWord(text: string, extraWords: readonly string[] = []): string | null {
  const base = normalize(text);
  const plain = [base, joinSpacedLetters(base)].map((v) => ` ${v} `);
  const squeezed = plain.map((v) => ` ${squeeze(v.trim())} `);
  for (const word of [...BASE_BANNED_WORDS, ...extraWords]) {
    const w = normalize(word);
    if (!w) continue;
    if (plain.some((v) => v.includes(` ${w} `))) return word;
    // Version sans lettres répétées, comparée au texte réduit de la même façon. Ignorée si elle devient trop courte :
    // « xxx » réduit à « x » bloquerait tout message contenant un « x » isolé (« src=x », « 3 x 2 »).
    const s = squeeze(w);
    if (s.replace(/ /g, "").length >= 4 && squeezed.some((v) => v.includes(` ${s} `))) return word;
  }
  return null;
}

// Extensions de domaine fréquentes dans le spam, détectées même sans « http » (ex. « promo-xyz.shop »)
const BARE_DOMAIN = /\b((?:[a-z0-9-]+\.)+(?:com|net|org|fr|io|co|ru|cn|xyz|info|biz|top|shop|online|site|club|store|live|app|link|click|pro|me|tk|ml|ga|cf|gq|be|ch|de|uk|us|eu))\b/gi;
const URL_RE = /\bhttps?:\/\/[^\s<>()"'\]]+/gi;
const WWW_RE = /\bwww\.[^\s<>()"'\]]+/gi;

/** Domaine d'une adresse (sans « www. »), en minuscules, ou null si l'adresse est illisible */
function hostOf(raw: string): string | null {
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** Domaines cités dans le texte (liens complets, « www. » et domaines nus) */
export function findLinkHosts(text: string): string[] {
  const hosts = new Set<string>();
  for (const re of [URL_RE, WWW_RE]) {
    for (const m of text.matchAll(re)) {
      const h = hostOf(m[0]);
      if (h) hosts.add(h);
    }
  }
  // Domaines nus, une fois les liens déjà comptés retirés du texte
  const rest = text.replace(URL_RE, " ").replace(WWW_RE, " ");
  for (const m of rest.matchAll(BARE_DOMAIN)) {
    const h = hostOf(m[1]);
    if (h) hosts.add(h);
  }
  return [...hosts];
}

export function isAllowedHost(host: string): boolean {
  return LINK_ALLOWLIST.some((d) => host === d || host.endsWith(`.${d}`));
}

export type ContentCheck = {
  /** Mot interdit trouvé : le message est refusé (l'auteur peut le reformuler) */
  bannedWord: string | null;
  /** Domaines hors liste blanche : le message part en modération */
  unknownHosts: string[];
};

export function checkContent(parts: readonly string[], extraWords: readonly string[] = []): ContentCheck {
  const text = parts.join("\n");
  return {
    bannedWord: findBannedWord(text, extraWords),
    unknownHosts: findLinkHosts(text).filter((h) => !isAllowedHost(h)),
  };
}

export type ModerationDecision = { status: "published" | "pending"; reason: string | null };

/**
 * Publication directe seulement si l'auteur est reconnu (un message déjà approuvé) et qu'aucun lien inconnu n'est cité.
 * Un message refusé (mot interdit) n'arrive jamais jusqu'ici.
 */
export function decide(check: ContentCheck, authorTrusted: boolean): ModerationDecision {
  if (check.unknownHosts.length > 0) return { status: "pending", reason: `Lien(s) : ${check.unknownHosts.join(", ")}` };
  if (!authorTrusted) return { status: "pending", reason: "Premier message de cet auteur" };
  return { status: "published", reason: null };
}

/** Partie d'adresse lisible pour une discussion : « 42-probleme-de-cache-prestashop » */
export function slugify(title: string): string {
  // Sans la conversion l33t de normalize() : « Erreur 500 » doit rester « erreur-500 »
  return (
    title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(" ")
      .filter(Boolean)
      .slice(0, 10)
      .join("-")
      .slice(0, 80)
      .replace(/-+$/, "") || "discussion"
  );
}
