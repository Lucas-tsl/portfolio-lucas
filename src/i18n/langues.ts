// Langues du site. Le français reste à la racine ; les autres versions sont sous /en, /ja et /es.
// Les textes français sont la source : content/traductions/<langue>.json associe chaque phrase française à sa traduction.
import { BASE_URL } from "@/lib/site";

export const LANGUES = ["fr", "en", "ja", "es"] as const;
export type Langue = (typeof LANGUES)[number];
export type LangueTraduite = Exclude<Langue, "fr">;
export const LANGUES_TRADUITES: LangueTraduite[] = ["en", "ja", "es"];

export const NOMS_LANGUES: Record<Langue, string> = { fr: "Français", en: "English", ja: "日本語", es: "Español" };
export const LOCALES: Record<Langue, string> = { fr: "fr-FR", en: "en-GB", ja: "ja-JP", es: "es-ES" };

/** Pages qui existent dans toutes les langues ; les autres restent en français */
const PAGES_TRADUITES = ["/", "/about", "/cv", "/projects"];
const estTraduite = (chemin: string) => PAGES_TRADUITES.includes(chemin) || /^\/projects\/[a-z0-9-]+$/.test(chemin);

const separer = (adresse: string) => {
  const [, chemin, suite] = /^([^?#]*)(.*)$/.exec(adresse)!;
  const [, langue, reste] = /^\/(en|ja|es)(\/.*)?$/.exec(chemin) ?? [];
  const page = (langue ? reste ?? "/" : chemin).replace(/(.)\/$/, "$1") || "/";
  return { langue: (langue ?? "fr") as Langue, page, suite };
};

/** Adresse française d'une page traduite et langue dans laquelle elle est affichée */
export function pageTraduite(chemin: string): { page: string; langue: LangueTraduite } | null {
  const { langue, page } = separer(chemin);
  return langue !== "fr" && estTraduite(page) ? { page, langue } : null;
}

/** Langue d'une page d'après son adresse */
export function langueDe(chemin: string | null): Langue {
  const { langue, page } = separer(chemin ?? "/");
  return estTraduite(page) ? langue : "fr";
}

/** Adresse d'une page du site dans une langue ; l'adresse française si cette page n'est pas traduite */
export function adresse(href: string, langue: Langue): string {
  if (!href.startsWith("/")) return href;
  const { page, suite } = separer(href);
  if (langue === "fr" || !estTraduite(page)) return `${page}${suite}`;
  return `/${langue}${page === "/" ? "" : page}${suite}`;
}
export const resteEnFrancais = (href: string, langue: Langue) => langue !== "fr" && href.startsWith("/") && !estTraduite(separer(href).page);

/** La même page dans une autre langue ; l'accueil de cette langue si la page n'est pas traduite */
export function memePage(chemin: string, langue: Langue): string {
  const { page } = separer(chemin);
  return adresse(estTraduite(page) ? page : "/", langue);
}

/** `alternates` des métadonnées : adresse de référence et équivalents dans les autres langues (hreflang) */
export function alternatives(page: string, langue: Langue) {
  const url = (l: Langue) => `${BASE_URL}${adresse(page, l).replace(/^\/$/, "")}`;
  return { canonical: url(langue), languages: { ...Object.fromEntries(LANGUES.map((l) => [l, url(l)])), "x-default": url("fr") } };
}

/** Image d'aperçu des pages traduites ; celles en français ont leur propre fichier opengraph-image */
export const apercu = (langue: Langue) =>
  langue === "fr" ? {} : { images: [{ url: `${BASE_URL}/images/partage/accueil-${langue}.jpg`, width: 1200, height: 630, alt: "Lucas Troteseil" }] };

export type Dictionnaire = Record<string, string>;
export type Traduire = <T>(valeur: T, valeurs?: Record<string, string | number>) => T;

/** Champs qui servent au code (identifiants, filtres, logos) : jamais traduits dans un objet, mais à l'affichage */
const CHAMPS_TECHNIQUES = new Set(["id", "slug", "category", "status", "context", "icone", "src", "href", "tags", "items", "skills", "technologies", "stack"]);

const remplacer = (texte: string, valeurs?: Record<string, string | number>) =>
  valeurs ? texte.replace(/\{(\w+)\}/g, (tout, nom: string) => (nom in valeurs ? String(valeurs[nom]) : tout)) : texte;

/** Traduit un texte, ou tous les textes d'un objet. Une phrase sans traduction s'affiche en français. */
export function traducteur(dictionnaire?: Dictionnaire): Traduire {
  const faits = new WeakMap<object, unknown>();
  const lire = (v: unknown): unknown => {
    if (typeof v === "string") return dictionnaire![v] ?? v;
    if (typeof v !== "object" || v === null) return v;
    const fait = faits.get(v);
    if (fait) return fait;
    const copie = Array.isArray(v) ? v.map(lire) : Object.fromEntries(Object.entries(v).map(([cle, x]) => [cle, CHAMPS_TECHNIQUES.has(cle) ? x : lire(x)]));
    faits.set(v, copie);
    return copie;
  };
  return <T,>(valeur: T, valeurs?: Record<string, string | number>) => {
    const traduit = dictionnaire ? lire(valeur) : valeur;
    return (typeof traduit === "string" ? remplacer(traduit, valeurs) : traduit) as T;
  };
}
