import { test, expect } from "@playwright/test";

// Labo de rendu (public/ville/labo) : les trois versions de la boutique Jozz doivent s'ouvrir et dessiner quelque chose.

type Labo = { erreur?: string; jeu: { infos: () => { objets: number } } };

test.describe("Labo de rendu de la ville", () => {
  test.setTimeout(120_000);

  test("la page de comparaison affiche les images et les mesures", async ({ page }) => {
    await page.goto("/ville/labo");
    await expect(page.locator("#mesures tr")).toHaveCount(5);
    await page.getByLabel("Caisse").check({ force: true });
    await expect(page.locator("#droite")).toHaveAttribute("src", "captures/b-caisse.webp");
    await expect.poll(() => page.locator("#droite").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBe(1600);
  });

  for (const v of ["a", "b", "c"]) {
    test(`la version ${v.toUpperCase()} s'affiche sans erreur`, async ({ page }) => {
      const erreurs: string[] = [];
      page.on("pageerror", (e) => erreurs.push(e.message));
      page.on("console", (m) => { if (m.type() === "error") erreurs.push(m.text()); });
      await page.goto(`/ville/labo/visite.html?v=${v}&fixe`);
      await page.waitForFunction(() => "__labo" in window, null, { timeout: 100_000 });
      const objets = await page.evaluate(() => { const l = (window as unknown as { __labo: Labo }).__labo; return l.erreur ?? l.jeu.infos().objets; });
      expect(erreurs).toEqual([]);
      expect(objets).toBeGreaterThan(5);
    });
  }
});
