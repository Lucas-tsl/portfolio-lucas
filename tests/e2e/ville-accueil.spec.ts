import { test, expect } from "@playwright/test";

// L'accueil de la ville sur téléphone : on entre sans défiler, et aucun bouton n'en touche un autre.
test.describe("L'accueil de la ville sur téléphone", () => {
  test.use({ hasTouch: true, isMobile: true });
  test.setTimeout(240_000);

  test("montre « Entrer » dès le premier écran, en portrait comme en paysage", async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 780 });
    await page.goto("/ville/index.html");
    await expect(page.locator("#loadFond")).toHaveJSProperty("complete", true);
    await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
    await expect(page.locator("#crosshair")).toBeHidden();
    expect(await page.evaluate(() => (window as unknown as { __game: { quality: string } }).__game.quality), "qualité haute par défaut sur téléphone").toBe("high");
    for (const [width, height] of [[412, 780], [360, 600], [890, 411], [667, 331]]) {
      await page.setViewportSize({ width, height });
      for (const id of ["#langue", "#pseudo", "#go"]) {
        const b = (await page.locator(id).boundingBox())!;
        expect(b.y, `${id} ${width}x${height}`).toBeGreaterThanOrEqual(0);
        expect(b.y + b.height, `${id} ${width}x${height}`).toBeLessThanOrEqual(height);
      }
    }
    await page.setViewportSize({ width: 412, height: 780 });
    const [a, b] = await Promise.all(["#aboutBtn", ".heroLiens a"].map(async (s) => (await page.locator(s).boundingBox())!));
    expect(b.x >= a.x + a.width + 8 || b.y >= a.y + a.height + 8).toBe(true);
  });
});
