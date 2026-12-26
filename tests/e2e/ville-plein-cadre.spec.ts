import { test, expect, type Page } from "@playwright/test";

// L'interface plein cadre de la ville : un menu unique, un panneau à la fois, le vendeur en sous-titres, et une action qui suit la visite.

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

test.describe("Le plein cadre de la ville", () => {
  test.setTimeout(240_000);

  test("mène de la place jusqu'au panier avec le seul bouton d'action", async ({ page }) => {
    const erreurs: string[] = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/ville/index.html");
    await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
    await expect(page.locator("#cadre")).toBeHidden();
    await jeu(page, (g) => { g.settings.quality = "low"; g.applySettings(); });
    await page.locator("#go").click();
    const action = page.locator("#cAction");
    await expect(action).toContainText("Choisir une boutique");

    // un seul panneau à la fois
    await page.keyboard.press("KeyT");
    await expect(page.locator("#plan")).toBeVisible();
    await expect(page.locator("#plan #minimap")).toBeVisible();
    await expect(action).toBeHidden();
    await presser(page, '#pause [data-b="panier"]');
    await expect(page.locator("#plan")).toBeHidden();
    await expect(page.locator("#quiz")).toBeVisible();
    await presser(page, '#pause [data-b="visiteurs"]');
    await expect(page.locator("#quiz")).toBeHidden();
    await expect(page.locator("#visiteurs h2")).toBeVisible();
    await presser(page, "#cMenu");
    await expect(page.locator("#visiteurs h2")).toBeHidden();
    await expect(page.locator("#cMenu")).toContainText("Menu");
    await page.waitForTimeout(700); // le jeu reprend la souris
    await presser(page, "#cMenu");
    await expect(page.locator("#pause")).toBeVisible();
    await expect(page.locator("#pause #minimap")).toBeVisible();
    for (const nom of ["Rechercher un produit", "Plan de la ville", "Panier", "Quêtes", "Visiteurs et chat", "Mon personnage", "Paramètres", "Statistiques", "Commandes", "À propos et règles", "Retour au portfolio"])
      await expect(page.locator("#pause .gmBtn", { hasText: nom })).toBeVisible();
    await presser(page, "#resume");
    await expect(page.locator("#pause")).toBeHidden();

    // en boutique : parler, suivre, prendre, ajouter
    await jeu(page, (g) => { const v = g.VENDEURS.V.get("pureden")!.p.root.getWorldPosition(g.player.pos.clone()); g.player.pos.x = v.x * 0.75; g.player.pos.z = v.z * 0.75; });
    await expect(page.locator("#cLieu")).toContainText("Pur Eden", { timeout: 20_000 });
    await expect(action).toContainText("Parler à");
    await presser(page, "#cAction");
    await expect(page.locator("#vendeur")).toBeVisible();
    await page.locator("#vendeur input").fill("Où est la crème solaire ?");
    await page.locator("#vendeur input").press("Enter");
    await expect(page.locator("#vendeur .vdCarte img").first()).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("#vendeur .vdMsg:visible")).toHaveCount(2); // la question et la réponse
    await presser(page, "#vendeur .vdRelire");
    await expect(page.locator("#vendeur .vdMsg:visible")).toHaveCount(3);
    await page.locator("#vendeur .vdCarte .plein").first().evaluate((b) => (b as HTMLElement).click());
    await expect(page.locator("#vendeurSuivi")).toBeVisible();
    await expect(action).toContainText("Prendre ce produit");
    await presser(page, "#cAction");
    await expect(page.locator("#inspect")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("#insAdd")).toContainText(/Ajouter au panier · \d+,\d\d/);
    // Écran d'ordinateur portable : les trois boutons d'achat restent entiers, sous le texte qui défile
    const taille = page.viewportSize()!;
    for (const height of [778, 600]) {
      await page.setViewportSize({ width: 1280, height });
      const corps = (await page.locator("#insCorps").boundingBox())!;
      for (const id of ["#insAdd", "#insBuy", "#insLink"]) {
        const b = (await page.locator(id).boundingBox())!;
        expect(b.y, id).toBeGreaterThanOrEqual(corps.y + corps.height - 1);
        expect(b.y + b.height, id).toBeLessThanOrEqual(height);
      }
    }
    await page.setViewportSize(taille);
    await page.keyboard.press("KeyT");
    await expect.poll(() => jeu(page, (g) => g.cart.reduce((n, l) => n + l.q, 0))).toBe(1);
    await expect(page.locator("#cPanier b")).toHaveText("1");
    expect(erreurs).toEqual([]);
  });

  test("montre les informations du produit sans défiler sur téléphone", async ({ browser }) => {
    const contexte = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const page = await contexte.newPage();
    await page.goto("/ville/index.html");
    await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
    await page.evaluate(`(() => { const g = window.__game; g.settings.quality = "low"; g.applySettings(); g.start(); g.openInspect(g.shelves.find((o) => o.userData.product.ref === "657")); })()`);
    await expect(page.locator("#inspect")).toBeVisible();
    const boite = async (s: string) => (await page.locator(s).boundingBox())!;
    for (const [width, height] of [[844, 390], [740, 360], [412, 840]]) {
      await page.setViewportSize({ width, height });
      // le parfum a le plus de boutons : photos, contenances et onglets ; deux lignes d'informations restent lisibles dessous
      await expect.poll(async () => { const c = await boite("#insCorps"); return c.y + c.height - (await boite("#insPText")).y; }, { message: `${width} × ${height}` }).toBeGreaterThan(60);
      const achat = await boite("#insAdd"), zoom = await boite("#insZoom"), fiche = await boite("#insSheet");
      expect(achat.y + achat.height).toBeLessThanOrEqual(height);
      expect(zoom.x + zoom.width <= fiche.x || zoom.y + zoom.height <= fiche.y, "le zoom ne couvre pas la fiche").toBe(true);
    }
    // les photos et le lien vers la fiche complète restent accessibles
    await expect(page.locator("#insThumbs button").first()).toBeVisible();
    await expect(page.locator("#insCorps #insLink")).toBeVisible();
    await presser(page, "#insThumbs [data-video='site-vanille-chocolat']");
    await expect(page.locator("#vidCadre")).toBeVisible();
    // de retour sur grand écran, le lien reprend sa place sous les boutons d'achat
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator(".insCta #insLink")).toBeVisible();
    await contexte.close();
  });
});
