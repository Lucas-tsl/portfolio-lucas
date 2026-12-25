// Suivi CAF (/admin/outils/caf) : versements, démarches, et écart avec l'estimation du simulateur logement.
import { lireChamps, lireFiches, objet, type Champ } from "./fiches";
import type { Paie } from "./contrat";
import { calculer, moisDuRang, rang, type DonneesLogement } from "./logement";

export type Versement = { id: string; mois: string; aide: number; prime: number; autre: number; note: string };
export type Demarche = { id: string; type: string; titre: string; date: string; fait: boolean; note: string };
export type Suivi = { declaration: string; solution: string };
export type DonneesCaf = { suivi: Suivi; versements: Versement[]; demarches: Demarche[] };

export const CHAMPS_VERSEMENT: Champ[] = [
  { cle: "mois", label: "Mois", type: "mois" },
  { cle: "aide", label: "Aide au logement", type: "nombre", unite: "€" },
  { cle: "prime", label: "Prime d'activité", type: "nombre", unite: "€" },
  { cle: "autre", label: "Autre versement", type: "nombre", unite: "€" },
  { cle: "note", label: "Notes", type: "note" },
];
export const CHAMPS_DEMARCHE: Champ[] = [
  { cle: "type", label: "Type", type: "choix", options: [["changement", "Changement de situation"], ["document", "Document demandé"], ["courrier", "Message ou courrier"], ["autre", "Autre"]], defaut: "changement" },
  { cle: "titre", label: "Quoi", type: "texte" },
  { cle: "date", label: "Pour le", type: "date" },
  { cle: "fait", label: "Fait", type: "case" },
  { cle: "note", label: "Notes", type: "note" },
];
const CHAMPS_SUIVI: Champ[] = [
  { cle: "declaration", label: "Une déclaration trimestrielle", type: "mois" },
  { cle: "solution", label: "Solution du simulateur", type: "texte" },
];

export function lireDonneesCaf(v: unknown): DonneesCaf | null {
  const d = objet(v);
  if (!Array.isArray(d.versements) || !Array.isArray(d.demarches)) return null;
  return { suivi: lireChamps<Suivi>(CHAMPS_SUIVI, d.suivi), versements: lireFiches<Versement>(CHAMPS_VERSEMENT, d.versements), demarches: lireFiches<Demarche>(CHAMPS_DEMARCHE, d.demarches) };
}
export const CAF_VIDE = lireDonneesCaf({ versements: [], demarches: [] })!;

/** Prochain mois de déclaration : tous les trois mois à partir d'un mois connu */
export function prochaineDeclaration(connue: string, mois: string): string | null {
  if (!connue) return null;
  const ecart = rang(mois) - rang(connue);
  return moisDuRang(rang(connue) + (ecart <= 0 ? 0 : Math.ceil(ecart / 3) * 3));
}

/** Net social des trois mois qui précèdent la déclaration ; null pour un mois sans fiche de paie */
export const aDeclarer = (declaration: string, fiches: Paie[]) =>
  [3, 2, 1].map((n) => {
    const mois = moisDuRang(rang(declaration) - n);
    return { mois, montant: fiches.find((f) => f.mois === mois)?.netSocial || null };
  });

/** Aides estimées pour le mois avec la situation de départ du simulateur. La prime est celle du foyer, comme sur le versement. */
export function estimation(logement: DonneesLogement | null, solution: string, mois: string): { aide: number; prime: number } | null {
  const e = logement?.depart;
  const l = e && (e.logements.find((x) => x.id === solution) ?? e.logements[0]);
  if (!e || !l || !mois) return null;
  const r = calculer(l, e, mois);
  return { aide: r.aide, prime: r.prime * (l.mode === "couple" ? 2 : 1) };
}
