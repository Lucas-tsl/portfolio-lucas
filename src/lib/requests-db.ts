// Suivi des demandes du formulaire de contact — base Cloudflare D1 (binding `DB`, voir wrangler.jsonc).
// Le schéma vit ici (pas de fichier .sql) : la table est créée automatiquement au premier usage.
// Dates : ISO 8601 UTC (ex. 2026-11-20T09:41:00.000Z).

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { purgerDemandes } from "./conservation";

export type RequestStatus = "nouveau" | "en_cours" | "repondu" | "clos";

export const REQUEST_STATUSES: { value: RequestStatus; label: string }[] = [
  { value: "nouveau", label: "Nouveau" },
  { value: "en_cours", label: "En cours" },
  { value: "repondu", label: "Répondu" },
  { value: "clos", label: "Clos" },
];

export function isRequestStatus(value: unknown): value is RequestStatus {
  return REQUEST_STATUSES.some((s) => s.value === value);
}

export type ContactRequest = {
  ref: string;
  created_at: string;
  updated_at: string;
  name: string;
  email: string;
  subject: string;
  formation: string | null;
  message: string;
  status: RequestStatus;
};

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS requests (
    ref        TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    subject    TEXT NOT NULL,
    formation  TEXT,
    message    TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'nouveau'
               CHECK (status IN ('nouveau', 'en_cours', 'repondu', 'clos'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_requests_status_created ON requests (status, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_requests_updated ON requests (updated_at)`, // purge RGPD
  // Liens de connexion à /admin (voir src/lib/admin-auth.ts) : seule l'empreinte SHA-256 du jeton est stockée
  `CREATE TABLE IF NOT EXISTS admin_tokens (
    token_hash TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used_at    TEXT
  )`,
  // Deuxième facteur de /admin (voir src/lib/admin-cles.ts) : clés publiques seulement, et empreintes des codes de secours
  `CREATE TABLE IF NOT EXISTS admin_cles (
    id           TEXT PRIMARY KEY,
    cle_publique TEXT NOT NULL,
    compteur     INTEGER NOT NULL,
    nom          TEXT NOT NULL,
    cree_le      TEXT NOT NULL,
    vu_le        TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS admin_codes (empreinte TEXT PRIMARY KEY, utilise_le TEXT)`,
  `CREATE TABLE IF NOT EXISTS admin_defis (defi TEXT PRIMARY KEY, utilise_le TEXT NOT NULL)`,
];

// Une seule initialisation par isolate Worker
let schemaReady: Promise<void> | null = null;

export async function db(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  const database = env.DB;
  if (!schemaReady) {
    schemaReady = database
      .batch(SCHEMA.map((sql) => database.prepare(sql)))
      .then(() => undefined)
      .catch((error) => {
        schemaReady = null; // nouvel essai à la prochaine requête
        throw error;
      });
  }
  await schemaReady;
  return database;
}

export async function saveRequest(request: Omit<ContactRequest, "status" | "updated_at">): Promise<void> {
  const database = await db();
  await database
    .prepare(
      `INSERT INTO requests (ref, created_at, updated_at, name, email, subject, formation, message)
       VALUES (?1, ?2, ?2, ?3, ?4, ?5, ?6, ?7)`
    )
    .bind(
      request.ref,
      request.created_at,
      request.name,
      request.email,
      request.subject,
      request.formation,
      request.message
    )
    .run();
}

export async function listRequests(status?: RequestStatus, limit = 200): Promise<ContactRequest[]> {
  const database = await db();
  const statement = status
    ? database.prepare(`SELECT * FROM requests WHERE status = ?1 ORDER BY created_at DESC LIMIT ?2`).bind(status, limit)
    : database.prepare(`SELECT * FROM requests ORDER BY created_at DESC LIMIT ?1`).bind(limit);
  const { results } = await statement.all<ContactRequest>();
  return results;
}

export async function countByStatus(): Promise<Record<RequestStatus, number>> {
  const database = await db();
  const { results } = await database
    .prepare(`SELECT status, COUNT(*) AS total FROM requests GROUP BY status`)
    .all<{ status: RequestStatus; total: number }>();
  const counts: Record<RequestStatus, number> = { nouveau: 0, en_cours: 0, repondu: 0, clos: 0 };
  for (const row of results) counts[row.status] = row.total;
  return counts;
}

export async function setRequestStatus(ref: string, status: RequestStatus): Promise<void> {
  const database = await db();
  await database
    .prepare(`UPDATE requests SET status = ?1, updated_at = ?2 WHERE ref = ?3`)
    .bind(status, new Date().toISOString(), ref)
    .run();
}

/** Supprime les demandes sans interaction depuis la durée de conservation (RGPD : « 3 ans à compter de la dernière interaction ») */
export async function purgeExpiredRequests(): Promise<void> {
  await purgerDemandes(await db());
}
