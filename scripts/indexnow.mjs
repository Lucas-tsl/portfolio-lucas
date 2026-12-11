#!/usr/bin/env node
// Signale à IndexNow (Bing, Yandex, Seznam, Naver…) les pages modifiées par un déploiement.
// Usage : node scripts/indexnow.mjs <fichiers modifiés…>   (chemins git, ex. content/blog/x.md)
//         node scripts/indexnow.mjs --all                   (toutes les pages du sitemap)
//         --dry-run : affiche les URL sans les envoyer
// La clé est publique par conception : elle est servie à https://lucas-troteseil.fr/<clé>.txt

const HOST = "lucas-troteseil.fr";
const BASE = `https://${HOST}`;
const KEY = "c2d70073943f62ce66295ac856ad96f0";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const all = args.includes("--all");
const files = args.filter((a) => !a.startsWith("--"));

// Pages existantes d'après le sitemap en ligne : on ne signale jamais une URL qui n'existe pas
const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const existing = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/\/$/, "")));
const under = (prefix) => [...existing].filter((u) => u.startsWith(`${BASE}${prefix}`));

const urls = new Set();
const add = (...list) => list.forEach((u) => urls.add((u.startsWith("http") ? u : `${BASE}${u}`).replace(/\/$/, "")));
const everything = () => existing.forEach((u) => urls.add(u));

if (all) everything();
for (const f of files) {
  let m;
  if ((m = f.match(/^content\/blog\/(.+)\.md$/))) add(`/blog/${m[1]}`, "/blog");
  else if ((m = f.match(/^content\/docs\/saito\/(.+)\.md$/))) add(`/saito/${m[1]}`);
  else if ((m = f.match(/^public\/images\/saito\/([^/]+)\//))) add(`/saito/${m[1]}`);
  else if ((m = f.match(/^public\/images\/projects\/([^/]+)\//))) add(`/projects/${m[1]}`);
  else if (f === "src/data/saito-data.ts" || /^src\/(app|components)\/saito\//.test(f)) add("/saito", ...under("/saito/"));
  else if (f === "src/data/tools-data.ts" || /^src\/components\/tools\//.test(f)) add("/outils");
  else if (f === "src/data/portfolio-data.ts") add("/", "/projects", "/about", ...under("/projects/"));
  else if (/^src\/app\/projects\//.test(f)) add("/projects", ...under("/projects/"));
  else if (/^src\/app\/blog\//.test(f)) add("/blog", ...under("/blog/"));
  else if (f === "src/app/page.tsx") add("/");
  else if ((m = f.match(/^src\/app\/([a-z-]+)\/page\.tsx$/))) add(`/${m[1]}`);
  // Mise en page commune ou composants partagés : tout le site change
  else if (/^src\/(app\/layout\.tsx|components\/(layout|shared|sections)\/)/.test(f)) everything();
}

const urlList = [...urls].filter((u) => existing.has(u));
if (urlList.length === 0) {
  console.log("IndexNow : aucune page publique modifiée, rien à envoyer.");
  process.exit(0);
}
console.log(`IndexNow : ${urlList.length} URL\n${urlList.map((u) => `  ${u}`).join("\n")}`);
if (dryRun) process.exit(0);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${BASE}/${KEY}.txt`, urlList }),
});
// 200 : reçu ; 202 : reçu, clé en cours de vérification ; 4xx : clé introuvable, URL refusée ou trop de requêtes
console.log(`Réponse IndexNow : ${res.status} ${res.statusText}`);
if (res.status >= 400) {
  console.error(await res.text());
  process.exit(1);
}
