import { test, expect, type Page } from "@playwright/test";

// Les chantiers de la ville se croisent : vendeurs, quêtes, gestes et visiteurs partagent le clavier et l'écran.

type Produit = { kind: string; product: { ref?: string; name: string }; brand: { id: string } };
type Jeu = {
  zone: { brand: { id: string } } | null;
  player: { pos: { x: number; z: number; clone: () => { x: number; z: number } } };
  settings: { quality: string };
  applySettings: () => void;
  interactables: { userData: Produit }[];
  MULTI: { roue: { ouverte: boolean; ouvrir: () => void } };
  VENDEURS: {
    ouvert: string | null;
    V: Map<string, { p: { root: { getWorldPosition: (v: unknown) => { x: number; z: number } } } }>;
    ouvrir: (b: unknown) => void;
    fermer: () => void;
    envoyer: (t: string) => Promise<void>;
  };
  quetes: { donnees: { enigmes: Record<string, { ref: string }[]> }; progres: { etat: { chasse: { cours: { etapes: { b: string; ref: string }[]; n: number; indice: boolean } | null } } }; chasse: { commencer: () => void } };
};

const jeu = <T,>(page: Page, f: (g: Jeu) => T) => page.evaluate(`(${f.toString()})(window.__game)`) as Promise<T>;

async function chezSenteurs(page: Page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/ville/index.html");
  await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
  await page.locator("#pseudo").fill("TestAuto");
  await page.locator("#go").click();
  await jeu(page, (g) => {
    g.settings.quality = "low"; g.applySettings();
    const v = g.VENDEURS.V.get("senteurs")!.p.root.getWorldPosition(g.player.pos.clone());
    g.player.pos.x = v.x * 0.75; g.player.pos.z = v.z * 0.75;
  });
  await expect.poll(() => jeu(page, (g) => g.zone?.brand.id), { timeout: 20_000 }).toBe("senteurs");
}

test.describe("La ville, tous les chantiers ensemble", () => {
  test.setTimeout(240_000);

  test("vendeur, carnet de quêtes et roue de gestes ne se superposent pas", async ({ page }) => {
    const erreurs: string[] = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    await chezSenteurs(page);

    // Pendant la conversation, même hors du champ de texte, J et G n'ouvrent rien par-dessus
    await jeu(page, (g) => { g.quetes.chasse.commencer(); g.VENDEURS.ouvrir(g.zone!.brand); });
    await expect(page.locator("#vendeur")).toBeVisible();
    await page.locator("#vendeur input").blur();
    await page.keyboard.press("KeyJ");
    await page.keyboard.press("KeyG");
    await expect(page.locator("#q")).toHaveCount(0);
    await expect(page.locator("#roue button").first()).toBeHidden();
    await expect(page.locator("#qBtn")).toBeHidden();
    const [enigme, dialogue] = await Promise.all([page.locator("#qHud").boundingBox(), page.locator("#vendeur").boundingBox()]);
    // Le vendeur parle en sous-titres, en bas : l'énigme reste entièrement au-dessus ou à côté
    const separes = enigme!.x + enigme!.width <= dialogue!.x || enigme!.y + enigme!.height <= dialogue!.y;
    expect(separes, JSON.stringify({ enigme, dialogue })).toBe(true);

    // La roue laisse la place au carnet
    await jeu(page, (g) => { g.VENDEURS.fermer(); g.MULTI.roue.ouvrir(); });
    await expect(page.locator("#roue button").first()).toBeVisible();
    await page.keyboard.press("KeyJ");
    await expect(page.locator("#q")).toBeVisible();
    await expect(page.locator("#roue button").first()).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(page.locator("#q")).toHaveCount(0);
    expect(erreurs).toEqual([]);
  });

  test("un produit d'énigme pris par le vendeur compte pour la chasse", async ({ page }) => {
    await chezSenteurs(page);
    const nom = await jeu(page, (g) => {
      const { ref } = g.quetes.donnees.enigmes.senteurs.find((e) => g.interactables.some((o) => o.userData.kind === "product" && o.userData.product.ref === e.ref))!;
      g.quetes.progres.etat.chasse.cours = { etapes: [{ b: "senteurs", ref }], n: 0, indice: false };
      g.VENDEURS.ouvrir(g.zone!.brand);
      return g.interactables.find((o) => o.userData.kind === "product" && o.userData.product.ref === ref)!.userData.product.name;
    });
    await page.locator("#vendeur input").fill(`Quel est le prix de ${nom} ?`);
    await page.locator("#vendeur input").press("Enter");
    await page.locator("#vendeur .vdCarte").filter({ hasText: nom }).getByRole("button", { name: /en main/ }).first().click({ timeout: 15_000 });
    await expect.poll(() => jeu(page, (g) => g.quetes.progres.etat.chasse.cours?.n)).toBe(1);
  });
});
