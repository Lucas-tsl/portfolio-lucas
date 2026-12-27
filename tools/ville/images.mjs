// Refait les images de l'article, de la page projet et des partages, prises dans le jeu.
//   npm run build && npm run start                      (autre terminal)
//   node tools/ville/images.mjs                         toutes les images ; ou seulement quelques noms : node tools/ville/images.mjs vitrine atelier
//   node tools/ville/images.mjs film noel|hiver         la vidéo d'aperçu de la page projet (ffmpeg requis)
//   node tools/ville/images.mjs chargement [noel …]     le fond de l'écran de chargement, une image par saison
// ESSAI=dossier écrit des JPEG de contrôle à cet endroit et ne touche pas aux images du site. CHROMIUM=chemin d'un Chromium déjà installé.
// L'horloge du jeu est avancée à la main : mêmes images sur une machine lente.
// La vidéo dessine 480 images : compter un quart d'heure sans carte graphique.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BASE = process.env.BASE ?? "http://localhost:3000", ESSAI = process.env.ESSAI;
const BLOG = "images/blog/ville-groupe-novi/", PROJET = "images/projects/ville-groupe-novi/";

/** Horloge à la main : __fige() l'arrête, __pas(ms) dessine l'image suivante. */
const HORLOGE = () => {
  const raf = window.requestAnimationFrame.bind(window), vrai = performance.now.bind(performance);
  let main = false, t = 0, file = [];
  performance.now = () => (main ? t : vrai());
  window.requestAnimationFrame = (f) => (main ? file.push(f) : raf(f));
  window.__fige = () => { t = vrai(); main = true; };
  window.__pas = (ms) => { t += ms; const L = file; file = []; for (const f of L) f(t); };
  /** Avance d'un pas sans rien dessiner. */
  window.__muet = (ms) => { const r = __game.renderer, d = r.render; r.render = () => {}; __pas(ms); r.render = d; };
  /** Avance de s secondes sans rien dessiner, puis dessine une image. */
  window.__avance = (s) => { for (let i = 0; i < s * 20; i++) __muet(50); __pas(50); };
};

/** Le vrai salon demande le moteur Cloudflare : ici, un faux salon place des visiteurs de démonstration. */
async function salon(page, visiteurs) {
  let envoyer = () => {};
  await page.routeWebSocket(/\/ville\/salon/, (ws) => {
    envoyer = (m) => ws.send(JSON.stringify(m));
    ws.onMessage((brut) => {
      if (brut === "ping") return;
      const m = JSON.parse(String(brut));
      if (m.t === "hello") envoyer({ t: "welcome", v: 2, id: "1", name: m.name, players: visiteurs.map((v, i) => ({ id: String(i + 2), gy: 0, seat: 0, voice: false, abs: false, r: null, ...v })) });
    });
  });
  return (m) => envoyer(m);
}

async function ouvrir(nav, { taille = [1200, 694], suite = "?saison=noel&meteo=soleil", heure = "day", tactile = false, visiteurs = [], entrer = true, qualite = "high" } = {}) {
  const page = await nav.newPage({ viewport: { width: taille[0], height: taille[1] }, hasTouch: tactile, isMobile: tactile });
  page.on("pageerror", (e) => console.log("ERREUR", e.message));
  await page.addInitScript(HORLOGE); await page.addInitScript((r) => localStorage.setItem("novi-settings", r), JSON.stringify({ quality: qualite, time: heure }));
  const dire = await salon(page, visiteurs);
  await page.goto(`${BASE}/ville/index.html${suite}`);
  await page.locator("#loader").waitFor({ state: "hidden", timeout: 120_000 });
  if (entrer) { await page.locator("#pseudo").fill("Flocon"); await page.locator("#go").click(); }
  await page.evaluate(() => __fige());
  await page.waitForTimeout(1500);
  return { page, dire, avance: (s) => page.evaluate((n) => __avance(n), s) };
}

