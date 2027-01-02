import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import projets from "../../../content/site/projets.json";
import { contenusDePage } from "./pages";
import { cheminDocument, documentParId } from "./documents";
import { trouver } from "./reperes";

describe("contenusDePage", () => {
  it("vise le projet affiché", () => {
    const [c] = contenusDePage(`/projects/${projets.projets[0].id}`);
    expect(c).toMatchObject({ nom: "projets", pas: [["projets", projets.projets[0].id]] });
  });
  it("vise l'article affiché, pas le forum", () => {
    expect(contenusDePage("/blog/core-web-vitals-guide/")).toEqual([{ type: "article", nom: "core-web-vitals-guide", titre: "Article" }]);
    expect(contenusDePage("/blog/forum")).toEqual([{ type: "document", nom: "blog", titre: "Textes du forum", pas: ["forum"] }]);
    expect(contenusDePage("/blog/forum/12")).toEqual([]);
  });
  it("ne cite que des documents existants", () => {
    for (const page of ["/", "/projects", "/about", "/cv", "/formations", "/outils", "/outils/simulateur-logement", "/outils/toeic", "/blog", "/blog/forum", "/blog/forum/nouvelle", "/blog/forum/charte", "/mentions-legales", "/politique-confidentialite", "/accessibilite", "/projects/ville-groupe-novi/boutiques", "/projects/ville-groupe-novi/boutiques/jozz-beauty", `/projects/${projets.projets[0].id}`, "/saito", "/saito/saito-faq", "/saito/veille", "/master", "/master/these", "/master/these/gestion"]) {
      const contenus = contenusDePage(page);
      expect(contenus.length).toBeGreaterThan(0);
      for (const c of contenus) {
        const document = documentParId(c.nom)!;
        expect(document).toBeDefined();
        const valeurs = JSON.parse(readFileSync(cheminDocument(c.nom), "utf8"));
        if (c.type === "document" && c.pas) expect(trouver(document.champs, valeurs, c.pas), `${page} ${c.titre}`).not.toBeNull();
      }
    }
  });
  it("ne propose rien ailleurs", () => {
    expect(contenusDePage("/fiche-produit-dotations")).toEqual([]);
    expect(contenusDePage("/projects/ville-groupe-novi/boutiques/inconnue")).toEqual([]);
  });
});
