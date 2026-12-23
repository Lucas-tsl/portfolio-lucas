import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { OCCASIONS, ajouts, prixDe, produitsDe, version } from "../../public/essayage/versions.js";

// Looks du miroir d'essayage : chaque modèle ne doit citer que des produits et des teintes du catalogue.
const lire = (f: string) => JSON.parse(readFileSync(path.join(process.cwd(), "public/essayage", f), "utf8"));
type Produit = { id: string; zone: string | null; fini: string | null; prix: number; teintes: { nom: string }[] };
type Choix = [string, string] | null;
type Look = { id: string; nom: string; fards: Record<string, string | null>; trait: Choix; levres: Choix; contour: Choix; blush: Choix; bronzer: Choix; enlumineur: Choix; preparation: string[]; occasions: string[] };
const produits: Produit[] = lire("catalogue.json").produits;
const looks: Look[] = lire("looks.json").looks;
const produit = (id: string) => produits.find((p) => p.id === id);

describe("looks du miroir d'essayage", () => {
  it("ont des identifiants uniques", () => {
    expect(new Set(looks.map((l) => l.id)).size).toBe(looks.length);
  });

  it.each(looks.map((l) => [l.nom, l] as const))("%s ne cite que des teintes du catalogue", (_, look) => {
    for (const teinte of Object.values(look.fards)) if (teinte) expect(produit("trio-3-wishes")?.teintes.map((t) => t.nom)).toContain(teinte);
    for (const cle of ["trait", "levres", "contour", "blush", "bronzer", "enlumineur"] as const) {
      const choix = look[cle];
      if (!choix) continue;
      expect(produit(choix[0])?.teintes.map((t) => t.nom)).toContain(choix[1]);
      const p = produit(choix[0]);
      if (cle === "trait") expect(p?.zone).toBe("liner");
      if (cle === "levres") expect(p?.zone === "levres" && p.fini !== "contour").toBe(true);
      if (cle === "contour" || cle === "blush" || cle === "bronzer" || cle === "enlumineur") expect(p?.fini).toBe(cle);
    }
    for (const id of look.preparation) expect(produit(id)?.teintes).toEqual([]);
  });

  it("couvrent chaque occasion avec au moins deux looks", () => {
    const connues = Object.keys(OCCASIONS);
    for (const look of looks) for (const o of look.occasions) expect(connues).toContain(o);
    for (const o of connues) expect(looks.filter((l) => l.occasions.includes(o)).length).toBeGreaterThanOrEqual(2);
  });

  it.each(looks.map((l) => [l.nom, l] as const))("%s : light < complet ≤ full face, sans produit inventé", (_, look) => {
    const [light, complet, full] = ["light", "complet", "full"].map((n) => version(look, n, produits));
    expect(prixDe(light, produits)).toBeLessThan(prixDe(complet, produits) + 0.01);
    expect(prixDe(complet, produits)).toBeLessThanOrEqual(prixDe(full, produits));
    expect(produitsDe(light).every((id) => produitsDe(complet).includes(id))).toBe(true);
    expect(ajouts(full, complet, produits)).toEqual([]);
    for (const id of produitsDe(full)) expect(produit(id)).toBeDefined();
  });
});
