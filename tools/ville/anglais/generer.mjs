// Fabrique la ville en anglais (public/ville/en) et son miroir (public/essayage/en) à partir du français et des dictionnaires de ce dossier.
// Lancé avant chaque build, `npm run dev` et les tests ; les fichiers produits ne sont pas versionnés.
//   node tools/ville/anglais/generer.mjs            génère, et liste ce qui n'est pas encore traduit
//   node tools/ville/anglais/generer.mjs --strict   s'arrête s'il manque une traduction
// Un texte manquant reste en français dans la version anglaise : il ne casse rien.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { code, Dictionnaire, donnees, page } from "./traduire.mjs";
import { DIRE, expressions, retouches, textes } from "./savoir.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url)), PUBLIC = path.join(ICI, "../../../public");
const lire = (f) => fs.readFileSync(path.join(PUBLIC, f), "utf8"), json = (f) => JSON.parse(fs.readFileSync(path.join(ICI, f), "utf8"));
/** Modules lus par le serveur seulement, et seulement en français. */
const SERVEUR = ["ville/js/ecoute-noms.js"];
const modules = (d) => fs.readdirSync(path.join(PUBLIC, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? modules(`${d}/${e.name}`) : e.name.endsWith(".js") ? [`${d}/${e.name}`] : []));

const SITE = "https://lucas-troteseil.fr/ville/";
/** Fichiers du catalogue qui contiennent du texte. Les autres (images, formes, couleurs) servent aux deux langues. */
const CATALOGUE = ["gamme", "sites", "conseils", "vendeurs", "repliques", "quetes", "vitrines", "videos", "essais", "coffrets"];
const SAUF = ["nom", "url", "photos", "photosSite", "note", "composition", "prenom"];
/** Les noms de ces fichiers se traduisent (ingrédients, looks, objets d'un coffret) : ce ne sont pas des noms de produits. */
const NOMS_TRADUITS = ["quetes", "essais"];

/** Remplacements après traduction : [avant, après, nombre attendu (1 par défaut)]. */
const APRES = {
  "ville/index.html": [
    // les trois mots écrits par css/plein-cadre.css
    ['<html lang="fr">', `<html lang="en" style="--mot-fermer:'Close'; --mot-clic:'Click'; --mot-vous:'You: '">`],
    [`<link rel="canonical" href="${SITE}">`, `<link rel="canonical" href="${SITE}en/">`],
    [`<meta property="og:url" content="${SITE}">`, `<meta property="og:url" content="${SITE}en/">`],
    ['content="fr_FR"', 'content="en_GB"'],
    ['<a class="ghost" id="langue" href="/ville/en/" lang="en" hreflang="en">English</a>', '<a class="ghost" id="langue" href="/ville/" lang="fr" hreflang="fr">Français</a>'],
    ["(c / 100).toFixed(2).replace('.', ',') + ' €'", "'€' + (c / 100).toFixed(2)"],
    ["p.price.match(/[\\d,]+\\s*€/)", "p.price.match(/€[\\d.]+/)", 2],
    ["/(\\d+)(?:,(\\d{2}))?\\s*€/", "/€(\\d+)(?:\\.(\\d{2}))?/"],
    ["p.prix.toFixed(2).replace('.', ',') + ' €'", "'€' + p.prix.toFixed(2)"],
    ["${p.prix.toFixed(2).replace('.', ',')}", "${p.prix.toFixed(2)}"],
    ["'×' + x.toFixed(1).replace('.', ',')", "'×' + x.toFixed(1)"],
    ["(1 + k * 3.2).toFixed(1).replace('.', ',')", "(1 + k * 3.2).toFixed(1)"],
    ["Math.round(v * 100) + ' %'", "Math.round(v * 100) + '%'", 2],
    ["/Coffret/.test(p.sorte)", "/gift|set$/i.test(p.sorte)"],
    ["/vente/i.test(b)", "/seller/i.test(b)"],
    // le nom anglais d'un produit au nom français, en tête de sa fiche
    ["info:{ specs:`Type: ", "info:{ specs:`${q.glose ? q.glose + '\\n' : ''}Type: "],
    ["/essayage/catalogue.json", "/essayage/en/catalogue.json", 3],
  ],
  "ville/js/essais.js": [["/pailleté/i.test(a.nom)", "/glitter/i.test(a.nom)"]],
  "ville/js/vendeurs.js": [["message, avant, dernieres: v.dernieres", "message, avant, langue: 'en', dernieres: v.dernieres"]],
  "ville/js/recherche.js": [["JSON.stringify({ message })", "JSON.stringify({ message, langue: 'en' })"], ["'./recherche.css'", "'../../js/recherche.css'"]],
  "ville/js/quetes/interface.js": [["'./quetes.css'", "'../../../js/quetes/quetes.css'"]],
  "ville/js/ecoute.js": [["/api/ville-ecoute?boutique=", "/api/ville-ecoute?langue=en&boutique="]],
  "ville/js/connexion.js": [["new URL('/ville', location.origin)", "new URL('/ville/en/', location.origin)"]],
  "ville/js/voix.js": [["const DOSSIER = 'voix/'", "const DOSSIER = 'voix-en/'"]],
  "ville/js/noel.js": [["'../vendor/BufferGeometryUtils.js'", "'../../vendor/BufferGeometryUtils.js'"]],
  "essayage/index.html": [['<html lang="fr">', '<html lang="en">'], ['src="essayage.js"', 'src="en/essayage.js"']],
  "essayage/essayage.js": [["'catalogue.json', 'looks.json'", "'en/catalogue.json', 'en/looks.json'"]],
};

