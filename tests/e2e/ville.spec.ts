import { test, expect, type Page } from "@playwright/test";

// Mini-jeu « La ville du Groupe Novi » (public/ville) : vérifie que la ville se charge sans erreur
// et que ses écrans principaux s'ouvrent. Le serveur de chat n'existe pas en local : le jeu doit
// alors afficher la pastille d'état et rester jouable seul.

type Game = {
  talkToDev: () => void;
  openInspectFor: (target: unknown) => void;
  shelves: { userData: { product: { name: string } } }[];
};

async function enterCity(page: Page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/ville/index.html");
  // Écran de chargement terminé (textures, logos) puis écran d'accueil
  await expect(page.locator("#loader")).toBeHidden({ timeout: 60_000 });
  await expect(page.locator("#start")).toBeVisible();
  await page.locator("#pseudo").fill("TestAuto");
  await page.locator("#go").click();
}

test.describe("La ville du Groupe Novi", () => {
  test.setTimeout(120_000);

  test("se charge sans erreur JavaScript et affiche l'état du salon", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await enterCity(page);
    // Pas de serveur de chat en local : la pastille de connexion doit apparaître
    await expect(page.locator("#netStatus")).toBeVisible({ timeout: 10_000 });
    await expect(page.locator("#netStatusTxt")).toContainText(/salon|serveur/i);
    expect(errors).toEqual([]);
  });

  test("le créateur ouvre le carnet du projet", async ({ page }) => {
    await enterCity(page);
    await page.evaluate(() => (window as unknown as { __game: Game }).__game.talkToDev());
    // Le carnet s'ouvre 0,9 s après la réplique ; sur une machine chargée (4 villes 3D en parallèle) il faut plus de marge
    await expect(page.locator("#about")).toBeVisible({ timeout: 15_000 });
    await page.locator('.cxTabs button[data-cx="dev"]').click();
    await expect(page.locator("#about")).toContainText("v1.0");
  });

  test("la fiche produit s'ouvre avec un lien boutique marqué", async ({ page }) => {
    await enterCity(page);
    const name = await page.evaluate(() => {
      const g = (window as unknown as { __game: Game }).__game;
      const shelf = g.shelves[0];
      g.openInspectFor(shelf);
      return shelf.userData.product.name;
    });
    await expect(page.locator("#insName")).toHaveText(name);
    const href = await page.locator("#insBuy").getAttribute("href");
    expect(href).toContain("utm_source=portfolio");
    expect(href).toContain("utm_content=acheter");
  });

  test("l'API des statistiques refuse les envois d'un autre site", async ({ request }) => {
    const res = await request.post("/api/ville-stats", {
      headers: { Origin: "https://exemple-pirate.test", "Content-Type": "application/json" },
      data: { events: [{ kind: "session" }] },
    });
    expect(res.status()).toBe(403);
  });
});
