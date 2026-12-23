// Forum : stockage Cloudflare D1 (même base `DB` que les demandes de contact, tables préfixées forum_).
// Le schéma vit ici (pas de fichier .sql) : les tables sont créées automatiquement au premier usage.
// Dates : ISO 8601 UTC (ex. 2026-12-23T10:00:00.000Z).
// Une discussion est visible quand son premier message est publié ; ses réponses visibles sont les messages publiés.

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { IP_RETENTION_DAYS, LIMITS } from "./config";

export type PostStatus = "pending" | "published" | "hidden";

export type ForumPost = {
  id: number;
  thread_id: number;
  is_first: number;
  pseudo: string;
  body: string;
  status: PostStatus;
  reason: string | null;
  reports: number;
  created_at: string;
};

export type ForumThread = {
  id: number;
  slug: string;
  category: string;
  title: string;
  article: string | null;
  created_at: string;
};

export type ThreadSummary = ForumThread & {
  pseudo: string;
  replies: number;
  last_activity_at: string;
};

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS forum_threads (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    slug       TEXT NOT NULL,
    category   TEXT NOT NULL,
    title      TEXT NOT NULL,
    article    TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS forum_posts (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    thread_id   INTEGER NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
    is_first    INTEGER NOT NULL DEFAULT 0,
    pseudo      TEXT NOT NULL,
    author_hash TEXT NOT NULL,
    ip          TEXT,
    body        TEXT NOT NULL,
    status      TEXT NOT NULL CHECK (status IN ('pending', 'published', 'hidden')),
    reason      TEXT,
    reports     INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_forum_posts_thread ON forum_posts (thread_id, status, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_forum_posts_status ON forum_posts (status, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_forum_posts_ip ON forum_posts (ip, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_forum_posts_author ON forum_posts (author_hash)`,
  // Auteur = empreinte SHA-256 du cookie aléatoire « forum_auteur » (aucune donnée personnelle)
  `CREATE TABLE IF NOT EXISTS forum_authors (
    author_hash TEXT PRIMARY KEY,
    trusted     INTEGER NOT NULL DEFAULT 0,
    banned      INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS forum_ip_bans (
    ip         TEXT PRIMARY KEY,
    created_at TEXT NOT NULL
  )`,
  // Un signalement par message et par adresse IP
  `CREATE TABLE IF NOT EXISTS forum_reports (
    post_id    INTEGER NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
    ip         TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (post_id, ip)
  )`,
  // Mots interdits ajoutés par Lucas depuis /admin/forum (en plus de BASE_BANNED_WORDS)
  `CREATE TABLE IF NOT EXISTS forum_banned_words (
    word TEXT PRIMARY KEY
  )`,
];

let schemaReady: Promise<void> | null = null;

export async function forumDb(): Promise<D1Database> {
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

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const now = () => new Date().toISOString();

// ---------- Contrôles avant publication ----------

export async function authorStatus(authorHash: string): Promise<{ trusted: boolean; banned: boolean }> {
  const row = await (await forumDb())
    .prepare(`SELECT trusted, banned FROM forum_authors WHERE author_hash = ?1`)
    .bind(authorHash)
    .first<{ trusted: number; banned: number }>();
  return { trusted: row?.trusted === 1, banned: row?.banned === 1 };
}

export async function isIpBanned(ip: string): Promise<boolean> {
  const row = await (await forumDb()).prepare(`SELECT 1 AS x FROM forum_ip_bans WHERE ip = ?1`).bind(ip).first();
  return row !== null;
}

/** Messages envoyés depuis cette adresse sur la fenêtre de limitation (tous isolates confondus) */
export async function recentPostCount(ip: string): Promise<number> {
  const since = new Date(Date.now() - LIMITS.windowMinutes * 60_000).toISOString();
  const row = await (await forumDb())
    .prepare(`SELECT COUNT(*) AS n FROM forum_posts WHERE ip = ?1 AND created_at > ?2`)
    .bind(ip, since)
    .first<{ n: number }>();
  return row?.n ?? 0;
}

export async function extraBannedWords(): Promise<string[]> {
  const { results } = await (await forumDb()).prepare(`SELECT word FROM forum_banned_words ORDER BY word`).all<{ word: string }>();
  return results.map((r) => r.word);
}

// ---------- Écriture ----------

type NewPost = { pseudo: string; authorHash: string; ip: string; body: string; status: PostStatus; reason: string | null };

const authorUpsert = (database: D1Database, authorHash: string, at: string) =>
  database.prepare(`INSERT OR IGNORE INTO forum_authors (author_hash, created_at) VALUES (?1, ?2)`).bind(authorHash, at);

export async function createThread(
  thread: { slug: string; category: string; title: string; article: string | null },
  post: NewPost
): Promise<number> {
  const database = await forumDb();
  const at = now();
  const created = await database
    .prepare(`INSERT INTO forum_threads (slug, category, title, article, created_at) VALUES (?1, ?2, ?3, ?4, ?5) RETURNING id`)
    .bind(thread.slug, thread.category, thread.title, thread.article, at)
    .first<{ id: number }>();
  if (!created) throw new Error("Discussion non créée");
  await database.batch([
    authorUpsert(database, post.authorHash, at),
    database
      .prepare(
        `INSERT INTO forum_posts (thread_id, is_first, pseudo, author_hash, ip, body, status, reason, created_at)
         VALUES (?1, 1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
      )
      .bind(created.id, post.pseudo, post.authorHash, post.ip, post.body, post.status, post.reason, at),
  ]);
  return created.id;
}

export async function createReply(threadId: number, post: NewPost): Promise<number> {
  const database = await forumDb();
  const at = now();
  const [, inserted] = await database.batch<{ id: number }>([
    authorUpsert(database, post.authorHash, at),
    database
      .prepare(
        `INSERT INTO forum_posts (thread_id, is_first, pseudo, author_hash, ip, body, status, reason, created_at)
         VALUES (?1, 0, ?2, ?3, ?4, ?5, ?6, ?7, ?8) RETURNING id`
      )
      .bind(threadId, post.pseudo, post.authorHash, post.ip, post.body, post.status, post.reason, at),
  ]);
  return inserted.results[0]?.id ?? 0;
}

/**
 * Signalement d'un message publié (une fois par adresse IP). Au-delà de LIMITS.reportsToHide signalements,
 * le message est masqué en attendant la décision de Lucas. Renvoie le nombre de signalements, ou null si inconnu.
 */
export async function reportPost(postId: number, ip: string): Promise<{ reports: number; hidden: boolean } | null> {
  const database = await forumDb();
  const post = await database
    .prepare(`SELECT id FROM forum_posts WHERE id = ?1 AND status = 'published'`)
    .bind(postId)
    .first();
  if (!post) return null;
  await database
    .prepare(`INSERT OR IGNORE INTO forum_reports (post_id, ip, created_at) VALUES (?1, ?2, ?3)`)
    .bind(postId, ip, now())
    .run();
  const row = await database
    .prepare(
      `UPDATE forum_posts SET reports = (SELECT COUNT(*) FROM forum_reports WHERE post_id = ?1),
         status = CASE WHEN (SELECT COUNT(*) FROM forum_reports WHERE post_id = ?1) >= ?2 THEN 'hidden' ELSE status END,
         reason = CASE WHEN (SELECT COUNT(*) FROM forum_reports WHERE post_id = ?1) >= ?2 THEN 'Masqué après signalements' ELSE reason END
       WHERE id = ?1 RETURNING reports, status`
    )
    .bind(postId, LIMITS.reportsToHide)
    .first<{ reports: number; status: PostStatus }>();
  return row ? { reports: row.reports, hidden: row.status === "hidden" } : null;
}

// ---------- Lecture publique ----------

const THREAD_SUMMARY = `
  SELECT t.id, t.slug, t.category, t.title, t.article, t.created_at, f.pseudo,
         (SELECT COUNT(*) FROM forum_posts r WHERE r.thread_id = t.id AND r.is_first = 0 AND r.status = 'published') AS replies,
         (SELECT MAX(r.created_at) FROM forum_posts r WHERE r.thread_id = t.id AND r.status = 'published') AS last_activity_at
  FROM forum_threads t
  JOIN forum_posts f ON f.thread_id = t.id AND f.is_first = 1 AND f.status = 'published'`;

export async function listThreads(opts: { category?: string; page: number }): Promise<{ threads: ThreadSummary[]; total: number }> {
  const database = await forumDb();
  const where = opts.category ? `WHERE t.category = ?1` : "";
  const args = opts.category ? [opts.category] : [];
  const offset = (opts.page - 1) * LIMITS.threadsPerPage;
  const [list, count] = await database.batch<ThreadSummary & { n: number }>([
    database
      .prepare(`${THREAD_SUMMARY} ${where} ORDER BY last_activity_at DESC LIMIT ${LIMITS.threadsPerPage} OFFSET ${offset}`)
      .bind(...args),
    database
      .prepare(
        `SELECT COUNT(*) AS n FROM forum_threads t JOIN forum_posts f ON f.thread_id = t.id AND f.is_first = 1 AND f.status = 'published' ${where}`
      )
      .bind(...args),
  ]);
  return { threads: list.results as ThreadSummary[], total: (count.results[0] as { n: number } | undefined)?.n ?? 0 };
}

/** Discussion publiée et ses messages publiés (premier message compris), page par page */
export async function getThread(
  id: number,
  page: number
): Promise<{ thread: ThreadSummary; first: ForumPost; replies: ForumPost[] } | null> {
  const database = await forumDb();
  const thread = await database.prepare(`${THREAD_SUMMARY} WHERE t.id = ?1`).bind(id).first<ThreadSummary>();
  if (!thread) return null;
  const offset = (page - 1) * LIMITS.repliesPerPage;
  const [first, replies] = await database.batch<ForumPost>([
    database
      .prepare(`SELECT id, thread_id, is_first, pseudo, body, status, reason, reports, created_at FROM forum_posts WHERE thread_id = ?1 AND is_first = 1`)
      .bind(id),
    database
      .prepare(
        `SELECT id, thread_id, is_first, pseudo, body, status, reason, reports, created_at FROM forum_posts
         WHERE thread_id = ?1 AND is_first = 0 AND status = 'published' ORDER BY created_at ASC
         LIMIT ${LIMITS.repliesPerPage} OFFSET ${offset}`
      )
      .bind(id),
  ]);
  return { thread, first: first.results[0], replies: replies.results };
}

/** Discussion (même non publiée) : pour vérifier qu'une réponse vise une discussion ouverte */
export async function threadExists(id: number): Promise<{ published: boolean; title: string; slug: string } | null> {
  const row = await (await forumDb())
    .prepare(
      `SELECT p.status, t.title, t.slug FROM forum_posts p JOIN forum_threads t ON t.id = p.thread_id WHERE p.thread_id = ?1 AND p.is_first = 1`
    )
    .bind(id)
    .first<{ status: PostStatus; title: string; slug: string }>();
  return row ? { published: row.status === "published", title: row.title, slug: row.slug } : null;
}

/** Message et titre de sa discussion (notification après signalements) */
export async function postWithThread(postId: number): Promise<{ pseudo: string; body: string; title: string } | null> {
  return (await forumDb())
    .prepare(`SELECT p.pseudo, p.body, t.title FROM forum_posts p JOIN forum_threads t ON t.id = p.thread_id WHERE p.id = ?1`)
    .bind(postId)
    .first<{ pseudo: string; body: string; title: string }>();
}

/** Discussions récentes liées à un article du blog */
export async function threadsForArticle(article: string): Promise<ThreadSummary[]> {
  const { results } = await (await forumDb())
    .prepare(`${THREAD_SUMMARY} WHERE t.article = ?1 ORDER BY last_activity_at DESC LIMIT 5`)
    .bind(article)
    .all<ThreadSummary>();
  return results;
}

// ---------- Modération (/admin/forum) ----------

export type ModerationItem = ForumPost & { thread_title: string; thread_slug: string; author_hash: string; author_banned: number };

export async function moderationQueue(): Promise<{ pending: ModerationItem[]; reported: ModerationItem[] }> {
  const database = await forumDb();
  const select = `SELECT p.id, p.thread_id, p.is_first, p.pseudo, p.body, p.status, p.reason, p.reports, p.created_at,
      p.author_hash, t.title AS thread_title, t.slug AS thread_slug, COALESCE(a.banned, 0) AS author_banned
    FROM forum_posts p JOIN forum_threads t ON t.id = p.thread_id LEFT JOIN forum_authors a ON a.author_hash = p.author_hash`;
  const [pending, reported] = await database.batch<ModerationItem>([
    database.prepare(`${select} WHERE p.status = 'pending' ORDER BY p.created_at ASC LIMIT 100`),
    database.prepare(`${select} WHERE p.reports > 0 AND p.status != 'pending' ORDER BY p.reports DESC, p.created_at DESC LIMIT 100`),
  ]);
  return { pending: pending.results, reported: reported.results };
}

export async function pendingCount(): Promise<number> {
  const row = await (await forumDb())
    .prepare(`SELECT COUNT(*) AS n FROM forum_posts WHERE status = 'pending'`)
    .first<{ n: number }>();
  return row?.n ?? 0;
}

/** Approuve un message : publié, signalements remis à zéro, auteur reconnu (ses prochains messages sont publiés directement) */
export async function approvePost(postId: number): Promise<void> {
  const database = await forumDb();
  await database.batch([
    database
      .prepare(
        `UPDATE forum_authors SET trusted = 1 WHERE banned = 0 AND author_hash = (SELECT author_hash FROM forum_posts WHERE id = ?1)`
      )
      .bind(postId),
    database.prepare(`DELETE FROM forum_reports WHERE post_id = ?1`).bind(postId),
    database.prepare(`UPDATE forum_posts SET status = 'published', reason = NULL, reports = 0 WHERE id = ?1`).bind(postId),
  ]);
}

export async function hidePost(postId: number): Promise<void> {
  await (await forumDb())
    .prepare(`UPDATE forum_posts SET status = 'hidden', reason = 'Masqué par la modération' WHERE id = ?1`)
    .bind(postId)
    .run();
}

/** Supprime un message ; supprimer le premier message supprime toute la discussion */
export async function deletePost(postId: number): Promise<void> {
  const database = await forumDb();
  const post = await database
    .prepare(`SELECT thread_id, is_first FROM forum_posts WHERE id = ?1`)
    .bind(postId)
    .first<{ thread_id: number; is_first: number }>();
  if (!post) return;
  if (post.is_first === 1) {
    await database.batch([
      database.prepare(`DELETE FROM forum_reports WHERE post_id IN (SELECT id FROM forum_posts WHERE thread_id = ?1)`).bind(post.thread_id),
      database.prepare(`DELETE FROM forum_posts WHERE thread_id = ?1`).bind(post.thread_id),
      database.prepare(`DELETE FROM forum_threads WHERE id = ?1`).bind(post.thread_id),
    ]);
  } else {
    await database.batch([
      database.prepare(`DELETE FROM forum_reports WHERE post_id = ?1`).bind(postId),
      database.prepare(`DELETE FROM forum_posts WHERE id = ?1`).bind(postId),
    ]);
  }
}

/** Bannit l'auteur d'un message (cookie + adresse IP) et masque tous ses messages */
export async function banAuthorOf(postId: number): Promise<void> {
  const database = await forumDb();
  const post = await database
    .prepare(`SELECT author_hash, ip FROM forum_posts WHERE id = ?1`)
    .bind(postId)
    .first<{ author_hash: string; ip: string | null }>();
  if (!post) return;
  const at = now();
  const statements = [
    database
      .prepare(
        `INSERT INTO forum_authors (author_hash, banned, created_at) VALUES (?1, 1, ?2)
         ON CONFLICT(author_hash) DO UPDATE SET banned = 1, trusted = 0`
      )
      .bind(post.author_hash, at),
    database
      .prepare(`UPDATE forum_posts SET status = 'hidden', reason = 'Auteur banni' WHERE author_hash = ?1`)
      .bind(post.author_hash),
  ];
  if (post.ip) statements.push(database.prepare(`INSERT OR IGNORE INTO forum_ip_bans (ip, created_at) VALUES (?1, ?2)`).bind(post.ip, at));
  await database.batch(statements);
}

export async function setBannedWords(words: string[]): Promise<void> {
  const database = await forumDb();
  const clean = [...new Set(words.map((w) => w.trim().toLowerCase()).filter((w) => w.length >= 2 && w.length <= 60))].slice(0, 500);
  await database.batch([
    database.prepare(`DELETE FROM forum_banned_words`),
    ...clean.map((w) => database.prepare(`INSERT INTO forum_banned_words (word) VALUES (?1)`).bind(w)),
  ]);
}

/** RGPD / LCEN : adresses IP effacées après IP_RETENTION_DAYS, bannissements d'IP levés au même terme */
export async function purgeForumIps(): Promise<void> {
  const database = await forumDb();
  const limit = new Date(Date.now() - IP_RETENTION_DAYS * 86_400_000).toISOString();
  await database.batch([
    database.prepare(`UPDATE forum_posts SET ip = NULL WHERE ip IS NOT NULL AND created_at < ?1`).bind(limit),
    database.prepare(`DELETE FROM forum_reports WHERE created_at < ?1`).bind(limit),
    database.prepare(`DELETE FROM forum_ip_bans WHERE created_at < ?1`).bind(limit),
  ]);
}