/** Place le visiteur dans la ville ; avec une boutique, les coordonnées sont celles du local (porte vers +z). */
const placer = (page, { b = null, de, vers, haut = 1.4 }) => page.evaluate(([b, de, vers, haut]) => {
  const B = b && __game.BRANDS.find((q) => q.id === b), c = B ? Math.cos(B.rot) : 1, s = B ? Math.sin(B.rot) : 0, [ox, oz] = B ? B.pos : [0, 0];
  const W = ([x, z]) => [ox + x * c + z * s, oz - x * s + z * c], [px, pz] = W(de), [tx, tz] = W(vers), P = __game.player;
  P.pos.x = px; P.pos.z = pz; P.yaw = Math.atan2(px - tx, pz - tz); P.pitch = Math.atan2(haut - 1.65, Math.hypot(tx - px, tz - pz));
}, [b, de, vers, haut]);

/** Vue libre, sans interface ni mains. */
const survol = (page, de, vers, fov = 60) => page.evaluate(([de, vers, fov]) => {
  const G = __game, C = G.camera, f = C.fov; C.position.set(...de); C.lookAt(...vers); C.fov = fov; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  const m = C.children.filter((o) => o.visible); for (const o of m) o.visible = false; G.rendre(); for (const o of m) o.visible = true; C.fov = f; C.updateProjectionMatrix();
}, [de, vers, fov]);
/** La vue du visiteur, sans ses mains. */
const regard = (page) => page.evaluate(() => { const C = __game.camera, m = C.children.filter((o) => o.visible); for (const o of m) o.visible = false; __game.rendre(); for (const o of m) o.visible = true; });
const sansInterface = (page) => page.addStyleTag({ content: "body > *:not(#app):not(script) { visibility: hidden !important }" });
const fiche = async (v, ref) => {
  await v.page.evaluate((r) => __game.openInspect(__game.shelves.find((o) => o.userData.product.ref === r || o.userData.product.gid === r || o.userData.product.name.includes(r))), ref);
  await v.page.waitForTimeout(2500); await v.avance(2);
};

