#!/usr/bin/env node
// Commande de déploiement de production (Cloudflare Workers Builds) : `npm run cf:deploy`, après `npm run cf:build`.
// 1. relève le sitemap encore en ligne, 2. met le site en ligne, 3. signale à IndexNow les pages dont la date a changé.
// Un échec d'IndexNow n'annule jamais la mise en ligne : il est seulement écrit dans le journal du build.
// Les aperçus de branche utilisent une autre commande et ne signalent rien.

import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { pagesModifiees, signaler, sitemapEnLigne } from "./indexnow.mjs";

const SITEMAP_CONSTRUIT = ".next/server/app/sitemap.xml.body";
const branche = process.env.WORKERS_CI_BRANCH;
const production = !branche || branche === "main";

const avertir = (e) => console.warn(`IndexNow : pages non signalées, ${e.message}. La mise en ligne n'est pas concernée.`);

let avant = null;
if (production) avant = await sitemapEnLigne().catch((e) => void avertir(e));

const { status } = spawnSync("npx", ["opennextjs-cloudflare", "deploy"], { stdio: "inherit" });
if (status !== 0) process.exit(status ?? 1);

if (avant) {
  try {
    await signaler(pagesModifiees(avant, await readFile(SITEMAP_CONSTRUIT, "utf8")));
  } catch (e) {
    avertir(e);
  }
}
