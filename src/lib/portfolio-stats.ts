// Statistiques anonymes des pages du portfolio (hors /ville, qui a ses propres compteurs dans ville-stats.ts).
// Uniquement des totaux par jour : ni adresse IP, ni identifiant, ni cookie. Les totaux ne sont pas croisés entre eux :
// on sait combien de visites viennent de LinkedIn et combien se font sur téléphone, jamais « qui a fait quoi ».
// Base Cloudflare D1 partagée (binding `DB`), table créée au premier usage.

import { pageTraduite } from "@/i18n/langues";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { MARQUES_NOVI, pageMarque } from "@/data/marques-novi";
import { projects } from "@/data/projets-data";
import { saitoPlugins } from "@/data/saito-data";

export type StatKind = "page" | "visite" | "source" | "appareil" | "pays" | "clic";
export type StatRow = { day: string; kind: string; item: string; count: number };
export type Mesure = { kind: StatKind; item: string };

const PAGES_CONNUES = new Set([
  "/",
  "/about",
  "/accessibilite",
  "/blog",
  "/blog/forum",
  "/blog/forum/charte",
  "/blog/forum/nouvelle",
  "/cv",
  "/fiche-produit-dotations",
  "/formations",
  "/master",
  "/master/these",
  "/master/these/gestion",
  "/mentions-legales",
  "/outils",
  "/outils/simulateur-logement",
  "/outils/toeic",
  "/politique-confidentialite",
  "/projects",
  "/projects/ville-groupe-novi/boutiques",
  "/saito",
  "/saito/veille",
  ...projects.map((p) => `/projects/${p.id}`),
  ...saitoPlugins.map((p) => `/saito/${p.slug}`),
  ...MARQUES_NOVI.map(pageMarque),
]);

/** Adresse à compter, ou null si la page n'existe pas (erreur 404, admin, adresse inventée) */
export function normaliserPage(chemin: unknown): string | null {
  if (typeof chemin !== "string" || chemin.length > 160) return null;
  const page = chemin.replace(/\/+$/, "") || "/";
  if (PAGES_CONNUES.has(page) || PAGES_CONNUES.has(pageTraduite(page)?.page ?? "")) return page;
  // Discussions du forum : regroupées, leur adresse contient un titre écrit par un visiteur
  if (/^\/blog\/forum\/\d+[a-z0-9-]*$/.test(page)) return "/blog/forum/discussion";
  if (/^\/blog\/[a-z0-9-]{3,120}$/.test(page)) return page;
  return null;
}

const HOTE = /^(?=.{3,80}$)[a-z0-9-]+(\.[a-z0-9-]+)+$/;

const SOURCES: [RegExp, string][] = [
  [/(^|\.)google\.(com|[a-z]{2}|com?\.[a-z]{2})$/, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)ecosia\.org$/, "Ecosia"],
  [/(^|\.)qwant\.com$/, "Qwant"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$|^com\.linkedin\.android$/, "LinkedIn"],
  [/(^|\.)github\.com$/, "GitHub"],
  [/(^|\.)wordpress\.org$/, "WordPress.org"],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, "ChatGPT"],
  [/(^|\.)claude\.ai$/, "Claude"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "X"],
  [/(^|\.)facebook\.com$/, "Facebook"],
  [/(^|\.)instagram\.com$/, "Instagram"],
];

/** Nom du site d'origine : jamais l'adresse complète, seulement le site */
export function nomSource(hote: unknown): string {
  if (typeof hote !== "string" || !hote) return "Accès direct";
  const h = hote.toLowerCase();
  if (!HOTE.test(h)) return "Accès direct";
  return SOURCES.find(([motif]) => motif.test(h))?.[1] ?? h.replace(/^www\./, "");
}

/** Catégorie large, déduite de l'en-tête envoyé par tout navigateur ; l'en-tête lui-même n'est jamais enregistré */
export function appareil(userAgent: string): "Téléphone" | "Tablette" | "Ordinateur" {
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(userAgent)) return "Tablette";
  return /Mobi|iPhone|Android/i.test(userAgent) ? "Téléphone" : "Ordinateur";
}

export const estRobot = (userAgent: string) =>
  !userAgent || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|curl|wget|python|axios/i.test(userAgent);

/** Transforme un envoi du navigateur en compteurs à incrémenter ; tout ce qui ne correspond pas est ignoré */
export function lireMesure(corps: unknown, contexte: { userAgent: string; pays: string | null }): Mesure[] {
  if (!corps || typeof corps !== "object" || estRobot(contexte.userAgent)) return [];
  const { page, visite, source, clic } = corps as Record<string, unknown>;

  if (clic !== undefined) {
    if (typeof clic !== "string") return [];
    if (clic === "E-mail" || clic === "CV en PDF") return [{ kind: "clic", item: clic }];
    return HOTE.test(clic) ? [{ kind: "clic", item: clic.replace(/^www\./, "") }] : [];
  }

  const adresse = normaliserPage(page);
  if (!adresse) return [];
  const mesures: Mesure[] = [{ kind: "page", item: adresse }];
  if (visite === true) {
    mesures.push(
      { kind: "visite", item: "" },
      { kind: "source", item: nomSource(source) },
      { kind: "appareil", item: appareil(contexte.userAgent) }
    );
    // XX : pays inconnu
    if (contexte.pays && /^([A-Z]{2}|T1)$/.test(contexte.pays) && contexte.pays !== "XX") mesures.push({ kind: "pays", item: contexte.pays });
  }
  return mesures;
}

