import { test, expect, type Page } from "@playwright/test";

// Mini-jeu « La ville du Groupe Novi » (public/ville) : vérifie que la ville se charge sans erreur
// et que ses écrans principaux s'ouvrent. Le serveur de chat n'existe pas en local : le jeu doit
// alors afficher la pastille d'état et rester jouable seul.

type Game = {
  fluide: { boutiques: { pres: boolean; detail: { visible: boolean }; stock: { visible: boolean; children: unknown[] } }[] };
  player: { pos: { x: number; z: number } };
  settings: { quality: string };
  applySettings: () => void;
  lumiere: { etat: string; lieux: { id: string; pret: boolean }[] };
  talkToDev: () => void;
  openInspectFor: (target: unknown) => void;
  shelves: { userData: { product: { name: string } } }[];
};

async function enterCity(page: Page, url = "/ville/index.html") {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(url);
  // Écran de chargement terminé (textures, logos) puis écran d'accueil
  await expect(page.locator("#loader")).toBeHidden({ timeout: 120_000 });   // 15 à 55 s sans carte graphique
  await expect(page.locator("#start")).toBeVisible();
  await page.locator("#pseudo").fill("TestAuto");
  await page.locator("#go").click();
}

test.describe("La ville du Groupe Novi", () => {
  test.setTimeout(240_000);

  test("se charge sans erreur JavaScript et affiche l'état du salon", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await enterCity(page);
    // Pas de serveur de chat en local : la pastille de connexion doit apparaître
    await expect(page.locator("#netStatus")).toBeVisible({ timeout: 10_000 });
    await expect(page.locator("#netStatusTxt")).toContainText(/salon|serveur/i);
    expect(errors).toEqual([]);
  });

  test("les autres visiteurs apparaissent, saluent et montrent leur produit", async ({ page }) => {
    const errors: string[] = [], recus: Record<string, unknown>[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let envoyer: (m: unknown) => void = () => {};
    // Faux salon : le vrai est vérifié par tools/ville/salon.mjs dans le moteur Cloudflare
    await page.routeWebSocket(/\/ville\/salon/, (ws) => {
      envoyer = (m) => ws.send(JSON.stringify(m));
      ws.onMessage((brut) => {
        if (brut === "ping") return;
        const m = JSON.parse(String(brut)); recus.push(m);
        if (m.t === "hello") envoyer({ t: "welcome", v: 2, id: "1", name: m.name, players: [{ id: "2", name: "Zoé", x: 0, z: 5, gy: 0, yaw: 3, seat: 0, a: [1, 2, 3, 4, 1, 2, 0], r: "senteurs/r657", voice: false, abs: false }] });
      });
    });
    await enterCity(page);
    type Visiteur = { x: number; av: unknown; tenu: unknown; geste: string | null };
    const zoe = () => page.evaluate(() => { const p = (window as unknown as { __game: { net: { players: Map<string, Visiteur> } } }).__game.net.players.get("2"); return p ? { x: p.x, pret: !!p.av && !!p.tenu, geste: p.geste } : null; });
    await expect.poll(async () => (await zoe())?.pret, { timeout: 30_000 }).toBe(true);
    await expect(page.locator("#onlineCount")).toHaveText("2 en ligne");
    envoyer({ t: "geste", id: "2", g: "danse" });
    await expect.poll(async () => (await zoe())?.geste, { timeout: 15_000 }).toBe("danse");
    envoyer({ t: "lot", s: 1000, p: [["2", 3, 5, 0, 0, 0]] });
    await expect.poll(async () => (await zoe())?.x, { timeout: 15_000 }).toBeCloseTo(3);
    await page.keyboard.press("g");
    await page.keyboard.press("2");
    await expect.poll(() => recus.some((m) => m.t === "geste" && m.g === "bravo"), { timeout: 15_000 }).toBe(true);
    envoyer({ t: "leave", id: "2" });
    await expect.poll(zoe, { timeout: 15_000 }).toBeNull();
    expect(errors).toEqual([]);
  });

  const etatLumiere = (page: Page) => () => page.evaluate(() => (window as unknown as { __game: Game }).__game.lumiere.etat);

  test("la lumière Blender des quatre boutiques se charge", async ({ page }) => {
    await enterCity(page);
    await expect.poll(etatLumiere(page), { timeout: 45_000 }).toBe("pret");
    const pretes = await page.evaluate(() => (window as unknown as { __game: Game }).__game.lumiere.lieux.filter((l) => l.pret).map((l) => l.id).sort());
    expect(pretes).toEqual(["jozz", "physiomins", "pureden", "senteurs"]);
  });

  test("la ville tient sans la lumière Blender", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/ville/lumiere/**", (r) => r.abort());
    await enterCity(page);
    await expect.poll(etatLumiere(page), { timeout: 45_000 }).toBe("echec");
    expect(errors).toEqual([]);
  });

  test("les rayons restent pleins en qualité basse, en sortant puis en revenant, et après un retour arrière", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const rayons = () => page.evaluate(() => (window as unknown as { __game: Game }).__game.fluide.boutiques.map((b) => b.detail.visible && b.stock.visible && b.stock.children.length > 10));
    const aller = (x: number, z: number) => page.evaluate(([x, z]) => { const p = (window as unknown as { __game: Game }).__game.player.pos; p.x = x; p.z = z; }, [x, z]);
    await enterCity(page);
    await page.evaluate(() => { const g = (window as unknown as { __game: Game }).__game; g.settings.quality = "low"; g.applySettings(); });
    for (let i = 0; i < 2; i++) {
      await aller(0, 17); // chez Jozz
      await expect.poll(rayons, { timeout: 20_000 }).toEqual([false, false, true, false]);
      await aller(0, 0); // au milieu de la place : aucune boutique n'est assez proche
      await expect.poll(rayons, { timeout: 20_000 }).toEqual([false, false, false, false]);
    }
    await page.goto("/mentions-legales");
    await page.goBack();
    await expect(page.locator("#start")).toBeVisible({ timeout: 120_000 });
    expect(errors).toEqual([]);
  });

  type Vendeurs = { VENDEURS: { ouvrir: (b: unknown) => boolean; V: Map<string, { etat: string; z: { brand: unknown } }> }; player: { pos: { x: number; z: number } } };
  const auComptoir = async (page: Page) => {
    await page.evaluate(() => { const g = (window as unknown as { __game: Vendeurs }).__game; g.player.pos.x = -4; g.player.pos.z = -21.3; });
    await page.waitForTimeout(1500); // le temps que le jeu reconnaisse la boutique
    await page.evaluate(() => { const g = (window as unknown as { __game: Vendeurs }).__game; g.VENDEURS.ouvrir(g.VENDEURS.V.get("senteurs")!.z.brand); });
    await expect(page.locator("#vendeur")).toBeVisible();
  };

  test("le vendeur répond sans IA et mène au produit", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await enterCity(page, "/ville?boutique=senteurs");
    await auComptoir(page);
    await expect(page.locator("#vendeur")).toContainText("intelligence artificielle");
    // en local, Workers AI n'existe pas : la route le dit, et le jeu montre la réponse du catalogue
    await page.locator("#vendeur input").fill("Un parfum frais pour l’été");
    await page.keyboard.press("Enter");
    await expect(page.locator("#vendeur .vdSource").last()).toContainText("Réponse du catalogue", { timeout: 20_000 });
    await expect(page.locator("#vendeur .vdCarte").first()).toContainText("Fraîcheur Pamplemousse");
    // pendant la conversation, le jeu dit déjà où est le produit : cadre s'il est en vue, pastille au bord sinon
    const repere = page.locator("#repCarte:visible, #repBord:visible");
    await expect(page.locator("#vendeur .vdCarte.ici")).toContainText("Fraîcheur Pamplemousse");
    await expect(page.locator("#vendeur .vdCarte.ici .vdLieu")).toHaveText(/Table «\s*Nouveautés\s*»/);
    await expect(repere).toContainText("Fraîcheur Pamplemousse", { timeout: 20_000 });
    await page.locator("#vendeur .vdCarte button.plein").first().click();
    await expect(page.locator("#vendeur")).toBeHidden();
    await expect(page.locator("#vendeurSuivi")).toContainText("Suivez Ambre");
    await expect(repere).toContainText("Fraîcheur Pamplemousse");
    expect(errors).toEqual([]);
  });

  test("le vendeur affiche la réponse de l'IA, et n'envoie ni coordonnées ni question de santé", async ({ page }) => {
    const recus: string[] = [];
    await page.route("**/api/ville-vendeur", async (r) => {
      recus.push((r.request().postDataJSON() as { message: string }).message);
      await r.fulfill({ json: { mode: "ia", texte: "Black Oud mêle encens et santal.", refs: ["676"] } });
    });
    await enterCity(page, "/ville?boutique=senteurs");
    await auComptoir(page);
    for (const [message, attendu] of [["mon mail est lea@example.com", "n’a pas été envoyé"], ["je suis enceinte, quel parfum ?", "pas d’avis médical"], ["quelque chose de boisé", "Black Oud mêle encens et santal."]]) {
      await page.locator("#vendeur input").fill(message);
      await page.keyboard.press("Enter");
      await expect(page.locator("#vendeur .vdMsg.lui:not(.attente) p").last()).toContainText(attendu, { timeout: 20_000 });
    }
    expect(recus).toEqual(["quelque chose de boisé"]);
    await expect(page.locator("#vendeur .vdSource").last()).toContainText("Écrit par l’IA");
    await page.keyboard.press("Escape");
    await expect(page.locator("#vendeur")).toBeHidden();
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

  test("la base Glow + montre ses photos officielles, et sa pipette dépasse seule du bouchon", async ({ page }) => {
    await enterCity(page);
    const largeur = await page.evaluate(() => {
      type V = { fromBufferAttribute: (a: unknown, i: number) => V; applyMatrix4: (m: unknown) => V; x: number; y: number; z: number; clone: () => V };
      type O = { isMesh?: boolean; visible: boolean; position: V; matrixWorld: unknown; geometry: { attributes: { position: { count: number } } }; traverse: (f: (o: O) => void) => void; updateMatrixWorld: (b: boolean) => void; worldToLocal: (v: V) => V };
      const g = (window as unknown as { __game: { BRANDS: { id: string; gamme: { gid: string }[] }[]; openInspectFor: (t: unknown) => void; ins: { obj: O; parts: { obj: O } } } }).__game;
      const brand = g.BRANDS.find((b) => b.id === "jozz")!;
      g.openInspectFor({ userData: { product: brand.gamme.find((p) => p.gid === "glow-plus"), brand } });
      const points: V[] = [], v = g.ins.obj.position.clone();
      g.ins.obj.updateMatrixWorld(true);
      g.ins.parts.obj.traverse((o) => { if (o.isMesh && o.visible) for (let i = 0; i < o.geometry.attributes.position.count; i++) points.push(g.ins.parts.obj.worldToLocal(v.clone().fromBufferAttribute(o.geometry.attributes.position, i).applyMatrix4(o.matrixWorld))); });
      const rayon = (l: V[]) => Math.max(...l.map((p) => Math.hypot(p.x, p.z)));
      return rayon(points.filter((p) => p.y > 0.018)) / rayon(points);
    });
    expect(largeur).toBeLessThan(0.45);   // la poire, et rien d'aussi large que la bague autour d'elle
    await expect(page.locator("#insImg")).toHaveAttribute("src", /essayage\/photos\/glow-plus-1\.webp/);
  });

  test("le gel douche garde la silhouette de sa photo : rien ne dépasse à l'épaule", async ({ page }) => {
    await enterCity(page);
    const { epaule, flanc } = await page.evaluate(() => {
      type V = { fromBufferAttribute: (a: unknown, i: number) => V; applyMatrix4: (m: unknown) => V; x: number; y: number; z: number; clone: () => V };
      type O = { isMesh?: boolean; visible: boolean; position: V; matrixWorld: unknown; children: O[]; geometry: { attributes: { position: { count: number } } }; traverse: (f: (o: O) => void) => void; updateMatrixWorld: (b: boolean) => void; worldToLocal: (v: V) => V };
      const g = (window as unknown as { __game: { trouver?: unknown; BRANDS: { id: string; catalogue: Map<string, { ref: string }> }[]; openInspectFor: (t: unknown) => void; ins: { obj: O; parts: { obj: O } } } }).__game;
      const brand = g.BRANDS.find((b) => b.id === "senteurs")!, product = [...brand.catalogue.values()].find((p) => p.ref === "733");
      g.openInspectFor({ userData: { product, brand } });
      const points: V[] = [], v = g.ins.obj.position.clone(), corps = g.ins.obj.children[0], cap = new Set<O>();
      g.ins.parts.obj.traverse((o) => cap.add(o));
      g.ins.obj.updateMatrixWorld(true);
      corps.traverse((o) => { if (o.isMesh && !cap.has(o)) for (let i = 0; i < o.geometry.attributes.position.count; i++) points.push(corps.worldToLocal(v.clone().fromBufferAttribute(o.geometry.attributes.position, i).applyMatrix4(o.matrixWorld))); });
      const rayon = (bas: number, haut: number) => Math.max(...points.filter((p) => p.y > bas && p.y < haut).map((p) => Math.hypot(p.x, p.z)));
      return { epaule: rayon(0.103, 0.1125), flanc: rayon(0.01, 0.08) };
    });
    expect(flanc).toBeGreaterThan(0.027);
    expect(epaule).toBeLessThan(flanc * 0.86);   // l'épaule se resserre sous le bouchon ; un cylindre de liquide y dépassait
  });
  test("une vidéo de la marque se lit dans la fiche, et rien ne part vers YouTube avant l'accord", async ({ page }) => {
    const appels: string[] = [];
    await page.route(/youtube|ytimg/, (r) => { appels.push(r.request().url()); return r.fulfill({ contentType: "text/html", body: "<title>lecteur</title>" }); });
    await enterCity(page);
    await page.evaluate(() => {
      const g = (window as unknown as { __game: { shelves: { userData: { product: { ref?: string } } }[]; openInspectFor: (t: unknown) => void } }).__game;
      g.openInspectFor(g.shelves.find((o) => o.userData.product.ref === "699"));
    });
    const videos = page.locator("#insThumbs [data-video]"), cadre = page.locator("#vidCadre iframe, #vidCadre video");
    await expect(videos).toHaveCount(4);
    await expect(videos.first()).toHaveAttribute("title", "Découvrir Prune Jasmin");
    expect(appels).toEqual([]);
    await videos.first().click();
    await expect(page.locator(".vidTitre")).toHaveText("Découvrir Prune Jasmin");
    await expect(cadre).toHaveCount(0);
    expect(appels).toEqual([]);
    await page.getByRole("button", { name: "Accepter et lire" }).click();
    await expect(cadre).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/kSoUBuS2PgY\?/);
    await expect.poll(() => appels.length).toBeGreaterThan(0);
    // revenir à une photo ou reposer le produit coupe la vidéo
    await page.locator("#insThumbs [data-src]").first().click();
    await expect(cadre).toHaveCount(0);
    await expect(page.locator("#insPhotoBox")).toBeVisible();
    await videos.nth(1).click();
    await expect(cadre).toHaveCount(1); // l'accord n'est demandé qu'une fois
    await page.getByRole("button", { name: "Retirer mon accord" }).click();
    await expect(cadre).toHaveCount(0);
    await videos.nth(1).click();
    await expect(page.getByRole("button", { name: "Accepter et lire" })).toBeVisible();
    await expect(cadre).toHaveCount(0);
    await page.locator("#insClose").click();
    await expect(page.locator(".vidAccord")).toHaveCount(0);
  });

  test("un paquet se déballe, et la fiche compare les produits et les contenances", async ({ page }) => {
    await enterCity(page);
    const ouvrir = (ref: string) => page.evaluate((r) => {
      const g = (window as unknown as { __game: { shelves: { userData: { product: { ref?: string } } }[]; openInspectFor: (t: unknown) => void } }).__game;
      g.openInspectFor(g.shelves.find((o) => o.userData.product.ref === r));
    }, ref);
    await ouvrir("16294");
    await page.locator("#insActions button").first().click();
    await expect(page.locator("#insActions button").first()).toContainText("Remballer", { timeout: 20_000 });
    // le zoom approche la caméra, et « Lire l'étiquette » remet le produit de face
    const zoom = () => page.evaluate(() => (window as unknown as { __game: { ins: { zoom: number } } }).__game.ins.zoom);
    await page.locator("#zoomP").click();
    await expect.poll(zoom, { timeout: 15_000 }).toBeGreaterThan(0.1);
    await page.keyboard.press("l");
    await expect.poll(zoom, { timeout: 15_000 }).toBeGreaterThan(0.3);
    await page.keyboard.press("l");
    await page.locator("#b-comparer").click();
    await expect(page.locator("#insPText")).toContainText("87,40");
    await page.locator("#insClose").click();
    await expect(page.locator("#inspect")).toBeHidden();
    await ouvrir("657");
    await page.locator('#insFormats [data-ml="100"]').click();
    await expect(page.locator("#insAdd")).toContainText("39,00");
    // une barre dont le vrai carton est connu sort toute seule de sa boîte
    await page.locator("#insClose").click();
    await expect(page.locator("#inspect")).toBeHidden();
    await ouvrir("434");
    await expect(page.locator("#insActions button").first()).toContainText("Remballer", { timeout: 20_000 });
    // un aliment dont l'emballage n'est montré nulle part se présente seul : rien à ouvrir
    await page.locator("#insClose").click();
    await expect(page.locator("#inspect")).toBeHidden();
    await ouvrir("202");
    await expect(page.locator("#insName")).toContainText(/chips/i);
    await expect(page.locator("#insActions button")).toHaveCount(0);
    await page.locator("#insClose").click();
    await expect(page.locator("#inspect")).toBeHidden();
    await ouvrir("657");
    await page.locator('#insFormats [data-ml="100"]').click();
    // la contenance choisie change le flacon tenu en main
    const rayon = () => page.evaluate(() => {
      const g = (window as unknown as { __game: { ins: { obj: { children: { children: { geometry?: { computeBoundingBox: () => void; boundingBox: { max: { x: number } } } }[] }[] } } } }).__game;
      return Math.max(...g.ins.obj.children[0].children.filter((o) => o.geometry).map((o) => { o.geometry!.computeBoundingBox(); return o.geometry!.boundingBox.max.x; }));
    });
    // la caméra garde la même distance : un petit flacon doit rester petit à l'écran
    const camera = () => page.evaluate(() => (window as unknown as { __game: { ins: { camera: { position: { z: number } } } } }).__game.ins.camera.position.z);
    const grand = await rayon();
    const loin = await camera();
    await page.locator('#insFormats [data-ml="15"]').click();
    expect(await rayon()).toBeLessThan(grand * 0.6);
    await page.waitForTimeout(500);
    expect(await camera()).toBeGreaterThan(loin * 0.97);
  });

  test("les deux mains prennent un produit, et la tête du personnage reste droite après un geste", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await enterCity(page);
    type Main = { root: { visible: boolean }; occupe: () => boolean };
    type Jeu = Game & { mains: { droite: Main; gauche: Main }; pickUp: (t: unknown) => void; setView: (v: string) => void; MULTI: { faire: (g: string) => void }; me: { av: { head: { rotation: { x: number; y: number; z: number } } } } };
    const visibles = () => page.evaluate(() => { const m = (window as unknown as { __game: Jeu }).__game.mains; return m.droite.root.visible && m.gauche.root.visible; });
    await expect.poll(visibles, { timeout: 15_000 }).toBe(true);
    const occupees = await page.evaluate(() => { const g = (window as unknown as { __game: Jeu }).__game; g.pickUp(g.shelves[0]); return [g.mains.droite.occupe(), g.mains.gauche.occupe()]; });
    expect(occupees).toEqual([true, true]);
    await expect(page.locator("#inspect")).toBeVisible({ timeout: 30_000 });
    await page.locator("#insClose").click();
    // la révérence ajoute sa rotation à la tête : répétée à chaque image, elle la faisait tourner sans fin
    await page.evaluate(() => { const g = (window as unknown as { __game: Jeu }).__game; g.setView("tp"); g.MULTI.faire("reverence"); });
    await page.waitForTimeout(3500);
    const tete = await page.evaluate(() => { const r = (window as unknown as { __game: Jeu }).__game.me.av.head.rotation; return Math.max(Math.abs(r.x), Math.abs(r.y), Math.abs(r.z)); });
    expect(tete).toBeLessThan(0.9);
    expect(errors).toEqual([]);
  });

  test("un lien direct ouvre le jeu dans la boutique demandée", async ({ page }) => {
    await enterCity(page, "/ville?boutique=jozz");
    const marque = () => page.evaluate(() => {
      const { player, BRANDS } = (window as unknown as { __game: { player: { pos: { x: number; z: number } }; BRANDS: { id: string; pos: [number, number] }[] } }).__game;
      return BRANDS.map((b) => ({ id: b.id, d: Math.hypot(b.pos[0] - player.pos.x, b.pos[1] - player.pos.z) })).sort((a, b) => a.d - b.d)[0];
    });
    expect((await marque()).id).toBe("jozz");
    expect((await marque()).d).toBeLessThan(6);
  });

  test("les vitrines reprennent les bandeaux des sites et ouvrent leurs messages", async ({ page }) => {
    await page.route("**/api/ville-bandeaux", (route) => route.fulfill({ json: { jozz: ["Une surprise dès 30 € d’achat"], pureden: [] } }));
    await enterCity(page);
    type Vitrine = { userData: { kind: string; brand: { id: string } } };
    type Jeu = { VITRINES: { lieux: { brand: { id: string }; direct: string[] }[] }; interactables: Vitrine[]; interact: (o: Vitrine) => void };
    const direct = () => page.evaluate(() => Object.fromEntries((window as unknown as { __game: Jeu }).__game.VITRINES.lieux.map((l) => [l.brand.id, l.direct])));
    await expect.poll(direct, { timeout: 30_000 }).toEqual({ senteurs: [], physiomins: [], jozz: ["Une surprise dès 30 € d’achat"], pureden: [] });
    await page.evaluate(() => {
      const jeu = (window as unknown as { __game: Jeu }).__game;
      jeu.interact(jeu.interactables.find((o) => o.userData.kind === "vitrine" && o.userData.brand.id === "jozz")!);
    });
    await expect(page.locator("#quizWhy")).toContainText("En ce moment sur jozzbeauty.com");
    await expect(page.locator("#quizWhy")).toContainText(/Une surprise dès 30\s€ d’achat/);
  });

  test("le film d'une vitrine continue quand l'affichage ralentit", async ({ page }) => {
    await enterCity(page);
    const film = () => page.evaluate(() => {
      type Jeu = { VITRINES: { lieux: { brand: { id: string }; film: HTMLVideoElement | null }[] }; fluide: { cran: number } };
      const g = (window as unknown as { __game: Jeu }).__game, f = g.VITRINES.lieux.find((l) => l.brand.id === "jozz")!.film;
      return { cran: g.fluide.cran, tourne: !!f && !f.paused && f.currentTime > 0 };
    });
    await page.evaluate(() => {   // devant la façade, côté place
      const g = (window as unknown as { __game: { player: { pos: { x: number; z: number } }; BRANDS: { id: string; pos: [number, number] }[] } }).__game;
      const [x, z] = g.BRANDS.find((b) => b.id === "jozz")!.pos, d = Math.hypot(x, z);
      g.player.pos.x = x * (1 - 9 / d); g.player.pos.z = z * (1 - 9 / d);
    });
    await expect.poll(async () => (await film()).tourne, { timeout: 60_000 }).toBe(true);
    await page.evaluate(() => {   // trente images par seconde simulées : le jeu réduit la finesse jusqu'au dernier cran
      const { fluide } = (window as unknown as { __game: { fluide: { veiller: (actif: boolean) => void } } }).__game, vrai = performance.now.bind(performance);
      let t = vrai(); performance.now = () => t;
      for (let i = 0; i < 600; i++) { t += 30; fluide.veiller(true); }
      performance.now = vrai;
    });
    expect((await film()).cran).toBe(3);
    await page.waitForTimeout(3000);
    expect((await film()).tourne).toBe(true);
  });

  test("l'API des statistiques refuse les envois d'un autre site", async ({ request }) => {
    const res = await request.post("/api/ville-stats", {
      headers: { Origin: "https://exemple-pirate.test", "Content-Type": "application/json" },
      data: { events: [{ kind: "session" }] },
    });
    expect(res.status()).toBe(403);
  });

  test("le miroir d'essayage s'ouvre dans sa page isolée et se referme", async ({ page }) => {
    await enterCity(page);
    await page.evaluate(() => (window as unknown as { __game: { openMirror: () => void } }).__game.openMirror());
    const miroir = page.frameLocator("#mirror iframe");
    await expect(miroir.getByRole("heading", { name: "Essayez les teintes sur vous" })).toBeVisible();
    await miroir.getByRole("button", { name: /Smoky prune/ }).click();
    await expect(miroir.getByRole("heading", { name: "Smoky prune" })).toBeVisible();
    await miroir.getByRole("checkbox", { name: "Porter Flawless Fix" }).uncheck();
    await expect(miroir.locator(".total")).toContainText("5 produits sur 6");
    await miroir.getByRole("button", { name: "Ajouter la sélection au panier" }).click();
    await expect.poll(() => page.evaluate(() => Object.values(localStorage).some((v) => v.includes("Satin Silk Lipwear · Monica")))).toBe(true);
    expect(await page.evaluate(() => Object.values(localStorage).some((v) => v.includes("Flawless Fix")))).toBe(false);
    await miroir.getByRole("tab", { name: "Gamme" }).click();
    await expect(miroir.getByText("Velvet Divine Lipstick")).toBeVisible();
    await miroir.getByRole("button", { name: "Quitter l’essayage" }).click();
    await expect(page.locator("#mirror")).toHaveCount(0);
  });

  test("les produits d'un coffret et les teintes d'une palette s'essaient en main puis dans le miroir", async ({ page }) => {
    await enterCity(page);
    const prendre = (ref: string) => page.evaluate((r) => {
      type Marque = { catalogue: Map<string, unknown> };
      const g = (window as unknown as { __game: { BRANDS: Marque[]; openInspect: (t: unknown) => void } }).__game, brand = g.BRANDS.find((b) => b.catalogue.has(r))!;
      g.openInspect({ userData: { product: brand.catalogue.get(r), brand } });
    }, ref);
    await prendre("8490"); // The Mirror Kiss Set
    const barre = page.getByRole("group", { name: "Tester un produit du coffret" });
    await barre.getByRole("button", { name: "N°3 Charming" }).click();
    await expect(barre.getByRole("button", { name: "N°3 Charming" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#insName")).toHaveText("The Mirror Kiss Set");
    await expect(page.getByRole("button", { name: /Refermer le bouchon/ })).toBeEnabled({ timeout: 30_000 });
    await page.getByRole("button", { name: /Essayer sur moi/ }).click();
    const miroir = page.frameLocator("#mirror iframe");
    await expect(miroir.getByRole("tab", { name: "Coffret" })).toHaveAttribute("aria-selected", "true");
    await expect(miroir.getByRole("button", { name: "N°3 Charming" })).toHaveAttribute("aria-pressed", "true");
    await miroir.getByRole("button", { name: "Ajouter le coffret au panier" }).click();
    await expect.poll(() => page.evaluate(() => Object.values(localStorage).some((v) => v.includes("The Mirror Kiss Set")))).toBe(true);
    await miroir.getByRole("button", { name: "Quitter l’essayage" }).click();
    await page.getByRole("button", { name: "‹ Coffret" }).click();
    await expect(page.getByRole("button", { name: /Déballer/ })).toBeVisible();

    await prendre("10472"); // palette de blush
    await page.getByRole("group", { name: "Teintes de Blush" }).getByRole("button", { name: "Drama" }).click();
    await page.getByRole("button", { name: /Essayer sur moi/ }).click();
    await expect(miroir.getByRole("tab", { name: "Palette" })).toHaveAttribute("aria-selected", "true");
    await expect(miroir.getByRole("button", { name: "Drama" })).toHaveAttribute("aria-pressed", "true");
  });

  test("un blush sorti d'un coffret est posé à plat, couvercle levé à l'arrière", async ({ page }) => {
    await enterCity(page);
    const tailles = () => page.evaluate(() => {
      type Noeud = { visible: boolean; children: Noeud[]; geometry?: { attributes: { position: { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number } } }; matrix: { elements: number[] }; updateMatrix(): void };
      const piece = (window as unknown as { __game: { ins: { parts: { type: string; obj: Noeud } | null } } }).__game.ins.parts;
      if (piece?.type !== "compact") return null;
      const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      type Point = [number, number, number];
      const voir = (n: Noeud, vers: (q: Point) => Point) => {
        n.updateMatrix();
        const e = n.matrix.elements;
        const ici = ([x, y, z]: Point) => vers([0, 1, 2].map((i) => e[i] * x + e[4 + i] * y + e[8 + i] * z + e[12 + i]) as Point);
        const pos = n.geometry?.attributes.position;
        for (let i = 0; pos && i < pos.count; i++) ici([pos.getX(i), pos.getY(i), pos.getZ(i)]).forEach((v, k) => { min[k] = Math.min(min[k], v); max[k] = Math.max(max[k], v); });
        n.children.filter((c) => c.visible).forEach((c) => voir(c, ici));
      };
      voir(piece.obj, (q) => q);
      return { largeur: max[0] - min[0], hauteur: max[1] - min[1] };
    });
    await page.evaluate(() => {
      type Marque = { catalogue: Map<string, unknown> };
      const g = (window as unknown as { __game: { BRANDS: Marque[]; openInspect: (t: unknown) => void } }).__game, brand = g.BRANDS.find((b) => b.catalogue.has("10582"))!;
      g.openInspect({ userData: { product: brand.catalogue.get("10582"), brand } });
    });
    await page.getByRole("group", { name: "Tester un produit du coffret" }).getByRole("button", { name: "Blush poudre" }).click();
    await expect.poll(async () => { const t = await tailles(); return t && t.hauteur / t.largeur; }).toBeGreaterThan(0.5); // couvercle levé
    await page.getByRole("button", { name: /Refermer/ }).click();
    await expect.poll(async () => { const t = await tailles(); return t && t.hauteur / t.largeur; }, { timeout: 30_000 }).toBeLessThan(0.4); // refermé : un disque couché
  });

  test("le panier ouvre les produits choisis sur le vrai site de chaque marque", async ({ page, context }) => {
    // aucun vrai site n'est contacté : on ne vérifie que l'adresse demandée
    await context.route(/jozzbeauty\.com|lessenteursgourmandes\.fr|physiomins\.com|pureden\.fr/, (r) => r.fulfill({ contentType: "text/html", body: "site de la marque" }));
    await page.addInitScript(() => localStorage.setItem("novi-cart", JSON.stringify([{ b: "jozz", n: "Velvet Divine Lipstick · Flirty", q: 2 }, { b: "jozz", n: "Coffret Party Essentials", q: 1 }, { b: "senteurs", n: "Vanille Noire · 100 ml", q: 1 }, { b: "physiomins", n: "Velouté poulet", q: 3 }])));
    await enterCity(page);
    await page.evaluate(() => (window as unknown as { __game: { openCart: () => void } }).__game.openCart());
    const jozz = page.getByRole("link", { name: /Acheter sur jozzbeauty\.com · 3 articles/ });
    const adresse = new URL((await jozz.getAttribute("href"))!);
    expect(adresse.origin + adresse.pathname).toBe("https://jozzbeauty.com/checkout-link/");
    expect(adresse.searchParams.get("products")).toBe("11271:2,13440:1");
    expect(new URL((await page.getByRole("link", { name: /Acheter sur lessenteursgourmandes\.fr/ }).getAttribute("href"))!).searchParams.get("products")).toBe("881:1");
    const fiche = page.getByRole("link", { name: /Velouté poulet × 3/ });
    expect(new URL((await fiche.getAttribute("href"))!).searchParams.get("quantity_wanted")).toBe("3");
    const [onglet] = await Promise.all([context.waitForEvent("page"), fiche.click()]);
    expect(onglet.url()).toContain("https://www.physiomins.com/");
    await expect(fiche).toContainText("✓ ouverte");
    expect(await page.evaluate(() => (window as unknown as { __game: { cart: unknown[] } }).__game.cart.length)).toBe(4);
  });

  test("la gamme Jozz est en rayon et une teinte prise en main s'essaie dans le miroir", async ({ page }) => {
    await enterCity(page);
    const rayon = await page.evaluate(() => {
      type Objet = { userData: { product: { name: string; gid?: string } } };
      const jeu = (window as unknown as { __game: { shelves: Objet[]; openInspect: (o: Objet) => void } }).__game;
      const gamme = jeu.shelves.filter((o) => o.userData.product.gid);
      jeu.openInspect(gamme.find((o) => o.userData.product.name === "Velvet Divine Lipstick · Flirty")!);
      return new Set(gamme.map((o) => o.userData.product.gid)).size;
    });
    expect(rayon).toBe(18);
    // les quatre boutiques présentent tout leur catalogue, et aucun produit de rayon n'est sous 80 cm
    const { manquants, plusBas } = await page.evaluate(() => {
      type Objet = { userData: { product: { ref?: string } }; parent: { userData: { rayon?: boolean }; position: { y: number } } };
      const { shelves, BRANDS } = (window as unknown as { __game: { shelves: Objet[]; BRANDS: { catalogue: Map<string, unknown> }[] } }).__game;
      const vus = new Set(shelves.map((o) => o.userData.product.ref));
      return { manquants: BRANDS.flatMap((b) => [...b.catalogue.keys()].filter((id) => !vus.has(id))), plusBas: Math.min(...shelves.filter((o) => o.parent.userData.rayon).map((o) => o.parent.position.y)) };
    });
    expect(manquants).toEqual([]);
    expect(plusBas).toBeGreaterThan(0.8);
    await page.locator("#insShades").getByRole("button", { name: "Soulmate" }).click();
    await expect(page.locator("#insName")).toHaveText("Velvet Divine Lipstick · Soulmate");
    await page.locator("#insActions").getByRole("button", { name: "Essayer sur moi" }).click();
    const miroir = page.frameLocator("#mirror iframe");
    await expect(miroir.getByRole("button", { name: "SOULMATE" })).toHaveAttribute("aria-pressed", "true");
  });

  test("le miroir n'autorise aucune connexion vers un autre serveur", async ({ request }) => {
    const headers = (await request.get("/essayage/index.html")).headers();
    expect(headers["content-security-policy"]).toContain("connect-src 'self';");
    expect(headers["permissions-policy"]).toContain("camera=(self)");
    expect((await request.get("/")).headers()["permissions-policy"]).toContain("camera=()");
  });
});
