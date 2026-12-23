import { describe, expect, it } from "vitest";
import { CONFORT, LUMIERES, propre, vueFiltres } from "../../public/essayage/filtres.js";

describe("filtre de confort du miroir", () => {
  it("est coupé tant que la personne ne l'active pas", () => {
    expect(propre(null).actif).toBe(false);
    expect(propre({ actif: "oui" }).actif).toBe(false);
  });
  it("ignore un réglage enregistré abîmé", () => {
    expect(propre({ actif: true, lisse: 9, repos: "x", lumiere: "inconnue", prereglage: "zzz" })).toMatchObject({ actif: true, lisse: 1, repos: 0, lumiere: "naturelle", prereglage: null });
  });
  it("n'utilise que des lumières connues et rappelle que ce n'est pas l'effet des produits", () => {
    for (const p of Object.values(CONFORT)) expect(Object.keys(LUMIERES)).toContain(p.v.lumiere);
    expect(vueFiltres(propre(null))).toContain("ce n’est pas l’effet des produits");
  });
});
