// Récupère les photos officielles de la gamme Jozz Beauty (adresses dans public/essayage/catalogue.json).
//   node scripts/photos-jozz.mjs [dossier]
//   node scripts/photos-jozz.mjs --depuis <dossier d'images déjà téléchargées>   (si le site refuse le script)
// 1. originaux rangés par produit dans [dossier] (par défaut ~/Downloads/Photos Jozz Beauty), à glisser dans le Drive ;
// 2. versions légères dans public/essayage/photos, affichées ensuite dans les fiches du miroir.
import { execFile } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const fichier = path.join(racine, "public/essayage/catalogue.json");
const legeres = path.join(racine, "public/essayage/photos");
const args = process.argv.slice(2);
const i0 = args.indexOf("--depuis");
const depuis = i0 >= 0 ? args.splice(i0, 2)[1] : null;
const sortie = args[0] ?? path.join(homedir(), "Downloads", "Photos Jozz Beauty");
const catalogue = JSON.parse(await readFile(fichier, "utf8"));

// « N°1-Dreamy-600x600.webp » et « n1-dreamy.png » désignent la même photo
const cle = (nom) => nom.replace(/\.\w+$/, "").replace(/-\d+x\d+$/, "").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");
const locaux = new Map();
if (depuis) for (const f of await readdir(depuis, { recursive: true })) if (/\.(png|jpe?g|webp)$/i.test(f)) locaux.set(cle(path.basename(f)), path.join(depuis, f));

const raisons = new Map();
const noter = (r) => raisons.set(r, (raisons.get(r) ?? 0) + 1);
const UA = "portfolio-lucas/1.0 (photos produits Jozz Beauty)";
async function telecharger(url) {
  if (depuis) { const f = locaux.get(cle(path.basename(url))); return f ? readFile(f) : null; }
  // l'original d'abord, puis la vignette 600 px du site s'il n'existe pas
  for (const u of [url, url.replace(/(\.\w+)$/, "-600x600$1")]) {
    try {
      const r = await fetch(encodeURI(u), { headers: { "User-Agent": UA } });
      if (r.ok && r.headers.get("content-type")?.startsWith("image/")) return Buffer.from(await r.arrayBuffer());
      noter(r.ok ? `réponse qui n'est pas une image (${r.headers.get("content-type")})` : `le site répond ${r.status} ${r.statusText}`);
      if (r.status !== 404) return null;
    } catch (e) {
      // réseau d'entreprise : Node ignore les certificats installés sur le Mac, curl les connaît
      const code = e.cause?.code ?? e.message;
      const { stdout } = await promisify(execFile)("curl", ["-sfL", "-m", "30", "-A", UA, encodeURI(u)], { encoding: "buffer", maxBuffer: 5e7 }).catch((c) => { noter(`connexion impossible (${code}, curl ${c.code})`); return { stdout: null }; });
      if (stdout?.length) return stdout;
    }
  }
  return null;
}

await mkdir(legeres, { recursive: true });
let ok = 0;
const index = {};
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
  if (locales.length) index[p.id] = locales;
  console.log(`${locales.length ? "✓" : "✗"} ${p.nom} (${locales.length} photo${locales.length > 1 ? "s" : ""})`);
}
if (ok) await writeFile(path.join(legeres, "index.json"), JSON.stringify(index, null, 1) + "\n");
console.log(`\n${ok} photos enregistrées dans « ${sortie} ».`);
if (raisons.size) console.log(`Raison des échecs :\n${[...raisons].map(([r, n]) => `- ${r} (${n} fois)`).join("\n")}`);
if (manquantes.length) console.log(`À récupérer à la main, puis relancer avec --depuis <dossier> :\n- ${manquantes.join("\n- ")}`);
