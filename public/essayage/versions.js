// Un look existe en trois versions : light (l'essentiel), complet (tel que composé) et full face (tout le visage, longue tenue).
// Fonctions pures, testées par src/lib/essayage-looks.test.ts.
export const OCCASIONS = { jour:'Tous les jours', travail:'Travail', date:'Date', mariage:'Mariage', jazz:'Soirée jazz', disco:'Disco', techno:'Techno', festival:'Festival', fetes:'Fêtes', printemps:'Printemps', ete:'Été', automne:'Automne', hiver:'Hiver' };
export const NIVEAUX = { light:'Light', complet:'Complet', full:'Full face' };
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), ecart = (a, b) => rvb(a).reduce((s, v, i) => s + (v - rvb(b)[i]) ** 2, 0);
const hexDe = (cat, c) => c && cat.find(p => p.id === c[0])?.teintes.find(t => t.nom === c[1])?.hex;
const premier = (cat, fini) => { const p = cat.find(q => q.fini === fini); return p ? [p.id, p.teintes[0].nom] : null; };

export function version(look, niveau, cat) {
  if (niveau === 'light') return { ...look, fards:{ lid:null, creux:null, coin:null }, contour:null, bronzer:look.blush ? null : look.bronzer, enlumineur:null, preparation:[], intensite:look.intensite * .85, epaisseur:Math.min(look.epaisseur || 1, .8) };
  if (niveau !== 'full') return look;
  const levres = hexDe(cat, look.levres), crayon = cat.find(p => p.fini === 'contour'), proche = levres && crayon ? [...crayon.teintes].sort((a, b) => ecart(a.hex, levres) - ecart(b.hex, levres))[0] : null, F = look.fards;
  return { ...look, fards:{ lid:F.lid || 'Champagne lumineux', creux:F.creux || 'Brun mat', coin:F.coin || 'Champagne lumineux' }, force:{ lid:look.force.lid || .7, creux:look.force.creux || .55, coin:look.force.coin || .8 },
    contour:look.contour || (proche ? [crayon.id, proche.nom] : null), blush:look.blush || premier(cat, 'blush'), bronzer:look.bronzer || premier(cat, 'bronzer'), enlumineur:look.enlumineur || premier(cat, 'enlumineur'),
    preparation:['glow-plus', 'perfectly-set', 'flawless-fix'], intensite:Math.min(1, look.intensite * 1.12), epaisseur:(look.epaisseur || 1) * 1.15 };
}
/** Identifiants des produits d'un look, sans doublon. */
export function produitsDe(look) { return [...new Set([...look.preparation, ...(Object.values(look.fards).some(Boolean) ? ['trio-3-wishes'] : []), ...['trait', 'levres', 'contour', 'blush', 'bronzer', 'enlumineur'].map(k => look[k] && look[k][0]).filter(Boolean)])]; }
export const prixDe = (look, cat) => produitsDe(look).reduce((s, id) => s + (cat.find(p => p.id === id)?.prix || 0), 0);
/** Ce qu'une version ajoute à une autre. */
export function ajouts(petit, grand, cat) { const a = produitsDe(petit); return produitsDe(grand).filter(id => !a.includes(id)).map(id => cat.find(p => p.id === id)).filter(Boolean); }
