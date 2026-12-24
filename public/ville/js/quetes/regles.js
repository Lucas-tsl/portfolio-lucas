// Règles des quêtes et des mini-jeux : calculs purs, sans 3D ni page. Testé par src/lib/ville-quetes.test.ts.
export const FAMILLES = { agrumes:'Agrumes', fruite:'Fruité', floral:'Floral', vert:'Frais', gourmand:'Gourmand', epice:'Épicé', boise:'Boisé', ambre:'Musqué' };
export const ETAGES = { tete:'Tête', coeur:'Cœur', fond:'Fond' };
const CLES = Object.keys(FAMILLES), borne = (v, a, b) => Math.max(a, Math.min(b, v));

/** Hasard reproductible (mulberry32) : la même graine donne la même partie. */
export function hasard(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function melanger(L, h = Math.random) { const R = [...L]; for (let i = R.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [R[i], R[j]] = [R[j], R[i]]; } return R; }

/* ---------- Chasse aux quatre sceaux ---------- */
/** Une énigme par boutique, dans un ordre tiré au sort. « evite » : références de la chasse précédente. */
export function tirerChasse(enigmes, h = Math.random, evite = []) {
  return melanger(Object.keys(enigmes), h).map(b => { const L = enigmes[b].filter(e => !evite.includes(e.ref)); return { b, ref:melanger(L.length ? L : enigmes[b], h)[0].ref }; });
}
const TEMPERATURES = [[1.6, 'Brûlant', 4], [3, 'Chaud', 3], [5, 'Tiède', 2], [8, 'Froid', 1]];
/** Distance au produit cherché, en mots : { mot, n } de 0 (glacial) à 4 (brûlant). */
export function temperature(d) { const T = TEMPERATURES.find(t => d <= t[0]); return T ? { mot:T[1], n:T[2] } : { mot:'Glacial', n:0 }; }
/** Un produit du catalogue correspond-il à une référence (« 657 » ou « g:satin-silk ») ? */
export const estRef = (p, ref) => ref.startsWith('g:') ? p.gid === ref.slice(2) : p.ref === ref;

/* ---------- Atelier de parfum ---------- */
export const FLACON = 20, MINIMUM = 12, PYRAMIDE = { tete:.25, coeur:.42, fond:.33 };
const norme = v => Math.hypot(...CLES.map(k => v[k] || 0));
export function cosinus(a, b) { const n = norme(a) * norme(b); return n ? CLES.reduce((s, k) => s + (a[k] || 0) * (b[k] || 0), 0) / n : 0; }
/** recette : { idIngredient: gouttes }. Rend le profil, les parts tête, cœur, fond et l'équilibre (0 à 1). */
export function analyser(recette, ingredients) {
  const profil = Object.fromEntries(CLES.map(k => [k, 0])), parts = { tete:0, coeur:0, fond:0 }; let total = 0;
  for (const i of ingredients) { const n = recette[i.id] || 0; if (!n) continue; total += n; parts[i.etage] += n; for (const k in i.profil) profil[k] += i.profil[k] * n; }
  if (total) { for (const k in parts) parts[k] /= total; for (const k in profil) profil[k] /= total; }
  const ecart = Object.keys(parts).reduce((s, k) => s + Math.abs(parts[k] - PYRAMIDE[k]), 0);
  return { profil, parts, total, equilibre:total ? borne(1 - (ecart - .16) / .84, 0, 1) : 0 };
}
/** Note d'une commande : { pourcent, etoiles, accord, equilibre, manque, interdit }. */
export function noter(recette, commande, ingredients) {
  const A = analyser(recette, ingredients), accord = borne((cosinus(A.profil, commande.cible) - .55) / .42, 0, 1);
  const manque = !!commande.veut && !recette[commande.veut], interdit = !!commande.evite && !!recette[commande.evite];
  const pourcent = A.total ? Math.round(borne(accord * 72 + A.equilibre * 28 - (manque ? 20 : 0) - (interdit ? 25 : 0), 0, 100)) : 0;
  return { pourcent, etoiles:pourcent >= 85 ? 3 : pourcent >= 68 ? 2 : pourcent >= 45 ? 1 : 0, accord, equilibre:A.equilibre, manque, interdit };
}
/** Le parfum de la boutique dont les notes ressemblent le plus à la recette. */
export function plusProche(recette, parfums, ingredients) {
  const { profil } = analyser(recette, ingredients), P = parfums.map(p => { const r = {}; p.notes.forEach(n => { r[n] = (r[n] || 0) + 1; }); return { p, c:cosinus(profil, analyser(r, ingredients).profil) }; });
  return P.sort((a, b) => b.c - a.c)[0];
}
const PREMIERS = { agrumes:'Éclat', fruite:'Verger', floral:'Bouquet', vert:'Jardin', gourmand:'Douceur', epice:'Braise', boise:'Sous-bois', ambre:'Velours' };
export function baptiser(recette, ingredients) {
  const { profil } = analyser(recette, ingredients), f = CLES.reduce((a, b) => profil[b] > profil[a] ? b : a), i = [...ingredients].sort((a, b) => (recette[b.id] || 0) - (recette[a.id] || 0))[0];
  return `${PREMIERS[f]} ${i.de}`;
}

/* ---------- Mélange de teintes : comme des pigments, chaque canal est une moyenne géométrique de ce que renvoient les couleurs ---------- */
export const PIGMENTS = [
  { id:'blanc', nom:'Blanc', hex:'#fffaf5', force:1 }, { id:'ocre', nom:'Ocre', hex:'#f0a81e', force:.9 }, { id:'rouge', nom:'Rouge', hex:'#d80f1c', force:.8 },
  { id:'rose', nom:'Rose', hex:'#e61a78', force:.8 }, { id:'bleu', nom:'Bleu', hex:'#2a55b0', force:.4 }, { id:'noir', nom:'Noir', hex:'#1c1614', force:.4 },
];
export const DOSE_MAX = 10;
const canaux = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, gam = c => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
const LOG = PIGMENTS.map(p => canaux(p.hex).map(c => Math.log(Math.max(lin(c), .004))));
/** doses : { idPigment: 0 à 10 }. Rend une couleur « #rrggbb », ou null sans pigment. */
export function melangerTeinte(doses) {
  let s = 0; const k = [0, 0, 0]; PIGMENTS.forEach((p, i) => { const q = (doses[p.id] || 0) * p.force; s += q; for (let c = 0; c < 3; c++) k[c] += LOG[i][c] * q; });
  return s ? '#' + k.map(v => Math.round(borne(gam(Math.exp(v / s)), 0, 1) * 255).toString(16).padStart(2, '0')).join('') : null;
}
function lab(hex) { const [r, g, b] = canaux(hex).map(lin), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * r + .3576 * g + .1805 * b) / .95047), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }
/** Écart visible entre deux couleurs (delta E 1976). Sous 6, il faut les coller pour voir la différence. */
export function ecartTeinte(a, b) { const A = lab(a), B = lab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); }
export const pourcentTeinte = d => Math.round(borne(100 - d * 1.7, 0, 100));
export const etoilesTeinte = d => d <= 8 ? 3 : d <= 15 ? 2 : d <= 25 ? 1 : 0;