/* ---------- Base ---------- */

const SCHEMA = `CREATE TABLE IF NOT EXISTS portfolio_stats (
  day   TEXT NOT NULL,
  kind  TEXT NOT NULL,
  item  TEXT NOT NULL DEFAULT '',
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind, item)
)`;

let schemaReady: Promise<void> | null = null;

async function db(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  const database = env.DB;
  schemaReady ??= database
    .prepare(SCHEMA)
    .run()
    .then(() => undefined)
    .catch((error) => {
      schemaReady = null; // nouvel essai à la prochaine requête
      throw error;
    });
  await schemaReady;
  return database;
}

const JOUR_MS = 86_400_000;
const jour = (date: Date) => date.toISOString().slice(0, 10);

export async function enregistrer(mesures: Mesure[]): Promise<void> {
  if (!mesures.length) return;
  const database = await db();
  const day = jour(new Date());
  await database.batch(
    mesures.map((m) =>
      database
        .prepare(
          `INSERT INTO portfolio_stats (day, kind, item, count) VALUES (?1, ?2, ?3, 1)
           ON CONFLICT (day, kind, item) DO UPDATE SET count = count + 1`
        )
        .bind(day, m.kind, m.item)
    )
  );
}

/* ---------- Rapport pour /admin et /admin/statistiques ---------- */

export const PERIODES = [7, 30, 90, 365] as const;

export type Total = { item: string; count: number };
export type PortfolioReport = {
  jours: number;
  /** Premier jour mesuré, null tant que rien n'est compté */
  debut: string | null;
  visites: number;
  pagesVues: number;
  /** Mêmes totaux sur la période juste avant ; null si la mesure n'existait pas encore sur toute cette période */
  avant: { visites: number; pagesVues: number } | null;
  /** Un point par jour, du plus ancien au plus récent, jours sans visite compris */
  parJour: { day: string; visites: number; pagesVues: number }[];
  pages: Total[];
  sources: Total[];
  appareils: Total[];
  pays: Total[];
  clics: Total[];
};

/** Agrège les lignes de la période et de la précédente ; fonction pure, testée. */
export function construireRapport(lignes: StatRow[], jours: number, debut: string | null, aujourdhui = new Date()): PortfolioReport {
  const fin = Date.UTC(aujourdhui.getUTCFullYear(), aujourdhui.getUTCMonth(), aujourdhui.getUTCDate());
  const parJour = Array.from({ length: jours }, (_, i) => ({
    day: jour(new Date(fin - (jours - 1 - i) * JOUR_MS)),
    visites: 0,
    pagesVues: 0,
  }));
  const index = new Map(parJour.map((d) => [d.day, d]));
  const premierAvant = jour(new Date(fin - (2 * jours - 1) * JOUR_MS));
  const avant = { visites: 0, pagesVues: 0 };
  const totaux: Record<"page" | "source" | "appareil" | "pays" | "clic", Map<string, number>> = {
    page: new Map(),
    source: new Map(),
    appareil: new Map(),
    pays: new Map(),
    clic: new Map(),
  };

  for (const ligne of lignes) {
    const count = Number(ligne.count) || 0;
    const d = index.get(ligne.day);
    if (!d) {
      if (ligne.day >= premierAvant && ligne.day < parJour[0].day) {
        if (ligne.kind === "visite") avant.visites += count;
        else if (ligne.kind === "page") avant.pagesVues += count;
      }
      continue;
    }
    if (ligne.kind === "visite") d.visites += count;
    else if (Object.hasOwn(totaux, ligne.kind)) {
      if (ligne.kind === "page") d.pagesVues += count;
      const total = totaux[ligne.kind as keyof typeof totaux];
      total.set(ligne.item, (total.get(ligne.item) ?? 0) + count);
    }
  }

  const classer = (total: Map<string, number>, max: number): Total[] =>
    [...total]
      .map(([item, count]) => ({ item, count }))
      .sort((a, b) => b.count - a.count || a.item.localeCompare(b.item, "fr"))
      .slice(0, max);

  return {
    jours,
    debut,
    visites: parJour.reduce((n, d) => n + d.visites, 0),
    pagesVues: parJour.reduce((n, d) => n + d.pagesVues, 0),
    avant: debut && debut <= premierAvant ? avant : null,
    parJour,
    pages: classer(totaux.page, 20),
    sources: classer(totaux.source, 10),
    appareils: classer(totaux.appareil, 3),
    pays: classer(totaux.pays, 10),
    clics: classer(totaux.clic, 10),
  };
}

export async function rapport(jours: number, aujourdhui = new Date()): Promise<PortfolioReport> {
  const database = await db();
  const depuis = jour(new Date(aujourdhui.getTime() - (2 * jours - 1) * JOUR_MS));
  const [lignes, premier] = await database.batch<StatRow>([
    database.prepare(`SELECT day, kind, item, count FROM portfolio_stats WHERE day >= ?1`).bind(depuis),
    database.prepare(`SELECT MIN(day) AS day FROM portfolio_stats`),
  ]);
  return construireRapport(lignes.results, jours, premier.results[0]?.day ?? null, aujourdhui);
}
