import { describe, expect, it } from "vitest";
import { DUREE, SAISONS, TEMPS, nouvelAn, saisonDuJour, saisonValide, solVise, tempsDuMoment, tempsValide, voltige } from "../../public/ville/js/saisons.js";

describe("saisons de la ville", () => {
  it("suit le calendrier, avec Noël du 1er décembre au 6 janvier", () => {
    const jours: [number, number, string][] = [[11, 30, "automne"], [12, 1, "noel"], [12, 31, "noel"], [1, 6, "noel"], [1, 7, "hiver"], [3, 19, "hiver"], [3, 20, "printemps"], [6, 21, "ete"], [9, 22, "automne"]];
    for (const [m, j, s] of jours) expect(saisonDuJour(new Date(2026, m - 1, j, 12)), `${j}/${m}`).toBe(s);
  });

  it("donne le même temps à tous pendant quatre minutes, et un temps connu", () => {
    const debut = Math.floor(+new Date(2026, 9, 10, 12) / DUREE) * DUREE;
    for (const s of Object.keys(SAISONS)) {
      const vus = new Set<string>();
      for (let i = 0; i < 300; i++) {
        const t = tempsDuMoment(s, new Date(debut + i * DUREE));
        expect(tempsDuMoment(s, new Date(debut + (i + 1) * DUREE - 1))).toBe(t);
        expect(Object.keys(TEMPS)).toContain(t);
        vus.add(t);
      }
      expect(vus.size, s).toBeGreaterThan(2);
    }
  });

  it("ne fait jamais pleuvoir à Noël, ni neiger en été", () => {
    for (let i = 0; i < 360; i++) {
      expect(["neige", "soleil"]).toContain(tempsDuMoment("noel", new Date(+new Date(2026, 11, 24) + i * DUREE)));
      expect(["neige", "tempete"]).not.toContain(tempsDuMoment("ete", new Date(+new Date(2026, 6, 10) + i * DUREE)));
    }
  });

  it("remplace les réglages inconnus par auto", () => {
    expect([saisonValide("toString"), saisonValide(null), tempsValide("grele"), tempsValide("orage")]).toEqual(["auto", "auto", "auto", "orage"]);
  });

  it("couvre le sol en hiver et choisit ce qui vole", () => {
    expect(solVise("noel", "soleil")).toBeGreaterThan(0.5);
    expect(solVise("ete", "soleil")).toBe(0);
    expect(solVise("noel", "pluie")).toBe(0);
    expect(voltige("automne", "soleil", 0)[0]).toBe("feuilles");
    expect(voltige("ete", "soleil", 1)[0]).toBe("lucioles");
    expect(voltige("automne", "neige", 0)[0]).toBe("neige");
    expect(nouvelAn(new Date(2027, 0, 1))).toBe(true);
  });
});
