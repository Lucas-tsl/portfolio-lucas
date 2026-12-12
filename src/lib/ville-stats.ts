// Statistiques anonymes du mini-jeu « La ville du Groupe Novi » (public/ville).
// Uniquement des compteurs par jour : ni adresse IP, ni identifiant, ni pseudo.
// Base Cloudflare D1 partagée (binding `DB`), table créée au premier usage.

import { getCloudflareContext } from "@opennextjs/cloudflare";

export const VILLE_BRANDS = [
  "Les Senteurs Gourmandes",
  "Physiomins",
  "Jozz Beauty",
  "Pur Eden",
] as const;

const KINDS = ["session", "shop", "product", "panel", "buy", "link"] as const;
type Kind = (typeof KINDS)[number];

export type VilleEvent = { kind: Kind; brand: string; item: string; ms: number };

/** Jours conservés en base ; l'affichage porte sur les 30 derniers. */
const RETENTION_DAYS = 90;
const WINDOW_DAYS = 30;
const MAX_EVENTS = 50;
const MAX_MS = 10 * 60 * 1000; // une inspection de plus de 10 min est ramenée à 10 min
// Noms de produits et de panneaux : lettres, chiffres et ponctuation simple, 64 caractères au plus
const ITEM_RE = /^[\p{L}\p{N} '’&.,·+\-()%]{1,64}$/u;

/** Valide et nettoie les événements envoyés par le jeu ; ignore tout ce qui ne correspond pas. */
export function parseEvents(body: unknown): VilleEvent[] {
  if (!body || typeof body !== "object") return [];
  const raw = (body as { events?: unknown }).events;
  if (!Array.isArray(raw)) return [];
  const out: VilleEvent[] = [];
  for (const e of raw.slice(0, MAX_EVENTS)) {
    if (!e || typeof e !== "object") continue;
    const { kind, brand = "", item = "", ms = 0 } = e as Record<string, unknown>;
    if (typeof kind !== "string" || !(KINDS as readonly string[]).includes(kind)) continue;
    if (typeof brand !== "string" || (brand !== "" && !(VILLE_BRANDS as readonly string[]).includes(brand))) continue;
    if (typeof item !== "string" || (item !== "" && !ITEM_RE.test(item))) continue;
    if (kind === "shop" && (!brand || item)) continue;
    if ((kind === "product" || kind === "buy" || kind === "link") && (!brand || !item)) continue;
    if (kind === "session" && (brand || item)) continue;
    if (kind === "panel" && !item) continue;
    const time = typeof ms === "number" && Number.isFinite(ms) ? Math.min(Math.max(Math.round(ms), 0), MAX_MS) : 0;
    out.push({ kind: kind as Kind, brand, item, ms: kind === "product" ? time : 0 });
  }
  return out;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS ville_stats (
    day   TEXT NOT NULL,
    kind  TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT '',
    item  TEXT NOT NULL DEFAULT '',
    count INTEGER NOT NULL DEFAULT 0,
    ms    INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (day, kind, brand, item)
  )`,
];

let schemaReady: Promise<void> | null = null;

async function db(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  const database = env.DB;
  if (!schemaReady) {
    schemaReady = database
      .batch(SCHEMA.map((sql) => database.prepare(sql)))
      .then(() => undefined)
      .catch((error) => {
        schemaReady = null;
        throw error;
      });
  }
  await schemaReady;
  return database;
}

const dayOf = (date: Date) => date.toISOString().slice(0, 10);
const daysAgo = (n: number) => dayOf(new Date(Date.now() - n * 86_400_000));

export async function recordEvents(events: VilleEvent[]): Promise<void> {
  if (!events.length) return;
  // Regroupe les événements identiques avant d'écrire
  const merged = new Map<string, VilleEvent & { count: number }>();
  for (const e of events) {
    const key = `${e.kind}\u0000${e.brand}\u0000${e.item}`;
    const m = merged.get(key);
    if (m) {
      m.count++;
      m.ms += e.ms;
    } else merged.set(key, { ...e, count: 1 });
  }
  const database = await db();
  const day = dayOf(new Date());
  const statements = [...merged.values()].map((e) =>
    database
      .prepare(
        `INSERT INTO ville_stats (day, kind, brand, item, count, ms) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT (day, kind, brand, item) DO UPDATE SET count = count + excluded.count, ms = ms + excluded.ms`
      )
      .bind(day, e.kind, e.brand, e.item, e.count, e.ms)
  );
  // Purge des jours trop anciens, de temps en temps
  if (Math.random() < 0.02) {
    statements.push(database.prepare(`DELETE FROM ville_stats WHERE day < ?1`).bind(daysAgo(RETENTION_DAYS)));
  }
  await database.batch(statements);
}

export type VilleSummary = {
  sessions: number;
  inspectMs: number;
  products: { brand: string; item: string; count: number }[];
  shops: { brand: string; count: number }[];
  /** Clics « Acheter » par produit */
  buys: { brand: string; item: string; count: number }[];
  /** Clics vers la boutique (Acheter + fiche complète) par marque */
  clicks: { brand: string; count: number }[];
};

export async function summary(): Promise<VilleSummary> {
  const database = await db();
  const since = daysAgo(WINDOW_DAYS - 1);
  const [totals, products, shops, buys, clicks] = await database.batch([
    database
      .prepare(
        `SELECT COALESCE(SUM(CASE WHEN kind = 'session' THEN count END), 0) AS sessions,
                COALESCE(SUM(CASE WHEN kind = 'product' THEN ms END), 0) AS inspectMs
         FROM ville_stats WHERE day >= ?1`
      )
      .bind(since),
    database
      .prepare(
        `SELECT brand, item, SUM(count) AS count FROM ville_stats
         WHERE day >= ?1 AND kind = 'product' GROUP BY brand, item ORDER BY count DESC LIMIT 10`
      )
      .bind(since),
    database
      .prepare(
        `SELECT brand, SUM(count) AS count FROM ville_stats
         WHERE day >= ?1 AND kind = 'shop' GROUP BY brand ORDER BY count DESC`
      )
      .bind(since),
    database
      .prepare(
        `SELECT brand, item, SUM(count) AS count FROM ville_stats
         WHERE day >= ?1 AND kind = 'buy' GROUP BY brand, item ORDER BY count DESC LIMIT 10`
      )
      .bind(since),
    database
      .prepare(
        `SELECT brand, SUM(count) AS count FROM ville_stats
         WHERE day >= ?1 AND kind IN ('buy', 'link') GROUP BY brand ORDER BY count DESC`
      )
      .bind(since),
  ]);
  const t = (totals.results[0] ?? {}) as { sessions?: number; inspectMs?: number };
  return {
    sessions: Number(t.sessions ?? 0),
    inspectMs: Number(t.inspectMs ?? 0),
    products: products.results as VilleSummary["products"],
    shops: shops.results as VilleSummary["shops"],
    buys: buys.results as VilleSummary["buys"],
    clicks: clicks.results as VilleSummary["clicks"],
  };
}
