// Courses (/admin/outils/courses) : repas d'une semaine (matin, boîte du midi, soir), puis la liste, ses quantités et son prix estimé.
import { jours, lireChamps, lireFiches, objet, plusJours, type Champ } from "./fiches";
import { ARTICLES, RAYONS, RECETTES, type Article, type IdArticle, type IdRecette, type Rayon, type Recette } from "./recettes";

export const MOMENTS = ["matin", "midi", "soir"] as const;
export type Moment = (typeof MOMENTS)[number];
/** Une recette, « reste » (le plat de la veille au soir, midi seulement) ou « » (pas de repas à prévoir) */
export type Repas = IdRecette | "reste" | "";
export type Jour = Record<Moment, Repas>;
export type Semaine = { id: string; nom: string; debut: string; jours: Jour[]; pris: string[]; maison: string[] };
export type Reglages = { personnes: number; budget: number; drive: string };
/** Article acheté sans recette (chat, maison) : `quantite` paquets toutes les `tous` semaines */
export type Habituel = { id: string; nom: string; rayon: Rayon; quantite: number; prix: number; tous: number };
export type DonneesCourses = { reglages: Reglages; habituels: Habituel[]; prix: Partial<Record<IdArticle, number>>; semaines: Semaine[] };

export const CHAMPS_REGLAGES: Champ[] = [
  { cle: "personnes", label: "Personnes à table", type: "nombre", unite: "nombre", max: 12, defaut: 2 },
  { cle: "budget", label: "Budget par semaine", type: "nombre", unite: "€", max: 2000, defaut: 100 },
  { cle: "drive", label: "Adresse du drive", type: "lien" },
];
export const CHAMPS_HABITUEL: Champ[] = [
  { cle: "nom", label: "Article", type: "texte" },
  { cle: "rayon", label: "Rayon", type: "choix", options: RAYONS.map((r) => [r, r] as const), defaut: "Autre" },
  { cle: "quantite", label: "Quantité", type: "nombre", unite: "paquets", max: 99, defaut: 1 },
  { cle: "prix", label: "Prix d'un paquet", type: "nombre", unite: "€", max: 1000 },
  { cle: "tous", label: "Acheter toutes les", type: "nombre", unite: "semaines", max: 52, defaut: 1 },
];
export const SEMAINES_MAX = 60;

const recette = (id: Repas): Recette | null => (id && id !== "reste" ? RECETTES[id] : null);
const estRecette = (v: unknown, type: Recette["moment"]): v is IdRecette => typeof v === "string" && Object.hasOwn(RECETTES, v) && RECETTES[v as IdRecette].moment === type;
const lireRepas = (v: unknown, moment: Moment, jour: number): Repas => (estRecette(v, moment === "matin" ? "matin" : "plat") || (v === "reste" && moment === "midi" && jour > 0) ? (v as Repas) : "");
const textes = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && x.length <= 60))].slice(0, 600) : []);

function lireSemaine(v: unknown, i: number): Semaine {
  const s = objet(v);
  const base = lireChamps<{ nom: string; debut: string }>([{ cle: "nom", label: "", type: "texte", defaut: `semaine${i + 1}` }, { cle: "debut", label: "", type: "date" }], s);
  const lus = Array.isArray(s.jours) ? s.jours : [];
  return {
    ...base,
    id: typeof s.id === "string" && /^[a-z0-9-]{1,40}$/.test(s.id) ? s.id : `s-${i}`,
    jours: Array.from({ length: 7 }, (_, j) => Object.fromEntries(MOMENTS.map((m) => [m, lireRepas(objet(lus[j])[m], m, j)])) as Jour),
    pris: textes(s.pris),
    maison: textes(s.maison),
  };
}

export function lireDonneesCourses(v: unknown): DonneesCourses | null {
  const d = objet(v);
  if (!Array.isArray(d.semaines) || !Array.isArray(d.habituels)) return null;
  const prix = Object.entries(objet(d.prix)).filter(([id, p]) => Object.hasOwn(ARTICLES, id) && typeof p === "number" && Number.isFinite(p) && p >= 0 && p <= 1000);
  const vus = new Set<string>();
  return {
    reglages: lireChamps<Reglages>(CHAMPS_REGLAGES, d.reglages),
    habituels: lireFiches<Habituel>(CHAMPS_HABITUEL, d.habituels),
    prix: Object.fromEntries(prix),
    // Une semaine sans date ne peut pas être rangée ni nommée : elle est ignorée
    semaines: d.semaines.slice(0, SEMAINES_MAX).map(lireSemaine).filter((s) => s.debut && !vus.has(s.id) && vus.add(s.id)),
  };
}
export const COURSES_VIDE: DonneesCourses = lireDonneesCourses({
  semaines: [],
  habituels: [
    { id: "h-patee", nom: "Pâtée pour chat, 12 sachets", rayon: "Chat", quantite: 1, prix: 7 },
    { id: "h-croquettes", nom: "Croquettes pour chat 2 kg", rayon: "Chat", quantite: 1, prix: 8, tous: 5 },
  ],
})!;

/** Plat réellement mangé : « reste » reprend celui de la veille au soir */
export function platDe(semaine: Semaine, jour: number, moment: Moment): Recette | null {
  const choix = semaine.jours[jour][moment];
  return recette(choix === "reste" ? (semaine.jours[jour - 1]?.soir ?? "") : choix);
}
/** Le soir est à cuisiner en double quand il sert aussi le lendemain midi */
export const enDouble = (semaine: Semaine, jour: number) => Boolean(recette(semaine.jours[jour].soir)) && semaine.jours[jour + 1]?.midi === "reste";

