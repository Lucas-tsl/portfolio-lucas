// Coffret ou palette pris en main dans la boutique : ses teintes arrivent par l'adresse (?essai=…), écrites par ville/js/articles.js.
// L'adresse peut venir de n'importe où : tout est vérifié ici, et les noms sont échappés à l'affichage.
export const POSES_PERMISES = { fards:['poudre'], liner:['crayon', 'liner'], levres:['baume', 'huile', 'gloss', 'satin', 'mat'], blush:['blush'], enlumineur:['enlumineur'], bronzer:['bronzer'] };
const mot = (t, d) => typeof t === 'string' && t.trim() ? t.trim().slice(0, 64) : d;
const eclaircir = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .5 + 127.5).toString(16).padStart(2, '0')).join('');

/** { nom, palette, produits:[{ id, nom, fini, poses, teintes }], choix:[produit, teinte] }, ou null si l'adresse ne contient rien de valable. */
export function lireCoffret(texte) {
  let d; try { d = JSON.parse(texte); } catch { return null; }
  if (!d || typeof d !== 'object' || !Array.isArray(d.articles)) return null;
  const rang = [], produits = [];
  d.articles.slice(0, 16).forEach((a, i) => {
    if (!a || typeof a !== 'object') return;
    const poses = (Array.isArray(a.poses) ? a.poses : []).filter(v => Array.isArray(v) && Object.hasOwn(POSES_PERMISES, v[0]) && POSES_PERMISES[v[0]].includes(v[1])).slice(0, 4);
    const teintes = (Array.isArray(a.teintes) ? a.teintes : []).slice(0, 40).filter(t => Array.isArray(t) && typeof t[0] === 'string' && /^#[0-9a-f]{6}$/i.test(t[0])).map((t, k) => ({ hex:t[0], nom:mot(t[1], `Teinte ${k + 1}`), paillete:!!t[2], eclat:eclaircir(t[0]) }));
    if (!poses.length || !teintes.length) return;
    const l = poses.find(v => v[0] === 'levres'); rang[i] = produits.length; produits.push({ id:`coffret-${produits.length}`, nom:mot(a.nom, 'Produit'), fini:l ? l[1] : poses[0][1], poses:poses.map(v => v[0]), teintes });
  });
  if (!produits.length) return null;
  const c = Array.isArray(d.choix) ? d.choix : [], n = Number.isInteger(c[0]) && rang[c[0]] !== undefined ? rang[c[0]] : 0, t = Number.isInteger(c[1]) && produits[n].teintes[c[1]] ? c[1] : 0;
  return { nom:mot(d.nom, 'Coffret'), palette:!!d.palette, produits, choix:[n, t] };
}
