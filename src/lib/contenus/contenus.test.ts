import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readContentDocument } from "@/lib/content";
import { CHAMPS_ARTICLE, SLUG_ARTICLE, cheminArticle, ecrireArticle, lireArticle } from "./articles";
import { modele, ranger, verifier, type Champ, type Valeurs } from "./champs";
import { DOCUMENTS, cheminDocument } from "./documents";
import { depuisBase64, versBase64 } from "./github";

describe.each(DOCUMENTS.map((d) => [d.id, d] as const))("content/site/%s.json", (id, doc) => {
  const { maj, ...valeurs } = JSON.parse(readFileSync(cheminDocument(id), "utf8")) as Valeurs;
  it("est accepté par l'éditeur, sans champ oublié", () => {
    expect(verifier(doc.champs, valeurs)).toEqual([]);
    expect(maj).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("ressort identique d'un enregistrement sans modification", () => {
    expect(JSON.stringify(ranger(doc.champs, valeurs))).toBe(JSON.stringify(valeurs));
  });
});

describe("articles", () => {
  const slugs = readdirSync("content/blog").map((f) => f.replace(/\.md$/, ""));
  it.each(slugs)("%s ressort identique, vu par le site", (slug) => {
    expect(slug).toMatch(SLUG_ARTICLE);
    const { valeurs, autres } = lireArticle(readFileSync(cheminArticle(slug), "utf8"));
    expect(verifier(CHAMPS_ARTICLE, valeurs)).toEqual([]);
    const relu = lireArticle(ecrireArticle(valeurs, autres));
    expect(relu).toEqual({ valeurs, autres });
    const site = readContentDocument("content/blog", slug)!;
    expect(valeurs.corps).toBe(site.body);
    for (const [cle, v] of Object.entries(valeurs)) if (cle !== "corps") expect(site.frontmatter[cle], cle).toEqual(v);
  });
  it("neutralise ce qui casserait l'en-tête", () => {
    const texte = ecrireArticle({ title: 'Un "mot"\n---\nstatus: "x"', tags: ["a,b"], corps: "Texte" }, []);
    expect(lireArticle(texte)).toEqual({ valeurs: { title: "Un « mot » --- status: « x »", tags: ["a b"], corps: "Texte" }, autres: [] });
  });
});

describe("verifier", () => {
  const champs: Champ[] = [
    { type: "texte", nom: "titre", label: "Titre", requis: true, max: 5 },
    { type: "texte", nom: "lien", label: "Lien", format: "lien" },
    { type: "liste", nom: "items", label: "Éléments", element: "élément", titre: "id", unique: "id", champs: [{ type: "texte", nom: "id", label: "Id", requis: true }] },
  ];
  const chemins = (v: unknown) => verifier(champs, v).map((e) => e.chemin);
  it("refuse les champs manquants, trop longs, inconnus, en double et les liens dangereux", () => {
    expect(chemins({})).toEqual(["titre"]);
    expect(chemins({ titre: "trop long", autre: 1 })).toEqual(["autre", "titre"]);
    expect(chemins({ titre: "ok", lien: "javascript:alert(1)" })).toEqual(["lien"]);
    expect(chemins({ titre: "ok", lien: "//pirate.fr" })).toEqual(["lien"]);
    expect(chemins({ titre: "ok", items: [{ id: "a" }, { id: "a" }] })).toEqual(["items.1.id"]);
    expect(chemins({ titre: ["ok"], items: {} })).toEqual(["titre", "items"]);
    expect(chemins(null)).toEqual([""]);
  });
  it("prépare un élément vide avec ses champs obligatoires", () => {
    expect(modele(champs)).toEqual({ titre: "" });
  });
});

it("garde les accents et les emojis dans les échanges avec GitHub", () => {
  expect(depuisBase64(versBase64("Été à Bordeaux 🌊"))).toBe("Été à Bordeaux 🌊");
});
