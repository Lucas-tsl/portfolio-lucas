import { test, expect, type Page } from "@playwright/test";

// Saisons et météo de la ville (public/ville/js/meteo.js) : chaque ambiance se dessine sans erreur de shader,
// le spectacle de Noël démarre, et la préférence de mouvement réduit est respectée.
type Jeu = {
  settings: Record<string, string>;
  applySettings: () => void;
  meteo: { temps: string; sol: number; nuit: number; enSpectacle: boolean; saison: () => string; spectacle: () => void; ciel: { eclair: number }; noel: { enVol: boolean }; chutes: { objets: { visible: boolean }[] } };
};
const jeu = <T,>(page: Page, f: (g: Jeu) => T) => page.evaluate(`(${f.toString()})(window.__game)`) as Promise<T>;

async function ouvrir(page: Page, suite: string) {
  const erreurs: string[] = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && /THREE|shader|WebGL/i.test(m.text())) erreurs.push(m.text()); });
  await page.setViewportSize({ width: 800, height: 450 });
  await page.goto("/ville/index.html" + suite);
  await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
  await page.locator("#pseudo").fill("TestAuto");
  await page.locator("#go").click();
  return erreurs;
}

test.describe("Météo et saisons de la ville", () => {
  test.setTimeout(240_000);

  test("les saisons et les temps s'enchaînent sans erreur", async ({ page }) => {
    const erreurs = await ouvrir(page, "");
    for (const [theme, meteo] of [["noel", "neige"], ["printemps", "pluie"], ["ete", "orage"], ["automne", "brouillard"], ["hiver", "tempete"]]) {
      await page.evaluate(([t, m]) => { const g = (window as unknown as { __game: Jeu }).__game; g.settings.theme = t; g.settings.meteo = m; g.applySettings(); }, [theme, meteo]);
      await expect.poll(() => jeu(page, (g) => g.meteo.saison() + " " + g.meteo.temps), { timeout: 30_000 }).toBe(`${theme} ${meteo}`);
    }
    expect(erreurs).toEqual([]);
  });

  test("le spectacle de Noël fait tomber la nuit et appelle le traîneau", async ({ page }) => {
    const erreurs = await ouvrir(page, "?saison=noel&meteo=neige");
    expect(await jeu(page, (g) => g.meteo.sol)).toBeGreaterThan(0.5);
    await jeu(page, (g) => { g.settings.time = "day"; g.meteo.spectacle(); });
    await expect.poll(() => jeu(page, (g) => g.meteo.enSpectacle && g.meteo.nuit > 0.6 && g.meteo.noel.enVol), { timeout: 90_000 }).toBe(true);
    expect(erreurs).toEqual([]);
  });

  test("mouvement réduit : ni éclair ni traîneau", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const erreurs = await ouvrir(page, "?saison=noel&meteo=orage");
    await jeu(page, (g) => { g.meteo.spectacle(); });
    await page.waitForTimeout(12_000);
    expect(await jeu(page, (g) => [g.meteo.ciel.eclair, g.meteo.noel.enVol])).toEqual([0, false]);
    expect(erreurs).toEqual([]);
  });
});
