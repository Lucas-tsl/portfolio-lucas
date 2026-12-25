#!/usr/bin/env node
// Photos envoyées depuis /admin : content/images/<nom>.jpg → public/images/envois/<nom>.webp et .avif, plus une version de 640 px de large.
// Lancé avant chaque build et avant `next dev` (« prebuild » et « predev » dans package.json) : le navigateur d'un iPhone ne sait pas créer ces formats.
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCES = "content/images";
const SORTIE = "public/images/envois";

const photos = (await readdir(SOURCES).catch(() => [])).filter((f) => f.endsWith(".jpg"));
await mkdir(SORTIE, { recursive: true });

let creees = 0;
for (const fichier of photos) {
  const source = path.join(SOURCES, fichier);
  const base = path.join(SORTIE, path.basename(fichier, ".jpg"));
  const fait = await stat(`${base}-640.avif`).catch(() => null);
  if (fait && fait.mtimeMs >= (await stat(source)).mtimeMs) continue;
  try {
    const petite = () => sharp(source).resize({ width: 640, withoutEnlargement: true });
    await sharp(source).webp({ quality: 82 }).toFile(`${base}.webp`);
    await sharp(source).avif({ quality: 58 }).toFile(`${base}.avif`);
    await petite().webp({ quality: 80 }).toFile(`${base}-640.webp`);
    await petite().avif({ quality: 55 }).toFile(`${base}-640.avif`);
    creees++;
  } catch (e) {
    // Une photo illisible ne doit pas bloquer la mise en ligne de tout le site
    console.warn(`Photo ignorée : ${fichier}, ${e.message}`);
  }
}
console.log(`Photos envoyées depuis l'admin : ${photos.length}, dont ${creees} converties.`);