const PANORAMA = { width: 2464, height: 1056 };
const IMAGES = {
  /* ---------- Grandes images en tête des pages Projets et Blog, deux fois la largeur affichée pour les écrans Retina ---------- */
  async "panorama-jour"(nav) {
    const v = await ouvrir(nav); await v.page.setViewportSize(PANORAMA); await sansInterface(v.page); await v.avance(6);
    await survol(v.page, [11.5, 6.2, -11.5], [-4, 3.2, 4], 46); return v.page;
  },
  async "panorama-soir"(nav) {
    const v = await ouvrir(nav, { heure: "night" }); await v.page.setViewportSize({ width: 3016, height: 1292 }); await sansInterface(v.page); await v.avance(6);
    await survol(v.page, [-9.5, 3.6, -10.5], [3, 3, 4], 50); return v.page;
  },
  /* ---------- Article ---------- */
  async "place-marche"(nav) {
    const v = await ouvrir(nav); await sansInterface(v.page); await v.avance(6);
    await survol(v.page, [11.5, 7, -11.5], [-4, 3, 4]); return v.page;
  },
  async "spectacle-noel"(nav) {
    const v = await ouvrir(nav, { heure: "auto" }); await sansInterface(v.page);
    await v.page.evaluate(() => __game.meteo.spectacle()); await v.avance(56);
    await survol(v.page, [7, 2.4, -7], [-7, 8, 7], 74); return v.page;
  },
  async "ecran-accueil"(nav) { const v = await ouvrir(nav, { taille: [1470, 850], entrer: false }); await v.avance(3); return v.page; },
  async vitrine(nav) {
    const v = await ouvrir(nav); await sansInterface(v.page); await placer(v.page, { b: "senteurs", de: [4.5, 9.3], vers: [4.25, 5.6], haut: 1.75 });
    await v.avance(2); await v.page.waitForTimeout(4000); await v.avance(1); await regard(v.page); return v.page;
  },
  async "boutique-jozz"(nav) { return boutique(nav, "jozz"); },
  async vendeur(nav) {
    const v = await ouvrir(nav); await placer(v.page, { b: "senteurs", de: [-3.3, -.9], vers: [-3.8, -3.8] }); await v.avance(2);
    await v.page.evaluate(() => __game.VENDEURS.ouvrir(__game.zone.brand)); await v.avance(1);
    await v.page.locator("#vendeur input").fill("Je cherche un parfum à la vanille"); await v.page.locator("#vendeur input").press("Enter");
    await v.page.waitForTimeout(3000); await v.avance(1);
    await v.page.addStyleTag({ content: "#chat, #help, #badge { visibility: hidden !important }" }); return v.page;
  },
  async visiteurs(nav) {
    const v = await ouvrir(nav, { visiteurs: [
      { name: "Zoé", x: 1.2, z: 9.6, yaw: 2.6, a: [1, 2, 3, 4, 1, 2, 0], r: "senteurs/r657" }, { name: "Mistral", x: -1.1, z: 10, yaw: 3.7, a: [3, 1, 5, 2, 0, 1, 1] }, { name: "Pistache", x: -.2, z: 8.1, yaw: 3.1, a: [0, 4, 1, 3, 1, 0, 0] } ] });
    await placer(v.page, { de: [0, 13.2], vers: [0, 8], haut: 1.35 }); await v.page.waitForTimeout(2500); await v.avance(3);
    v.dire({ t: "geste", id: "2", g: "salut" }); v.dire({ t: "geste", id: "3", g: "bravo" }); v.dire({ t: "geste", id: "4", g: "coeur" }); await v.page.waitForTimeout(400); await v.avance(.9);
    await v.page.addStyleTag({ content: "#chat, #help, #badge { visibility: hidden !important }" }); return v.page;
  },
  async atelier(nav) {
    const v = await ouvrir(nav); await placer(v.page, { b: "senteurs", de: [0, 2], vers: [0, -3] }); await v.avance(1);
    await v.page.evaluate(() => __game.quetes.lancer("parfum")); await v.page.getByText("Création libre").click(); await v.avance(1);
    for (const n of ["tete", "coeur", "fond"]) { await v.page.locator(`#q [data-e="${n}"]`).click(); for (const k of [1, 0, 1]) { await v.page.locator("#q [data-p]").nth(k).click(); await v.avance(1.4); } }
    return v.page;
  },
  async "deux-mains"(nav) {
    const v = await ouvrir(nav); await placer(v.page, { b: "pureden", de: [-1.2, 1.2], vers: [-2.5, -4], haut: 1.5 }); await sansInterface(v.page); await v.avance(2);
    await v.page.evaluate(() => { const o = __game.shelves.find((q) => q.userData.product.ref === "16294"); __game.pickUp(o); }); await v.avance(.75); return v.page;
  },
  async "produit-fidele"(nav) { const v = await ouvrir(nav); await fiche(v, "Calendrier de l"); return v.page; },
  async deballer(nav) {
    const v = await ouvrir(nav); await fiche(v, "16294"); await v.page.locator("#insActions button").first().click(); await v.avance(6);
    await v.page.locator("#b-comparer").click(); await v.avance(.5); return v.page;
  },
  async contenances(nav) {
    const v = await ouvrir(nav); await fiche(v, "657"); await v.page.locator('#insFormats [data-ml="30"]').click(); await v.page.waitForTimeout(800); await v.avance(2); return v.page;
  },
  async menu(nav) {
    const v = await ouvrir(nav); await placer(v.page, { de: [.3, 11], vers: [0, 0], haut: 1.6 }); await v.avance(4);
    await v.page.evaluate(() => __game.CADRE.basculer("menu")); await v.avance(1); return v.page;
  },
  async "ticket-de-caisse"(nav) {
    const v = await ouvrir(nav, { taille: [900, 900], qualite: "low" });
    await v.page.evaluate(() => { const G = __game, b = G.BRANDS.find((q) => q.id === "senteurs"); for (const n of ["Vanille Patchouli", "Vanille Noire"]) G.addToCart(b.products.find((p) => p.name === n), b); G.openCheckout(b); });
    await v.page.locator('#quizOpts [data-m="shop"]').click(); await v.page.locator("#payGo").click(); await v.page.locator("#quizOpts [data-achat]").first().waitFor(); await v.avance(1);
    await v.page.addStyleTag({ content: "#chat, #help, #cadre { visibility: hidden !important }" }); await v.page.waitForTimeout(1500);
    return v.page.locator("#quiz .card");
  },
  /* ---------- Article sur les voix, la recherche et le micro ---------- */
  async recherche(nav) {   // résultats relevés sur le vrai site : l'IA ne tourne pas en local
    const v = await ouvrir(nav, { taille: [1200, 760] });
    await v.page.route("**/api/ville-recherche", (r) => r.fulfill({ json: { mode: "sens", produits: [["senteurs", "58218"], ["physiomins", "190"], ["senteurs", "674"], ["senteurs", "*0"], ["senteurs", "629"], ["jozz", "10607"], ["pureden", "13058"], ["senteurs", "52579"]].map(([boutique, ref]) => ({ boutique, ref })) } }));
    await placer(v.page, { de: [.3, 11], vers: [0, 0], haut: 1.6 }); await v.avance(4);
    await v.page.keyboard.press("KeyR"); await v.page.locator("#recherche input").fill("Un truc doux pour l’hiver"); await v.page.locator("#recherche input").press("Enter");
    await v.page.locator(".rcListe li").first().waitFor(); await v.page.waitForTimeout(2500); await v.avance(.5); return v.page;
  },
  async micro(nav) {   // le micro est remplacé par une phrase enregistrée du jeu
    const v = await ouvrir(nav); await placer(v.page, { b: "senteurs", de: [-3.3, -.9], vers: [-3.8, -3.8] }); await v.avance(2);
    await v.page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => {
      const c = new AudioContext(), d = c.createMediaStreamDestination(), s = c.createBufferSource(); await c.resume();
      s.buffer = await c.decodeAudioData(await (await fetch("/ville/voix/5dd159a2a952.mp3")).arrayBuffer()); s.loop = true; s.connect(d); s.start(); return d.stream; }; });
    await v.page.evaluate(() => __game.VENDEURS.ouvrir(__game.zone.brand)); await v.avance(1);
    await v.page.getByRole("button", { name: "Poser la question au micro" }).click(); await v.page.waitForFunction(() => document.querySelector("#vendeur input").placeholder.startsWith("Je vous écoute"), null, { polling: 100 }); await v.page.waitForTimeout(1200); await v.avance(.2);
    await v.page.addStyleTag({ content: "#chat, #help, #badge { visibility: hidden !important }" }); return v.page;
  },
  /* ---------- Page projet ---------- */
  async place(nav) {
    const v = await ouvrir(nav, { taille: [1120, 700] }); await placer(v.page, { de: [.3, 9.6], vers: [0, 0], haut: 1.6 });
    await v.page.evaluate(() => __game.setView("tp")); await v.avance(5); await v.page.waitForTimeout(3500);
    await v.page.addStyleTag({ content: "#chat, #help, #badge, #toast { visibility: hidden !important }" }); return v.page;
  },
  async carnet(nav) {
    const v = await ouvrir(nav, { taille: [1120, 700] }); await v.avance(2); await v.page.evaluate(() => { document.getElementById("aboutBtn2").click(); document.querySelector('.cxTabs [data-cx="dev"]').click(); });
    await v.page.evaluate(() => { const c = document.querySelector("#about .cxBody"); c.scrollTop = c.scrollHeight; }); await v.page.waitForTimeout(1500); return v.page;
  },
  async parametres(nav) {
    const v = await ouvrir(nav, { taille: [1120, 700] }); await v.avance(2); await v.page.evaluate(() => { __game.CADRE.basculer("menu"); document.querySelector('.gmBtn[data-pane="gmSettings"]').click(); });
    await v.page.evaluate(() => [...document.querySelectorAll("#gmSettings button")].find((b) => b.textContent.includes("Affichage")).click()); return v.page;
  },
  async mobile(nav) {
    const v = await ouvrir(nav, { taille: [844, 410], tactile: true, visiteurs: [{ name: "Zoé", x: 1.4, z: 8.4, yaw: 2.6, a: [1, 2, 3, 4, 1, 2, 0] }] });
    await placer(v.page, { de: [0, 12.5], vers: [0, 0], haut: 1.6 }); await v.page.waitForTimeout(1500); await v.avance(5);
    await v.page.addStyleTag({ content: "#chat, #toast { visibility: hidden !important }" }); return v.page;
  },
  async partage(nav) {
    const v = await ouvrir(nav, { taille: [1200, 630] }); await sansInterface(v.page); await v.avance(6);
    await survol(v.page, [10.5, 4.8, -10.5], [-4, 3.6, 4], 62); return v.page;
  },
  async "boutique-les-senteurs-gourmandes"(nav) { return boutique(nav, "senteurs", [1200, 630]); },
  async "boutique-physiomins"(nav) { return boutique(nav, "physiomins", [1200, 630]); },
  async "boutique-jozz-beauty"(nav) { return boutique(nav, "jozz", [1200, 630]); },
  async "boutique-pur-eden"(nav) { return boutique(nav, "pureden", [1200, 630]); },
};
async function boutique(nav, b, taille) {
  const v = await ouvrir(nav, { taille }); await sansInterface(v.page); await placer(v.page, { b, de: [.4, 4.6], vers: [-.4, -4], haut: 1.75 });
  await v.avance(1); await v.page.waitForFunction((id) => __game.lumiere.etat?.[id] !== undefined || true, b); await v.page.waitForTimeout(3500); await v.avance(3); return v.page;
}

