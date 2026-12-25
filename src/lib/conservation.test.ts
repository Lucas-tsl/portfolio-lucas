import { createRequire } from "node:module";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { limiteDemandes, limiteIp, limiteStatsVille, purgerTout } from "./conservation";

type Ligne = Record<string, unknown>;
type Sqlite = { exec: (sql: string) => void; prepare: (sql: string) => { run: (...v: string[]) => unknown; all: () => Ligne[] } };
// Par createRequire : les types de Node installés ne connaissent pas encore node:sqlite
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as { DatabaseSync: new (chemin: string) => Sqlite };

// Petite base D1 posée sur SQLite : les vraies requêtes sont exécutées
function d1(base: Sqlite): D1Database {
  const prepare = (sql: string) => {
    let valeurs: string[] = [];
    const requete = {
      bind: (...v: string[]) => ((valeurs = v), requete),
      run: async () => base.prepare(sql).run(...valeurs),
    };
    return requete;
  };
  return { prepare, batch: (l: { run: () => Promise<unknown> }[]) => Promise.all(l.map((r) => r.run())) } as unknown as D1Database;
}

const MAINTENANT = new Date("2026-12-25T03:00:00.000Z");
let base: Sqlite;
const lire = (sql: string) => base.prepare(sql).all().map((l) => ({ ...l }));

beforeEach(() => {
  base = new DatabaseSync(":memory:");
  base.exec(`
    CREATE TABLE forum_posts (id INTEGER, ip TEXT, created_at TEXT);
    CREATE TABLE forum_reports (post_id INTEGER, ip TEXT, created_at TEXT);
    CREATE TABLE forum_ip_bans (ip TEXT, created_at TEXT);
    INSERT INTO forum_posts VALUES (1, 'a', '2025-12-24T00:00:00.000Z'), (2, 'b', '2025-12-26T00:00:00.000Z');
    INSERT INTO forum_reports VALUES (1, 'a', '2025-12-24T00:00:00.000Z'), (2, 'b', '2025-12-26T00:00:00.000Z');
    INSERT INTO forum_ip_bans VALUES ('a', '2025-12-24T00:00:00.000Z'), ('b', '2025-12-26T00:00:00.000Z');
    CREATE TABLE portfolio_stats (day TEXT);
    INSERT INTO portfolio_stats VALUES ('2025-11-24'), ('2025-11-25');
    CREATE TABLE ville_stats (day TEXT);
    INSERT INTO ville_stats VALUES ('2026-09-25'), ('2026-09-26'), ('2026-12-25');
  `);
});

describe("conservation des données", () => {
  it("calcule les limites annoncées : 3 ans, un an et 90 jours", () => {
    expect(limiteDemandes(MAINTENANT)).toBe("2023-12-25T03:00:00.000Z");
    expect(limiteIp(MAINTENANT)).toBe("2025-12-25T03:00:00.000Z");
    expect(limiteStatsVille(MAINTENANT)).toBe("2026-09-26");
  });

  it("efface ce qui est arrivé à terme et garde le reste", async () => {
    base.exec(`CREATE TABLE requests (ref TEXT, updated_at TEXT);
      INSERT INTO requests VALUES ('vieille', '2023-12-24T00:00:00.000Z'), ('recente', '2023-12-26T00:00:00.000Z');`);
    await purgerTout(d1(base), MAINTENANT);
    expect(lire("SELECT ref FROM requests")).toEqual([{ ref: "recente" }]);
    expect(lire("SELECT id, ip FROM forum_posts")).toEqual([{ id: 1, ip: null }, { id: 2, ip: "b" }]);
    expect(lire("SELECT ip FROM forum_reports")).toEqual([{ ip: "b" }]);
    expect(lire("SELECT ip FROM forum_ip_bans")).toEqual([{ ip: "b" }]);
    expect(lire("SELECT day FROM portfolio_stats")).toEqual([{ day: "2025-11-25" }]);
    expect(lire("SELECT day FROM ville_stats")).toEqual([{ day: "2026-09-26" }, { day: "2026-12-25" }]);
  });

  it("nettoie le forum même si la table des demandes manque", async () => {
    const erreur = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await purgerTout(d1(base), MAINTENANT);
    expect(erreur).toHaveBeenCalledOnce();
    expect(lire("SELECT ip FROM forum_ip_bans")).toEqual([{ ip: "b" }]);
    erreur.mockRestore();
  });
});
