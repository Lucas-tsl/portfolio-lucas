import { describe, expect, it } from "vitest";
import { construireRapport } from "./portfolio-stats";
import { redigerResume } from "./resume-hebdo";

const DIMANCHE = new Date("2026-12-27T07:00:00Z");
const ligne = (day: string, kind: string, item: string, count: number) => ({ day, kind, item, count });

describe("résumé du lundi", () => {
  it("compte la semaine passée, du lundi au dimanche, et la compare à celle d'avant", () => {
    const r = construireRapport(
      [ligne("2026-12-20", "visite", "", 5), ligne("2026-12-21", "visite", "", 1), ligne("2026-12-27", "visite", "", 2), ligne("2026-12-27", "page", "/cv", 4), ligne("2026-12-27", "source", "LinkedIn", 2)],
      7, "2026-12-01", DIMANCHE
    );
    const { sujet, texte } = redigerResume(r, [{ ref: "LT-1", created_at: "2026-12-22T10:00:00Z", name: "Ada" }]);
    expect(sujet).toBe("[Portfolio] 3 visites cette semaine, 1 demande sans réponse");
    expect(texte).toContain("Semaine du 21 décembre au 27 décembre : 3 visites, contre 5 la semaine d'avant, et 4 pages vues.");
    expect(texte).toContain("  4  CV");
    expect(texte).toContain("  2  LinkedIn");
    expect(texte).toContain("22 décembre, Ada (LT-1)");
  });
  it("reste lisible sans aucune donnée", () => {
    const { sujet, texte } = redigerResume(construireRapport([], 7, null, DIMANCHE), []);
    expect(sujet).toBe("[Portfolio] 0 visite cette semaine");
    expect(texte).toContain("Aucune demande en attente.");
    expect(texte).not.toContain("Pages les plus vues");
  });
});
