import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { attendues, bilan, fichier, LANGUES } from "../../scripts/traductions.mjs";
import { adresse, alternatives, langueDe, memePage, resteEnFrancais, traducteur } from "./langues";
import { nomPage } from "@/app/admin/noms-pages";

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: vi.fn() }));
import { normaliserPage } from "@/lib/portfolio-stats";

const lire = (f: string) => JSON.parse(readFileSync(f, "utf8")) as Record<string, string>;
const tries = (texte: string, motif: RegExp) => (texte.match(motif) ?? []).sort();

describe.each(LANGUES)("traductions %s", (langue) => {
  // Une phrase modifiée depuis l'admin s'affiche en français en attendant sa traduction : signalée, sans bloquer la mise en ligne
  it("presque toutes les phrases sont traduites", () => {
    const { manquantes } = bilan(langue);
    if (manquantes.length) console.warn(`${langue} : ${manquantes.length} phrase(s) à traduire, voir node scripts/traductions.mjs`);
    expect(manquantes.length).toBeLessThan(150);
  });

  it.each(Object.keys(attendues()))("garde les valeurs à remplacer, les liens et le gras (%s)", (prefixe) => {
    for (const [francais, traduction] of Object.entries(lire(fichier(prefixe, langue)))) {
      expect(traduction.trim(), francais).not.toBe("");
      expect(tries(traduction, /\{\w+\}|\]\([^)]*\)|\*\*/g), francais).toEqual(tries(francais, /\{\w+\}|\]\([^)]*\)|\*\*/g));
    }
  });
});

describe("adresses par langue", () => {
  it("ne change d'adresse que pour les pages traduites", () => {
    expect(adresse("/", "en")).toBe("/en");
    expect(adresse("/#contact", "ja")).toBe("/ja#contact");
    expect(adresse("/projects/navi", "es")).toBe("/es/projects/navi");
    expect(adresse("/en/cv", "fr")).toBe("/cv");
    expect(adresse("/blog", "en")).toBe("/blog");
    expect(adresse("https://x.fr/", "en")).toBe("https://x.fr/");
    expect(resteEnFrancais("/saito", "en")).toBe(true);
    expect(resteEnFrancais("/cv", "en")).toBe(false);
  });
  it("retrouve la langue et la même page ailleurs", () => {
    expect(langueDe("/ja/about")).toBe("ja");
    expect(langueDe("/en/blog")).toBe("fr");
    expect(langueDe("/essayage")).toBe("fr");
    expect(memePage("/en/projects/navi", "fr")).toBe("/projects/navi");
    expect(memePage("/blog", "en")).toBe("/en");
    expect(alternatives("/cv", "en")).toMatchObject({ canonical: expect.stringMatching(/\/en\/cv$/), languages: { "x-default": expect.stringMatching(/\.fr\/cv$/) } });
  });
  it("compte les pages traduites dans les statistiques, avec un nom lisible", () => {
    expect(normaliserPage("/en")).toBe("/en");
    expect(normaliserPage("/ja/projects/navi/")).toBe("/ja/projects/navi");
    expect(normaliserPage("/en/projects/inconnu")).toBeNull();
    expect(normaliserPage("/en/blog")).toBeNull();
    expect(nomPage("/en/cv")).toBe("CV (English)");
  });
});

it("traduit les textes d'un objet, pas ses identifiants", () => {
  const t = traducteur({ Accueil: "Home", "{n} projets": "{n} projects" });
  expect(t({ id: "Accueil", titre: "Accueil", liste: ["Accueil", "Inconnu"] })).toEqual({ id: "Accueil", titre: "Home", liste: ["Home", "Inconnu"] });
  expect(t("{n} projets", { n: 3 })).toBe("3 projects");
});
