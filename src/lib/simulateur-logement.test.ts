import { describe, expect, it } from "vitest";
import { aideLogement, EXEMPLE, lireNombre, lireSauvegarde, primeActivite, simuler, type Logement, type Situation } from "./simulateur-logement";

const s: Situation = { zone: 2, apprenti: true, salaire: 1300, salaireConjoint: 0, moisConjoint: 0, depenses: 400 };
const l: Logement = { id: "a", nom: "A", mode: "seul", loyer: 500, charges: 0, factures: 0, part: 100, frais: 0 };

describe("aide au logement", () => {
  it("donne l'aide maximale de zone 2 à un apprenti sous un SMIC annuel", () => {
    // (293,68 + 61,29 - 40,01 - 5) x 0,995 = 308,4 ; en couple (359,47 + 61,29 - 40,01 - 5) x 0,995 = 373,9
    expect(aideLogement(l, s)).toBe(308);
    expect(aideLogement({ ...l, mode: "couple" }, s)).toBe(373);
  });
  it("compte le salaire d'un salarié et celui du conjoint", () => {
    expect(aideLogement(l, { ...s, apprenti: false })).toBeLessThan(50);
    const couple = { ...l, mode: "couple" as const };
    expect(aideLogement(couple, { ...s, salaireConjoint: 1400, moisConjoint: 12 })).toBeLessThan(aideLogement(couple, { ...s, salaireConjoint: 1400, moisConjoint: 6 }));
  });
  it("baisse au-delà de 2,5 fois le plafond, puis disparaît", () => {
    expect(aideLogement({ ...l, loyer: 734 }, s)).toBe(308);
    const milieu = aideLogement({ ...l, loyer: 820 }, s);
    expect(milieu).toBeGreaterThan(0);
    expect(milieu).toBeLessThan(308);
    expect(aideLogement({ ...l, loyer: 911 }, s)).toBe(0);
  });
});

describe("prime d'activité", () => {
  it("demande plus de 1 162,80 € à un apprenti, pas à un salarié", () => {
    expect(primeActivite(l, { ...s, salaire: 1162.8 }, 0)).toBe(0);
    expect(primeActivite(l, { ...s, salaire: 1163 }, 0)).toBeGreaterThan(200);
    expect(primeActivite(l, { ...s, salaire: 1000, apprenti: false }, 0)).toBeGreaterThan(200);
  });
  it("retire le forfait logement et partage la prime en couple", () => {
    expect(primeActivite(l, s, 0) - primeActivite(l, s, 308)).toBeCloseTo(76.59, 1);
    expect(primeActivite({ ...l, mode: "couple" }, { ...s, salaireConjoint: 3000 }, 0)).toBe(0);
  });
});

describe("budget et saisie", () => {
  it("retire la part du logement et les dépenses", () => {
    const r = simuler({ ...l, part: 50, mode: "couple", loyer: 700 }, s);
    expect(r.logement).toBeCloseTo((700 - r.aide) / 2);
    expect(r.reste).toBeCloseTo(1300 + r.prime - r.logement - 400);
    expect(r.resteSansAide).toBe(1300 - 350 - 400);
  });
  it("lit les nombres à la française", () => {
    expect(lireNombre("1 250,50 €")).toBe(1250.5);
    expect(lireNombre("")).toBeNull();
    expect(lireNombre("-5")).toBeNull();
    expect(lireNombre("120", 100)).toBeNull();
  });
  it("refuse une sauvegarde abîmée et répare une sauvegarde incomplète", () => {
    expect(lireSauvegarde("{")).toBeNull();
    expect(lireSauvegarde('{"logements":[]}')).toBeNull();
    expect(lireSauvegarde('{"logements":[null,{"loyer":-3,"mode":"x"}]}')?.logements[1]).toMatchObject({ loyer: 0, mode: "seul", part: 100 });
    expect(lireSauvegarde(JSON.stringify(EXEMPLE))?.situation).toEqual(EXEMPLE.situation);
  });
});
