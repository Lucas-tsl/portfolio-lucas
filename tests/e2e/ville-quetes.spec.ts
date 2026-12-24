import { test, expect, type Page } from "@playwright/test";

// Quêtes et mini-jeux de la ville (public/ville/js/quetes) : chaque jeu est joué du début à la fin, par ses vrais boutons.

type Objet = { userData: { kind: string; libelle?: string; brand?: { id: string }; product?: { ref?: string; gid?: string; name: string } } };
type Jeu = {
  player: { pos: { x: number; z: number } };
  interactables: Objet[];
  quetes: {
    interagir: (o: Objet) => boolean; carnet: () => void; lancer: (j: string) => void; plan: boolean; parcours: [number, number][];
    ui: { ouvert: boolean; clore: () => void };
    chasse: { commencer: () => void; etape: () => { b: string; ref: string } | undefined; finale: { t: number } | null };
    jeux: { commande: { jeu: { n: number; t: number; p: { ref: string } } | null }; course: { etat: { n: number; t: number } | null } };
    progres: { etat: { chasse: { faites: number; cours: { n: number } | null }; trace: number[] | null; parfums: { nom: string }[]; jeux: Record<string, { fois: number; etoiles: number; record: number | null }> } };
  };
};
declare global { interface Window { __game: Jeu } }

async function entrer(page: Page) {
  const erreurs: string[] = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.setViewportSize({ width: 960, height: 600 });
  await page.goto("/ville/index.html");
  await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
  await page.locator("#pseudo").fill("TestQuetes");
  await page.locator("#go").click();
  await expect(page.locator('#pause [data-b="quetes"]')).not.toHaveClass(/hidden/);
  return erreurs;
}
const jeu = (page: Page, id: string) => page.evaluate((j) => window.__game.quetes.progres.etat.jeux[j], id);

