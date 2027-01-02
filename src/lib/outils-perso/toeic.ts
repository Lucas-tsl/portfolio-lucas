// Entraînement TOEIC (/admin/outils/toeic) : tirage des questions, score estimé, cartes de vocabulaire et données gardées.
// Les questions et les mots restent dans toeic/*.json, chargés seulement par la page.
import { lireChamps, objet, plusJours, type Champ } from "./fiches";
import { PARTIES, type Theme } from "./toeic/conseils";

export type Question = { texte: string; choix: string[]; bonne: number; pourquoi: string };
/** Une photo, une phrase, ou un texte avec ses questions. L'audio des parties 1 à 4 est dans public/audio/toeic/<id>.mp3 */
export type Serie = { id: string; partie: number; image?: string; theme?: Theme; texte?: string; questions: Question[] };
export type Lexique = { id: string; titre: string; mots: [mot: string, traduction: string, exemple: string][] }[];

export type Bilan = Partial<Record<number, [justes: number, total: number]>>;
export type Mode = "complet" | "demi" | "partie" | "erreurs";
export type Resultat = { date: string; mode: Mode; secondes: number; parties: Bilan };
/** Carte de vocabulaire : niveau (0 à 5) et prochain jour où la revoir */
export type Carte = [niveau: number, date: string];
export type Reglages = { examen: string; objectif: number; nouveaux: number };
export type DonneesToeic = { reglages: Reglages; resultats: Resultat[]; cartes: Record<string, Carte>; erreurs: string[]; vues: string[] };

export const CHAMPS_TOEIC: Champ[] = [
  { cle: "examen", label: "Date de l'examen", type: "date" },
  { cle: "objectif", label: "Score visé", type: "nombre", unite: "sur 990", max: 990, defaut: 750 },
  { cle: "nouveaux", label: "Nouveaux mots par jour", type: "nombre", unite: "mots", max: 50, defaut: 15 },
];
const RESULTATS_MAX = 200;
const MODES: Mode[] = ["complet", "demi", "partie", "erreurs"];
const DATE = /^20\d\d-\d\d-\d\d$/;
const entier = (v: unknown, max: number) => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max;
const ids = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && /^p[1-7]-[a-z0-9-]{1,20}$/.test(x)))].slice(0, 2000) : []);

function lireResultat(v: unknown): Resultat[] {
  const r = objet(v);
  if (typeof r.date !== "string" || !DATE.test(r.date) || !MODES.includes(r.mode as Mode) || !entier(r.secondes, 86_400)) return [];
  const parties = Object.entries(objet(r.parties)).filter(([p, b]) => Object.hasOwn(PARTIES, p) && Array.isArray(b) && b.length === 2 && entier(b[1], 1000) && entier(b[0], b[1]));
  return parties.length ? [{ date: r.date, mode: r.mode as Mode, secondes: r.secondes as number, parties: Object.fromEntries(parties) as Bilan }] : [];
}

export function lireDonneesToeic(v: unknown): DonneesToeic | null {
  const d = objet(v);
  if (!Array.isArray(d.resultats) || !d.cartes) return null;
  const cartes = Object.entries(objet(d.cartes)).filter(([mot, c]) => mot.length <= 40 && Array.isArray(c) && c.length === 2 && entier(c[0], ATTENTES.length - 1) && DATE.test(String(c[1]))).slice(0, 2000);
  return {
    reglages: lireChamps<Reglages>(CHAMPS_TOEIC, d.reglages),
    resultats: d.resultats.slice(-RESULTATS_MAX).flatMap(lireResultat),
    cartes: Object.fromEntries(cartes) as Record<string, Carte>,
    erreurs: ids(d.erreurs),
    vues: ids(d.vues),
  };
}
export const TOEIC_VIDE = lireDonneesToeic({ resultats: [], cartes: {} })!;

/* ---------- Tirage des questions ---------- */

/** Secondes pour la section lecture : durée officielle, puis la moitié. L'écoute suit le rythme de l'audio. */
export const DUREES = { complet: 75 * 60, demi: 38 * 60 };
const QUOTAS: Record<"complet" | "demi", Record<number, number>> = {
  complet: Object.fromEntries(Object.entries(PARTIES).map(([p, { nombre }]) => [p, nombre])),
  demi: { 1: 3, 2: 14, 3: 18, 4: 15, 5: 15, 6: 8, 7: 27 },
};
/** Partie 7 : questions prises dans les groupes courts, le reste vient des groupes de cinq sur plusieurs textes */
const P7_COURTS = { complet: 29, demi: 14 };
export const estMultiple = (s: Serie) => s.partie === 7 && s.questions.length >= 5;

const melanger = <T,>(liste: T[], alea: () => number) => {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
};

/** Séries jamais vues d'abord, jusqu'au nombre exact de questions ; la dernière est raccourcie au besoin (jamais un texte à trous) */
function prendre(series: Serie[], nombre: number, vues: Set<string>, alea: () => number): Serie[] {
  const ordre = melanger(series, alea).sort((a, b) => Number(vues.has(a.id)) - Number(vues.has(b.id)));
  const choisies: Serie[] = [];
  let reste = nombre;
  for (const s of ordre) {
    if (reste <= 0) break;
    choisies.push(s.questions.length > reste ? { ...s, questions: s.questions.slice(0, reste) } : s);
    reste -= s.questions.length;
  }
  return choisies;
}