const ARTICLE = ["place-marche", "spectacle-noel", "ecran-accueil", "vitrine", "boutique-jozz", "vendeur", "visiteurs", "atelier", "deux-mains", "produit-fidele", "deballer", "contenances", "menu", "ticket-de-caisse", "recherche", "micro"];
async function enregistrer(nom, png) {
  // De nuit, le raccord de l'aurore tombe dans le bord droit : la vue est prise plus large, puis recadrée
  if (nom === "panorama-soir") png = await sharp(png).extract({ left: 0, top: 150, width: PANORAMA.width, height: PANORAMA.height }).png().toBuffer();
  if (ESSAI) { await mkdir(ESSAI, { recursive: true }); await sharp(png).jpeg({ quality: 85 }).toFile(path.join(ESSAI, nom + ".jpg")); return; }
  const base = path.join(RACINE, "public", ARTICLE.includes(nom) ? BLOG : PROJET);
  if (nom.startsWith("boutique-") && nom !== "boutique-jozz" || nom === "partage") {
    await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(base, nom + ".jpg"));
    if (nom === "partage") { const c = sharp(await sharp(png).extract({ left: 96, top: 0, width: 1008, height: 630 }).toBuffer()); await c.clone().webp({ quality: 82 }).toFile(path.join(base, "cover.webp")); await c.clone().avif({ quality: 60 }).toFile(path.join(base, "cover.avif")); }
    return;
  }
  if (nom.startsWith("panorama")) {
    for (const l of [2464, 1232]) { const i = sharp(await sharp(png).resize({ width: l }).toBuffer()); await i.clone().webp({ quality: 80 }).toFile(path.join(base, `${nom}-${l}.webp`)); await i.clone().avif({ quality: 58 }).toFile(path.join(base, `${nom}-${l}.avif`)); }
    // Téléphone : recadrées en 16/10, comme ALaUne les affiche
    for (const l of [750, 1290]) await sharp(png).resize({ width: l, height: Math.round((l * 10) / 16), fit: "cover" }).avif({ quality: 42, chromaSubsampling: "4:2:0", effort: 8 }).toFile(path.join(base, `${nom}-mobile-${l}.avif`));
    return;
  }
  const l = ARTICLE.includes(nom) ? 1200 : 800, i = sharp(await sharp(png).resize({ width: l, withoutEnlargement: true }).toBuffer());
  await i.clone().webp({ quality: 82 }).toFile(path.join(base, nom + ".webp")); await i.clone().avif({ quality: 60 }).toFile(path.join(base, nom + ".avif"));
  if (nom === "produit-fidele") {   // la page projet montre la même image, en plus petit
    const p = sharp(await sharp(png).resize({ width: 800 }).toBuffer()), vers = path.join(RACINE, "public", PROJET, "produit");
    await p.clone().webp({ quality: 82 }).toFile(vers + ".webp"); await p.clone().avif({ quality: 60 }).toFile(vers + ".avif");
  }
}

