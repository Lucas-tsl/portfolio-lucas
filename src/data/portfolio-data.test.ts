import { describe, expect, it } from "vitest";
import { projects } from "./portfolio-data";

// Les cartes de /projects suivent un gabarit fixe (résumé sur 3 lignes au plus) :
// chaque projet doit fournir un résumé court, distinct de sa description complète.
describe("résumés des cartes projet", () => {
  it.each(projects.map((p) => [p.id, p.summary] as const))("%s a un résumé de 140 caractères au plus", (_id, summary) => {
    expect(summary.trim().length).toBeGreaterThan(40);
    expect(summary.length).toBeLessThanOrEqual(140);
  });

  it("les identifiants de projet sont uniques", () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
