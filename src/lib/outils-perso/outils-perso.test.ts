import { beforeEach, describe, expect, it, vi } from "vitest";
import { simuler } from "@/lib/simulateur-logement";
import { EXEMPLE_LOGEMENT, MOIS_MAX, calculer, coutTotal, lireDonneesLogement, moisConjoint, periode, totalFactures } from "./logement";
import { OUTILS_PERSO } from "./outils";

const admin = vi.hoisted(() => ({ connecte: false }));
const stockage = vi.hoisted(() => ({ garderOutil: vi.fn(), effacerOutil: vi.fn() }));
vi.mock("@/lib/admin-auth", () => ({ isAdmin: async () => admin.connecte }));
vi.mock("@/lib/outils-perso/stockage", () => stockage);
import { DELETE, POST } from "@/app/api/admin/outils/route";
import { NextRequest } from "next/server";

const { actuel } = EXEMPLE_LOGEMENT;

describe("simulateur logement privé", () => {
  it("reprend les calculs du simulateur public", () => {
    const [couple] = actuel.logements;
    const r = calculer(couple, actuel, "2027-01");
    const attendu = simuler({ ...couple, factures: 100 }, { ...actuel, moisConjoint: 12, depenses: 450 });
    expect(r).toMatchObject({ aide: attendu.aide, prime: attendu.prime, reste: attendu.reste });
    expect(calculer({ ...couple, mobili: 50 }, actuel, "2027-01").reste).toBeCloseTo(attendu.reste + 50);
    expect(calculer(couple, { ...actuel, compterPrime: false }, "2027-01").prime).toBe(0);
  });

  it("fait entrer le salaire du conjoint par trimestre", () => {
    expect(["2027-01", "2027-03", "2027-04", "2027-07", "2027-10", "2028-01"].map((m) => moisConjoint("2026-09", m))).toEqual([3, 3, 6, 9, 12, 12]);
    expect(moisConjoint("2026-09", "2026-10")).toBe(0);
    expect(moisConjoint("", "2026-10")).toBe(12);
  });

  it("réduit l'aide au forfait étudiant, sauf en couple", () => {
    const aides = (forfaitEtudiant: boolean) => actuel.logements.map((l) => calculer(l, { ...actuel, forfaitEtudiant }, "2027-01").aide);
    const [normal, prudent] = [aides(false), aides(true)];
    expect(prudent[0]).toBe(normal[0]);
    expect(prudent[1]).toBeLessThan(normal[1]);
  });

  it("additionne la période, frais d'entrée compris", () => {
    const studio = actuel.logements[1];
    const r = calculer(studio, actuel, "2027-01");
    expect(periode({ debut: "2026-11", fin: "2027-02" })).toEqual(["2026-11", "2026-12", "2027-01", "2027-02"]);
    expect(coutTotal(studio, actuel)).toBeCloseTo(studio.frais + 12 * (r.logement - r.prime));
  });

  it("partage chaque facture et garde les dépenses en plus pour la personne", () => {
    const [couple] = actuel.logements;
    const reste = (m: object) => calculer({ ...couple, ...m }, actuel, "2027-01").reste;
    expect(reste({ eau: 14, ordures: 8 })).toBeCloseTo(reste({}) - 11);
    expect(reste({ enPlus: 50 })).toBeCloseTo(reste({}) - 50);
    expect(coutTotal({ ...couple, enPlus: 50 }, actuel)).toBeCloseTo(coutTotal(couple, actuel) + 12 * 50);
  });

  it("reprend les données d'avant le détail des factures", () => {
    const l = lireDonneesLogement({ actuel: { logements: [{ id: "a", loyer: 500, factures: 90 }] } })!.actuel.logements[0];
    expect(l).toMatchObject({ autres: 90, eau: 0, enPlus: 0 });
    expect(totalFactures(l)).toBe(90);
  });

  it("relit ses propres données à l'identique", () => {
    const donnees = { ...EXEMPLE_LOGEMENT, versions: [{ id: "v-0", nom: "Essai", date: "2026-12-25", etat: actuel }] };
    expect(lireDonneesLogement(JSON.parse(JSON.stringify(donnees)))).toEqual(donnees);
  });

  it("refuse ou répare des données abîmées", () => {
    for (const v of [null, "x", [], {}, { actuel: {} }, { actuel: { logements: [] } }]) expect(lireDonneesLogement(v)).toBeNull();
    const d = lireDonneesLogement({ actuel: { salaire: -5, debut: "2027-13", fin: "2099-01", logements: [{ id: "a", loyer: "500", couleur: 99 }, { id: "a", loyer: 500 }, null] } })!;
    expect(d.actuel.salaire).toBe(0);
    expect(periode(d.actuel)).toHaveLength(MOIS_MAX);
    expect(d.actuel.logements.map((l) => l.loyer)).toEqual([0, 500, 0]);
    expect(new Set(d.actuel.logements.map((l) => l.id)).size).toBe(3);
    expect(d.actuel.logements.every((l) => l.couleur < 6)).toBe(true);
  });
});

describe("/api/admin/outils", () => {
  const demande = (method: string, corps: unknown, origin = "https://site.test") =>
    new NextRequest("https://site.test/api/admin/outils", { method, headers: { origin, host: "site.test" }, body: JSON.stringify(corps) });
  const valable = { outil: "logement", version: 0, donnees: EXEMPLE_LOGEMENT };

  beforeEach(() => {
    vi.clearAllMocks();
    admin.connecte = true;
    stockage.garderOutil.mockResolvedValue(1);
  });

  it("n'écrit rien sans session ni depuis un autre site", async () => {
    admin.connecte = false;
    expect(await (await POST(demande("POST", valable))).json()).toMatchObject({ etat: "refuse" });
    expect(await (await DELETE(demande("DELETE", valable))).json()).toMatchObject({ etat: "refuse" });
    admin.connecte = true;
    expect((await POST(demande("POST", valable, "https://autre.test"))).status).toBe(403);
    expect(stockage.garderOutil).not.toHaveBeenCalled();
    expect(stockage.effacerOutil).not.toHaveBeenCalled();
  });

  it("garde des données contrôlées et signale un conflit", async () => {
    expect(await (await POST(demande("POST", { ...valable, donnees: { ...EXEMPLE_LOGEMENT, intrus: 1 } }))).json()).toEqual({ etat: "garde", version: 1 });
    expect(stockage.garderOutil).toHaveBeenCalledWith("logement", EXEMPLE_LOGEMENT, 0);
    stockage.garderOutil.mockResolvedValue(null);
    expect(await (await POST(demande("POST", valable))).json()).toEqual({ etat: "conflit" });
  });

  it.each([{ outil: "inconnu" }, { donnees: {} }, { version: "1" }, { version: -1 }])("refuse %j", async (m) => {
    expect(await (await POST(demande("POST", { ...valable, ...m }))).json()).toMatchObject({ etat: "refuse" });
    expect(stockage.garderOutil).not.toHaveBeenCalled();
  });

  it("chaque outil a un identifiant simple et unique", () => {
    expect(new Set(OUTILS_PERSO.map((o) => o.page)).size).toBe(OUTILS_PERSO.length);
    for (const o of OUTILS_PERSO) expect(o.page).toMatch(/^[a-z-]+$/);
  });
});
