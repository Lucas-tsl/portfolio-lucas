#!/usr/bin/env node
// Signale à IndexNow (Bing, Yandex, Seznam, Naver…) les pages modifiées par une mise en ligne.
// Google n'utilise pas IndexNow : il suit le sitemap.
// Usage normal : scripts/deployer.mjs, lancé par Cloudflare à chaque mise en ligne de main.
// Usage manuel : node scripts/indexnow.mjs --all   (toutes les pages du sitemap en ligne)
//                --dry-run : affiche les URL sans les envoyer
// La clé est publique par conception : elle est servie à https://lucas-troteseil.fr/<clé>.txt

import { pathToFileURL } from "node:url";

const HOST = "lucas-troteseil.fr";
const BASE = `https://${HOST}`;
const KEY = "c2d70073943f62ce66295ac856ad96f0";
const DELAI_MS = 20_000;

/** Pages d'un sitemap XML : Map(url → date de dernière modification, ou "" si absente). */
export function lireSitemap(xml) {
  const pages = new Map();
  for (const [, bloc] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const url = bloc.match(/<loc>([^<]+)<\/loc>/)?.[1].trim();
    if (url) pages.set(url, bloc.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim() ?? "");
  }
  return pages;
}

/** Pages nouvelles, ou dont la date de modification a changé, entre deux sitemaps. */
export function pagesModifiees(xmlAvant, xmlApres) {
  const avant = lireSitemap(xmlAvant);
  return [...lireSitemap(xmlApres)].filter(([url, date]) => avant.get(url) !== date).map(([url]) => url);
}

export async function sitemapEnLigne() {
  const res = await fetch(`${BASE}/sitemap.xml`, { cache: "no-store", signal: AbortSignal.timeout(DELAI_MS) });
  const xml = await res.text();
  // Une page d'erreur prise pour un sitemap vide ferait signaler tout le site
  if (!res.ok || lireSitemap(xml).size === 0) throw new Error(`sitemap en ligne illisible (HTTP ${res.status})`);
  return xml;
}

export async function signaler(urlList, { dryRun = false } = {}) {
  if (urlList.length === 0) {
    console.log("IndexNow : aucune page publique modifiée, rien à envoyer.");
    return;
  }
  console.log(`IndexNow : ${urlList.length} URL\n${urlList.map((u) => `  ${u}`).join("\n")}`);
  if (dryRun) return;

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${BASE}/${KEY}.txt`, urlList }),
    signal: AbortSignal.timeout(DELAI_MS),
  });
  // 200 : reçu ; 202 : reçu, clé en cours de vérification ; 4xx : clé introuvable, URL refusée ou trop de requêtes
  if (!res.ok) throw new Error(`réponse ${res.status} ${await res.text()}`);
  console.log(`Réponse IndexNow : ${res.status} ${res.statusText}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv.includes("--all")) {
    console.error("Usage : node scripts/indexnow.mjs --all [--dry-run]");
    process.exit(1);
  }
  await signaler([...lireSitemap(await sitemapEnLigne()).keys()], { dryRun: process.argv.includes("--dry-run") });
}
