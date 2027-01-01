// Reprend l'identité Saito « Assemblage » dans le site : symboles, icône et décor de chaque extension, images de partage.
// À relancer quand la marque change ou qu'une extension reçoit son icône :
//   git clone https://github.com/Lucas-tsl/saito-hub ../saito-hub && node scripts/saito-marque.mjs ../saito-hub
// Sources : dossier marque/ de saito-hub. Une extension sans icône (liste affichée à la fin) garde le S de la marque.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const MARQUE = path.join(path.resolve(process.argv[2] ?? path.join(ROOT, "../saito-hub")), "marque");
const OUT = path.join(ROOT, "public/images/saito/marque");
/** Nom du dossier de la marque quand il diffère du slug du site */
const DOSSIERS = { "saito-topbar": "saito-top-bar" };

const lire = (f) => readFileSync(path.join(MARQUE, f), "utf8");
const ecrire = (f, contenu) => writeFileSync(path.join(OUT, f), contenu);
const interieur = (svg) => svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const svg = (x, y, l, h, corps) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${l} ${h}" width="${l}" height="${h}">${corps}</svg>\n`;

// Fond des bannières WordPress.org, prolongé en haut et en bas (mêmes pentes) pour remplir un cadre plus haut que 772 x 250
const FOND =
  '<path fill="#F1F6F1" d="M0 -120H772V370H0Z"/>' +
  '<path fill="#0B3D2E" d="M0 -120H602.400L548 110L494 125L435.200 370H0Z"/>' +
  '<path fill="#2FB57C" d="M609.600 -120H772V370H442.900L499 130.500L553.500 115.500Z"/>';
const S = interieur(lire("logo/symbole-noir.svg")).replaceAll("#000000", "#0B3D2E").replaceAll("#000", "#0B3D2E");

for (const dossier of ["icones", "decors", "partage"]) mkdirSync(path.join(OUT, dossier), { recursive: true });
ecrire("logo-fond-sombre.svg", lire("logo/logo-fond-sombre.svg"));

const decor = (dessin) => svg(430, -100, 342, 450, FOND + dessin);
const partage = (corps) => sharp(Buffer.from(svg(0, -77.65, 772, 405.3, FOND + corps)), { density: 220 }).resize(1200, 630).png({ palette: true }).toBuffer();

// Icône et décor de secours : le S de la marque, sans inventer de dessin
const cadre = interieur(lire("modules/saito-navi/icon.svg")).split("<g ")[0];
ecrire("icones/saito.svg", svg(0, 0, 256, 256, `${cadre}<g transform="translate(74 48) scale(1.08)">${interieur(lire("logo/symbole-fond-sombre.svg"))}</g>`));
ecrire("decors/saito.svg", decor(`<g transform="translate(596 77) scale(.96)">${S}</g>`));

const { extensions } = JSON.parse(readFileSync(path.join(ROOT, "content/site/saito.json"), "utf8"));
const sansIcone = [];
for (const { slug } of extensions) {
  const dossier = `modules/${DOSSIERS[slug] ?? slug}`;
  if (!existsSync(path.join(MARQUE, dossier))) {
    sansIcone.push(slug);
    continue;
  }
  ecrire(`icones/${slug}.svg`, lire(`${dossier}/icon.svg`));
  // Bannière = trois aplats (remplacés par FOND), le dessin, puis le S et les textes
  const corps = interieur(lire(`${dossier}/banner.svg`)).replace(/^(<path [^>]*\/>){3}/, "");
  const finDessin = corps.indexOf('<g transform="translate(44 ');
  if (finDessin < 0) throw new Error(`Bannière inattendue : ${slug}`);
  ecrire(`decors/${slug}.svg`, decor(corps.slice(0, finDessin)));
  ecrire(`partage/${slug}.png`, await partage(corps));
}

// Image de partage de /saito et image des données structurées
const logo = `<g transform="translate(44 62) scale(.84)">${interieur(lire("logo/logo-fond-sombre.svg"))}</g>`;
const texte = (y, t) => `<text x="46" y="${y}" font-family="Geist, Arial, sans-serif" font-size="17" fill="#CFE6DA">${t}</text>`;
writeFileSync(
  path.join(ROOT, "src/app/saito/opengraph-image.png"),
  await partage(`${logo}${texte(182, "Extensions WordPress et PrestaShop,")}${texte(206, "gratuites et open source")}<g transform="translate(596 77) scale(.96)">${S}</g>`),
);
ecrire("symbole.png", await sharp(Buffer.from(lire("logo/symbole-couleur.svg")), { density: 400 }).resize(440, 440).extend({ top: 36, bottom: 36, left: 36, right: 36, background: "#FFFFFF" }).flatten({ background: "#FFFFFF" }).png({ palette: true }).toBuffer());

const avecIcone = extensions.map((e) => e.slug).filter((slug) => !sansIcone.includes(slug));
const LISTE = `/** Extensions qui ont leur icône dans la marque Saito. Écrit par scripts/saito-marque.mjs */\nexport const AVEC_ICONE: string[] = ${JSON.stringify(avecIcone, null, 2)};\n`;
writeFileSync(path.join(ROOT, "src/components/saito/avec-icone.ts"), LISTE);
console.log(`${avecIcone.length} extensions habillées, sans icône : ${sansIcone.join(", ") || "aucune"}`);
