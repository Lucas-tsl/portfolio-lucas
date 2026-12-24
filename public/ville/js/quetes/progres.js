// Progression du visiteur : points, niveaux, médailles, parfums créés. Gardée sur l'appareil (localStorage), rien n'est envoyé.
export const JEUX = { parfum:'L’atelier du parfumeur', teintes:'L’œil de la coloriste', commande:'La commande minute', herbier:'L’herbier', course:'La ronde des boutiques' };
export const NIVEAUX = [[0, 'Flâneur'], [60, 'Curieux'], [150, 'Habitué'], [280, 'Connaisseur'], [450, 'Virtuose'], [700, 'Légende de la place']];
export const NB_ETOILES = 12, MAX_PARFUMS = 12;
const trois = id => e => e.jeux[id].etoiles >= 3;
export const MEDAILLES_JEU = [
  { id:'sceaux', nom:'Porteur des sceaux', quoi:'Ouvrir le coffre de la place', ok:e => e.chasse.faites >= 1 },
  { id:'nez', nom:'Grand nez', quoi:'Trois étoiles à l’atelier du parfumeur', ok:trois('parfum') },
  { id:'oeil', nom:'Œil absolu', quoi:'Trois étoiles au mélange de teintes', ok:trois('teintes') },
  { id:'eclair', nom:'Main éclair', quoi:'Trois étoiles à la commande minute', ok:trois('commande') },
  { id:'botaniste', nom:'Botaniste', quoi:'Trois étoiles à l’herbier', ok:trois('herbier') },
  { id:'vent', nom:'Vent de la place', quoi:'L’or à la ronde des boutiques', ok:trois('course') },
  { id:'etoiles', nom:'Tête dans les étoiles', quoi:'Trouver les douze étoiles cachées', ok:e => e.etoiles.length >= NB_ETOILES },
];
const neuf = () => ({ v:1, xp:0, chasse:{ faites:0, cours:null, avant:[] }, jeux:Object.fromEntries(Object.keys(JEUX).map(k => [k, { fois:0, etoiles:0, record:null }])), etoiles:[], parfums:[], medailles:[], trace:null });
const nombre = (v, max = 1e6) => typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0, texte = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';

/** Relit une sauvegarde sans jamais lui faire confiance : tout ce qui est abîmé reprend sa valeur de départ. */
export function relire(brut) {
  const e = neuf(); let s; try { s = JSON.parse(brut); } catch { return e; } if (!s || typeof s !== 'object' || s.v !== 1) return e;
  e.xp = nombre(s.xp); const c = s.chasse || {}; e.chasse.faites = nombre(c.faites); e.chasse.avant = Array.isArray(c.avant) ? c.avant.filter(r => typeof r === 'string').slice(0, 4) : [];
  if (c.cours && Array.isArray(c.cours.etapes) && c.cours.etapes.length === 4 && c.cours.etapes.every(q => q && typeof q.b === 'string' && typeof q.ref === 'string')) e.chasse.cours = { etapes:c.cours.etapes.map(q => ({ b:q.b, ref:q.ref })), n:Math.round(nombre(c.cours.n, 4)), indice:!!c.cours.indice };
  for (const k in e.jeux) { const j = (s.jeux || {})[k]; if (j) e.jeux[k] = { fois:nombre(j.fois), etoiles:Math.round(nombre(j.etoiles, 3)), record:typeof j.record === 'number' && Number.isFinite(j.record) ? j.record : null }; }
  if (Array.isArray(s.etoiles)) e.etoiles = [...new Set(s.etoiles.filter(i => Number.isInteger(i) && i >= 0 && i < NB_ETOILES))];
  if (Array.isArray(s.parfums)) e.parfums = s.parfums.filter(p => p && typeof p === 'object' && p.recette && typeof p.recette === 'object').slice(0, MAX_PARFUMS).map(p => ({ nom:texte(p.nom, 32) || 'Sans nom', couleur:/^#[0-9a-f]{6}$/i.test(p.couleur) ? p.couleur : '#d9a860', etoiles:Math.round(nombre(p.etoiles, 3)), recette:Object.fromEntries(Object.entries(p.recette).slice(0, 24).map(([k, n]) => [texte(k, 20), Math.round(nombre(n, 20))])) }));
  if (Array.isArray(s.medailles)) e.medailles = MEDAILLES_JEU.map(m => m.id).filter(i => s.medailles.includes(i));
  if (Array.isArray(s.trace) && s.trace.length % 3 === 0 && s.trace.length < 6000 && s.trace.every(Number.isFinite)) e.trace = s.trace;
  return e;
}
export function niveau(xp) { let i = 0; while (i + 1 < NIVEAUX.length && xp >= NIVEAUX[i + 1][0]) i++; const [bas, nom] = NIVEAUX[i], haut = NIVEAUX[i + 1]; return { n:i + 1, nom, part:haut ? (xp - bas) / (haut[0] - bas) : 1, reste:haut ? haut[0] - xp : 0 }; }

const CLE = 'novi-quetes';
export function creerProgres(stockage) {
  let e; try { e = relire(stockage.getItem(CLE)); } catch { e = neuf(); }
  const sauver = () => { try { stockage.setItem(CLE, JSON.stringify(e)); } catch { /* navigation privée : la partie vaut pour cette visite */ } };
  /** Ajoute des points, puis rend ce qui vient d'être débloqué. */
  function gagner(points) {
    const avant = niveau(e.xp).n; e.xp += Math.round(points); const neuves = MEDAILLES_JEU.filter(m => !e.medailles.includes(m.id) && m.ok(e)); e.medailles.push(...neuves.map(m => m.id)); sauver();
    const apres = niveau(e.xp); return { points:Math.round(points), niveau:apres.n > avant ? apres.nom : '', medailles:neuves };
  }
  return {
    get etat() { return e; }, sauver, gagner,
    /** record : plus grand est mieux, sauf si « petit » (temps, nombre de coups). */
    finir(jeu, etoiles, valeur, petit = false) {
      const j = e.jeux[jeu], premier = !j.fois, mieux = j.record === null || (petit ? valeur < j.record : valeur > j.record), gain = Math.max(0, etoiles - j.etoiles);
      j.fois++; if (mieux) j.record = valeur; j.etoiles = Math.max(j.etoiles, etoiles);
      return { record:mieux && !premier, ...gagner((premier ? 10 : 0) + etoiles * 4 + gain * 12 + (mieux && !premier ? 6 : 0)) };
    },
    etoile(i) { if (e.etoiles.includes(i)) return null; e.etoiles.push(i); return gagner(6); },
    garderParfum(p) { e.parfums.unshift(p); e.parfums.length = Math.min(e.parfums.length, MAX_PARFUMS); sauver(); },
    effacer() { e = neuf(); sauver(); },
  };
}
