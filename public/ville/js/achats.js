// Du panier du jeu aux vrais sites : une adresse par marque, qui ouvre le site avec les produits choisis.
// Fonctions pures, testées par src/lib/ville-achats.test.ts. Rien n'est commandé : le visiteur valide lui-même sur le site.
//   WooCommerce (Jozz, Senteurs, Pur Eden) : « checkout-link », un seul lien remplit tout le panier du site.
//   PrestaShop (Physiomins) : son panier refuse un visiteur arrivé d'ailleurs ; on ouvre donc chaque fiche, quantité déjà réglée.

/** Nom d'un choix, écrit pareil par le site et par le jeu : « teinte: N°7 Audrey » → « audrey », « 30ml » → « 30 ». */
export function cleChoix(nom) {
  const n = String(nom).replace(/^[^:]*: */, ''), ml = /^(\d+) ?ml$/i.exec(n.trim()); if (ml) return ml[1];
  return n.replace(/^N°\d+ /i, '').replace(/ [-–—] .*/, '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}
const chemin = (url) => { try { return new URL(url).pathname.split('/').filter(Boolean).pop() || ''; } catch { return ''; } };

export function creerAchats(donnees) {
  /** Identifiant à mettre dans le panier du site ; null si le site demande un choix que le jeu ne connaît pas.
   * @param {string} marque @param {{ p: any, ml?: number }} ligne */
  function identifiant(marque, { p, ml }) {
    const P = donnees?.[marque]?.produits; if (!P) return null;
    const slug = chemin(p.url), id = p.ref && P[p.ref] ? p.ref : Object.keys(P).find((k) => P[k].slug === slug); if (!id) return null;
    const choix = P[id].choix; if (!choix) return +id;
    return choix[p.gid ? cleChoix(p.name.split(' · ')[1] || '') : String(ml || '')] ?? null;
  }
  /** lignes : [{ p, q, ml }]. Rend { lien, compris, fiches, epuises } : `lien` ouvre le panier rempli avec `compris`, `fiches` se règlent une par une. */
  function plan(marque, lignes) {
    const D = donnees?.[marque] || {}, absents = new Set(D.epuises || []), compris = [], fiches = [], epuises = [];
    for (const l of lignes) {
      const id = identifiant(marque, l), epuise = id !== null && absents.has(id); if (epuise) epuises.push(l);
      if (D.commande && id !== null && !epuise) { compris.push({ ...l, id }); continue; }
      if (!l.p.url) continue;
      const u = new URL(l.p.url); if (D.quantite && l.q > 1) u.searchParams.set(D.quantite, l.q);
      fiches.push({ ...l, url:u.href });
    }
    let lien = null;
    if (compris.length) { const u = new URL(D.commande); u.searchParams.set('products', compris.map((l) => `${l.id}:${l.q}`).join(',')); lien = u.href; }
    return { lien, compris, fiches, epuises };
  }
  return { identifiant, plan };
}

/** Liens d'une marque, sous son panier et sur son ticket. `vues` : fiches déjà ouvertes, cochées. */
export function htmlAchats({ lien, compris, fiches, epuises }, { site, couleur, esc, marquer, vues }) {
  if (!lien && !fiches.length) return '';
  const n = compris.reduce((s, l) => s + l.q, 0), noms = (L) => esc(JSON.stringify(L.map((l) => l.p.name)));
  return `<div class="achats" style="--b:${couleur}">${lien ? `<a class="dlBtn ghostBuy" data-achat="${noms(compris)}" target="_blank" rel="noopener" href="${esc(marquer(lien))}">Acheter sur ${esc(site)} · ${n} article${n > 1 ? 's' : ''} ↗</a>
      <small>La page de commande s’ouvre avec vos articles, aux prix et frais de livraison du site. Ils remplacent un panier déjà commencé là-bas. Rien n’est commandé sans votre validation.</small>` : ''}
    ${fiches.length ? `<p>${lien ? 'À choisir sur leur fiche' : `Acheter sur ${esc(site)}, fiche par fiche`}</p>${fiches.map((l) => { const vu = vues.has(l.p.name); return `<a class="fiche${vu ? ' vue' : ''}" data-achat="${noms([l])}" target="_blank" rel="noopener" href="${esc(marquer(l.url))}"><span>${esc(l.p.name)}${l.q > 1 ? ` × ${l.q}` : ''}${epuises.includes(l) ? '<small>Épuisé en ligne au dernier relevé</small>' : ''}</span><b>${vu ? '✓ ouverte' : 'Ouvrir ↗'}</b></a>`; }).join('')}` : ''}</div>`;
}
