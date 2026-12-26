// Conseil de vente : formats, comparaison dans une même famille, produits qui vont ensemble, contenu réel des coffrets.
// Fonctions pures, testées par src/lib/ville-conseil.test.ts. Règle : des faits et des prix, jamais de fausse urgence ni de fausse remise.
export const cle = p => p.gid ? 'g:' + p.gid : p.ref || '';
/** Première phrase d'une description, coupée entre deux mots si elle est trop longue. */
export function accroche(texte, max = 130) { const t = (texte || '').split(/(?<=[.!?])\s|\n/)[0].trim(); return t.length <= max ? t : t.slice(0, max).replace(/\s+\S*$/, '').replace(/[\s,;:–-]+$/, '') + '…'; }
const base = n => n.split(' · ')[0].toLowerCase();

export function creerConseil({ conseils, sites = {}, prix, trouver }) {
  const C = { formats:{}, familles:{}, coffrets:{}, accords:{}, ...conseils };
  /** Contenances d'un produit : [{ ml, cents, stock, parLitre }] ; [] s'il n'en a qu'une. */
  function formats(brand, p) {
    const parId = id => (sites[brand.id]?.[id]?.contenances) || C.formats[brand.id]?.[id]; let F = p.ref && parId(p.ref);
    if (!F && !p.ref && brand.catalogue) { const m = /\/produit\/([^/]+)/.exec(p.url || ''), id = m && { 'vanille-patchouli':'660', 'vanille-noire':'690', 'vanille-monoi':'622' }[m[1]]; F = id && parId(id); }
    return Object.entries(F || {}).map(([ml, [cents, stock]]) => ({ ml:+ml, cents, stock:!!stock, aux100:Math.round(cents / ml * 100) })).sort((a, b) => a.ml - b.ml);
  }
  /** Produits comparables, du moins cher au plus cher : [{ p, cents, fait, ici }]. */
  function famille(brand, p) {
    const k = cle(p), F = (C.familles[brand.id] || []).find(f => k in f.membres);
    if (F) return { titre:F.titre, L:Object.entries(F.membres).map(([r, fait]) => ({ p:r === k ? p : trouver(brand, r), fait, ici:r === k })).filter(l => l.p && prix(l.p)).map(l => ({ ...l, cents:prix(l.p) })).sort((a, b) => a.cents - b.cents) };
    if (!p.sorte || !brand.catalogue) return null;
    const ici = prix(p), T = [...brand.catalogue.values()].filter(q => q !== p && q.sorte === p.sorte && prix(q) && prix(q) !== ici).sort((a, b) => prix(a) - prix(b)), moins = T.filter(q => prix(q) < ici).pop(), plus = T.find(q => prix(q) > ici), phrase = q => accroche(sites[brand.id]?.[q.ref]?.desc);
    const L = [moins, p, plus].filter(Boolean).map(q => ({ p:q, cents:prix(q), fait:phrase(q), ici:q === p })); return L.length > 1 ? { titre:p.sorte, L } : null;
  }
  /** Coffret : ce que coûteraient les mêmes produits à l'unité (seulement si le contenu est connu). */
  function coffret(brand, p) { const R = C.coffrets[brand.id]?.[p.ref]; if (!R) return null; const L = R.map(r => trouver(brand, r)); if (L.some(q => !q || !prix(q))) return null; const unite = L.reduce((s, q) => s + prix(q), 0); return unite > prix(p) ? { L, unite, ecart:unite - prix(p) } : null; }
  /** Coffret qui contient ce produit. */
  function dansCoffret(brand, p) { const k = cle(p); for (const [id, R] of Object.entries(C.coffrets[brand.id] || {})) if (k && R.includes(k)) { const q = trouver(brand, id), c = q && coffret(brand, q); if (c) return { p:q, ...c }; } return null; }
  function accords(brand, p, sauf = []) { const A = C.accords[brand.id] || {}, R = A[p.zone] || A[p.sorte] || A[p.forme] || A[p.type === 'lsg' ? 'parfum' : ''] || A['*'] || [], vus = new Set([base(p.name), ...sauf.map(base)]), L = []; for (const r of R) { const q = trouver(brand, r); if (q && prix(q) && !vus.has(base(q.name))) { vus.add(base(q.name)); L.push(q); } } return L.slice(0, 2); }
  /** Pour atteindre la livraison offerte : le complément le moins cher qui suffit, sinon rien. */
  function completer(brand, lignes, manque) { const noms = lignes.map(l => l.name), T = lignes.flatMap(p => accords(brand, p, noms)).filter(q => prix(q) >= manque).sort((a, b) => prix(a) - prix(b)); return T[0] || null; }
  return { formats, famille, coffret, dansCoffret, accords, completer };
}
