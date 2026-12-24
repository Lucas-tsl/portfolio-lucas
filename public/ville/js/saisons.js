// Saisons et temps qu'il fait : uniquement des données et des calculs de date, sans 3D (testé dans src/lib/ville-saisons.test.ts).
// Le temps « Auto » se déduit de l'heure : tous les visiteurs présents au même moment voient le même ciel, sans serveur.

export const SAISONS = { noel:'Noël', hiver:'Hiver', printemps:'Printemps', ete:'Été', automne:'Automne' };

/** couvert : nuages ; flocons, pluie : densité ; vent : m/s ; brume : 0 à 1 ; sol : couche de neige visée ; mouille : sol trempé */
export const TEMPS = {
  soleil:     { nom:'Ciel clair',   couvert:.12, flocons:0,   pluie:0,   vent:.5, brume:0,   sol:null, mouille:0,  orage:0 },
  nuages:     { nom:'Nuageux',      couvert:.72, flocons:0,   pluie:0,   vent:1,  brume:.12, sol:null, mouille:0,  orage:0 },
  neige:      { nom:'Neige',        couvert:.55, flocons:.85,  pluie:0,   vent:.7, brume:.15, sol:.85,  mouille:0,  orage:0 },
  tempete:    { nom:'Tempête de neige', couvert:1, flocons:1, pluie:0,   vent:7,  brume:.95,  sol:1,    mouille:0,  orage:0 },
  pluie:      { nom:'Pluie',        couvert:.9,  flocons:0,   pluie:.65, vent:1.6, brume:.3, sol:0,    mouille:1,  orage:0 },
  orage:      { nom:'Orage',        couvert:1,   flocons:0,   pluie:1,   vent:3.5, brume:.35, sol:0,   mouille:1,  orage:1 },
  brouillard: { nom:'Brouillard',   couvert:.8,  flocons:0,   pluie:0,   vent:.25, brume:1,  sol:null, mouille:.25, orage:0 },
};

// Couche de neige par temps sec, et fréquence de chaque temps (sur 100)
const CLIMAT = {
  noel:      { sol:.72, temps:{ neige:52, soleil:30, nuages:8, tempete:7, brouillard:3 } },
  hiver:     { sol:.45, temps:{ neige:30, soleil:30, nuages:18, brouillard:10, pluie:7, tempete:5 } },
  printemps: { sol:0,   temps:{ soleil:55, nuages:20, pluie:20, orage:5 } },
  ete:       { sol:0,   temps:{ soleil:75, nuages:12, orage:9, pluie:4 } },
  automne:   { sol:0,   temps:{ soleil:35, nuages:22, pluie:23, brouillard:13, orage:7 } },
};
export const DUREE = 4 * 60e3;                          // un temps « Auto » dure quatre minutes

/** Noël du 1er décembre au 6 janvier (Épiphanie), puis les saisons du calendrier */
export function saisonDuJour(d = new Date()) {
  const j = (d.getMonth() + 1) * 100 + d.getDate();
  if (j >= 1201 || j <= 106) return 'noel';
  return j < 320 ? 'hiver' : j < 621 ? 'printemps' : j < 922 ? 'ete' : 'automne';
}
const hasard = (n) => { let t = (n + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export function tempsDuMoment(saison, d = new Date()) {
  if (saison === 'noel' && d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 25)) return hasard(Math.floor(d / DUREE)) < .75 ? 'neige' : 'soleil';   // Noël blanc garanti
  const T = Object.entries(CLIMAT[saison].temps); let r = hasard(Math.floor(d / DUREE)) * T.reduce((s, [, p]) => s + p, 0);
  for (const [t, p] of T) if ((r -= p) < 0) return t;
  return T[0][0];
}
/** Couche de neige visée : celle du temps qu'il fait, sinon celle de la saison */
export const solVise = (saison, temps) => TEMPS[temps].sol ?? CLIMAT[saison].sol;
/** Ce qui vole dans l'air quand il ne neige pas : [forme, densité, vent] */
export function voltige(saison, temps, nuit) {
  if (TEMPS[temps].flocons) return ['neige', TEMPS[temps].flocons];
  if (TEMPS[temps].pluie) return ['neige', 0];
  if (saison === 'printemps') return ['petales', .22];
  if (saison === 'automne') return ['feuilles', .2];
  if (saison === 'ete') return ['lucioles', nuit > .6 ? .16 : 0];
  return ['neige', saison === 'noel' && temps === 'soleil' ? .05 : 0];
}
/** Réglages enregistrés ou venus de l'adresse : une valeur inconnue redevient « auto » */
export const saisonValide = (s) => (Object.hasOwn(SAISONS, s) ? s : 'auto');
export const tempsValide = (t) => (Object.hasOwn(TEMPS, t) ? t : 'auto');
/** Nuit du Nouvel An : feux d'artifice toute la nuit */
export const nouvelAn = (d = new Date()) => (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() === 1);