test.describe("Quêtes de la ville", () => {
  test.setTimeout(240_000);

  test("la chasse aux quatre sceaux va de la première énigme au coffre ouvert", async ({ page }) => {
    const erreurs = await entrer(page);
    await page.evaluate(() => window.__game.quetes.carnet());
    await page.locator("#q [data-chasse]").click();
    await expect(page.locator("#qHud")).toContainText("Sceau 1 sur 4");
    await page.keyboard.press("h"); // la souris est prise par le jeu : l'indice a sa touche
    await expect(page.locator("#qHud")).toContainText("Me guider");
    for (let i = 1; i <= 4; i++) {
      const r = await page.evaluate(() => {
        const { interactables, quetes } = window.__game, q = quetes.chasse.etape()!;
        const bon = (o: Objet) => o.userData.brand?.id === q.b && (q.ref.startsWith("g:") ? o.userData.product?.gid === q.ref.slice(2) : o.userData.product?.ref === q.ref);
        const L = interactables.filter((o) => o.userData.kind === "product" && o.userData.product);
        return { faux: quetes.interagir(L.find((o) => !bon(o))!), vrai: quetes.interagir(L.find(bon)!) };
      });
      expect(r).toEqual({ faux: false, vrai: true });
      expect(await page.evaluate(() => window.__game.quetes.progres.etat.chasse.cours?.n)).toBe(i);
    }
    await page.evaluate(() => { const g = window.__game; g.quetes.interagir(g.interactables.find((o) => o.userData.libelle?.includes("coffre"))!); });
    await expect.poll(() => page.evaluate(() => window.__game.quetes.chasse.finale?.t ?? 0), { timeout: 60_000 }).toBeGreaterThan(1.3);
    await page.keyboard.press("Space"); // passer la cinématique
    await expect.poll(() => page.evaluate(() => window.__game.quetes.progres.etat.chasse.faites)).toBe(1);
    await expect.poll(() => page.evaluate(() => window.__game.quetes.plan)).toBe(false);
    await page.keyboard.press("j");
    await expect(page.locator("#q")).toContainText("Coffre ouvert 1 fois");
    await page.keyboard.press("Escape");
    await expect(page.locator("#q")).toHaveCount(0);
    expect(erreurs).toEqual([]);
  });

  test("un parfum composé à l'atelier est jugé, gardé et retrouvé après rechargement", async ({ page }) => {
    const erreurs = await entrer(page);
    await page.evaluate(() => window.__game.quetes.lancer("parfum"));
    await page.locator("#q .qcom").nth(1).click();
    await expect(page.locator("#q [data-fin]")).toBeDisabled();
    for (const etage of ["tete", "coeur", "fond"]) {
      await page.locator(`#q [data-e="${etage}"]`).click();
      for (let i = 0; i < 5; i++) await page.locator("#q [data-p]").first().click();
    }
    await page.locator("#q [data-fin]").click();
    await expect(page.locator("#q")).toContainText("Le verdict");
    await page.locator("#qNom").fill("Brume <b>d'essai</b>");
    const [fiche] = await Promise.all([page.waitForEvent("download"), page.locator("#q [data-fiche]").click()]);
    expect(fiche.suggestedFilename()).toMatch(/^parfum-.*\.png$/);
    await page.locator("#q [data-garder]").click();
    expect((await jeu(page, "parfum")).fois).toBe(1);
    await page.reload();
    await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
    await page.locator("#go").click();
    await page.evaluate(() => window.__game.quetes.carnet());
    await expect(page.locator("#q .qparf button")).toHaveText("Brume <b>d'essai</b>");
    expect(erreurs).toEqual([]);
  });

  test("les teintes et l'herbier se jouent jusqu'au score", async ({ page }) => {
    const erreurs = await entrer(page);
    await page.evaluate(() => window.__game.quetes.lancer("teintes"));
    for (let i = 1; i <= 5; i++) {
      await expect(page.locator("#q")).toContainText(`Teinte ${i} sur 5`);
      await page.locator("#q [data-p]").nth(2).fill("4");
      await page.locator("#q [data-ok]").click();
      await page.locator("#q footer .qb").click();
    }
    await expect(page.locator("#q")).toContainText("de ressemblance en moyenne");
    expect((await jeu(page, "teintes")).fois).toBe(1);

    await page.evaluate(() => { window.__game.quetes.ui.clore(); window.__game.quetes.lancer("herbier"); });
    const noms = await page.locator("#q .qcarte .face em").allTextContents();
    expect(noms).toHaveLength(16);
    for (const nom of new Set(noms)) {
      const paire = noms.flatMap((n, i) => (n === nom ? [i] : []));
      expect(paire).toHaveLength(2);
      for (const i of paire) await page.locator(`#q .qcarte[data-i="${i}"]`).click();
    }
    await expect(page.locator("#q")).toContainText("8 essais", { timeout: 15_000 });
    expect(await jeu(page, "herbier")).toMatchObject({ fois: 1, etoiles: 3, record: 8 });
    expect(erreurs).toEqual([]);
  });

  test("la commande minute compte les bons produits et sanctionne les erreurs", async ({ page }) => {
    const erreurs = await entrer(page);
    await page.evaluate(() => { const p = window.__game.player.pos; p.x = 17; p.z = 0; window.__game.quetes.lancer("commande"); });
    await page.locator("#q [data-go]").click();
    await expect(page.locator("#qHud")).toContainText("Rayon");
    const r = await page.evaluate(() => {
      const { interactables, quetes } = window.__game, L = interactables.filter((o) => o.userData.kind === "product" && o.userData.brand?.id === "physiomins"), c = quetes.jeux.commande;
      const avant = c.jeu!.t, ref = c.jeu!.p.ref;
      quetes.interagir(L.find((o) => o.userData.product?.ref !== ref)!);
      const perdu = avant - c.jeu!.t;
      quetes.interagir(L.find((o) => o.userData.product?.ref === c.jeu!.p.ref)!);
      const n = c.jeu!.n; c.jeu!.t = 0.01;
      return { perdu, n };
    });
    expect(r.perdu).toBeCloseTo(4); expect(r.n).toBe(1);
    await expect(page.locator("#q")).toContainText("Commande terminée");
    expect(await jeu(page, "commande")).toMatchObject({ fois: 1, record: 1 });
    expect(erreurs).toEqual([]);
  });

  test("la ronde des boutiques enregistre un temps et un fantôme", async ({ page }) => {
    const erreurs = await entrer(page);
    await page.evaluate(() => window.__game.quetes.lancer("course"));
    await page.locator("#q [data-go]").click();
    await page.evaluate(() => {   // avance d'un mètre par image vers la prochaine porte, une fois le départ donné
      const g = window.__game, pas = () => {
        const e = g.quetes.jeux.course.etat; if (!e) return;
        if (e.t > 0) { const [x, z] = g.quetes.parcours[e.n], p = g.player.pos, d = Math.hypot(x - p.x, z - p.z) || 1, k = Math.min(1, d) / d; p.x += (x - p.x) * k; p.z += (z - p.z) * k; }
        requestAnimationFrame(pas);
      }; pas();
    });
    await expect(page.locator("#q")).toContainText(/Médaille|Tour bouclé/, { timeout: 150_000 });
    const c = await jeu(page, "course"); expect(c.fois).toBe(1); expect(c.record).toBeGreaterThan(1);
    expect(await page.evaluate(() => window.__game.quetes.progres.etat.trace?.length ?? 0)).toBeGreaterThan(30);
    await page.locator("#q [data-re]").click();
    await expect(page.locator("#qHud")).toContainText("Porte 1 sur 10");
    await page.keyboard.press("x");
    await expect(page.locator("#qHud")).toBeHidden();
    expect(erreurs).toEqual([]);
  });

  test("la ville reste jouable sans le fichier des quêtes", async ({ page }) => {
    const erreurs: string[] = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    await page.route("**/catalogue/quetes.json", (r) => r.abort());
    await page.goto("/ville/index.html");
    await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
    await page.locator("#go").click();
    await expect(page.locator("#cadre")).toBeVisible();
    await expect(page.locator('#pause [data-b="quetes"]')).toHaveClass(/hidden/);
    expect(erreurs).toEqual([]);
  });
});
