// Récupère les produits et les photos des quatre marques du jeu « La ville du Groupe Novi ».
//   node scripts/catalogues.mjs                       les quatre marques
//   node scripts/catalogues.mjs jozz pureden          seulement certaines (senteurs, physiomins, jozz, pureden)
//   node scripts/catalogues.mjs --sans-photos         prix, descriptions et nouveautés, sans télécharger d'image
//   node scripts/catalogues.mjs --photos              seulement les photos qui manquent encore au jeu, sans toucher aux prix
//   node scripts/catalogues.mjs --achats              seulement achats.json, sans toucher aux prix ni aux rayons
// Écrit :
//   public/ville/catalogue/sites.json        prix du jour, descriptions, formats, stock ; lu par le jeu
//   public/ville/catalogue/achats.json       identifiants pour ouvrir le panier du jeu sur les vrais sites
//   public/ville/catalogue/photos/<marque>/  photos légères affichées dans les fiches
//   ~/Downloads/Produits Novi/<marque>/      photos d'origine et produits.csv, à glisser dans le Drive
// Le rangement et les formes 3D restent dans public/ville/catalogue/gamme.json. Un produit absent de ce fichier est
// reconnu d'après son nom et ses catégories, puis posé sur la table « Nouveautés » de la boutique.
import { execFile } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { cleChoix } from "../public/ville/js/achats.js";

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dossierJeu = path.join(racine, "public/ville/catalogue");
const UA = "portfolio-lucas/1.0 (catalogue des marques du Groupe Novi)";
// Si le pare-feu du site connaît cette clé (règle Cloudflare « Ignorer » sur l'en-tête X-Catalogue-Novi), les images peuvent être copiées.
const CLE = process.env.NOVI_CLE_IMAGES, ENTETES = { "User-Agent": UA, ...(CLE ? { "X-Catalogue-Novi": CLE } : {}) };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export const SITES = {
  senteurs: { nom: "Les Senteurs Gourmandes", base: "https://lessenteursgourmandes.fr", type: "woocommerce" },
  // PrestaShop n'a pas de lien qui remplit un panier : le jeu ouvre chaque fiche, avec la quantité dans l'adresse
  physiomins: { nom: "Physiomins", base: "https://www.physiomins.com", type: "prestashop", liste: "/2-nos-produits.html" },
  jozz: { nom: "Jozz Beauty", base: "https://jozzbeauty.com", type: "woocommerce" },
  pureden: { nom: "Pur Eden", base: "https://pureden.fr", type: "woocommerce" },
};

