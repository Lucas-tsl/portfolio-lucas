// Produits présentés dans la ville, regroupés par marque et par type, d'après les fichiers du jeu.
// Lecture du système de fichiers : à n'utiliser que dans des pages générées au build.
import { readFileSync } from "node:fs";
import path from "node:path";
import { MARQUES_NOVI, type MarqueNovi } from "@/data/marques-novi";

export type ProduitVille = { nom: string; type: string; url: string };
export type BoutiqueVille = MarqueNovi & { total: number; types: { type: string; produits: ProduitVille[] }[] };

const lire = <T,>(f: string): T => JSON.parse(readFileSync(path.join(process.cwd(), "public", f), "utf8"));

export function boutiquesVille(): BoutiqueVille[] {
  const gamme = lire<Record<string, { produits: { id: string; nom: string; type: string; url: string }[] }>>("ville/catalogue/gamme.json");
  const sites = lire<Record<string, Record<string, { url?: string }>>>("ville/catalogue/sites.json");
  const jozz = lire<{ produits: { nom: string; type: string; url: string }[] }>("essayage/catalogue.json").produits;
  return MARQUES_NOVI.map((m) => {
    const lus = sites[m.id] ?? {}, aJour = Object.keys(lus).length > 0;
    const tous: ProduitVille[] = [
      ...m.vedettes,
      // un produit retiré du site de la marque quitte aussi cette page, comme dans le jeu
      ...gamme[m.id].produits.filter((p) => !aJour || lus[p.id]).map((p) => ({ nom: p.nom, type: p.type, url: lus[p.id]?.url ?? p.url })),
      ...(m.id === "jozz" ? jozz.map(({ nom, type, url }) => ({ nom, type, url })) : []),
    ];
    const uniques = [...new Map(tous.map((p) => [p.url, p])).values()];
    const types = [...new Set(uniques.map((p) => p.type))].map((type) => ({ type, produits: uniques.filter((p) => p.type === type).sort((a, b) => a.nom.localeCompare(b.nom, "fr")) }));
    return { ...m, total: uniques.length, types: types.sort((a, b) => b.produits.length - a.produits.length) };
  });
}
