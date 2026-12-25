// Données des outils personnels, dans la base D1 et jamais sur GitHub : le dépôt est public.
// À n'appeler qu'après isAdmin().
import { db } from "@/lib/requests-db";
import { LECTEURS, estOutil, type IdOutil, type ToutesDonnees } from "./outils";

export type Info = { version: number; date: string };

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

/** Toutes les données enregistrées, contrôlées. Un outil illisible est signalé plutôt que remplacé par du vide. */
export async function lireOutils(): Promise<{ donnees: Partial<ToutesDonnees>; infos: Partial<Record<IdOutil, Info>>; illisibles: IdOutil[] }> {
  const { results } = await (await base()).prepare(`SELECT id, donnees, version, date FROM outils_perso`).all<{ id: string; donnees: string; version: number; date: string }>();
  const donnees: Partial<Record<IdOutil, unknown>> = {};
  const infos: Partial<Record<IdOutil, Info>> = {};
  const illisibles: IdOutil[] = [];
  for (const { id, donnees: texte, version, date } of results) {
    if (!estOutil(id)) continue;
    infos[id] = { version, date };
    const lues = LECTEURS[id](JSON.parse(texte));
    if (lues) donnees[id] = lues;
    else illisibles.push(id);
  }
  return { donnees: donnees as Partial<ToutesDonnees>, infos, illisibles };
}

/**
 * Enregistre si `version` est bien la dernière (0 : rien d'enregistré). Renvoie la nouvelle version,
 * ou null si un autre onglet ou appareil a enregistré entre-temps.
 */
export async function garderOutil(id: IdOutil, donnees: object, version: number, date = new Date().toISOString()): Promise<number | null> {
  const d1 = await base();
  const texte = JSON.stringify(donnees);
  const { meta } = version
    ? await d1.prepare(`UPDATE outils_perso SET donnees = ?2, version = version + 1, date = ?3 WHERE id = ?1 AND version = ?4`).bind(id, texte, date, version).run()
    : await d1.prepare(`INSERT OR IGNORE INTO outils_perso (id, donnees, version, date) VALUES (?1, ?2, 1, ?3)`).bind(id, texte, date).run();
  return meta.changes === 1 ? version + 1 : null;
}

export async function effacerOutil(id: IdOutil): Promise<void> {
  await (await base()).prepare(`DELETE FROM outils_perso WHERE id = ?1`).bind(id).run();
}
