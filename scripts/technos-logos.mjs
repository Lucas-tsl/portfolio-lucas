// Écrit un petit SVG par techno dans public/images/technos, d'après les noms de fichiers cités dans src/components/ui/tech-icon.tsx.
// À relancer après l'ajout d'un logo :  node scripts/technos-logos.mjs
// Source : Simple Icons (CC0). Des fichiers à part plutôt que dans le JavaScript : la page ne charge que les logos qui approchent de l'écran.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as si from "simple-icons";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public/images/technos");
const table = readFileSync(path.join(ROOT, "src/components/ui/tech-icon.tsx"), "utf8").match(/const ICON_MAP[^{]*\{([\s\S]*?)\n\};/)[1];
const logos = Object.fromEntries(Object.values(si).filter((x) => x?.slug).map((x) => [x.slug, x]));
mkdirSync(OUT, { recursive: true });
const noms = new Set([...table.matchAll(/:\s*"([a-z0-9]+)"/g)].map((m) => m[1]));
for (const nom of noms) {
  if (!logos[nom]) throw new Error(`Logo absent de Simple Icons : ${nom}`);
  writeFileSync(path.join(OUT, `${nom}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#${logos[nom].hex}"><path d="${logos[nom].path}"/></svg>\n`);
}
console.log(`${noms.size} logos écrits`);
