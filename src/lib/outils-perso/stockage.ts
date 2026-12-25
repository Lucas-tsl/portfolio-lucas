// Données des outils personnels, dans la base D1 et jamais sur GitHub : le dépôt est public.
// À n'appeler qu'après isAdmin().
import { db } from "@/lib/requests-db";

export type Enregistre = { donnees: unknown; version: number; date: string };

let pret: Promise<unknown> | null = null;
async function base(): Promise<D1Database> {
  const d1 = await db();
  pret ??= d1
    .prepare(`CREATE TABLE IF NOT EXISTS outils_perso (id TEXT PRIMARY KEY, donnees TEXT NOT NULL, version INTEGER NOT NULL, date TEXT NOT NULL)`)
    .run()
    .catch((error) => {
      pret = null;
      throw error;
    });
  await pret;
  return d1;
}

export async function lireOutil(id: string): Promise<Enregistre | null> {
  const ligne = await (await base()).prepare(`SELECT donnees, version, date FROM outils_perso WHERE id = ?1`).bind(id).first<{ donnees: string; version: number; date: string }>();
  return ligne && { ...ligne, donnees: JSON.parse(ligne.donnees) as unknown };
}

export async function datesOutils(): Promise<Record<string, string>> {
  const { results } = await (await base()).prepare(`SELECT id, date FROM outils_perso`).all<{ id: string; date: string }>();
  return Object.fromEntries(results.map((r) => [r.id, r.date]));
}

/**
 * Enregistre si `version` est bien la dernière (0 : rien d'enregistré). Renvoie la nouvelle version,
 * ou null si un autre onglet ou appareil a enregistré entre-temps.
 */
export async function garderOutil(id: string, donnees: object, version: number, date = new Date().toISOString()): Promise<number | null> {
  const d1 = await base();
  const texte = JSON.stringify(donnees);
  const { meta } = version
    ? await d1.prepare(`UPDATE outils_perso SET donnees = ?2, version = version + 1, date = ?3 WHERE id = ?1 AND version = ?4`).bind(id, texte, date, version).run()
    : await d1.prepare(`INSERT OR IGNORE INTO outils_perso (id, donnees, version, date) VALUES (?1, ?2, 1, ?3)`).bind(id, texte, date).run();
  return meta.changes === 1 ? version + 1 : null;
}

export async function effacerOutil(id: string): Promise<void> {
  await (await base()).prepare(`DELETE FROM outils_perso WHERE id = ?1`).bind(id).run();
}
