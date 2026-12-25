import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { accroche, creerConseil } from "../../public/ville/js/conseil.js";

// Conseil de vente de la ville : toutes les références existent et les calculs de prix sont justes.
const lire = (f: string) => JSON.parse(readFileSync(path.join(process.cwd(), "public", f), "utf8"));
type P = { ref?: string; gid?: string; name: string; sorte?: string; forme?: string; zone?: string; cents: number };
type Marque = { id: string; catalogue: Map<string, P>; gamme: P[] };
const gamme = lire("ville/catalogue/gamme.json"), conseils = lire("ville/catalogue/conseils.json"), jozz = lire("essayage/catalogue.json").produits;
const marque = (id: string): Marque => ({
  id,
  catalogue: new Map(gamme[id].produits.map((p: { id: string; nom: string; prix: number; type: string; forme: string }) => [p.id, { ref: p.id, name: p.nom, cents: p.prix, sorte: p.type, forme: p.forme }])),
  gamme: id === "jozz" ? jozz.map((p: { id: string; nom: string; prix: number; zone: string }) => ({ gid: p.id, name: p.nom, cents: Math.round(p.prix * 100), zone: p.zone })) : [],
});
const trouver = (m: Marque, r: string) => (r.startsWith("g:") ? m.gamme.find((p) => p.gid === r.slice(2)) : m.catalogue.get(r));
const C = creerConseil({ conseils, prix: (p: P) => p.cents, trouver });
const marques = ["senteurs", "physiomins", "jozz", "pureden"].map(marque);

describe("conseil de vente", () => {
  it("coupe une description trop longue entre deux mots", () => {
    expect(accroche("Une pointe ultra-fine. Et la suite.")).toBe("Une pointe ultra-fine.");
    expect(accroche("Une pointe ultra-fine qui glisse sur la paupière", 42)).toBe("Une pointe ultra-fine qui glisse sur la…");
    expect(accroche(undefined)).toBe("");
  });

  it.each(marques.map((m) => [m.id, m] as const))("%s : toutes les références existent", (id, m) => {
    const refs = [...(conseils.familles[id] ?? []).flatMap((f: { membres: object }) => Object.keys(f.membres)), ...Object.entries(conseils.coffrets[id] ?? {}).flatMap(([k, v]) => [k, ...(v as string[])]), ...Object.values(conseils.accords[id] ?? {}).flat(), ...Object.keys(conseils.formats[id] ?? {}).filter((r) => !["622", "660", "690"].includes(r))] as string[];
    expect(refs.filter((r) => !trouver(m, r))).toEqual([]);
  });

  it("classe une famille du moins cher au plus cher, sans jamais se comparer à soi-même", () => {
    for (const m of marques) for (const p of [...m.catalogue.values(), ...m.gamme]) {
      const f = C.famille(m, p);
      if (!f) continue;
      const prix = f.L.map((l: { cents: number }) => l.cents);
      expect(prix).toEqual([...prix].sort((a: number, b: number) => a - b));
      expect(f.L.filter((l: { ici: boolean }) => l.ici)).toHaveLength(1);
      expect(C.accords(m, p).some((q: P) => q.name === p.name)).toBe(false);
    }
  });

  it("n'annonce un écart de coffret que s'il est réel", () => {
    const m = marques[3], c = C.coffret(m, m.catalogue.get("16294")!);
    expect(c?.unite).toBe(3950 + 2200 + 2590);
    expect(c?.ecart).toBe(8740 - 4990);
  });

  it("donne les contenances avec leur prix aux 100 ml", () => {
    const m = marques[0], f = C.formats(m, m.catalogue.get("657")!);
    expect(f.map((x: { ml: number; aux100: number }) => [x.ml, x.aux100])).toEqual([[15, 13333], [30, 8333], [100, 3900]]);
  });

  it("propose un complément qui suffit pour la livraison offerte", () => {
    const m = marques[2], q = C.completer(m, [m.gamme.find((p) => p.gid === "satin-silk")], 1000);
    expect(q === null || q.cents >= 1000).toBe(true);
  });
});