export function remplacer(t, regles, lieu) {
  for (const [avant, apres, n = 1] of regles) {
    const vus = t.split(avant).length - 1;
    if (vus !== n) throw new Error(`${lieu} : « ${avant} » trouvé ${vus} fois au lieu de ${n}. Ce passage a changé en français : adapter tools/ville/anglais.`);
    t = t.replaceAll(avant, () => apres);
  }
  return t;
}

/** Tous les fichiers anglais : { fichiers: Map chemin sous public/ -> contenu, manque: Map texte -> fichier, inutiles: clés jamais utilisées }. */
export function fabriquer() {
  const mots = { ...json("fiches.json"), ...json("catalogue.json"), ...json("code.json"), ...json("page.json") }, noms = json("noms.json");
  const dico = new Dictionnaire({ ...mots, ...textes }, expressions), fichiers = new Map();
  const savoir = (f) => /savoir\.js$|voix-repliques\.js$/.test(f);

  for (const f of [...modules("ville/js").filter((m) => !SERVEUR.includes(m)), "essayage/essayage.js", "essayage/coffret.js", "essayage/filtres.js", "essayage/versions.js"]) {
    let t = lire(f);
    if (f.endsWith("voix-repliques.js")) t = t.replace(/const DIRE = \[[\s\S]*?\n\];/, () => DIRE);
    if (retouches[f]) t = remplacer(t, retouches[f], f);
    t = code(t, dico, f, savoir(f));
    fichiers.set(f.replace(/^(ville|essayage)\//, "$1/en/"), remplacer(t, APRES[f] || [], f));
  }

  for (const c of CATALOGUE) {
    const f = `ville/catalogue/${c}.json`, d = donnees(JSON.parse(lire(f)), dico, f, { sauf: NOMS_TRADUITS.includes(c) ? SAUF.filter((k) => k !== "nom") : SAUF, cles: ["accords"] });
    if (c === "gamme") for (const b of Object.values(d)) for (const p of b.produits || []) if (noms[p.nom]) p.glose = noms[p.nom];
    if (c === "vendeurs") for (const b of Object.values(d)) for (const p of b.vedettes || []) if (noms[p.nom]) p.glose = noms[p.nom];
    fichiers.set(`ville/en/catalogue/${c}.json`, JSON.stringify(d));
  }
  // sans enregistrement anglais, les personnages se taisent : jamais une voix française sur un texte anglais
  const voix = path.join(PUBLIC, "ville/catalogue/voix-en.json");
  fichiers.set("ville/en/catalogue/voix.json", fs.existsSync(voix) ? fs.readFileSync(voix, "utf8") : "{}");
  for (const [c, sauf] of [["catalogue", SAUF], ["looks", ["note", "url"]]]) fichiers.set(`essayage/en/${c}.json`, JSON.stringify(donnees(JSON.parse(lire(`essayage/${c}.json`)), dico, `essayage/${c}.json`, { sauf })));

  for (const f of ["ville/index.html", "essayage/index.html"]) {
    let t = page(lire(f), dico, f).replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (_, a, j, z) => a + JSON.stringify(donnees(JSON.parse(j), dico, f)).replaceAll(`"${SITE}"`, `"${SITE}en/"`).replaceAll('"inLanguage":"fr"', '"inLanguage":"en"') + z);
    t = remplacer(t, APRES[f], f);
    if (f.startsWith("ville")) {
      t = t.replace(/(from ['"])\.\/js\//g, "$1./en/js/").replace(/(import\(['"])\.\/js\//g, "$1./en/js/").replace(/(<link rel="modulepreload" href=")js\//g, "$1en/js/");
      t = t.replace(new RegExp(`(["'])catalogue/(${CATALOGUE.join("|")}|voix)\\.json`, "g"), "$1en/catalogue/$2.json");
    }
    fichiers.set(f.replace("/", "/en/"), t);
  }
  return { fichiers, manque: dico.manque, inutiles: Object.keys(dico.mots).filter((k) => !dico.vus.has(k)), expressionsInutiles: expressions.filter(([e]) => !dico.vus.has(String(e))).map(([e]) => String(e)) };
}

export function ecrire({ fichiers }) {
  for (const d of ["ville/en", "essayage/en"]) fs.rmSync(path.join(PUBLIC, d), { recursive: true, force: true });
  for (const [f, t] of fichiers) { const p = path.join(PUBLIC, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const R = fabriquer();
  ecrire(R);
  console.log(`Ville en anglais : ${R.fichiers.size} fichiers${R.manque.size ? `, ${R.manque.size} textes encore en français` : ""}`);
  for (const [t, f] of R.manque) console.log(`  ${f} : ${JSON.stringify(t).slice(0, 160)}`);
  if (process.argv.includes("--inutiles")) console.log([...R.expressionsInutiles, ...R.inutiles].map((t) => `  inutile : ${t.slice(0, 120)}`).join("\n"));
  if (process.argv.includes("--strict") && R.manque.size) process.exit(1);
}