export type Ligne = { id: string; nom: string; rayon: Rayon; paquets: number; prix: number; total: number; besoin: string };
const quantite = (n: number, unite: Article["unite"]) => {
  const mesure = unite === "g" || unite === "ml";
  const [v, u] = mesure && n >= 1000 ? [n / 1000, unite === "g" ? "kg" : "L"] : [n, unite];
  const arrondi = Math.round(v * 100) / 100;
  return `${String(arrondi).replace(".", ",")} ${u}${!mesure && arrondi >= 2 ? "s" : ""}`;
};

/** Un habituel acheté toutes les n semaines tombe dès la première semaine enregistrée, puis toutes les n semaines */
function tombe(h: Habituel, semaine: Semaine, semaines: Semaine[]): boolean {
  const premiere = semaines.reduce((min, s) => (s.debut < min ? s.debut : min), semaine.debut);
  return Math.round(jours(premiere, semaine.debut) / 7) % Math.max(1, Math.round(h.tous)) === 0;
}

/** Articles à acheter : besoins de tous les repas additionnés, puis arrondis au paquet entier */
export function listeDe(semaine: Semaine, { reglages, habituels, prix, semaines }: Omit<DonneesCourses, "semaines"> & { semaines: Semaine[] }): Ligne[] {
  const besoins = new Map<IdArticle, number>();
  semaine.jours.forEach((_, j) => {
    for (const m of MOMENTS)
      for (const [id, q] of Object.entries(platDe(semaine, j, m)?.ingredients ?? {}) as [IdArticle, number][]) besoins.set(id, (besoins.get(id) ?? 0) + q * reglages.personnes);
  });
  const lignes: Ligne[] = [...besoins].filter(([, n]) => n > 0).map(([id, n]) => {
    const { nom, rayon, unite, paquet, prix: estime } = ARTICLES[id];
    const paquets = Math.ceil(n / paquet - 1e-9);
    const p = prix[id] ?? estime;
    return { id, nom, rayon, paquets, prix: p, total: paquets * p, besoin: quantite(n, unite) };
  });
  for (const h of habituels) {
    const paquets = Math.ceil(h.quantite);
    if (h.nom && paquets && tombe(h, semaine, semaines)) lignes.push({ id: h.id, nom: h.nom, rayon: h.rayon, paquets, prix: h.prix, total: paquets * h.prix, besoin: "" });
  }
  return lignes.sort((x, y) => RAYONS.indexOf(x.rayon) - RAYONS.indexOf(y.rayon) || x.nom.localeCompare(y.nom, "fr"));
}
/** Total à payer, sans ce qui est déjà à la maison */
export const totalDe = (lignes: Ligne[], semaine: Semaine) => lignes.filter((l) => !semaine.maison.includes(l.id)).reduce((n, l) => n + l.total, 0);

const parType = (type: Recette["moment"]) => (Object.keys(RECETTES) as IdRecette[]).filter((id) => RECETTES[id].moment === type);
const [PLATS, MATINS] = [parType("plat"), parType("matin")];

/**
 * Nouvelle semaine : sept plats du soir, cuisinés en double pour la boîte du lendemain midi.
 * Les plats de la dernière semaine passent en dernier ; on garde le premier menu qui tient dans le budget, sinon le moins cher.
 */
export function preparerSemaine(donnees: DonneesCourses, aujourdhui: string): Semaine {
  const { semaines, reglages } = donnees;
  const derniere = [...semaines].sort((x, y) => x.debut.localeCompare(y.debut)).at(-1);
  const lundi = plusJours(aujourdhui, (8 - new Date(aujourdhui).getUTCDay()) % 7);
  const debut = derniere && plusJours(derniere.debut, 7) > lundi ? plusJours(derniere.debut, 7) : lundi;
  const numero = Math.max(0, ...semaines.map((s) => Number(/^semaine\s?(\d{1,4})$/i.exec(s.nom)?.[1] ?? 0))) + 1;
  const recents = new Set(derniere?.jours.flatMap((j) => [j.midi, j.soir]));
  const ordre = [...PLATS.filter((p) => !recents.has(p)), ...PLATS.filter((p) => recents.has(p))];

  const menu = (decalage: number): Semaine => {
    const p = (i: number) => ordre[(decalage + i) % ordre.length];
    return {
      id: `s-${debut}`,
      nom: `semaine${numero}`,
      debut,
      jours: Array.from({ length: 7 }, (_, j) => ({ matin: MATINS[(Math.floor(j / 2) + numero) % MATINS.length], midi: j ? "reste" : p(7), soir: p(j) })),
      pris: [],
      maison: [],
    };
  };
  const essais = ordre.map((_, i) => menu(i)).map((s) => ({ s, total: totalDe(listeDe(s, { ...donnees, semaines: [...semaines, s] }), s) }));
  return (essais.find((e) => e.total <= reglages.budget) ?? essais.reduce((min, e) => (e.total < min.total ? e : min))).s;
}

/** Mots à chercher au drive : le nom sans son conditionnement (« Carottes 1 kg » devient « Carottes ») */
export const recherche = (nom: string) => nom.split(/,|\s+\d/)[0].trim() || nom;

/** Liste en texte, à coller dans une note */
export const texteListe = (semaine: Semaine, lignes: Ligne[]) =>
  [semaine.nom, ...lignes.filter((l) => !semaine.maison.includes(l.id)).map((l) => `${l.paquets} x ${l.nom}`)].join("\n");
