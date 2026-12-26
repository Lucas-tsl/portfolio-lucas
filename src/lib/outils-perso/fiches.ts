// Listes de fiches des outils personnels : les champs sont décrits une fois, pour le formulaire et pour le contrôle des données.
import { montant } from "@/lib/simulateur-logement";

export type Champ = {
  cle: string;
  label: string;
  type: "texte" | "note" | "lien" | "date" | "heure" | "mois" | "nombre" | "choix" | "case";
  unite?: string;
  max?: number;
  options?: readonly (readonly [string, string])[];
  defaut?: string | number | boolean;
};
export type Valeur = string | number | boolean;

const DATE = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;
const MOIS = /^20\d\d-(0[1-9]|1[0-2])$/;

function lireValeur(c: Champ, v: unknown): Valeur {
  if (c.type === "nombre") return montant(v, Number(c.defaut ?? 0), c.max);
  if (c.type === "case") return typeof v === "boolean" ? v : Boolean(c.defaut);
  const defaut = String(c.defaut ?? "");
  if (typeof v !== "string") return defaut;
  switch (c.type) {
    case "date":
      return DATE.test(v) && !Number.isNaN(Date.parse(v)) ? v : "";
    case "heure":
      return HEURE.test(v) ? v : "";
    case "mois":
      return MOIS.test(v) ? v : "";
    case "choix":
      return c.options?.some(([o]) => o === v) ? v : defaut;
    case "note":
      return v.slice(0, 4000);
    case "lien":
      return v.slice(0, 1000);
    default:
      return v.slice(0, 200);
  }
}

export const objet = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Chaque champ absent ou invalide reprend sa valeur par défaut, le reste est ignoré */
export function lireChamps<T>(champs: readonly Champ[], v: unknown): T {
  const o = objet(v);
  return Object.fromEntries(champs.map((c) => [c.cle, lireValeur(c, o[c.cle])])) as T;
}

export const FICHES_MAX = 500;
export type AvecId = { id: string };

export function lireFiches<T extends AvecId>(champs: readonly Champ[], v: unknown): T[] {
  const vus = new Set<string>();
  return (Array.isArray(v) ? v.slice(0, FICHES_MAX) : []).map((x, i) => {
    const { id } = objet(x);
    const bon = typeof id === "string" && /^[a-z0-9-]{1,40}$/.test(id) && !vus.has(id) ? id : `f-${i}-${vus.size}`;
    vus.add(bon);
    return { ...lireChamps<T>(champs, x), id: bon };
  });
}

/** Adresse cliquable, ou null : un lien saisi ne peut pas lancer de script */
export function lienSur(v: string): string | null {
  return /^https?:\/\//i.test(v) && URL.canParse(v) ? v : null;
}

/** Jours entre deux dates « AAAA-MM-JJ » */
export const jours = (de: string, a: string) => Math.round((Date.parse(a) - Date.parse(de)) / 86_400_000);
export const plusJours = (date: string, n: number) => new Date(Date.parse(date) + n * 86_400_000).toISOString().slice(0, 10);
