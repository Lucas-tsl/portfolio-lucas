import { expect, test, type Page } from "@playwright/test";

// La ville en anglais est fabriquée par tools/ville/anglais/generer.mjs : elle doit démarrer et répondre comme la française.
type Jeu = {
  start: () => void; shelves: unknown[]; walkers: unknown[]; settings: { quality: string }; applySettings: () => void;
  VENDEURS: { V: Map<string, { p: { root: { getWorldPosition: (v: unknown) => { x: number; z: number } } } }>; ouvrir: (b: unknown) => void };
  player: { pos: { x: number; z: number; clone: () => unknown } }; zone: { brand: { id: string } } | null;
};
const jeu = <T,>(page: Page, f: (g: Jeu) => T) => page.evaluate(`(${f.toString()})(window.__game)`) as Promise<T>;

test("la ville anglaise démarre, le vendeur répond en anglais et les prix sont à l'anglaise", async ({ page }) => {
  test.setTimeout(180_000);
  const erreurs: string[] = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  const voix: string[] = [];
  page.on("response", (r) => { if (r.url().endsWith(".mp3") && r.url().includes("/voix")) voix.push(`${r.status()} ${new URL(r.url()).pathname.replace(/[^/]+$/, "")}`); });
  await page.goto("/ville/en/index.html");
  await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#langue")).toHaveAttribute("href", "/ville/");
  await page.locator("#go").click();
  await jeu(page, (g) => {
    g.settings.quality = "low"; g.applySettings();
    const v = g.VENDEURS.V.get("senteurs")!.p.root.getWorldPosition(g.player.pos.clone());
    g.player.pos.x = v.x * 0.75; g.player.pos.z = v.z * 0.75;
  });
  await expect.poll(() => jeu(page, (g) => g.zone?.brand.id), { timeout: 20_000 }).toBe("senteurs");
  await jeu(page, (g) => g.VENDEURS.ouvrir(g.zone!.brand));
  // le vendeur salue avec sa voix anglaise, jamais avec la française
  await expect.poll(() => [...new Set(voix)].filter((v) => !v.startsWith("206")), { timeout: 20_000 }).toEqual(["200 /ville/voix-en/"]);
  const champ = page.locator("#vendeur input");
  await champ.fill("How much is Vanille Chocolat?");
  await champ.press("Enter");
  await expect(page.locator("#vendeur")).toContainText("€20 for 15 ml", { timeout: 20_000 });
  await champ.fill("I am pregnant, which perfume?");
  await champ.press("Enter");
  await expect(page.locator("#vendeur")).toContainText(/don’t give medical advice/);
  expect(erreurs).toEqual([]);
});
