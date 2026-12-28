import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const etat = vi.hoisted(() => ({ cookies: new Map<string, string>() }));
const enregistrer = vi.hoisted(() => vi.fn(async () => {}));
const recordEvents = vi.hoisted(() => vi.fn(async () => {}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (etat.cookies.has(n) ? { value: etat.cookies.get(n) } : undefined),
    set: (n: string, v: string) => etat.cookies.set(n, v),
    delete: ({ name }: { name: string }) => etat.cookies.delete(name),
  }),
}));
vi.mock("@/lib/requests-db", () => ({ db: async () => null }));
vi.mock("@/lib/portfolio-stats", async (reel) => ({ ...(await reel<object>()), enregistrer }));
vi.mock("@/lib/ville-stats", async (reel) => ({ ...(await reel<object>()), recordEvents }));

import { GET as session } from "@/app/api/admin/session/route";
import { POST as mesure } from "@/app/api/mesure/route";
import { POST as ville } from "@/app/api/ville-stats/route";
import { endSession, isAdmin, startSession } from "./admin-auth";

const envoi = (chemin: string, corps: object) =>
  new NextRequest(`https://lucas-troteseil.fr${chemin}`, {
    method: "POST",
    headers: { origin: "https://lucas-troteseil.fr", host: "lucas-troteseil.fr", "user-agent": "Mozilla/5.0 (Macintosh)" },
    body: JSON.stringify(corps),
  });
const visiter = async () => {
  await mesure(envoi("/api/mesure", { page: "/", visite: true, source: "" }));
  await ville(envoi("/api/ville-stats", { events: [{ kind: "session" }] }));
};

beforeEach(() => {
  vi.stubEnv("ADMIN_SESSION_SECRET", "x".repeat(40));
  etat.cookies.clear();
  vi.clearAllMocks();
});

describe("visites de Lucas", () => {
  it("un visiteur est compté, sur le site et dans la ville", async () => {
    await visiter();
    expect(enregistrer).toHaveBeenCalledTimes(1);
    expect(recordEvents).toHaveBeenCalledTimes(1);
  });
  it("ne sont plus comptées après une connexion, même une fois déconnecté", async () => {
    await startSession();
    await endSession();
    expect(await isAdmin()).toBe(false);
    await visiter();
    expect(enregistrer).not.toHaveBeenCalled();
    expect(recordEvents).not.toHaveBeenCalled();
  });
  it("une session déjà ouverte marque le navigateur, pas un visiteur", async () => {
    expect((await session()).status).toBe(401);
    expect(etat.cookies.size).toBe(0);
    await startSession();
    etat.cookies.delete("__Host-lt-appareil");
    expect((await session()).status).toBe(204);
    expect(etat.cookies.get("__Host-lt-appareil")).toBe("1");
  });
});
