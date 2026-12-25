import { describe, expect, it } from "vitest";
import { CAF_VIDE, aDeclarer, estimation, lireDonneesCaf, prochaineDeclaration } from "./caf";
import { lireDonneesCandidatures, suiteDe } from "./candidatures";
import { brutMinimum, controler, cotisationsEstimees, lireDonneesContrat, lireDonneesPaie, moisIrreguliers, smicDuMois, type Paie } from "./contrat";
import { lienSur, lireFiches } from "./fiches";
import { EXEMPLE_LOGEMENT } from "./logement";
import { rappels } from "./rappels";

// Situation fictive
const contrat = lireDonneesContrat({
  contrat: { signature: "2025-09-01", debut: "2025-09-01", fin: "2027-08-31", abonnement: 60 },
  periodes: [{ id: "a", du: "", pourcentage: 50 }, { id: "b", du: "2026-09-15", pourcentage: 80 }],
  echeances: [{ id: "e", titre: "Rendre le dossier", date: "2026-11-01" }],
})!;
const paie = (m: object): Paie => lireDonneesPaie({ fiches: [{ id: "p", mois: "2026-12", ...m }] })!.fiches[0];
const alertes = (m: object, c = contrat) => controler(paie(m), c).filter((x) => x.etat === "alerte").map((x) => x.texte);

describe("contrat et fiches de paie", () => {
  it("prend le SMIC et la part du mois", () => {
    expect([smicDuMois("2024-10"), smicDuMois("2025-12"), smicDuMois("2026-12"), smicDuMois("2027-03")]).toEqual([null, 1801.8, 1897.35, 1897.35]);
    expect(brutMinimum(contrat, "2026-08")).toBeCloseTo(1867.02 / 2);
    expect(brutMinimum(contrat, "2026-09")).toBeCloseTo(1867.02 / 2); // changement en cours de mois
    expect(brutMinimum(contrat, "2026-12")).toBeCloseTo(1897.35 * 0.8);
  });
  it("applique la règle des cotisations selon la signature", () => {
    expect(cotisationsEstimees(900, "2026-12", "2025-09-01")).toBe(0);
    expect(cotisationsEstimees(1517.88, "2026-12", "2025-09-01")).toBeCloseTo((1517.88 - 948.675) * (0.1131 + 0.0953025));
    expect(cotisationsEstimees(1517.88, "2026-12", "2025-02-28")).toBeCloseTo((1517.88 - 1897.35 * 0.79) * 0.1131);
    expect(cotisationsEstimees(1517.88, "2026-12", "")).toBeNull();
  });
  it("ne signale rien sur une fiche correcte", () => {
    expect(alertes({ brut: 1517.88, remboursements: 30, netAvantImpot: 1429, netPaye: 1429 })).toEqual([]);
  });
  it("signale chaque écart", () => {
    expect(alertes({ brut: 1450, remboursements: 30 })[0]).toMatch(/Brut inférieur/);
    expect(alertes({ brut: 1517.88, remboursements: 30, netAvantImpot: 1300, netPaye: 1300 })[0]).toMatch(/inférieur de 129/);
    expect(alertes({ brut: 1517.88, remboursements: 30, netAvantImpot: 1429, impot: 20, netPaye: 1429 })).toHaveLength(2);
    expect(alertes({ brut: 1517.88 })[0]).toMatch(/Transport remboursé/);
    expect(alertes({ brut: 1000, heures: 100, remboursements: 30 })).toEqual([expect.stringMatching(/100 h payées/)]);
  });
  it("trouve les mois oubliés ou saisis deux fois", () => {
    const fiches = ["2026-11", "2027-02", "2026-11", ""].map((mois) => paie({ mois }));
    expect(moisIrreguliers(fiches)).toEqual({ manquants: ["2026-12", "2027-01"], doubles: ["2026-11"] });
  });
});

describe("CAF", () => {
  it("calcule la prochaine déclaration tous les trois mois", () => {
    expect(["2026-09", "2026-10", "2026-12", "2027-01"].map((m) => prochaineDeclaration("2026-10", m))).toEqual(["2026-10", "2026-10", "2027-01", "2027-01"]);
    expect(prochaineDeclaration("", "2026-10")).toBeNull();
  });
  it("reprend le net social des trois mois d'avant", () => {
    expect(aDeclarer("2027-01", [paie({ mois: "2026-12", netSocial: 1400 })])).toEqual([{ mois: "2026-10", montant: null }, { mois: "2026-11", montant: null }, { mois: "2026-12", montant: 1400 }]);
  });
  it("estime l'aide du logement choisi", () => {
    expect(estimation(EXEMPLE_LOGEMENT, "studio", "2027-01")?.aide).toBe(308);
    expect(estimation(null, "studio", "2027-01")).toBeNull();
  });
});

describe("candidatures", () => {
  const c = (m: object) => lireDonneesCandidatures({ liste: [{ id: "c", entreprise: "Exemple", ...m }] })!.liste[0];
  it("propose une relance dix jours après l'envoi", () => {
    expect(suiteDe(c({ statut: "envoyee", envoi: "2026-12-25" }))).toEqual({ date: "2027-01-04", titre: "Exemple : relancer" });
    expect(suiteDe(c({ statut: "envoyee", envoi: "2026-12-25", suite: "2026-12-28", action: "appeler" }))).toEqual({ date: "2026-12-28", titre: "Exemple : appeler" });
    expect(suiteDe(c({ statut: "refus", suite: "2026-12-28" }))).toBeNull();
  });
  it("ne garde que des valeurs sûres", () => {
    expect(c({ statut: "x", pays: "mars", envoi: "2026-13-01", poste: 3 })).toMatchObject({ statut: "reperee", pays: "france", envoi: "", poste: "" });
    expect(lireFiches([], [{ id: "a" }, { id: "a" }, null]).map((f) => f.id)).toHaveLength(3);
    expect(new Set(lireFiches([], [{ id: "a" }, { id: "a" }, { id: "f-1-1" }]).map((f) => f.id)).size).toBe(3);
    expect([lienSur("javascript:alert(1)"), lienSur("https://exemple.fr/a")]).toEqual([null, "https://exemple.fr/a"]);
  });
});

describe("rappels", () => {
  it("réunit les outils, garde les retards et oublie les dates calculées passées", () => {
    const caf = lireDonneesCaf({ ...CAF_VIDE, suivi: { declaration: "2027-01" }, demarches: [{ titre: "Signaler", date: "2027-01-10" }, { titre: "Vieux", date: "2026-01-01", fait: true }] })!;
    const candidatures = lireDonneesCandidatures({ liste: [{ entreprise: "Exemple", pays: "japon", statut: "entretien", suite: "2027-01-05", action: "entretien" }] })!;
    expect(rappels({ contrat, caf, candidatures }, "2026-12-25").map((r) => [r.date, r.page])).toEqual([
      ["2026-11-01", "contrat"],
      ["2027-01-01", "caf"],
      ["2027-01-05", "japon"],
      ["2027-01-10", "caf"],
    ]);
    expect(rappels({ contrat }, "2027-06-01").at(-1)?.titre).toMatch(/Préparer la suite/);
    expect(rappels({}, "2026-12-25")).toEqual([]);
  });
});
