#!/usr/bin/env node
// Visuels du README, aux couleurs du site : docs/readme/banniere-{clair,sombre}.webp et palette.webp.
// À relancer quand un chiffre, le titre ou la photo d'accueil change : node scripts/readme-visuels.mjs
// Le fond sous la photo est transparent : la bannière se pose sur le thème clair ou sombre de GitHub.

import fs from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";

const SORTIE = "docs/readme";
const LARGEUR = 1000;

const lire = (chemin) => JSON.parse(fs.readFileSync(chemin, "utf8"));
const data = (chemin, type) => `data:${type};base64,${fs.readFileSync(chemin).toString("base64")}`;
const texte = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

const { profil, chiffres } = lire("content/site/profil.json");
const nbProjets = lire("content/site/projets.json").projets.filter((p) => !p.retired).length;

const base = `
  @font-face { font-family: Archivo; src: url(${data("src/fonts/archivo-large.woff2", "font/woff2")}); font-weight: 100 900; }
  @font-face { font-family: Geist; src: url(${data("src/fonts/geist-latin.woff2", "font/woff2")}); font-weight: 100 900; }
  * { margin: 0; box-sizing: border-box; }
  body { width: ${LARGEUR}px; font-family: Geist; -webkit-font-smoothing: antialiased; }
  .titre { font-family: Archivo; font-weight: 760; letter-spacing: -0.015em; }`;

// Même composition que l'accueil : la sangle sort de la photo, contourne les chiffres et plie sous le premier.
const banniere = (couleurs) => `<style>${base}
  body { position: relative; height: 800px; }
  .photo { position: relative; height: 555px; overflow: hidden; border-radius: 14px 14px 0 0; }
  .photo img { width: 100%; height: 100%; object-fit: cover; object-position: bottom; }
  .photo::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(9 9 11/.9), rgb(9 9 11/.68) 32%, rgb(9 9 11/0) 58%); }
  .nom { position: absolute; z-index: 1; left: 48px; top: 172px; color: #fff; }
  .nom .titre { font-size: 66px; line-height: .98; width: 420px; }
  .nom p { margin-top: 24px; font-size: 23px; font-weight: 500; line-height: 1.35; width: 330px; color: #f4f4f5; }
  svg { position: absolute; inset: 0; }
  .chiffres { position: absolute; left: 48px; right: 60px; top: 612px; display: grid; grid-template-columns: 1fr 1.25fr 1.2fr 1.3fr; color: ${couleurs.titre}; }
  .chiffres .titre { font-size: 46px; line-height: 1; white-space: nowrap; }
  .chiffres p { margin-top: 12px; font-size: 19px; font-weight: 600; color: ${couleurs.texte}; white-space: nowrap; }
</style>
<div class="photo"><img src="${data("public/images/accueil/equilibre-2880.webp", "image/webp")}"></div>
<div class="nom"><div class="titre">${texte(profil.name)}</div><p>${texte(profil.title)}</p></div>
<svg width="${LARGEUR}" height="800" fill="none"><path d="M908 551 C962 572 984 598 984 640 L984 686 C984 720 966 733 922 734 L170 755 Q118 757 76 751 L-5 740" stroke="#10b981" stroke-width="7" stroke-linejoin="round"/></svg>
<div class="chiffres">${chiffres
  .map((c) => `<div><div class="titre">${texte(c.value.replace("{projets}", nbProjets))}</div><p>${texte(c.label)}</p></div>`)
  .join("")}</div>`;

// Les cinq couleurs du site, dans leurs proportions d'usage
const palette = `<style>${base}
  body { display: flex; height: 120px; border-radius: 14px; overflow: hidden; border: 1px solid #71717a; }
</style>${[["#09090b", 6], ["#fafafa", 3], ["#10b981", 1.6], ["#047857", 1.6], ["#fbbf24", 1]]
  .map(([couleur, part]) => `<div style="flex:${part};background:${couleur}"></div>`)
  .join("")}`;

const visuels = {
  "banniere-clair": banniere({ titre: "#09090b", texte: "#27272a" }),
  "banniere-sombre": banniere({ titre: "#fafafa", texte: "#e4e4e7" }),
  palette,
};

fs.mkdirSync(SORTIE, { recursive: true });
const navigateur = await chromium.launch();
try {
  const page = await navigateur.newPage({ viewport: { width: LARGEUR, height: 800 }, deviceScaleFactor: 2 });
  for (const [nom, html] of Object.entries(visuels)) {
    await page.setContent(`<!doctype html><html lang="fr"><body>${html}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.locator("body").screenshot({ omitBackground: true });
    const { size } = await sharp(png).webp({ quality: 82, alphaQuality: 100 }).toFile(`${SORTIE}/${nom}.webp`);
    console.log(`${SORTIE}/${nom}.webp ${Math.round(size / 1024)} Ko`);
  }
} finally {
  await navigateur.close();
}
