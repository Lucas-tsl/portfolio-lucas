#!/usr/bin/env node
// Phrases françaises à traduire pour /en, /ja et /es : `node scripts/traductions.mjs` liste celles qui manquent
// (elles s'affichent en français en attendant) et celles qui ne servent plus. Avec --nettoyer, retire ces dernières.
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const LANGUES = ["en", "ja", "es"];
const json = (f) => JSON.parse(readFileSync(f, "utf8"));
const site = (nom) => json(`content/site/${nom}.json`);

// Identifiants, adresses, dates et noms propres
const IGNORES = /^(maj|id|src|poster|href|lien|icone|url|githubUrl|liveUrl|name|email|linkedin|googleReview|kind|context|year|asOf|from|to|since|debutNovi|retired|logo)$/;
function phrases(valeur, cle = "", sortie = new Set()) {
  if (typeof valeur === "string") {
    // Ni adresses, ni identifiants (« dev-web »), ni nombres à calculer (« {projets} »)
    if (/\p{L}{2}|\d à \d/u.test(valeur) && !/^(https?:|\/|[a-z0-9]+(-[a-z0-9]+)*$|\{\w+\}$)/.test(valeur)) sortie.add(valeur);
  } else if (Array.isArray(valeur)) valeur.forEach((v) => phrases(v, cle, sortie));
  else if (valeur && typeof valeur === "object") for (const [k, v] of Object.entries(valeur)) if (!IGNORES.test(k)) phrases(v, k, sortie);
  return sortie;
}

/** Textes écrits dans le code : tout ce qui est passé à t(…) ou à <T>, et les listes de libellés */
function phrasesDuCode() {
  const sortie = new Set();
  const ajouter = (texte) => sortie.add(JSON.parse(`"${texte}"`));
  const CHAINE = /"((?:[^"\\\n]|\\.)*)"/g;
  for (const f of globSync("src/**/*.tsx").concat(globSync("src/hooks/*.ts"))) {
    if (/src\/app\/admin|\.stories\.|\.test\./.test(f)) continue;
    const code = readFileSync(f, "utf8");
    for (const m of code.matchAll(/<T>(?:\{")?([^<]*?)(?:"\})?<\/T>/g)) sortie.add(m[1]);
    for (const m of code.matchAll(/\b(?:t|traduireEn\(langue\))\(/g)) {
      let fin = m.index + m[0].length;
      for (let n = 1; n && fin < code.length; fin++) n += code[fin] === "(" ? 1 : code[fin] === ")" ? -1 : 0;
      // Après une comparaison (=== "…"), c'est une valeur du code, pas un texte
      const appel = code.slice(m.index + m[0].length, fin).replace(/[!=]==\s*"[^"]*"/g, "");
      for (const c of appel.matchAll(CHAINE)) ajouter(c[1]);
    }
  }
  const libelles = (f, motif) => {
    for (const m of readFileSync(f, "utf8").matchAll(motif)) ajouter(m[1]);
  };
  libelles("src/types/portfolio.types.ts", /(?:label|description|pro|perso|edu): "(?!bg-)([^"]+)"/g);
  for (const s of ["Actif", "Disponible", "Déployé", "En production", "Archivé", "Tout"]) sortie.add(s);
  libelles("src/lib/human-check.ts", /(?:question|label|rightMessage|wrongMessage):\s*"([^"]+)"/g);
  libelles("src/components/shared/a11y-panel.tsx", /label: "([^"]+)"/g);
  libelles("src/components/shared/command-palette.tsx", /(?:label|description|group): "([^"]+)"/g);
  libelles("src/components/shared/command-palette.tsx", /\["[^"]+", "([^"]+)"\]/g);
  libelles("src/hooks/use-contact-form.ts", /errors\.\w+ = "([^"]+)"/g);
  libelles("src/app/api/contact/route.ts", /\berror: "([^"]+)"/g);
  libelles("src/components/pages/accueil.tsx", /DESCRIPTION = "([^"]+)"/g);
  return [...sortie].filter((s) => /\p{L}{2}/u.test(s));
}

/** Fichier de traduction → phrases françaises attendues */
export function attendues() {
  const code = phrasesDuCode();
  const competences = site("competences");
  const interfaceSite = phrases([site("accueil"), site("commun"), site("faq"), site("apropos"), site("parcours"), site("profil"), competences.accueil, competences.complement]);
  for (const s of code) interfaceSite.add(s);
  // Filtre « Technologie » de la liste des projets, affiché par le navigateur
  for (const p of site("projets").projets) if (!p.retired) phrases(p.technologies, "", interfaceSite);
  const cv = phrases(site("cv"));
  const projets = phrases([site("projets").projets.filter((p) => !p.retired), site("pages-projets")]);
  for (const s of interfaceSite) { cv.delete(s); projets.delete(s); }
  return { "": [...interfaceSite], "cv-": [...cv], "projets-": [...projets] };
}

export const fichier = (prefixe, langue) => `content/traductions/${prefixe}${langue}.json`;
/** Phrases sans traduction, et traductions dont la phrase française n'existe plus */
export function bilan(langue) {
  const manquantes = [], inutiles = [];
  for (const [prefixe, liste] of Object.entries(attendues())) {
    const dictionnaire = json(fichier(prefixe, langue));
    manquantes.push(...liste.filter((s) => !(s in dictionnaire)).map((phrase) => ({ prefixe, phrase })));
    const connues = new Set(liste);
    inutiles.push(...Object.keys(dictionnaire).filter((s) => !connues.has(s)).map((phrase) => ({ prefixe, phrase })));
  }
  return { manquantes, inutiles };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  for (const langue of LANGUES) {
    const { manquantes, inutiles } = bilan(langue);
    console.log(`\n${langue} : ${manquantes.length} phrase(s) à traduire, ${inutiles.length} inutile(s)`);
    for (const m of manquantes) console.log(`  [${m.prefixe}${langue}.json] ${m.phrase}`);
    if (!process.argv.includes("--nettoyer")) continue;
    for (const prefixe of new Set(inutiles.map((i) => i.prefixe))) {
      const f = fichier(prefixe, langue);
      const retirer = new Set(inutiles.filter((i) => i.prefixe === prefixe).map((i) => i.phrase));
      writeFileSync(f, `${JSON.stringify(Object.fromEntries(Object.entries(json(f)).filter(([s]) => !retirer.has(s))), null, 2)}\n`);
    }
  }
}
