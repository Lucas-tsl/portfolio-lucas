// Récupère les photos officielles de la gamme Jozz Beauty (adresses dans public/essayage/catalogue.json).
//   node scripts/photos-jozz.mjs [dossier]
// 1. originaux rangés par produit dans [dossier] (par défaut ~/Downloads/Photos Jozz Beauty), à glisser dans le Drive ;
// 2. versions légères dans public/essayage/photos, affichées ensuite dans les fiches du miroir.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const fichier = path.join(racine, "public/essayage/catalogue.json");
const legeres = path.join(racine, "public/essayage/photos");
const sortie = process.argv[2] ?? path.join(homedir(), "Downloads", "Photos Jozz Beauty");
const catalogue = JSON.parse(await readFile(fichier, "utf8"));

async function telecharger(url) {
  // l'original d'abord, puis la vignette 600 px du site s'il n'existe pas
  for (const u of [url, url.replace(/(\.\w+)$/, "-600x600$1")]) {
    const r = await fetch(encodeURI(u)).catch(() => null);
    if (r?.ok && r.headers.get("content-type")?.startsWith("image/")) return Buffer.from(await r.arrayBuffer());
  }
  return null;
}

await mkdir(legeres, { recursive: true });
let ok = 0;
const manquantes = [];
for (const p of catalogue.produits) {
  if (!p.photos.length) continue;
  const dossier = path.join(sortie, p.nom.replace(/[^\p{L}\p{N} +-]/gu, "").replace(/ +/g, " ").trim());
  await mkdir(dossier, { recursive: true });
  const locales = [];
  for (const [i, url] of p.photos.entries()) {
    const image = await telecharger(url);
    if (!image) { manquantes.push(`${p.nom} : ${url}`); continue; }
    await writeFile(path.join(dossier, path.basename(url)), image);
    const nom = `${p.id}-${i + 1}.webp`;
    await sharp(image).resize(800, 800, { fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" }).webp({ quality: 82 }).toFile(path.join(legeres, nom));
    locales.push(`/essayage/photos/${nom}`);
    ok++;
  }
  if (locales.length) p.local = locales;
  console.log(`${locales.length ? "✓" : "✗"} ${p.nom} (${locales.length} photo${locales.length > 1 ? "s" : ""})`);
}
await writeFile(fichier, JSON.stringify(catalogue, null, 1));
console.log(`\n${ok} photos enregistrées dans « ${sortie} ».`);
if (manquantes.length) console.log(`À récupérer à la main :\n- ${manquantes.join("\n- ")}`);
