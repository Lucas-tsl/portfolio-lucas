// Étape 5 : mesure les trois versions et prend les mêmes vues dans chacune.
// Sorties : public/ville/labo/mesures.json et public/ville/labo/captures/*.webp, lus par la page de comparaison.
// Lancer : node tools/ville/labo/mesurer.mjs   (demande Playwright ; $CHROMIUM pour choisir le navigateur)
// Sans carte graphique, les images par seconde n'ont pas de sens : on ne les note pas. À lire sur un vrai téléphone, en haut à droite de la visite.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const { chromium } = createRequire(import.meta.url)('playwright');
const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '../../../public'), LABO = join(PUBLIC, 'ville/labo'), VUES = ['entree', 'fond', 'caisse', 'coin', 'gauche'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
mkdirSync(join(LABO, 'captures'), { recursive: true });

// comme en production : textes compressés, fichiers déjà compacts envoyés tels quels
let compte = null;
const serveur = createServer((q, r) => {
  try {
    const f = join(PUBLIC, normalize(new URL(q.url, 'http://x').pathname)), type = TYPES[extname(f)]; let o = readFileSync(f); const e = { 'content-type': type ?? 'application/octet-stream' };
    if (/text|json/.test(type ?? '')) { o = gzipSync(o); e['content-encoding'] = 'gzip'; }
    if (compte) { compte.fichiers++; compte.octets += o.length; } r.writeHead(200, e).end(o);
  } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => serveur.listen(0, ok));
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), mesures = {};
for (const v of (process.argv[2] ?? 'a,b,c').split(',')) {
  const page = await nav.newPage({ viewport: { width: 1600, height: 900 } }), url = `http://localhost:${serveur.address().port}/ville/labo/visite.html?v=${v}&fixe`;
  compte = { fichiers: 0, octets: 0 }; await page.goto(url); await page.waitForFunction('window.__labo', null, { timeout: 120000 }); const { fichiers, octets } = compte; compte = null;
  const m = await page.evaluate(async (vues) => {
    if (__labo.erreur) throw new Error(__labo.erreur);
    const { jeu, visite } = __labo, images = {}, toile = document.querySelector('canvas'); let objets = 0, triangles = 0, programmes = 0;
    for (const n of vues) { visite.aller(n); jeu.rendre(visite); images[n] = toile.toDataURL('image/webp', .86).split(',')[1]; const i = jeu.infos(); objets = Math.max(objets, i.objets); triangles = Math.max(triangles, i.triangles); programmes = i.programmes; }
    // temps du processeur seul : la toile est réduite à presque rien pour que le dessin ne compte pas
    jeu.taille(32, 18, 1); visite.aller('entree'); for (let i = 0; i < 5; i++) jeu.rendre(visite);
    const t = []; for (let i = 0; i < 25; i++) { const a = performance.now(); jeu.rendre(visite); t.push(performance.now() - a); await new Promise((ok) => setTimeout(ok, 40)); }
    return { images, objets, triangles, programmes, processeur: +t.sort((a, b) => a - b)[12].toFixed(2) };
  }, VUES);
  for (const n of VUES) writeFileSync(join(LABO, 'captures', `${v}-${n}.webp`), Buffer.from(m.images[n], 'base64'));
  delete m.images; mesures[v] = { fichiers, octets, ...m }; await page.close();
  console.log(v, mesures[v]);
}
if (Object.keys(mesures).length === 3) writeFileSync(join(LABO, 'mesures.json'), JSON.stringify(mesures, null, 2) + '\n');
await nav.close(); serveur.close();
