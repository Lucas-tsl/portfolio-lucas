import { describe, expect, it } from "vitest";
import projets from "../../../content/site/projets.json";
import { contenusDePage } from "./pages";
import { documentParId } from "./documents";

describe("contenusDePage", () => {
  it("vise le projet affiché", () => {
    const [c] = contenusDePage(`/projects/${projets.projets[0].id}`);
    expect(c).toMatchObject({ nom: "projets", element: { liste: "projets", cle: "id", valeur: projets.projets[0].id } });
  });
  it("vise l'article affiché, pas le forum", () => {
    expect(contenusDePage("/blog/core-web-vitals-guide/")).toEqual([{ type: "article", nom: "core-web-vitals-guide", titre: "Article" }]);
    expect(contenusDePage("/blog/forum")).toEqual([]);
    expect(contenusDePage("/blog/forum/12")).toEqual([]);
  });
  it("ne cite que des documents existants", () => {
    for (const page of ["/", "/projects", "/about", "/cv", "/formations", "/outils", "/saito", "/saito/saito-faq", "/master", "/master/these", "/master/these/gestion"]) {
      const contenus = contenusDePage(page);
      expect(contenus.length).toBeGreaterThan(0);
      for (const c of contenus) expect(documentParId(c.nom)).toBeDefined();
    }
  });
  it("ne propose rien ailleurs", () => {
    expect(contenusDePage("/mentions-legales")).toEqual([]);
    expect(contenusDePage("/projects/ville-groupe-novi/boutiques")).toEqual([]);
  });
});