/* ---------- Nettoyage ---------- */
const ENTITES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "'", lsquo: "'", ndash: "-", mdash: "-", eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", hellip: "…", euro: "€" };
export const texte = (html = "") =>
  html.replace(/<(br|\/p|\/li|\/h\d)[^>]*>/gi, "\n").replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, e) => ENTITES[e] ?? m)
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u00a0\t ]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{2,}/g, "\n").trim();
// noms acceptés par les statistiques du jeu : lettres, chiffres et ponctuation simple, 64 caractères au plus
export const nomPropre = (n) => texte(n).replace(/[\u2013\u2014]/g, "-").replace(/[^\p{L}\p{N} '&.,·+\-()%]/gu, "").replace(/ +/g, " ").trim().slice(0, 64).trim();
const court = (t, n = 420) => (t.length <= n ? t : t.slice(0, t.lastIndexOf(" ", n)) + "…");

/* ---------- Forme 3D d'un produit inconnu, d'après son nom puis ses catégories ---------- */
const REGLES = {
  senteurs: [[/coffret/i, "coffret", "Coffret cadeau"], [/brume/i, "brume", "Brume parfumée"], [/pochon|set découverte/i, "pochon", "Cadeau"], [/gel douche|savon|lait/i, "flaconbrun", "Soin"], [/./, "parfum", "Eau de parfum"]],
  physiomins: [[/^cure|^routine/i, "cure", "Cure"], [/coffret|trousse/i, "coffret", "Coffret"], [/barre|gaufrette|biscuit/i, "barre", "Snack protéiné"], [/chips|muesli|crêpe|pain|madeleine|brownie|boule/i, "sachet", "Snack"], [/velouté|soupe|milk|boisson|chocolat chaud|cappuccino|spaghetti/i, "boiteG", "Nutrition protéinée"],
    [/gourde/i, "gourde", "Accessoire"], [/shaker/i, "shaker", "Accessoire"], [/brosse/i, "brosse", "Accessoire"], [/roller/i, "roller", "Accessoire"], [/^thé|tisane|infusion/i, "etui", "Infusion"], [/crème|gel|corps/i, "tube", "Soin corps"], [/./, "pilulier", "Complément alimentaire"]],
  pureden: [[/coffret|routine/i, "coffret", "Coffret"], [/roll-?on/i, "rollon", "Aromathérapie"], [/sérum|concentré/i, "serum", "Sérum"], [/huile|brume|spray/i, "spray", "Soin"], [/lotion|micellaire|démaquillant|\beau\b/i, "lotion", "Nettoyant"], [/regard|yeux|lèvres/i, "tubeF", "Contour des yeux"], [/corps|solaire|lait/i, "tube", "Soin corps"], [/./, "tubeS", "Soin visage"]],
  jozz: [[/\bsac|cabas/i, "cabas", "Sac"], [/vanity/i, "vanity", "Vanity"], [/trousse/i, "trousse", "Trousse"], [/porte-cl/i, "portecles", "Accessoire"], [/coffret|calendrier|kit|set\b/i, "coffret", "Coffret"], [/cracker/i, "cracker", "Coffret de Noël"], [/palette/i, "palette", "Palette"], [/mascara|gel sourcils/i, "mascara", "Mascara"], [/crayon|liner/i, "crayon", "Crayon"], [/stick/i, "stick", "Stick teint"], [/blush|poudre|bronzer|highlighter/i, "poudrier", "Poudre"], [/gloss|huile|liquide|rouge|lipstick/i, "gloss", "Lèvres"], [/./, "coffret", "Produit"]],
};
const TON = { senteurs: ["#e6c08a", "#c9783a"], physiomins: ["#c98fa2", ""], pureden: ["#ffffff", "#e6b8b4"], jozz: ["#8a1f38", "#f0c878"] };
const PARTICULIER = { palette: "#e8c8b0,#c88a70,#8a5040,#f0dcc8,#b87058,#5a342c;3", trousse: "velours", vanity: "velours", portecles: "velours" };
export function deviner(marque, nom, categories = "") {
  const regles = REGLES[marque], [, forme, type] = regles.slice(0, -1).find(([r]) => r.test(nom)) ?? regles.slice(0, -1).find(([r]) => r.test(categories)) ?? regles.at(-1);
  const [c, c2] = TON[marque]; return { forme, type, c, c2: PARTICULIER[forme] ?? c2 };
}

/* ---------- Lecture des sites ---------- */
async function lire(url, options = {}, essais = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(encodeURI(decodeURI(url)), { ...options, headers: { ...ENTETES, ...options.headers } });
      if (r.ok) return { corps: Buffer.from(await r.arrayBuffer()), type: r.headers.get("content-type") ?? "", pages: +(r.headers.get("x-wp-totalpages") ?? 1) };
      if (r.status === 429) await pause(Math.min(60, +(r.headers.get("retry-after") ?? 10) || 10) * 1000);   // trop de demandes : on attend le temps indiqué par le site
      if (r.status < 500 && r.status !== 429) throw Object.assign(new Error(`le site répond ${r.status} ${r.statusText}`), { definitif: true });
      throw new Error(`le site répond ${r.status}`);
    } catch (e) {
      if (e.definitif) throw e;
      if (i < essais) { await pause(1500 * i); continue; }
      // réseau d'entreprise : Node ignore les certificats installés sur le Mac, curl les connaît
      const entetes = Object.entries(options.headers ?? {}).flatMap(([k, v]) => ["-H", `${k}: ${v}`]);
      const { stdout } = await promisify(execFile)("curl", ["-sfL", "-m", "40", "-A", UA, ...entetes, encodeURI(decodeURI(url))], { encoding: "buffer", maxBuffer: 8e7 }).catch(() => ({ stdout: null }));
      if (stdout?.length) return { corps: stdout, type: "", pages: 1 };
      throw new Error(e.cause?.code ? `connexion impossible (${e.cause.code})` : e.message);
    }
  }
}
const json = async (url, h) => { const r = await lire(url, { headers: { Accept: "application/json", ...h } }); try { return { ...r, donnees: JSON.parse(r.corps.toString("utf8")) }; } catch { throw new Error("réponse illisible (page de protection ?)"); } };

