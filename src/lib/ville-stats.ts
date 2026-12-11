// Statistiques anonymes du jeu « La ville du Groupe Novi » (public/boutiques/).
// Base Cloudflare D1 (binding `DB`, voir wrangler.jsonc), table créée automatiquement au premier usage.
// Aucune donnée personnelle : seulement des compteurs agrégés par jour (date ISO AAAA-MM-JJ, UTC),
// sans adresse IP, identifiant ni cookie.

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { z } from "zod";

export const VILLE_BRANDS = ["Les Senteurs Gourmandes", "Physiomins", "Jozz Beauty", "Pur Eden"] as const;
export const VILLE_PANELS = ["specs", "notes", "conseils", "composition", "recyclage", "acheter", "quiz", "ouvrir", "tester"] as const;

const MAX_MS = 10 * 60 * 1000; // une inspection de plus de 10 min est plafonnée
const label = z.string().max(80).regex(/^[\p{L}\p{N} '’\-&.]*$/u);

const eventSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("session"), brand: z.literal(""), item: z.literal("").optional(), ms: z.number().optional() }),
  z.object({ kind: z.literal("shop"), brand: z.enum(VILLE_BRANDS), item: z.literal("").optional(), ms: z.number().optional() }),
  z.object({ kind: z.literal("product"), brand: z.enum(VILLE_BRANDS), item: label.min(1), ms: z.number().min(0).optional() }),
  z.object({ kind: z.literal("panel"), brand: z.enum(VILLE_BRANDS), item: z.enum(VILLE_PANELS), ms: z.number().optional() }),
]);

export const batchSchema = z.object({ events: z.array(eventSchema).min(1).max(50) });

export type VilleCounter = { kind: string; brand: string; item: string; count: number; ms: number };

/** Regroupe les événements d'un lot en compteurs (un seul accès base par compteur). */
export function aggregate(events: z.infer<typeof batchSchema>["events"]): VilleCounter[] {
  const map = new Map<string, VilleCounter>();
  for (const e of events) {
    const item = e.item ?? "";
    const key = `${e.kind}|${e.brand}|${item}`;
    const c = map.get(key) ?? { kind: e.kind, brand: e.brand, item, count: 0, ms: 0 };
    c.count += 1;
    if (e.kind === "product") c.ms += Math.min(Math.max(Math.round(e.ms ?? 0), 0), MAX_MS);
    map.set(key, c);
  }
  return [...map.values()];
}

const SCHEMA = `CREATE TABLE IF NOT EXISTS ville_stats (
  day   TEXT NOT NULL,
  kind  TEXT NOT NULL CHECK (kind IN ('session', 'shop', 'product', 'panel')),
  brand TEXT NOT NULL,
  item  TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  ms    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind, brand, item)
)`;

let schemaReady: Promise<void> | null = null;

async function villeDb(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  const database = env.DB;
  if (!schemaReady) {
    schemaReady = database
      .prepare(SCHEMA)
      .run()
      .then(() => undefined)
      .catch((error) => {
        schemaReady = null;
        throw error;
      });
  }
  await schemaReady;
  return database;
}

export async function recordCounters(counters: VilleCounter[], day = new Date().toISOString().slice(0, 10)): Promise<void> {
  const database = await villeDb();
  const stmt = database.prepare(
    `INSERT INTO ville_stats (day, kind, brand, item, count, ms) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (day, kind, brand, item) DO UPDATE SET count = count + excluded.count, ms = ms + excluded.ms`,
  );
  await database.batch(counters.map((c) => stmt.bind(day, c.kind, c.brand, c.item, c.count, c.ms)));
}

export type VilleSummary = {
  days: number;
  sessions: number;
  inspectMs: number;
  products: { brand: string; item: string; count: number; ms: number }[];
  shops: { brand: string; count: number }[];
  panels: { item: string; count: number }[];
};

export async function readSummary(days = 30): Promise<VilleSummary> {
  const database = await villeDb();
  const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
  const [sessions, products, shops, panels] = await database.batch([
    database.prepare(`SELECT COALESCE(SUM(count), 0) AS count FROM ville_stats WHERE kind = 'session' AND day >= ?`).bind(since),
    database.prepare(`SELECT brand, item, SUM(count) AS count, SUM(ms) AS ms FROM ville_stats WHERE kind = 'product' AND day >= ? GROUP BY brand, item ORDER BY count DESC LIMIT 20`).bind(since),
    database.prepare(`SELECT brand, SUM(count) AS count FROM ville_stats WHERE kind = 'shop' AND day >= ? GROUP BY brand ORDER BY count DESC`).bind(since),
    database.prepare(`SELECT item, SUM(count) AS count FROM ville_stats WHERE kind = 'panel' AND day >= ? GROUP BY item ORDER BY count DESC`).bind(since),
  ]);
  const productRows = (products.results ?? []) as VilleSummary["products"];
  return {
    days,
    sessions: Number((sessions.results?.[0] as { count?: number } | undefined)?.count ?? 0),
    inspectMs: productRows.reduce((t, r) => t + Number(r.ms ?? 0), 0),
    products: productRows,
    shops: (shops.results ?? []) as VilleSummary["shops"],
    panels: (panels.results ?? []) as VilleSummary["panels"],
  };
}

export type VilleDay = { day: string; sessions: number; products: number };

/** Visites et produits pris en main, jour par jour (jours sans activité inclus, à 0). */
export async function readDaily(days = 30): Promise<VilleDay[]> {
  const database = await villeDb();
  const start = Date.now() - (days - 1) * 86_400_000;
  const since = new Date(start).toISOString().slice(0, 10);
  const { results } = await database
    .prepare(
      `SELECT day,
              SUM(CASE WHEN kind = 'session' THEN count ELSE 0 END) AS sessions,
              SUM(CASE WHEN kind = 'product' THEN count ELSE 0 END) AS products
       FROM ville_stats WHERE day >= ? GROUP BY day`,
    )
    .bind(since)
    .all<{ day: string; sessions: number; products: number }>();
  const byDay = new Map((results ?? []).map((r) => [r.day, r]));
  return Array.from({ length: days }, (_, i) => {
    const day = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    const r = byDay.get(day);
    return { day, sessions: Number(r?.sessions ?? 0), products: Number(r?.products ?? 0) };
  });
}
