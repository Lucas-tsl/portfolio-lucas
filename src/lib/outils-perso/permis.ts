// Permis moto (/admin/outils/permis) : séances de conduite, heures par type et examens.
// Règles du permis A2 vérifiées le 26 décembre 2026 sur service-public.gouv.fr (fiche F31083).
import { lireChamps, lireFiches, objet, type Champ } from "./fiches";

export type TypeSeance = "plateau" | "circulation";
export type Seance = { id: string; date: string; debut: string; fin: string; type: TypeSeance; titre: string; annulee: boolean; note: string };
export type Examen = { id: string; epreuve: "code" | "plateau" | "circulation"; date: string; resultat: "prevu" | "reussi" | "rate"; note: string };
export type DonneesPermis = { seances: Seance[]; examens: Examen[] };

/** Heures de formation obligatoires pour le permis A2, sans permis A1 */
export const MINIMUM: Record<TypeSeance, number> = { plateau: 8, circulation: 12 };
export const NOMS_SEANCE: Record<TypeSeance, string> = { plateau: "Plateau", circulation: "Circulation" };
export const NOMS_EPREUVE: Record<Examen["epreuve"], string> = { code: "Code moto", plateau: "Plateau", circulation: "Circulation" };

export const CHAMPS_SEANCE: Champ[] = [
  { cle: "date", label: "Date", type: "date" },
  { cle: "type", label: "Type", type: "choix", options: Object.entries(NOMS_SEANCE), defaut: "plateau" },
  { cle: "debut", label: "Début", type: "heure" },
  { cle: "fin", label: "Fin", type: "heure" },
  { cle: "titre", label: "Activité", type: "texte" },
  { cle: "annulee", label: "Annulée ou manquée", type: "case" },
  { cle: "note", label: "Notes", type: "note" },
];
export const CHAMPS_EXAMEN: Champ[] = [
  { cle: "epreuve", label: "Épreuve", type: "choix", options: Object.entries(NOMS_EPREUVE), defaut: "code" },
  { cle: "date", label: "Date", type: "date" },
  { cle: "resultat", label: "Résultat", type: "choix", options: [["prevu", "À passer"], ["reussi", "Réussi"], ["rate", "Raté"]], defaut: "prevu" },
  { cle: "note", label: "Notes", type: "note" },
];

export function lireDonneesPermis(v: unknown): DonneesPermis | null {
  const d = objet(v);
  if (!Array.isArray(d.seances) || !Array.isArray(d.examens)) return null;
  return { seances: lireFiches<Seance>(CHAMPS_SEANCE, d.seances), examens: lireFiches<Examen>(CHAMPS_EXAMEN, d.examens) };
}
export const PERMIS_VIDE: DonneesPermis = { seances: [], examens: [] };

const minutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
/** Durée en heures, 0 si les horaires manquent ou se contredisent */
export const duree = (s: Seance) => (s.debut && s.fin ? Math.max(0, minutes(s.fin) - minutes(s.debut)) / 60 : 0);

/** « 13:30 » devient « 13 h 30 », « 08:00 » devient « 8 h » */
export const nomHeure = (h: string) => `${Number(h.slice(0, 2))} h${h.endsWith("00") ? "" : ` ${h.slice(3)}`}`;

/** Ordre du calendrier, séances sans date à la fin */
export const parDate = (a: Seance, b: Seance) => (a.date || "9").localeCompare(b.date || "9") || a.debut.localeCompare(b.debut);

/** Une séance compte comme faite dès le lendemain, sauf si elle est notée annulée */
export type Etat = "faite" | "prevue" | "annulee";
export const etatDe = (s: Seance, aujourdhui: string): Etat => (s.annulee ? "annulee" : s.date && s.date < aujourdhui ? "faite" : "prevue");

export function heures(seances: Seance[], aujourdhui: string, type?: TypeSeance): { faites: number; prevues: number } {
  const r = { faites: 0, prevues: 0 };
  for (const s of seances) {
    const etat = etatDe(s, aujourdhui);
    if (etat !== "annulee" && (!type || s.type === type)) r[etat === "faite" ? "faites" : "prevues"] += duree(s);
  }
  return r;
}

export const prochaineSeance = (seances: Seance[], aujourdhui: string) => [...seances].sort(parDate).find((s) => s.date && etatDe(s, aujourdhui) === "prevue") ?? null;

/** Ce qui empêche de compter une séance correctement */
export function probleme(s: Seance, seances: Seance[]): string | null {
  if (s.annulee) return null;
  if (!s.date) return "Date à choisir";
  if (!duree(s)) return "Horaires à vérifier";
  return seances.some((x) => x.id !== s.id && !x.annulee && x.date === s.date && duree(x) && x.debut < s.fin && s.debut < x.fin) ? "Deux séances en même temps" : null;
}
