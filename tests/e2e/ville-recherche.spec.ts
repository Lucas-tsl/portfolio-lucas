import { test, expect, type Page } from "@playwright/test";

// La recherche par le sens : le panneau, le trajet jusqu'au produit, et la recherche par mots quand l'IA ne répond pas.

type Jeu = {
  settings: { quality: string };
  applySettings: () => void;
  zone: { brand: { id: string } } | null;
  REPERE: { objet: { userData: { product: { name: string } } } | null };
};
const jeu = <T,>(page: Page, f: (g: Jeu) => T) => page.evaluate(`(${f.toString()})(window.__game)`) as Promise<T>;
const presser = (page: Page, s: string) => page.locator(s).first().evaluate((b: HTMLElement) => b.click());
async function entrer(page: Page) {
  await page.goto("/ville/index.html");
  await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
  await jeu(page, (g) => { g.settings.quality = "low"; g.applySettings(); });
  await page.locator("#go").click();
  await expect(page.locator("#cAction")).toBeVisible();
}

test.describe("La recherche dans la ville", () => {
  test.setTimeout(240_000);

  test("trouve par le sens, mène au produit, et n'envoie pas un message de santé", async ({ page }) => {
    const erreurs: string[] = [], envois: string[] = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    await page.route("**/api/ville-recherche", async (route) => {
      envois.push(route.request().postData() ?? "");
      await route.fulfill({ json: { mode: "sens", produits: [{ boutique: "senteurs", ref: "674" }, { boutique: "physiomins", ref: "190" }, { boutique: "pureden", ref: "13058" }] } });
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    await entrer(page);
    await page.keyboard.press("KeyR");
    await expect(page.locator("#recherche")).toBeVisible();
    await page.locator("#recherche input").fill("je suis enceinte");
    await page.locator("#recherche input").press("Enter");
    await expect(page.locator(".rcEtat")).toContainText("avis médical");
    expect(envois).toEqual([]);
    await page.locator("#recherche input").fill("un truc doux pour l'hiver");
    await page.locator("#recherche input").press("Enter");
    await expect(page.locator(".rcListe li")).toHaveCount(3);
    await expect(page.locator(".rcListe li").first()).toContainText("Tendre Madeleine");
    expect(envois).toHaveLength(1);
    // Échap ferme la recherche, le menu la rouvre
    await page.keyboard.press("Escape");
    await expect(page.locator("#recherche")).toBeHidden();
    await presser(page, '#pause [data-b="recherche"]');
    await expect(page.locator("#recherche")).toBeVisible();
    await page.locator(".rcListe li").nth(2).locator(".plein").click();
    await expect(page.locator("#recherche")).toBeHidden();
    await expect.poll(() => jeu(page, (g) => g.zone?.brand.id)).toBe("pureden");
    expect(await jeu(page, (g) => g.REPERE.objet?.userData.product.name)).toMatch(/Crème Riche/i);
    expect(erreurs).toEqual([]);
  });

  test("cherche avec les mots quand l'IA ne répond pas, sur téléphone", async ({ browser }) => {
    const contexte = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const page = await contexte.newPage();
    await page.route("**/api/ville-recherche", (route) => route.abort());
    await entrer(page);
    await presser(page, "#cMenu");
    await presser(page, '#pause [data-b="recherche"]');
    await expect(page.locator("#pause")).toBeHidden();
    await page.locator("#recherche input").fill("crème solaire");
    await page.locator("#recherche .rcOk").tap();
    await expect(page.locator(".rcEtat")).toContainText("Recherche par mots");
    await expect(page.locator(".rcListe li").first()).toContainText("Solaire");
    expect(await page.locator("#recherche").evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    await page.locator(".rcListe li").first().locator("button").nth(1).tap();
    await expect(page.locator("#inspect")).toBeVisible({ timeout: 15_000 });
    await contexte.close();
  });
});