/* ---------- Commande minute, herbier, course ---------- */
export const etoilesCommande = n => n >= 9 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0;
export const etoilesHerbier = (coups, paires) => coups <= paires * 1.75 ? 3 : coups <= paires * 2.4 ? 2 : 1;
export const MEDAILLES = [['or', 21], ['argent', 26], ['bronze', 36]];
export const medaille = s => (MEDAILLES.find(m => s <= m[1]) || ['', 0])[0];
export const etoilesCourse = s => ({ or:3, argent:2, bronze:1 })[medaille(s)] || 0;
export const chrono = s => { const c = Math.round(s * 100), m = Math.floor(c / 6000), r = c % 6000; return `${m ? m + ' min ' : ''}${String(Math.floor(r / 100)).padStart(m ? 2 : 1, '0')},${String(r % 100).padStart(2, '0')} s`; };
/** Position du fantôme à l'instant t, d'après une trace [x, z, cap, …] relevée toutes les « pas » secondes. */
export function fantomeA(trace, t, pas) {
  const n = trace.length / 3, u = t / pas, i = Math.floor(u); if (!n || i >= n - 1) return null;
  const k = u - i, a = i * 3, b = a + 3, d = Math.atan2(Math.sin(trace[b + 2] - trace[a + 2]), Math.cos(trace[b + 2] - trace[a + 2]));
  return { x:trace[a] + (trace[b] - trace[a]) * k, z:trace[a + 1] + (trace[b + 1] - trace[a + 1]) * k, cap:trace[a + 2] + d * k, v:Math.hypot(trace[b] - trace[a], trace[b + 1] - trace[a + 1]) / pas };
}
