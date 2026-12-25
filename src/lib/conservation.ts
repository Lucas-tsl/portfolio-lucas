// Durées de conservation annoncées dans la politique de confidentialité, et effacement des données arrivées à terme.
// Appelé chaque nuit par worker.ts (tâche planifiée, voir `triggers` dans wrangler.jsonc) et à l'ouverture des pages /admin.
// Ce module ne dépend ni de Next.js ni d'OpenNext : la tâche planifiée tourne en dehors d'une requête.

import { IP_RETENTION_DAYS } from "./forum/config";

/** Demandes du formulaire de contact : 3 ans à compter de la dernière interaction */
export const REQUEST_RETENTION_YEARS = 3;

export function limiteDemandes(maintenant = new Date()): string {
  const limite = new Date(maintenant);
  limite.setUTCFullYear(limite.getUTCFullYear() - REQUEST_RETENTION_YEARS);
  return limite.toISOString();
}

export function limiteIp(maintenant = new Date()): string {
  return new Date(maintenant.getTime() - IP_RETENTION_DAYS * 86_400_000).toISOString();
}

/** Compteurs anonymes de la ville : 90 jours, au format AAAA-MM-JJ */
export const VILLE_STATS_RETENTION_DAYS = 90;

export function limiteStatsVille(maintenant = new Date()): string {
  return new Date(maintenant.getTime() - VILLE_STATS_RETENTION_DAYS * 86_400_000).toISOString().slice(0, 10);
}

export async function purgerStatsVille(base: D1Database, maintenant = new Date()): Promise<void> {
  await base.prepare(`DELETE FROM ville_stats WHERE day < ?1`).bind(limiteStatsVille(maintenant)).run();
}

/** Compteurs anonymes des pages du portfolio (portfolio-stats.ts) : 13 mois, pour comparer un mois à celui de l'année d'avant */
export const PORTFOLIO_STATS_RETENTION_MONTHS = 13;

export function limiteStatsPortfolio(maintenant = new Date()): string {
  const limite = new Date(maintenant);
  limite.setUTCMonth(limite.getUTCMonth() - PORTFOLIO_STATS_RETENTION_MONTHS);
  return limite.toISOString().slice(0, 10);
}

export async function purgerStatsPortfolio(base: D1Database, maintenant = new Date()): Promise<void> {
  await base.prepare(`DELETE FROM portfolio_stats WHERE day < ?1`).bind(limiteStatsPortfolio(maintenant)).run();
}

export async function purgerDemandes(base: D1Database, maintenant = new Date()): Promise<void> {
  await base.prepare(`DELETE FROM requests WHERE updated_at < ?1`).bind(limiteDemandes(maintenant)).run();
}

/** RGPD / LCEN : adresses IP effacées après IP_RETENTION_DAYS, bannissements d'IP levés au même terme */
export async function purgerIpForum(base: D1Database, maintenant = new Date()): Promise<void> {
  const limite = limiteIp(maintenant);
  await base.batch([
    base.prepare(`UPDATE forum_posts SET ip = NULL WHERE ip IS NOT NULL AND created_at < ?1`).bind(limite),
    base.prepare(`DELETE FROM forum_reports WHERE created_at < ?1`).bind(limite),
    base.prepare(`DELETE FROM forum_ip_bans WHERE created_at < ?1`).bind(limite),
  ]);
}

/** Les effacements sont indépendants : l'échec de l'un (table pas encore créée) n'empêche pas les autres. */
export async function purgerTout(base: D1Database, maintenant = new Date()): Promise<void> {
  const resultats = await Promise.allSettled([
    purgerDemandes(base, maintenant),
    purgerIpForum(base, maintenant),
    purgerStatsVille(base, maintenant),
    purgerStatsPortfolio(base, maintenant),
  ]);
  for (const r of resultats) {
    if (r.status === "rejected") console.error("conservation : effacement impossible,", r.reason instanceof Error ? r.reason.message : r.reason);
  }
}
