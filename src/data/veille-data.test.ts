import { describe, expect, it } from "vitest";
import { saitoPlugins } from "./saito-data";
import { plateformesTestees, resultat } from "./veille-data";

describe("tableau de compatibilité", () => {
  it.each(plateformesTestees.map((p) => [p.nom, p] as const))("%s : chaque extension de la gamme a sa ligne", (nom, p) => {
    const attendues = saitoPlugins.filter((e) => (e.platforms as string[]).includes(nom)).map((e) => e.slug);
    expect(p.modules.map((m) => m.extension).toSorted()).toEqual(attendues.toSorted());
  });

  it("ne cite que des versions du tableau, jamais dans les deux listes", () => {
    for (const p of plateformesTestees) for (const m of p.modules) {
      const citees = [...(m.compatibles ?? []), ...(m.incompatibles ?? [])];
      expect(citees.filter((v) => !p.versions.includes(v)), m.extension).toEqual([]);
      expect(new Set(citees).size, m.extension).toBe(citees.length);
    }
  });

  it("dit « non testé » plutôt que compatible quand rien n'est noté", () => {
    expect(resultat({ extension: "x" }, "9")).toBe("non-teste");
    expect(resultat({ extension: "x", compatibles: ["8"], incompatibles: ["9"] }, "9")).toBe("incompatible");
  });
});
