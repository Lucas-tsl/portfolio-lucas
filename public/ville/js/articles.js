// Ce qui s'essaie dans un coffret, une cure ou une palette : la liste seule, sans rien dessiner (testée par src/lib/ville-essais.test.ts).
// Les couleurs viennent de coffrets.json et maquillage.json ; les noms et la façon de poser chaque produit, de essais.json.

const NOMS_POSES = { fards:'Fards à paupières', blush:'Blush', enlumineur:'Enlumineur', bronzer:'Bronzer' };
const lirePose = s => { const [zone, fini] = s.split(':'); return { zone, fini }; };

/** Couleurs d'un article de coffrets.json : une par fard d'une palette, une par embout d'un crayon double, une sinon. */
export function couleursItem([type, a, b]) { return Array.isArray(a) ? a : type === 'crayon2' ? [a, b] : /^#/.test(a || '') ? [a] : []; }

function article(item, i, regle, plus) {   // plus : ce que essais.json précise pour cet article
  const poses = (plus.poses || regle.poses || []).map(lirePose), C = plus.couleur ? [plus.couleur] : couleursItem(item);
  const teintes = C.map((hex, k) => { const n = (plus.teintes || [])[k]; return { hex, nom:n ? n.replace(/\*$/, '') : C.length > 1 ? `Teinte ${k + 1}` : plus.nom || regle.nom, paillete:!!(n && n.endsWith('*')) || !!(plus.pailletes || []).includes(k) }; });
  return { i, type:item[0], item, nom:plus.nom || regle.nom, essai:poses.length ? 'visage' : regle.essai, poses, teintes };
}

function coffret(p, brand, { coffrets, essais }, trouver) {
  const s = coffrets[p.ref]; if (!s) return [];
  const items = s.cure ? s.cure.map(r => ['ref', r]) : s.items || [], regles = essais.coffrets[p.ref] || [];
  const L = items.map((item, i) => {
    if (item[0] === 'ref' || item[0] === 'parfum') {   // un vrai produit du catalogue : il garde ses propres gestes
      const r = item[1], q = r[0] === '@' ? brand.products.find(q => q.name.startsWith(r.slice(1))) : trouver(brand, r);
      return q && { i, type:item[0], item, nom:q.name, essai:'produit', poses:[], teintes:[], produit:item[0] === 'parfum' ? { ...q, ml:100 } : q };
    }
    const regle = essais.types[item[0]]; if (!regle) return null; const a = article(item, i, regle, regles[i] || {}); return a.essai ? a : null;   // accessoires : rien à tester
  }).filter(Boolean);
  if (items.length < 2) return [];
  const vus = {}; L.forEach(a => { vus[a.nom] = (vus[a.nom] || 0) + 1; }); const n = {}; L.forEach(a => { if (vus[a.nom] > 1) { n[a.nom] = (n[a.nom] || 0) + 1; a.nom += ` ${n[a.nom]}`; } }); return L;
}

function palette(p, { maquillage, essais }) {
  const s = (maquillage.palettes || {})[p.ref]; if (!s) return [];
  const lire = (f, noms = []) => f.split(',').map((t, k) => ({ hex:t.slice(0, 7), nom:noms[k] || `Teinte ${k + 1}`, paillete:t.length > 7 })), regle = essais.palettes[p.ref], pose = typeof regle === 'string' ? regle : 'fards:poudre', groupes = new Map();
  const ajouter = (t, q) => { if (!groupes.has(q)) groupes.set(q, []); groupes.get(q).push(t); };
  lire(s.fards, s.noms).forEach(t => ajouter(t, pose)); if (s.dedans && regle && regle.dedans) lire(s.dedans.fards).forEach((t, k) => ajouter(t, regle.dedans[k] || 'fards:poudre'));
  return [...groupes].map(([q, T], i) => { const v = lirePose(q); return { i, type:'fard', nom:NOMS_POSES[v.zone], essai:'visage', poses:[v], teintes:s.noms ? T : T.map((t, k) => ({ ...t, nom:`Teinte ${k + 1}` })) }; });
}

/** Articles à essayer dans le produit p. { palette, articles } ; articles est vide pour un produit ordinaire. */
export function articlesDe(p, brand, donnees, trouver) {
  const L = palette(p, donnees); return L.length ? { palette:true, articles:L } : { palette:false, articles:coffret(p, brand, donnees, trouver) };
}

/** Ce que l'on envoie au miroir : seulement ce qui se pose sur un visage. a, t : article et teinte choisis. */
export function pourMiroir(p, { palette, articles }, a, t) {
  const L = articles.filter(q => q.poses.length);
  return { nom:p.name, palette, articles:L.map(q => ({ nom:q.nom, poses:q.poses.map(v => [v.zone, v.fini]), teintes:q.teintes.map(c => [c.hex, c.nom, c.paillete ? 1 : 0]) })), choix:[Math.max(0, L.indexOf(a)), a ? t : 0] };
}
