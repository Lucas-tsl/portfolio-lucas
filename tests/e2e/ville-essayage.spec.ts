import { test, expect, type Page } from "@playwright/test";

// Le miroir d'essayage sur téléphone : on en sort d'un geste, et la caméra s'éteint.
type Fenetre = { __sens: string[]; __game: { openMirror: () => void }; __pistes?: MediaStreamTrack[] };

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
      if (window.parent === window) {   // plein écran d'Android, où la ville impose le paysage
        const sens: string[] = ((window as unknown as Fenetre).__sens = []);
        Object.defineProperty(document, "fullscreenElement", { get: () => document.documentElement });
        Object.assign(screen.orientation, { lock: async (s: string) => { sens.push(s); }, unlock: () => { sens.push("libre"); } });
        return;
      }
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
    // Le téléphone tourne librement dans le miroir, la ville reprend le paysage à la sortie
    expect((await page.evaluate(() => (window as unknown as Fenetre).__sens)).slice(-2)).toEqual(["libre", "landscape"]);

    await ouvrir(page);
    await page.evaluate(() => history.back());
    await expect(page.locator("#mirror")).toHaveCount(0);
    expect(await camera(page)).toBe("ended");
    expect(page.url()).toBe(adresse);
    await expect(page.locator("#cMenu")).toBeVisible();
  });

  test("tenu droit, on se voit pendant qu'on choisit ses teintes", async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 780 });
    await page.goto("/essayage/index.html");
    await page.getByRole("button", { name: "Activer la caméra" }).tap();
    const bouton = (name: string) => page.getByRole("button", { name, exact: true });
    await expect(bouton("Couper la caméra")).toBeVisible({ timeout: 30_000 });

    // L'image garde les deux tiers de l'écran, les outils restent sur son bord droit
    const image = page.locator("#vue"), hauteur = async () => (await image.boundingBox())!.height;
    expect(await hauteur()).toBeGreaterThan(780 * 0.66);
    for (const nom of ["Filtre", "Avant", "Prendre une photo", "Couper la caméra"]) expect((await bouton(nom).boundingBox())!.x).toBeGreaterThan(412 * 0.8);

    // Choisir une teinte ne réduit pas l'image et ne déplace pas la rangée
    await page.getByRole("tab", { name: "Lèvres" }).tap();
    const teinte = page.locator("#rapide [data-pose=levres]").nth(2), rangee = page.locator(".rangee");
    await teinte.scrollIntoViewIfNeeded();
    const place = await rangee.evaluate((e) => e.scrollLeft);
    await teinte.tap();
    await expect(teinte).toHaveAttribute("aria-pressed", "true");
    expect(await rangee.evaluate((e) => e.scrollLeft)).toBe(place);
    expect(await hauteur()).toBeGreaterThan(780 * 0.66);

    // Le panneau complet se déplie et se replie, l'image reste visible
    await bouton("Détails").tap();
    await expect(page.locator("#contenu")).toBeVisible();
    expect(await hauteur()).toBeGreaterThan(780 * 0.35);
    await bouton("Réduire").tap();
    await expect(page.locator("#contenu")).toBeHidden();
  });
});
