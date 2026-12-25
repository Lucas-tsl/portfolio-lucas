// Brouillons d'articles, dans la base D1 et non sur GitHub : le dépôt est public, un brouillon doit rester privé.
import { db } from "@/lib/requests-db";
import type { Valeurs } from "./champs";
import type { PhotoEnvoyee } from "./github";

export type Brouillon = { valeurs: Valeurs; photos: PhotoEnvoyee[]; date: string; /** Version de l'article en ligne au moment du brouillon */ base: string | null };

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS brouillons (slug TEXT PRIMARY KEY, titre TEXT NOT NULL, valeurs TEXT NOT NULL, base TEXT, date TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS brouillon_photos (slug TEXT NOT NULL, nom TEXT NOT NULL, donnees TEXT NOT NULL, PRIMARY KEY (slug, nom))`,
];
let pret: Promise<unknown> | null = null;
async function base(): Promise<D1Database> {
  const d1 = await db();
  pret ??= d1.batch(SCHEMA.map((s) => d1.prepare(s))).catch((error) => {
    pret = null;
    throw error;
  });
  await pret;
  return d1;
}

export async function enregistrerBrouillon(slug: string, valeurs: Valeurs, photos: PhotoEnvoyee[], version: string | null, date = new Date().toISOString()): Promise<void> {
  const d1 = await base();
  await d1.batch([
    d1.prepare(`INSERT OR REPLACE INTO brouillons (slug, titre, valeurs, base, date) VALUES (?1, ?2, ?3, ?4, ?5)`)
      .bind(slug, String(valeurs.title ?? "").trim() || slug, JSON.stringify(valeurs), version, date),
    d1.prepare(`DELETE FROM brouillon_photos WHERE slug = ?1`).bind(slug),
    ...photos.map((p) => d1.prepare(`INSERT OR REPLACE INTO brouillon_photos (slug, nom, donnees) VALUES (?1, ?2, ?3)`).bind(slug, p.nom, p.donnees)),
  ]);
}

export async function lireBrouillon(slug: string): Promise<Brouillon | null> {
  const d1 = await base();
  const b = await d1.prepare(`SELECT valeurs, base, date FROM brouillons WHERE slug = ?1`).bind(slug).first<{ valeurs: string; base: string | null; date: string }>();
  if (!b) return null;
  const { results } = await d1.prepare(`SELECT nom, donnees FROM brouillon_photos WHERE slug = ?1`).bind(slug).all<PhotoEnvoyee>();
  return { valeurs: JSON.parse(b.valeurs) as Valeurs, photos: results, date: b.date, base: b.base };
}

export async function listerBrouillons(): Promise<{ slug: string; titre: string; date: string }[]> {
  return (await (await base()).prepare(`SELECT slug, titre, date FROM brouillons ORDER BY date DESC`).all<{ slug: string; titre: string; date: string }>()).results;
}

export async function oublierBrouillon(slug: string): Promise<void> {
  const d1 = await base();
  await d1.batch([`DELETE FROM brouillons WHERE slug = ?1`, `DELETE FROM brouillon_photos WHERE slug = ?1`].map((s) => d1.prepare(s).bind(slug)));
}