async function woocommerce({ base }) {
  const L = [];
  for (let p = 1; p < 20; p++) { const { donnees } = await json(`${base}/wp-json/wc/store/v1/products?per_page=100&page=${p}`); if (!Array.isArray(donnees)) throw new Error("liste de produits absente"); L.push(...donnees); if (donnees.length < 100) break; await pause(400); }
  // prix et stock de chaque contenance (15, 30, 100 ml…) : une déclinaison par ligne, rattachée à son produit
  const F = {}, choix = {}, manquants = {};   // choix : toutes les déclinaisons (contenance ou teinte) et leur identifiant, pour achats.json
  try { for (let p = 1; p < 10; p++) { const { donnees } = await json(`${base}/wp-json/wc/store/v1/products?type=variation&per_page=100&page=${p}`); if (!Array.isArray(donnees)) break; for (const v of donnees) { (choix[v.parent] ??= {})[cleChoix(texte(v.variation ?? ""))] = v.id; if (v.is_in_stock === false) (manquants[v.parent] ??= []).push(v.id); const ml = /(\d+) ?ml/i.exec(v.variation ?? "")?.[1]; if (ml) (F[v.parent] ??= {})[ml] = [+v.prices.price, v.is_in_stock ? 1 : 0]; } if (donnees.length < 100) break; await pause(300); } }
  catch (e) { console.log(`  Prix par contenance indisponibles : ${e.message}`); }
  return L.filter((p) => !/QA MONITORING|NE PAS COMMANDER/i.test(p.name)).map((p) => ({
    id: String(p.id), nom: nomPropre(p.name), prix: +(p.prices?.price ?? 0), apartir: (p.variations ?? []).length > 1, url: p.permalink, stock: p.is_in_stock !== false,
    categories: (p.categories ?? []).map((c) => texte(c.name)).join(", "), formats: (p.variations ?? []).map((v) => v.attributes.map((a) => texte(a.value)).join(" ")).filter(Boolean).slice(0, 16).join(", "),
    achat: { slug: new URL(p.permalink).pathname.split("/").filter(Boolean).pop() ?? "", ...((p.variations ?? []).length ? { choix: choix[p.id] ?? {} } : {}) }, epuises: manquants[p.id] ?? (p.is_in_stock === false && !(p.variations ?? []).length ? [p.id] : []),
    ...(F[p.id] ? { contenances: F[p.id] } : {}), desc: court(texte(p.short_description) || texte(p.description)), images: (p.images ?? []).map((i) => i.src),
    vignettes: (p.images ?? []).map((i) => i.thumbnail || i.src).filter((u) => u?.startsWith(`${base}/`)),   // affichées depuis le site si la copie est refusée
  }));
}
async function prestashop({ base, liste }) {
  const vus = new Map();
  for (let p = 1, n = 1; p <= n && p < 30; p++) {
    const { donnees } = await json(`${base}${liste}?page=${p}&from-xhr`); if (!Array.isArray(donnees.products)) throw new Error("liste de produits absente"); n = donnees.pagination?.pages_count ?? 1;
    for (const q of donnees.products) vus.set(String(q.id_product), { id: String(q.id_product), nom: nomPropre(q.name), prix: Math.round(+q.price_amount * 100), apartir: false, url: q.url, stock: q.availability !== "unavailable", categories: texte(q.category_name ?? ""), formats: "", desc: court(texte(q.description_short)), images: [q.cover?.large?.url ?? q.cover?.medium?.url].filter(Boolean) });
    await pause(400);
  }
  return [...vus.values()];
}

