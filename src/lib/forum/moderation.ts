// Filtres automatiques du forum : liste noire de mots et liens. Fonctions pures (testées dans moderation.test.ts).

import { BASE_BANNED_WORDS, LINK_ALLOWLIST } from "./config";

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i", "€": "e" };

/** Lettres cyrilliques qui ressemblent à des lettres latines, remplacées seulement dans un mot qui mélange les deux */
const LOOKALIKES: Record<string, string> = { а: "a", е: "e", о: "o", р: "p", с: "c", у: "y", х: "x", і: "i" };

/** Minuscules, sans accents ni caractères invisibles, ligatures et lettres imitées ramenées à l'alphabet latin */
function toLatin(text: string): string {
  return text
    .replace(/\p{Cf}/gu, "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/\p{L}+/gu, (w) => (/[a-z]/.test(w) ? w.replace(/[аеорсухі]/g, (c) => LOOKALIKES[c]) : w));
}

/**
 * Chiffres et symboles « l33t » remplacés, ponctuation transformée en espaces.
 * « ! » n'est une lettre que devant une autre (« v!agra », pas « connard! ») et « @ » qu'à l'intérieur d'un mot
 * (« s@lope », pas « @pseudo »).
 */
export function normalize(text: string): string {
  return toLatin(text)
    .replace(/!(?![a-z0-9])|(?<![a-z0-9])@/g, " ")
    .replace(/[013457@$!€]/g, (c) => LEET[c] ?? c)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** « v i a g r a » ou « v.i.a.g.r.a » : les suites d'au moins 3 lettres isolées sont recollées */
function joinSpacedLetters(normalized: string): string {
  return normalized.replace(/\b(?:[a-z0-9] ){2,}[a-z0-9]\b/g, (m) => m.replace(/ /g, ""));
}

/**
 * Motif d'un mot interdit (mot entier). À partir de 4 lettres, accepte aussi le pluriel et les lettres répétées :
 * « viaaagra » est reconnu. Une lettre double reste exigée double : « Niger » et « cône » ne sont pas des injures.
 */
function wordPattern(word: string): RegExp | null {
  const w = normalize(word);
  if (!w) return null;
  if (w.replace(/ /g, "").length < 4) return new RegExp(`\\b${w}\\b`);
  return new RegExp(`\\b${w.replace(/[a-z]/g, "$&+")}s*\\b`);
}

const BASE_PATTERNS = BASE_BANNED_WORDS.map((word) => ({ word, pattern: wordPattern(word) }));

/** « p*te », « conn**d » : mots dont des lettres sont cachées par des astérisques (une par lettre) */
function findMaskedWord(text: string, words: readonly string[]): string | null {
  for (const [masked] of toLatin(text).matchAll(/(?<![a-z0-9*])[a-z]+(?:\*+[a-z]+)+(?![a-z0-9*])/g)) {
    if (masked.replace(/\*/g, "").length < 3) continue;
    const pattern = new RegExp(`^${masked.replace(/\*/g, "[a-z]")}$`);
    const word = words.find((w) => pattern.test(normalize(w)) || pattern.test(`${normalize(w)}s`));
    if (word) return word;
  }
  return null;
}

/**
 * Premier mot interdit trouvé dans le texte (mot entier, après normalisation), ou null.
 * `extraWords` : mots ajoutés par Lucas dans /admin/forum.
 */
export function findBannedWord(text: string, extraWords: readonly string[] = []): string | null {
  const base = normalize(text);
  const versions = [base, joinSpacedLetters(base)];
  const patterns = [...BASE_PATTERNS, ...extraWords.map((word) => ({ word, pattern: wordPattern(word) }))];
  const found = patterns.find(({ pattern }) => pattern && versions.some((v) => pattern.test(v)));
  return found?.word ?? findMaskedWord(text, [...BASE_BANNED_WORDS, ...extraWords]);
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
