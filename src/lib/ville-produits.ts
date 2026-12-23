// Produits présentés dans la ville, regroupés par marque et par type, d'après les fichiers du jeu.
// Lecture du système de fichiers : à n'utiliser que dans des pages générées au build.
import { readFileSync } from "node:fs";
import path from "node:path";
import { MARQUES_NOVI, type MarqueNovi } from "@/data/marques-novi";

/** `detail` : contenances, nombre de teintes ou contenu d'une cure ou d'un coffret, quand le catalogue le dit */
export type ProduitVille = { nom: string; type: string; url: string; detail?: string };
export type FamilleVille = { titre: string; membres: { nom: string; url: string; fait: string }[] };
export type BoutiqueVille = MarqueNovi & { total: number; types: { type: string; produits: ProduitVille[] }[]; familles: FamilleVille[] };

type Conseils = {
  familles: Record<string, { titre: string; membres: Record<string, string> }[]>;
  coffrets: Record<string, Record<string, string[]>>;
};

const lire = <T,>(f: string): T => JSON.parse(readFileSync(path.join(process.cwd(), "public", f), "utf8"));
const enumerer = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l.at(-1)}` : l[0]);

export function boutiquesVille(): BoutiqueVille[] {
  const gamme = lire<Record<string, { produits: { id: string; nom: string; type: string; url: string }[] }>>("ville/catalogue/gamme.json");
  const sites = lire<Record<string, Record<string, { url?: string; contenances?: Record<string, unknown> }>>>("ville/catalogue/sites.json");
  const jozz = lire<{ produits: { id: string; nom: string; type: string; url: string; teintes: unknown[] }[] }>("essayage/catalogue.json").produits;
  const contenus = lire<Record<string, { cure?: string[] }>>("ville/catalogue/coffrets.json");
  const conseils = lire<Conseils>("ville/catalogue/conseils.json");

  return MARQUES_NOVI.map((m) => {
    const lus = sites[m.id] ?? {}, aJour = Object.keys(lus).length > 0;
    // un produit retiré du site de la marque quitte aussi cette page, comme dans le jeu
    const catalogue = gamme[m.id].produits.filter((p) => !aJour || lus[p.id]);
    // mêmes références que le jeu : « 657 » pour le catalogue, « g:satin-silk » pour la gamme permanente, « @Nom » pour un produit vedette
    const parRef = new Map<string, ProduitVille>([
      ...catalogue.map((p) => [p.id, { nom: p.nom, type: p.type, url: lus[p.id]?.url ?? p.url }] as const),
      ...(m.id === "jozz" ? jozz.map((p) => [`g:${p.id}`, { nom: p.nom, type: p.type, url: p.url, detail: p.teintes.length > 1 ? `${p.teintes.length} teintes` : undefined }] as const) : []),
    ]);
    const trouver = (ref: string) => (ref.startsWith("@") ? m.vedettes.find((v) => v.nom.startsWith(ref.slice(1))) : parRef.get(ref));

    for (const { id } of catalogue) {
      const produit = parRef.get(id)!;
      const ml = Object.keys(lus[id]?.contenances ?? {}).sort((a, b) => +a - +b);
      const refs = contenus[id]?.cure ?? conseils.coffrets[m.id]?.[id] ?? [];
      const noms = [...new Set(refs.map((r) => trouver(r)?.nom))];
      if (ml.length) produit.detail = `${enumerer(ml)} ml`;
      // un contenu incomplet (produit retiré du site) n'est pas affiché
      else if (noms.length && noms.every((n) => n !== undefined)) produit.detail = `avec ${enumerer(noms as string[])}`;
    }

    const uniques = [...new Map([...m.vedettes, ...parRef.values()].map((p) => [p.url, p] as const)).values()];
    const types = [...new Set(uniques.map((p) => p.type))].map((type) => ({ type, produits: uniques.filter((p) => p.type === type).sort((a, b) => a.nom.localeCompare(b.nom, "fr")) }));
    const familles = (conseils.familles[m.id] ?? [])
      .map(({ titre, membres }) => ({ titre, membres: Object.entries(membres).flatMap(([ref, fait]) => { const p = trouver(ref); return p ? [{ nom: p.nom, url: p.url, fait }] : []; }) }))
      .filter((f) => f.membres.length > 1);
    return { ...m, total: uniques.length, types: types.sort((a, b) => b.produits.length - a.produits.length), familles };
  });
}
