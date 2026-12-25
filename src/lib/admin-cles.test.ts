import { createRequire } from "node:module";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Sqlite = { exec(sql: string): void; prepare(sql: string): { run(...p: unknown[]): { changes: number }; get(...p: unknown[]): unknown; all(...p: unknown[]): unknown[] } };
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as { DatabaseSync: new (chemin: string) => Sqlite };

const etat = vi.hoisted(() => ({ base: null as unknown, cookies: new Map<string, string>(), envois: 0 }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (etat.cookies.has(n) ? { value: etat.cookies.get(n) } : undefined),
    set: (n: string, v: string) => etat.cookies.set(n, v),
    delete: ({ name }: { name: string }) => etat.cookies.delete(name),
  }),
}));
vi.mock("@/lib/requests-db", () => ({ db: async () => etat.base }));
vi.mock("resend", () => ({ Resend: class { emails = { send: async () => (etat.envois++, { error: null }) }; } }));

import { connexionRecente, etapeValable, isAdmin, ouvrirEtape, sendLoginLink, startSession } from "./admin-auth";
import { codesRestants, consommerCode, creerCodes, preparerAjout } from "./admin-cles";

let sqlite: Sqlite;
beforeEach(() => {
  vi.useRealTimers();
  vi.stubEnv("ADMIN_SESSION_SECRET", "x".repeat(40));
  etat.cookies.clear();
  etat.envois = 0;
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec(`CREATE TABLE admin_cles (id TEXT PRIMARY KEY, nom TEXT, cree_le TEXT, vu_le TEXT);
    CREATE TABLE admin_codes (empreinte TEXT PRIMARY KEY, utilise_le TEXT);
    CREATE TABLE admin_tokens (token_hash TEXT PRIMARY KEY, created_at TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT)`);
  const requete = (sql: string, p: unknown[] = []) => ({
    bind: (...valeurs: unknown[]) => requete(sql, valeurs),
    run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...p).changes) } }),
    first: async () => sqlite.prepare(sql).get(...p) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...p) }),
  });
  etat.base = { prepare: requete, batch: async (l: { run(): Promise<unknown> }[]) => { for (const r of l) await r.run(); } };
});

describe("codes de secours", () => {
  it("servent une seule fois, avec ou sans tirets et majuscules", async () => {
    const codes = await creerCodes();
    expect(new Set(codes).size).toBe(8);
    expect(await consommerCode(codes[0].toUpperCase().replaceAll("-", " "))).toBe(true);
    expect(await consommerCode(codes[0])).toBe(false);
    expect(await consommerCode("")).toBe(false);
    expect(await codesRestants()).toBe(7);
  });
  it("sont remplacés par les nouveaux", async () => {
    const [ancien] = await creerCodes();
    const [nouveau] = await creerCodes();
    expect(await consommerCode(ancien)).toBe(false);
    expect(await consommerCode(nouveau)).toBe(true);
  });
});

describe("ajout d'une clé d'accès", () => {
  it("se fait sur l'appareil utilisé, avec empreinte, visage ou code exigé", async () => {
    const options = await preparerAjout();
    expect(options.authenticatorSelection).toMatchObject({ authenticatorAttachment: "platform", residentKey: "required", userVerification: "required" });
  });
});

describe("session", () => {
  it("l'étape du lien ne vaut pas une session", async () => {
    await ouvrirEtape();
    expect(await etapeValable()).toBe(true);
    etat.cookies.set("__Host-lt-admin", etat.cookies.get("__Host-lt-etape")!);
    expect(await isAdmin()).toBe(false);
  });
  it("n'est récente que pendant 15 minutes", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-25T12:00:00Z") });
    await startSession();
    expect(await connexionRecente()).toBe(true);
    vi.setSystemTime(new Date("2026-12-25T12:16:00Z"));
    expect(await connexionRecente()).toBe(false);
    expect(await isAdmin()).toBe(true);
  });
});

describe("lien de connexion", () => {
  it("s'arrête à dix e-mails par jour, puis repart", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-25T00:00:00Z") });
    for (let i = 0; i < 10; i++) {
      expect(await sendLoginLink()).toBe("envoye");
      expect(await sendLoginLink()).toBe("attente");
      vi.advanceTimersByTime(121_000);
    }
    expect(await sendLoginLink()).toBe("plafond");
    expect(etat.envois).toBe(10);
    vi.advanceTimersByTime(25 * 3600_000);
    expect(await sendLoginLink()).toBe("envoye");
  });
});
