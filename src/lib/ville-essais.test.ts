import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error module du jeu, écrit en JavaScript
import { articlesDe, couleursItem, pourMiroir } from "../../public/ville/js/articles.js";
// @ts-expect-error module du miroir, écrit en JavaScript
import { lireCoffret, POSES_PERMISES } from "../../public/essayage/coffret.js";

type Item = [string, ...unknown[]];
type Teinte = { hex: string; nom: string; paillete: boolean };
type Article = { nom: string; type: string; essai: string; poses: { zone: string; fini: string }[]; teintes: Teinte[] };
type Regle = { nom?: string; poses?: string[]; essai?: string; teintes?: string[]; pailletes?: number[] };
const lire = (f: string) => JSON.parse(readFileSync(path.join(process.cwd(), "public/ville/catalogue", f), "utf8"));
const coffrets: Record<string, { items?: Item[]; cure?: string[] }> = lire("coffrets.json");
const maquillage: { palettes: Record<string, { fards: string; noms?: string[] }> } = lire("maquillage.json");
const essais: { types: Record<string, Regle>; coffrets: Record<string, Regle[]>; palettes: Record<string, string | { dedans: string[] }> } = lire("essais.json");
const donnees = { coffrets, maquillage, essais };
const trouver = (_: unknown, r: string) => ({ ref: r, name: `Produit ${r}` });
const marque = { products: [{ name: "Microbiote" }, { name: "Slim" }] };
const articles = (ref: string): { palette: boolean; articles: Article[] } => articlesDe({ ref, name: "Essai" }, marque, donnees, trouver);
const pose = (s: string) => { const [z, f] = s.split(":"); return POSES_PERMISES[z]?.includes(f) === true; };

describe("essais des coffrets et palettes", () => {
  it("chaque type d'objet d'un coffret a sa règle, avec des poses connues du miroir", () => {
    for (const c of Object.values(coffrets)) for (const [t] of c.items ?? []) if (!["bandeau", "poignets", "manucure", "sticks", "plaquette", "effervescent"].includes(t)) expect(essais.types, t).toHaveProperty(t);
    for (const r of Object.values(essais.types)) for (const p of r.poses ?? []) expect(pose(p), p).toBe(true);
  });

  it.each(Object.entries(essais.coffrets))("coffret %s : une ligne par article, noms et teintes à leur place", (ref, regles) => {
    const items = coffrets[ref].items!; expect(regles.length).toBe(items.length);
    regles.forEach((r, i) => {
      const n = couleursItem(items[i]).length;
      if (r.teintes) expect(r.teintes.length, `${ref} ${r.nom}`).toBe(n);
      for (const k of r.pailletes ?? []) expect(k).toBeLessThan(n);
      for (const p of r.poses ?? []) expect(pose(p), p).toBe(true);
    });
  });

  it("chaque palette du catalogue propose toutes ses teintes", () => {
    for (const [ref, p] of Object.entries(maquillage.palettes)) {
      const L = articles(ref); expect(L.palette).toBe(true);
      expect(L.articles.flatMap((a) => a.teintes).length).toBeGreaterThanOrEqual(p.fards.split(",").length);
      for (const a of L.articles) for (const v of a.poses) expect(pose(`${v.zone}:${v.fini}`)).toBe(true);
    }
    for (const ref of Object.keys(essais.palettes)) expect(maquillage.palettes).toHaveProperty(ref);
    expect(articles("10507").articles.map((a) => a.nom).sort()).toEqual(["Blush", "Bronzer", "Enlumineur", "Fards à paupières"]);
  });

  it("tout coffret d'au moins deux produits se teste, sauf ceux d'accessoires", () => {
    const sans = Object.entries(coffrets).filter(([ref, c]) => (c.cure ?? c.items ?? []).length > 1 && !articles(ref).articles.length).map(([r]) => r);
    expect(sans).toEqual(["10610"]);
    for (const ref of Object.keys(coffrets)) { const N = articles(ref).articles.map((a) => a.nom); expect(new Set(N).size, ref).toBe(N.length); }
  });

  it("Mirror Kiss Set : trois huiles, trois teintes, posées sur les lèvres", () => {
    const L = articles("8490"); expect(L.articles.map((a) => a.nom)).toEqual(["N°1 Passionate", "N°3 Charming", "N°5 French Kiss"]);
    const m = lireCoffret(JSON.stringify(pourMiroir({ name: "Mirror Kiss Set" }, L, L.articles[1], 0)));
    expect(m.nom).toBe("Mirror Kiss Set"); expect(m.choix).toEqual([1, 0]);
    expect(m.produits[1]).toMatchObject({ nom: "N°3 Charming", fini: "huile", poses: ["levres"] });
  });

  it("le miroir accepte tous les coffrets et palettes sans rien perdre", () => {
    for (const ref of [...Object.keys(coffrets), ...Object.keys(maquillage.palettes)]) {
      const L = articles(ref), poses = L.articles.filter((a) => a.poses.length); if (!poses.length) continue;
      const m = lireCoffret(JSON.stringify(pourMiroir({ name: "Essai" }, L, poses.at(-1), 0)));
      expect(m.produits.map((p: Article) => p.teintes.length), ref).toEqual(poses.map((a) => a.teintes.length)); expect(m.choix[0]).toBe(poses.length - 1);
    }
  });

  it("le miroir refuse une adresse trafiquée", () => {
    for (const t of [null, "", "{", "[]", "3", "null", '{"articles":3}', '{"articles":[null,{"poses":[["constructor","x"]],"teintes":[["#ffffff","a"]]}]}', '{"articles":[{"poses":[["levres","gloss"]],"teintes":[["red;x","a"]]}]}']) expect(lireCoffret(t)).toBeNull();
    const m = lireCoffret(JSON.stringify({ nom: "x".repeat(500), articles: [{ nom: {}, poses: [["levres", "gloss"], ["levres", "<b>"]], teintes: [["#ff0000", 4]] }], choix: [9, -1] }));
    expect(m.nom.length).toBe(64); expect(m.produits[0]).toMatchObject({ nom: "Produit", poses: ["levres"] }); expect(m.produits[0].teintes[0].nom).toBe("Teinte 1"); expect(m.choix).toEqual([0, 0]);
  });
});