/* ---------- Photos du jeu ---------- */
/** Range une photo légère dans le jeu et renvoie son adresse. */
async function rangerPhoto(sharp, jeu, m, id, i, corps) {
  const f = `photos/${m}/${id}-${i + 1}.webp`; await mkdir(path.join(jeu, "photos", m), { recursive: true });
  await sharp(corps).resize(700, 700, { fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" }).webp({ quality: 80 }).toFile(path.join(jeu, f)); return `/ville/catalogue/${f}`;
}
/** Copie dans le jeu les photos encore lues sur les sites des marques (`photosSite` sans `photos`). S'arrête à trois refus du pare-feu. */
export async function completerPhotos(marques, { jeu = dossierJeu } = {}) {
  const sharp = (await import("sharp")).default, fichier = path.join(jeu, "sites.json"), sites = JSON.parse(await readFile(fichier, "utf8")); let echec = false;
  for (const m of marques) {
    let n = 0, refus = 0; process.stdout.write(`\n${SITES[m].nom}\n`);
    for (const [id, p] of Object.entries(sites[m])) {
      if (p.photos || !p.photosSite || refus >= 3) continue; const L = [];
      for (const [i, u] of p.photosSite.entries()) {
        try { L.push(await rangerPhoto(sharp, jeu, m, id, i, (await lire(u)).corps)); n++; refus = 0; }
        catch (e) { echec = true; console.log(`  ✗ ${p.nom} : ${e.message}`); if (/répond 403/.test(e.message) && ++refus >= 3) break; }
        await pause(400);
      }
      if (L.length === p.photosSite.length) p.photos = L;   // série incomplète : on garde celle du site, à reprendre plus tard
    }
    await writeFile(fichier, JSON.stringify(sites, null, 1) + "\n"); console.log(`  ✓ ${n} photos copiées dans le jeu`);
  }
  return { echec };
}

/* ---------- Programme ---------- */
const nomDossier = (n) => n.replace(/[^\p{L}\p{N} +-]/gu, "").replace(/ +/g, " ").trim();
// une ligne par produit : les différences restent lisibles dans Git
const enLignes = (achats) => JSON.stringify(achats, null, 1).replace(/\{\n {4}"slug"[^{}]*(\{[^{}]*\}\s*)?\}/g, (b) => b.replace(/\n\s*/g, "")).replace(/"epuises": \[[^\]]*\]/g, (b) => b.replace(/\n\s*/g, "")) + "\n";
export async function recuperer(marques, { photos = true, achatsSeuls = false, sortie = path.join(homedir(), "Downloads", "Produits Novi"), sites = SITES, jeu = dossierJeu } = {}) {
  const fAchats = path.join(jeu, "achats.json"), achats = JSON.parse(await readFile(fAchats, "utf8").catch(() => "{}"));
  const gamme = JSON.parse(await readFile(path.join(jeu, "gamme.json"), "utf8")), fichier = path.join(jeu, "sites.json");
  const resultat = JSON.parse(await readFile(fichier, "utf8").catch(() => "{}")), sharp = photos ? (await import("sharp")).default : null; let echec = false;
  for (const m of marques) {
    const site = sites[m]; process.stdout.write(`\n${site.nom}\n`); let produits;
    try { produits = await (site.type === "prestashop" ? prestashop : woocommerce)(site); if (!produits.length) throw new Error("aucun produit reçu"); }
    catch (e) { echec = true; console.log(`  ✗ ${e.message}. Le catalogue précédent est conservé.`); continue; }   // jamais de rayon vidé par une panne
    const relies = achats[m]?.produits ?? {}, relier = (p) => (p.achat.choix && !Object.keys(p.achat.choix).length && relies[p.id]) || p.achat;   // déclinaisons illisibles aujourd'hui : on garde celles d'avant
    achats[m] = site.type === "prestashop" ? { quantite: "quantity_wanted" } : { commande: `${site.base}/checkout-link/`, epuises: produits.flatMap((p) => p.epuises), produits: Object.fromEntries(produits.map((p) => [p.id, relier(p)])) };
    await writeFile(fAchats, enLignes(achats)); if (achatsSeuls) { console.log(`  ✓ ${produits.length} produits reliés`); continue; }
    const connus = new Set(gamme[m].produits.map((p) => p.id)), deja = new Set(gamme[m].deja), dest = path.join(sortie, site.nom), S = {}, raisons = new Map(); let nPhotos = 0, refus = 0;
    await mkdir(dest, { recursive: true });
    for (const p of produits) {
      const nouveau = !connus.has(p.id) && !deja.has(p.id), dansJeu = connus.has(p.id) || nouveau, locales = [];
      if (photos && refus < 3) for (const [i, u] of p.images.slice(0, 3).entries()) {
        try {
          const { corps } = await lire(u), ext = path.extname(new URL(u).pathname) || ".jpg", d = path.join(dest, nomDossier(p.nom)); await mkdir(d, { recursive: true }); await writeFile(path.join(d, `${i + 1}${ext}`), corps); nPhotos++; refus = 0;
          if (dansJeu) locales.push(await rangerPhoto(sharp, jeu, m, p.id, i, corps));
        } catch (e) { raisons.set(e.message, (raisons.get(e.message) ?? 0) + 1); if (/répond 403/.test(e.message) && ++refus >= 3) break; }
        await pause(site.type === "woocommerce" ? 700 : 60);   // une image à la fois, sans presser le site
      }
      // sans nouvelle photo (option --sans-photos ou panne), on garde celles déjà récupérées
      const avant = resultat[m]?.[p.id]?.photos ?? [], ph = locales.length ? locales : avant;
      if (dansJeu) S[p.id] = { nom: p.nom, prix: p.prix, ...(p.apartir ? { apartir: true } : {}), url: p.url, stock: p.stock, ...(p.formats ? { formats: p.formats } : {}), ...(p.contenances ? { contenances: p.contenances } : {}), ...(p.desc ? { desc: p.desc } : {}), ...(ph.length ? { photos: ph } : {}), ...(p.vignettes?.length ? { photosSite: p.vignettes.slice(0, 3) } : {}), ...(nouveau ? { nouveau: deviner(m, p.nom, p.categories) } : {}) };
    }
    resultat[m] = S; await writeFile(fichier, JSON.stringify(resultat, null, 1) + "\n");
    const csv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`; await writeFile(path.join(dest, "produits.csv"), "\ufeff" + [["id", "nom", "prix", "catégories", "formats", "en stock", "description", "adresse", "photos"], ...produits.map((p) => [p.id, p.nom, (p.prix / 100).toFixed(2).replace(".", ","), p.categories, p.formats, p.stock ? "oui" : "non", p.desc, p.url, p.images.join(" ")])].map((l) => l.map(csv).join(";")).join("\r\n"));
    const news = Object.values(S).filter((p) => p.nouveau), partis = [...connus].filter((id) => !produits.some((p) => p.id === id));
    console.log(`  ✓ ${produits.length} produits, ${nPhotos} photos → ${dest}`);
    if (news.length) console.log(`  + ${news.length} nouveauté${news.length > 1 ? "s" : ""} posée${news.length > 1 ? "s" : ""} en boutique : ${news.map((p) => p.nom).join(", ")}`);
    if (partis.length) console.log(`  - plus en vente, retirés des rayons : ${partis.map((id) => gamme[m].produits.find((p) => p.id === id).nom).join(", ")}`);
    if (refus >= 3) console.log("  Le pare-feu du site refuse la copie des images à un script. Le jeu les affichera directement depuis le site.");
    else if (raisons.size) { echec = true; console.log(`  Photos manquantes : ${[...raisons].map(([r, n]) => `${r} (${n} fois)`).join(" ; ")}`); }
  }
  return { resultat, echec };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), voulues = args.filter((a) => !a.startsWith("--")), inconnue = voulues.find((v) => !SITES[v]);
  if (inconnue) { console.error(`Marque inconnue : ${inconnue}. Choix : ${Object.keys(SITES).join(", ")}.`); process.exit(1); }
  const { echec } = args.includes("--photos") ? await completerPhotos(voulues.length ? voulues : Object.keys(SITES)) : await recuperer(voulues.length ? voulues : Object.keys(SITES), { photos: !args.includes("--sans-photos") && !args.includes("--achats"), achatsSeuls: args.includes("--achats") });
  console.log("\nTerminé. Relancez « npm run dev » ou rechargez la ville pour voir les changements."); if (echec) process.exitCode = 1;
}
