// Télécharge les logos de la page /outils dans public/images/tools et écrit src/data/tools-logos.json.
// À relancer après l'ajout d'un outil :  node scripts/tools-logos.mjs   (--force pour tout retélécharger)
// Sources (champ `logo` de src/data/tools-data.ts) : Simple Icons (CC0), icône WordPress.org,
// icône du Chrome Web Store, ou favicon du site officiel. Les logos restent la propriété de leurs éditeurs.
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import * as si from "simple-icons";
import { tools } from "../src/data/tools-data.ts";
import { toolSlug } from "../src/lib/tool-slug.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public/images/tools");
const MAP = path.join(ROOT, "src/data/tools-logos.json");
const force = process.argv.includes("--force");
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156 Safari/537.36";
const map = existsSync(MAP) && !force ? JSON.parse(readFileSync(MAP, "utf8")) : {};

function source(t) {
  if (t.logo) return t.logo;
  const wp = t.url.match(/wordpress\.org\/plugins\/([^/]+)/);
  if (wp) return `wp:${wp[1]}`;
  const cws = t.url.match(/chromewebstore\.google\.com\/detail\/(?:[^/]+\/)?([a-p]{32})/);
  if (cws) return `cws:${cws[1]}`;
  return `fav:${new URL(t.url).hostname}`;
}

async function get(url) {
  const r = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r;
}

async function rasterUrl(kind, value) {
  if (kind === "img") return value;
  if (kind === "fav") return `https://www.google.com/s2/favicons?domain=${value}&sz=128`;
  if (kind === "wp") {
    const r = await get(`https://api.wordpress.org/plugins/info/1.2/?action=plugin_information&request[slug]=${value}&request[fields][icons]=1&request[fields][sections]=0`);
    const i = (await r.json()).icons || {};
    return i["2x"] || i.svg || i["1x"] || i.default;
  }
  if (kind === "cws") {
    const html = await (await get(`https://chromewebstore.google.com/detail/${value}`)).text();
    const m = html.match(/<meta property="og:image" content="([^"]+)"/);
    if (!m) throw new Error(`icône introuvable pour ${value}`);
    return m[1].replace(/=s\d+[^"]*$/, "=s128");
  }
  throw new Error(`source inconnue : ${kind}`);
}

let changed = 0;
for (const t of tools) {
  const slug = toolSlug(t.name);
  if (map[slug] && existsSync(path.join(ROOT, "public", map[slug]))) continue;
  const [kind, ...rest] = source(t).split(":");
  const value = rest.join(":");
  if (kind === "none") continue;
  try {
    if (kind === "si") {
      const icon = si[value];
      if (!icon) throw new Error(`Simple Icons : ${value} absent`);
      const file = `/images/tools/${slug}.svg`;
      writeFileSync(path.join(ROOT, "public", file), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" role="img"><path fill="#${icon.hex}" d="${icon.path}"/></svg>\n`);
      map[slug] = file;
    } else {
      const url = await rasterUrl(kind, value);
      const buf = Buffer.from(await (await get(url)).arrayBuffer());
      const file = `/images/tools/${slug}.webp`;
      await sharp(buf, { animated: false }).resize(96, 96, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90 }).toFile(path.join(ROOT, "public", file));
      map[slug] = file;
    }
    changed++;
    console.log("✓", t.name, "←", kind);
  } catch (e) {
    console.warn("✗", t.name, e.message);
  }
}
// Retire les logos d'outils supprimés
const slugs = new Set(tools.map((t) => toolSlug(t.name)));
for (const slug of Object.keys(map)) {
  if (!slugs.has(slug)) {
    const f = path.join(ROOT, "public", map[slug]);
    if (existsSync(f)) unlinkSync(f);
    delete map[slug];
  }
}
writeFileSync(MAP, JSON.stringify(Object.fromEntries(Object.entries(map).sort()), null, 2) + "\n");
console.log(`${changed} logo(s) mis à jour, ${Object.keys(map).length} au total.`);
