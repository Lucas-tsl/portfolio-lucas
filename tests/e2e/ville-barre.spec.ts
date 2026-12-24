import { test, expect, type Page } from "@playwright/test";

// La barre du bas de la ville : un panneau à la fois, et un bouton d'action qui suit la visite.

type Point = { x: number; y: number; z: number };
type Jeu = {
  settings: { quality: string };
  applySettings: () => void;
  zone: { brand: { id: string } } | null;
  player: { pos: Point & { clone: () => Point } };
  cart: { q: number }[];
  VENDEURS: { V: Map<string, { etat: string; p: { root: { getWorldPosition: (v: unknown) => Point } } }> };
};
const jeu = <T,>(page: Page, f: (g: Jeu) => T) => page.evaluate(`(${f.toString()})(window.__game)`) as Promise<T>;
// La souris appartient au jeu pendant la visite : on active les boutons comme le fait le clavier.
const presser = (page: Page, s: string) => page.locator(s).evaluate((b: HTMLElement) => b.click());

test.describe("La barre de la ville", () => {
  test.setTimeout(240_000);

  test("mène de la place jusqu'au panier avec le seul bouton d'action", async ({ page }) => {
    const erreurs: string[] = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/ville/index.html");
    await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
    await expect(page.locator("#barre")).toBeHidden();
    await jeu(page, (g) => { g.settings.quality = "low"; g.applySettings(); });
    await page.locator("#go").click();
    const action = page.locator("#bAction");
    await expect(action).toContainText("Choisir une boutique");

    // un seul panneau à la fois
    await page.keyboard.press("KeyT");
    await expect(page.locator("#plan")).toBeVisible();
    await presser(page, '#barre [data-b="panier"]');
    await expect(page.locator("#plan")).toBeHidden();
    await expect(page.locator("#quiz")).toBeVisible();
    await presser(page, '#barre [data-b="visiteurs"]');
    await expect(page.locator("#quiz")).toBeHidden();
    await expect(page.locator("#visiteurs h2")).toBeVisible();
    await presser(page, '#barre [data-b="menu"]');
    await expect(page.locator("#visiteurs h2")).toBeHidden();
    await expect(page.locator("#pause")).toBeVisible();
    await presser(page, "#bAction");
    await expect(page.locator("#pause")).toBeHidden();

    // en boutique : parler, suivre, prendre, ajouter
    await jeu(page, (g) => { const v = g.VENDEURS.V.get("pureden")!.p.root.getWorldPosition(g.player.pos.clone()); g.player.pos.x = v.x * 0.75; g.player.pos.z = v.z * 0.75; });
    await expect(page.locator("#bLieu")).toContainText("Pur Eden", { timeout: 20_000 });
    await expect(action).toContainText("Parler à");
    await presser(page, "#bAction");
    await expect(page.locator("#vendeur")).toBeVisible();
    await page.locator("#vendeur input").fill("Où est la crème solaire ?");
    await page.locator("#vendeur input").press("Enter");
    await expect(action).toContainText("Me montrer le rayon", { timeout: 15_000 });
    await presser(page, "#bAction");
    await expect(page.locator("#vendeurSuivi")).toBeVisible();
    await expect(action).toContainText("Prendre ce produit");
    await presser(page, "#bAction");
    await expect(page.locator("#inspect")).toBeVisible({ timeout: 15_000 });
    await expect(action).toContainText(/Ajouter · \d+,\d\d/);
    await page.keyboard.press("KeyT");
    await expect.poll(() => jeu(page, (g) => g.cart.reduce((n, l) => n + l.q, 0))).toBe(1);
    await expect(page.locator('#barre [data-b="panier"] b')).toHaveText("1");
    expect(erreurs).toEqual([]);
  });
});
