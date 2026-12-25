import { test, expect, type Page } from "@playwright/test";

// Le miroir d'essayage sur téléphone : on en sort d'un geste, et la caméra s'éteint.
type Fenetre = { __game: { openMirror: () => void }; __pistes?: MediaStreamTrack[] };

test.use({
  hasTouch: true, isMobile: true, viewport: { width: 890, height: 411 }, permissions: ["camera"],
  launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] },
});

test.describe("Quitter le miroir d'essayage sur téléphone", () => {
  test.setTimeout(240_000);

  const ouvrir = async (page: Page) => {
    await page.evaluate(() => (window as unknown as Fenetre).__game.openMirror());
    const miroir = page.frameLocator("#mirror iframe");
    await miroir.getByRole("button", { name: "Activer la caméra" }).tap();
    await expect.poll(() => camera(page), { timeout: 30_000 }).toBe("live");
    return miroir;
  };
  const camera = (page: Page) => page.evaluate(() => (window as unknown as Fenetre).__pistes?.at(-1)?.readyState);

  test("par le bouton comme par le retour du téléphone, sans perdre la ville", async ({ page }) => {
    // Garde les pistes de la caméra dans la page du jeu, pour les suivre une fois le miroir fermé
    await page.addInitScript(() => {
      if (window.parent === window) return;
      const md = navigator.mediaDevices, demander = md.getUserMedia.bind(md);
      md.getUserMedia = async (c) => { const f = await demander(c), p = window.parent as unknown as Fenetre; (p.__pistes ??= []).push(...f.getTracks()); return f; };
    });
    await page.goto("/ville/index.html");
    await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
    await page.locator("#go").tap();
    const adresse = page.url();

    const miroir = await ouvrir(page), sortie = miroir.getByRole("button", { name: "Quitter l’essayage" });
    for (const [width, height] of [[890, 411], [667, 331], [412, 780]]) {
      await page.setViewportSize({ width, height });
      await expect(sortie).toBeInViewport({ ratio: 1 });
    }
    await page.setViewportSize({ width: 890, height: 411 });
    await sortie.tap();
    await expect(page.locator("#mirror")).toHaveCount(0);
    expect(await camera(page)).toBe("ended");

    await ouvrir(page);
    await page.evaluate(() => history.back());
    await expect(page.locator("#mirror")).toHaveCount(0);
    expect(await camera(page)).toBe("ended");
    expect(page.url()).toBe(adresse);
    await expect(page.locator("#cMenu")).toBeVisible();
  });
});