/** La vidéo d'aperçu : un tour de la place en boucle, image par image. */
async function film(nav, saison) {
  const S = 16, FPS = 30, L = 960, H = 540, dossier = ESSAI ?? path.join(RACINE, "public/videos/projects/ville-groupe-novi"), sortie = path.join(dossier, `apercu-${saison}`);
  await mkdir(dossier, { recursive: true });
  const v = await ouvrir(nav, { taille: [L, H], suite: `?saison=${saison}&meteo=${saison === "noel" ? "neige" : "soleil"}`, qualite: "medium" }); await v.avance(8);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "33", "-pix_fmt", "yuv420p", "-movflags", "+faststart", sortie + ".mp4"], { stdio: ["pipe", "inherit", "inherit"] });
  const fini = new Promise((ok, non) => ff.on("close", (c) => (c ? non(new Error(`ffmpeg : ${c}`)) : ok())));
  for (let i = 0; i < S * FPS; i++) {
    const url = await v.page.evaluate(([u, ms]) => {
      const G = __game, C = G.camera, a = u * Math.PI * 2 - .8, r = 12.5 + 2 * Math.cos(a * 2); __muet(ms);
      C.position.set(Math.cos(a) * r, 5.2 + 1.6 * Math.sin(a * 2), Math.sin(a) * r); C.lookAt(-Math.cos(a) * 6, 2.4, -Math.sin(a) * 6); C.updateMatrixWorld(true);
      const m = C.children.filter((o) => o.visible); for (const o of m) o.visible = false; G.rendre(); const d = G.renderer.domElement.toDataURL("image/jpeg", .93); for (const o of m) o.visible = true; return d;
    }, [i / (S * FPS), 1000 / FPS]);
    const b = Buffer.from(url.slice(url.indexOf(",") + 1), "base64"); if (!ff.stdin.write(b)) await new Promise((ok) => ff.stdin.once("drain", ok));
    if (!i) for (const f of ["webp", "avif"]) await sharp(b)[f]({ quality: f === "webp" ? 82 : 60 }).toFile(`${sortie}.${f}`);
  }
  ff.stdin.end(); await fini; await v.page.close();
}

