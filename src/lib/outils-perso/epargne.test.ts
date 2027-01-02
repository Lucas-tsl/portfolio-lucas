import { describe, expect, it } from "vitest";
import { avancee, budgetDu, droitAuLep, finLivretJeune, lireDonneesEpargne, partSure, placer, planifier, prochainsTaux } from "./epargne";
import { CAS, CONSEILS, PLACEMENTS } from "./epargne-reperes";
import { EXEMPLE_LOGEMENT, calculer } from "./logement";
import { rappels } from "./rappels";

// Situation fictive
const faire = (reglages: object = {}, soldes: Record<string, number> = { livretA: 5000, livretJeune: 1000 }, projets: object[] = []) =>
  lireDonneesEpargne({
    reglages: { suivre: false, salaire: 1200, depenses: 800, reste: 500, marge: 100, fin: "2026-09-30", ...reglages },
    comptes: Object.entries(soldes).map(([support, solde]) => ({ id: support.toLowerCase(), support, solde })),
    projets,
  })!;
const JOUR = "2026-03-10";

describe("épargne", () => {
  it("prévoit 6 mois de matelas si le contrat finit dans l'année, 3 sinon", () => {
    expect(planifier(faire(), JOUR).matelas).toEqual({ cible: 4800, rempli: 4800, manque: 0 });
    expect(planifier(faire({ fin: "" }), JOUR).matelas.cible).toBe(2400);
    expect(planifier(faire({ matelas: "9" }), JOUR).matelas).toEqual({ cible: 7200, rempli: 6000, manque: 1200 });
  });
  it("n'investit que le surplus, une fois le matelas plein et les projets servis", () => {
    expect(planifier(faire(), JOUR)).toMatchObject({ libre: 1200, mensuel: { disponible: 400, matelas: 0, projets: 0, reserve: 300, investi: 100 } });
    expect(planifier(faire({ matelas: "9" }), JOUR).mensuel).toMatchObject({ matelas: 400, investi: 0 });
    const avecProjet = planifier(faire({}, undefined, [{ id: "p", nom: "Voyage", montant: 2200, date: "2026-08-01" }]), JOUR);
    expect(avecProjet).toMatchObject({ libre: 0, mensuel: { projets: 200, reserve: 150, investi: 50, manque: 0 } });
    const tropCher = planifier(faire({}, undefined, [{ id: "p", nom: "Voiture", montant: 9200, date: "2026-07-01" }]), JOUR);
    expect(tropCher.mensuel).toMatchObject({ projets: 400, investi: 0, manque: 1600 });
  });
  it("répartit tout le mois, sans rien perdre ni inventer", () => {
    for (const part of ["aucune", "prudente", "equilibree", "dynamique"]) for (const reste of [0, 90, 437.5, 2000]) {
      const { mensuel: m } = planifier(faire({ part, reste }, { livretA: 3000 }, [{ id: "p", montant: 500, date: "2026-06-01" }]), JOUR);
      expect(m.matelas + m.projets + m.reserve + m.investi).toBeCloseTo(m.disponible);
      expect(Math.min(m.matelas, m.projets, m.reserve, m.investi)).toBeGreaterThanOrEqual(0);
    }
  });
  it("place l'argent sur le livret le mieux payé, dans la limite des plafonds", () => {
    const d = faire({ tauxJeune: 3 }, { livretA: 13000, livretJeune: 1000 });
    expect(placer(d.comptes, d.reglages, true).cible).toEqual({ livretJeune: 1600, lep: 10000, livretA: 2400, ldds: 0 });
    expect(placer(d.comptes, d.reglages, false).cible).toEqual({ livretJeune: 1600, lep: 0, livretA: 12400, ldds: 0 });
    const inconnu = faire();
    expect(placer(inconnu.comptes, inconnu.reglages, true)).toMatchObject({ cible: { livretJeune: 1000, lep: 5000 }, gain: 40 });
    expect(placer(faire({}, { livretA: 24000 }).comptes, d.reglages, false).cible.livretA).toBe(24000); // intérêts au-delà du plafond
  });
  it("vérifie le droit au LEP", () => {
    expect(droitAuLep({ foyer: "parents", rfr: 0 })).toBe("non");
    expect(droitAuLep({ foyer: "", rfr: 0 })).toBe("verifier");
    expect([0, 23028, 23029].map((rfr) => droitAuLep({ foyer: "propre", rfr }))).toEqual(["oui", "oui", "non"]);
  });
  it("suit le simulateur logement quand il est enregistré", () => {
    const { reglages } = faire({ suivre: true });
    const l = EXEMPLE_LOGEMENT.actuel.logements[1];
    const b = budgetDu("2027-01", reglages, EXEMPLE_LOGEMENT, l.id);
    expect(b).toMatchObject({ suivi: true, reste: calculer(l, EXEMPLE_LOGEMENT.actuel, "2027-01").reste });
    expect(b.depenses).toBeCloseTo(l.loyer + l.charges + l.electricite + l.internet + 450);
    expect(budgetDu("2027-01", reglages)).toMatchObject({ suivi: false, reste: 500 });
  });
  it("avance mois par mois jusqu'au mois d'avant la fin du contrat", () => {
    const suite = avancee(faire(), JOUR);
    expect(suite.map((m) => m.mois)).toEqual(["2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08"]);
    expect(suite.at(-1)).toMatchObject({ livrets: 7800, investi: 600 });
    expect(avancee(faire({ fin: "" }), JOUR)).toHaveLength(12);
  });
  it("rappelle les changements de taux et la fin du Livret Jeune", () => {
    expect(["2027-01-02", "2027-02-01", "2027-08-01"].map(prochainsTaux)).toEqual(["2027-02-01", "2027-08-01", "2028-02-01"]);
    expect([finLivretJeune(2001), finLivretJeune(0)]).toEqual(["2026-12-31", ""]);
    const epargne = faire({ tauxDate: "2026-01-10", naissance: 2001 });
    expect(rappels({ epargne }, "2026-12-01").map((r) => r.date)).toEqual(["2026-02-01", "2026-12-31"]);
  });
  it("calcule la part sûre et refuse des données étrangères", () => {
    expect(partSure(faire({}, { livretA: 750, pea: 250 }).comptes)).toBe(75);
    expect(partSure([])).toBeNull();
    expect(lireDonneesEpargne({ comptes: [] })).toBeNull();
  });
  it("donne une source à chaque repère, et classe les placements par risque", () => {
    for (const { source } of [...PLACEMENTS, ...CONSEILS, ...CAS]) expect(source).toMatch(/^https:\/\//);
    const risques = PLACEMENTS.map((p) => p.risque);
    expect(risques).toEqual([...risques].sort());
  });
});