export function composer(series: Serie[], mode: "complet" | "demi", vues: string[], alea = Math.random): Serie[] {
  const dejaVues = new Set(vues);
  return Object.entries(QUOTAS[mode]).flatMap(([p, n]) => {
    const partie = series.filter((s) => s.partie === Number(p));
    if (Number(p) !== 7) return prendre(partie, n, dejaVues, alea);
    const courts = P7_COURTS[mode];
    return [...prendre(partie.filter((s) => !estMultiple(s)), courts, dejaVues, alea), ...prendre(partie.filter(estMultiple).map((s) => ({ ...s, questions: s.questions.slice(0, 5) })), n - courts, dejaVues, alea)];
  });
}

/** Entraînement sur une partie : environ `nombre` questions, textes entiers */
export function entrainer(series: Serie[], partie: number, nombre: number, vues: string[], theme?: Theme, alea = Math.random): Serie[] {
  const choisies: Serie[] = [];
  let total = 0;
  for (const s of prendre(series.filter((x) => x.partie === partie && (!theme || x.theme === theme)), 1000, new Set(vues), alea)) {
    if (total >= nombre) break;
    choisies.push(s);
    total += s.questions.length;
  }
  return choisies;
}

/** Secondes pour répondre une fois l'audio fini, comme au test */
export const pauseApres = (s: Serie) => (s.partie <= 2 ? 5 : 8 * s.questions.length);
/** Secondes conseillées pour une série de lecture */
export const tempsLecture = (s: Serie) => ({ 5: 20, 6: 150 }[s.partie] ?? 60 * s.questions.length);

/* ---------- Score ---------- */

export function bilan(series: Serie[], reponses: Record<string, number | undefined>): Bilan {
  const b: Bilan = {};
  for (const s of series) {
    const [j, t] = (b[s.partie] ??= [0, 0]);
    b[s.partie] = [j + s.questions.filter((q, i) => reponses[`${s.id}-${i}`] === q.bonne).length, t + s.questions.length];
  }
  return b;
}
const pourcent = (b: Bilan, parties: number[]) => {
  const [j, t] = parties.reduce(([x, y], p) => [x + (b[p]?.[0] ?? 0), y + (b[p]?.[1] ?? 0)], [0, 0]);
  return t ? (j / t) * 100 : null;
};

// ETS ne publie pas de barème, il change à chaque session : points de repère indicatifs (source dans conseils.ts)
const BAREME = [[0, 5], [20, 65], [30, 110], [40, 155], [50, 205], [60, 255], [70, 310], [75, 340], [80, 370], [85, 400], [90, 430], [95, 465], [100, 495]];
export function points(pct: number): number {
  const i = Math.max(1, BAREME.findIndex(([p]) => p >= pct));
  const [[p0, n0], [p1, n1]] = [BAREME[i - 1], BAREME[i]];
  return Math.round((n0 + ((pct - p0) / (p1 - p0)) * (n1 - n0)) / 5) * 5;
}
/** Erreur de mesure officielle : 25 points par section, soit environ 35 sur le total */
export const MARGE = 35;
export type Score = { ecoute: number; lecture: number; total: number };
/** Null si l'une des deux sections manque */
export function score(b: Bilan): Score | null {
  const [e, l] = [pourcent(b, [1, 2, 3, 4]), pourcent(b, [5, 6, 7])];
  if (e === null || l === null) return null;
  return { ecoute: points(e), lecture: points(l), total: points(e) + points(l) };
}
export const estTest = (r: Resultat) => r.mode === "complet" || r.mode === "demi";

/** Réussite par partie sur les derniers entraînements, la plus faible en premier */
export function faiblesses(resultats: Resultat[], derniers = 12): { partie: number; pct: number; total: number }[] {
  return Object.keys(PARTIES).map(Number).flatMap((partie) => {
    const r = resultats.filter((x) => x.mode !== "erreurs" && x.parties[partie]).slice(-derniers);
    const [j, t] = r.reduce(([a, b], x) => [a + x.parties[partie]![0], b + x.parties[partie]![1]], [0, 0]);
    return t ? [{ partie, pct: Math.round((j / t) * 100), total: t }] : [];
  }).sort((a, b) => a.pct - b.pct);
}

/** Données après un entraînement : résultat, questions vues, erreurs ajoutées ou retirées */
export function ajouterResultat(d: DonneesToeic, series: Serie[], reponses: Record<string, number | undefined>, r: Omit<Resultat, "parties">): DonneesToeic {
  const erreurs = new Set(d.erreurs);
  for (const s of series) {
    if (s.questions.every((q, i) => reponses[`${s.id}-${i}`] === q.bonne)) erreurs.delete(s.id);
    else erreurs.add(s.id);
  }
  return {
    ...d,
    resultats: [...d.resultats, { ...r, parties: bilan(series, reponses) }].slice(-RESULTATS_MAX),
    erreurs: [...erreurs],
    vues: [...new Set([...d.vues, ...series.map((s) => s.id)])],
  };
}

/* ---------- Vocabulaire ---------- */

/** Jours d'attente avant de revoir un mot, selon son niveau */
export const ATTENTES = [0, 1, 3, 7, 16, 35];
export const SU = 3; // à partir de ce niveau, un mot compte comme su

export const noter = (carte: Carte | undefined, su: boolean, aujourdhui: string): Carte => {
  const niveau = su ? Math.min((carte?.[0] ?? 0) + 1, ATTENTES.length - 1) : 0;
  return [niveau, plusJours(aujourdhui, ATTENTES[niveau])];
};
/** Mots à revoir aujourd'hui, puis nouveaux mots dans la limite du jour (`commences` : nouveaux déjà vus aujourd'hui) */
export function paquet(mots: string[], cartes: Record<string, Carte>, aujourdhui: string, nouveaux: number, commences = 0): string[] {
  const aRevoir = mots.filter((m) => cartes[m] && cartes[m][1] <= aujourdhui);
  return [...aRevoir, ...mots.filter((m) => !cartes[m]).slice(0, Math.max(0, nouveaux - commences))];
}
