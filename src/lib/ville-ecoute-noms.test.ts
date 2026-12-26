import { describe, expect, it } from "vitest";
import dits from "../../public/ville/catalogue/prononciations.json";
import envies from "../../public/ville/catalogue/envies.json";
import { nommes } from "../../public/ville/js/vendeur-savoir.js";
import entendus from "./ville-ecoute-noms.essais.json";
import { corrigerNoms } from "./ville-ecoute";
import { BOUTIQUES, fichesDe } from "./ville-vendeur";

describe("noms étrangers dits au micro", () => {
  // Ce que Whisper a vraiment écrit en écoutant le nom à gauche
  it.each(entendus.noms)("« %s » : %s", (nom, entendu) => {
    const L = nommes(fichesDe("jozz") as never, corrigerNoms("jozz", entendu)) as { nom: string }[];
    expect(L.slice(0, 3).map((f) => f.nom)).toContain(nom);
  });
  it("garde la phrase autour du nom", () => {
    expect(corrigerNoms("jozz", "Bonjour, vous avez ne l'y pas faire en stock ?")).toBe("Bonjour, vous avez The Lip Affair en stock ?");
    expect(corrigerNoms("jozz", "Je cherche The Lip Affair.")).toBe("Je cherche The Lip Affair.");
  });
  it("ne change pas une phrase ordinaire, dans aucune boutique", () => {
    const phrases = [...entendus.ordinaires, ...[envies.types, envies.produits].flatMap((b) => Object.values(b)).flatMap((o) => Object.values(o as Record<string, string[]>)).flat()];
    for (const b of BOUTIQUES) for (const p of phrases) expect(corrigerNoms(b, p)).toBe(p);
  }, 30_000);
  it("chaque mot étranger décrit sert à un produit du catalogue", () => {
    const vus = new Set(BOUTIQUES.flatMap((b) => fichesDe(b)).flatMap((f) => f.nom.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z]+/g) ?? []));
    expect(Object.keys(dits).filter((m) => m !== "_" && !vus.has(m))).toEqual([]);
  });
});
