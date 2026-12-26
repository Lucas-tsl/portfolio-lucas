import { test, expect, type Page } from "@playwright/test";

// La question au micro : écoute, arrêt au silence, envoi au vendeur. Le micro est remplacé par une phrase enregistrée du jeu, puis du silence.

type Jeu = { settings: { quality: string }; applySettings: () => void; VENDEURS: { ouvrir: (b: unknown) => boolean; V: Map<string, { z: { brand: unknown } }> }; player: { pos: { x: number; z: number } } };
const fauxMicro = (page: Page, phrase: string | null) => page.addInitScript((url) => {
  const w = window as unknown as { pistes: MediaStreamTrack[] };
  w.pistes = [];
  navigator.mediaDevices.getUserMedia = async () => {
    const ctx = new AudioContext(), sortie = ctx.createMediaStreamDestination();
    await ctx.resume();
    if (url) {
      const s = ctx.createBufferSource();
      s.buffer = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
      s.connect(sortie);
      s.start(ctx.currentTime + 0.5);
    }
    w.pistes.push(...sortie.stream.getTracks());
    return sortie.stream;
  };
}, phrase);
async function parlerAuVendeur(page: Page) {
  await page.goto("/ville/index.html");
  await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });
  await page.evaluate(() => { const g = (window as unknown as { __game: Jeu }).__game; g.settings.quality = "low"; g.applySettings(); });
  await page.locator("#go").click();
  await expect(page.locator("#cAction")).toBeVisible();
  await page.evaluate(() => { const g = (window as unknown as { __game: Jeu }).__game; g.player.pos.x = -4; g.player.pos.z = -21.3; });
  await page.waitForTimeout(1500); // le temps que le jeu reconnaisse la boutique
  await page.evaluate(() => { const g = (window as unknown as { __game: Jeu }).__game; g.VENDEURS.ouvrir(g.VENDEURS.V.get("senteurs")!.z.brand); });
  await expect(page.locator("#vendeur")).toBeVisible();
}
const ouvert = (page: Page) => page.evaluate(() => (window as unknown as { pistes: MediaStreamTrack[] }).pistes.some((t) => t.readyState === "live"));

test.describe("La question au micro", () => {
  test.setTimeout(240_000);

  test("écoute, s'arrête au silence et pose la question au vendeur", async ({ page }) => {
    const erreurs: string[] = [], sons: Buffer[] = [], questions: string[] = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    await fauxMicro(page, "/ville/voix/5dd159a2a952.mp3"); // « Bonjour, je cherche un parfum à offrir. », 3,1 s
    await page.route("**/api/ville-ecoute?boutique=senteurs", (route) => { sons.push(route.request().postDataBuffer()!); return route.fulfill({ json: { mode: "texte", texte: "Je cherche un parfum à offrir." } }); });
    await page.route("**/api/ville-vendeur", (route) => { questions.push(route.request().postDataJSON().message); return route.fulfill({ json: { mode: "catalogue", raison: "indisponible" } }); });
    await parlerAuVendeur(page);
    const micro = page.getByRole("button", { name: "Poser la question au micro" });
    await micro.click();
    await expect(page.locator("#vendeur input")).toHaveAttribute("placeholder", "Je vous écoute…");
    expect(await ouvert(page)).toBe(true);
    await expect(page.locator("#vendeur .vdMsg.moi")).toContainText("Je cherche un parfum à offrir.", { timeout: 30_000 });
    await expect(page.locator("#vendeur .vdCarte").first()).toBeVisible();
    expect(questions).toEqual(["Je cherche un parfum à offrir."]);
    expect(await ouvert(page)).toBe(false);
    // WAV mono 16 kHz, débarrassé des silences
    expect(sons).toHaveLength(1);
    expect(sons[0].toString("latin1", 0, 4)).toBe("RIFF");
    expect(sons[0].readUInt32LE(24)).toBe(16000);
    const duree = (sons[0].length - 44) / 32000;
    expect(duree).toBeGreaterThan(2.2);
    expect(duree).toBeLessThan(4.5);
    // fermer la conversation coupe le micro
    await micro.click();
    await expect.poll(() => ouvert(page)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.locator("#vendeur")).toBeHidden();
    await expect.poll(() => ouvert(page)).toBe(false);
    expect(sons).toHaveLength(1);
    expect(erreurs).toEqual([]);
  });

  test("n'envoie rien si personne ne parle, et laisse écrire si le micro est refusé, sur téléphone", async ({ browser }) => {
    const contexte = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const page = await contexte.newPage();
    let envois = 0;
    await page.route("**/api/ville-ecoute**", (route) => { envois++; return route.abort(); });
    await fauxMicro(page, null);
    await parlerAuVendeur(page);
    const champ = page.locator("#vendeur input"), micro = page.locator("#vendeur .vdMicro");
    expect((await micro.boundingBox())!.width).toBeGreaterThanOrEqual(44);
    await micro.tap();
    await expect(champ).toHaveAttribute("placeholder", /rien entendu/, { timeout: 30_000 });
    expect(envois).toBe(0);
    await page.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("non", "NotAllowedError")); });
    await micro.tap();
    await expect(champ).toHaveAttribute("placeholder", /Micro refusé/);
    await champ.fill("une odeur de vanille");
    await page.locator("#vendeur .vdOk").tap();
    await expect(page.locator("#vendeur .vdMsg.moi")).toContainText("vanille");
    await contexte.close();
  });
});