/** Fond de l'écran de chargement : la place vue d'en haut, à chaque saison. Assombrie et recadrée par la page. */
async function chargement(nav, saison) {
  const v = await ouvrir(nav, { taille: [900, 900], suite: `?saison=${saison}&meteo=soleil`, entrer: false, qualite: "medium" }); await v.avance(3);
  await sansInterface(v.page); await survol(v.page, [5, 4.6, 11.5], [-1, 2.6, -4], 66); const png = await v.page.screenshot(); await v.page.close();
  const dossier = ESSAI ?? path.join(RACINE, "public/ville/img"); await mkdir(dossier, { recursive: true }); await sharp(png).webp({ quality: 72 }).toFile(path.join(dossier, `chargement-${saison}.webp`));
}

const demandes = process.argv.slice(2);
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
try {
  if (demandes[0] === "film") {
    if (!["noel", "hiver"].includes(demandes[1])) throw new Error("Choisir film noel ou film hiver.");
    await film(nav, demandes[1]);
  } else if (demandes[0] === "chargement") {
    for (const s of demandes.length > 1 ? demandes.slice(1) : ["noel", "hiver", "printemps", "ete", "automne"]) await chargement(nav, s);
  } else {
  const noms = demandes.length ? demandes : Object.keys(IMAGES), inconnus = noms.filter((n) => !IMAGES[n]);
  if (inconnus.length) throw new Error(`Image inconnue : ${inconnus.join(", ")}. Choix : ${Object.keys(IMAGES).join(", ")}`);
  for (const nom of noms) { const t = Date.now(), vue = await IMAGES[nom](nav); await enregistrer(nom, await vue.screenshot()); await (vue.page?.() ?? vue).close(); console.log(`${nom}  ${((Date.now() - t) / 1000).toFixed(0)} s`); }
  }
} finally { await nav.close(); }
