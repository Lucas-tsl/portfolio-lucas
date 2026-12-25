// Candidatures (/admin/outils/candidatures) et recherche au Japon (/admin/outils/japon) : la même liste, filtrée par pays.
import { lireFiches, objet, plusJours, type Champ } from "./fiches";

export const STATUTS = [
  ["reperee", "Repérée"],
  ["envoyee", "Envoyée"],
  ["entretien", "Entretien"],
  ["offre", "Offre reçue"],
  ["refus", "Refus"],
  ["abandon", "Abandonnée"],
] as const;
export type Statut = (typeof STATUTS)[number][0];
export const EN_COURS: Statut[] = ["reperee", "envoyee", "entretien", "offre"];
/** Sans prochaine action notée, une candidature envoyée se relance après ce délai */
export const RELANCE_JOURS = 10;

export type Candidature = {
  id: string;
  entreprise: string;
  poste: string;
  statut: Statut;
  pays: string;
  lieu: string;
  lien: string;
  source: string;
  salaire: string;
  envoi: string;
  suite: string;
  action: string;
  contact: string;
  japonais: string;
  visa: string;
  note: string;
};
const CHAMPS_JAPON: Champ[] = [
  { cle: "japonais", label: "Niveau de japonais demandé", type: "choix", options: [["", "Non précisé"], ["aucun", "Aucun"], ["n5", "N5 ou N4, débutant"], ["n3", "N3, conversation"], ["n2", "N2, professionnel"], ["n1", "N1 ou natif"]] },
  { cle: "visa", label: "Visa pris en charge", type: "choix", options: [["", "Non précisé"], ["oui", "Oui"], ["non", "Non, déjà résident"]] },
];
export const CHAMPS_CANDIDATURE: Champ[] = [
  { cle: "entreprise", label: "Entreprise", type: "texte" },
  { cle: "poste", label: "Poste", type: "texte" },
  { cle: "statut", label: "Statut", type: "choix", options: STATUTS, defaut: "reperee" },
  { cle: "pays", label: "Pays", type: "choix", options: [["france", "France"], ["japon", "Japon"], ["autre", "Autre"]], defaut: "france" },
  { cle: "lieu", label: "Ville ou à distance", type: "texte" },
  { cle: "lien", label: "Lien de l'offre", type: "lien" },
  { cle: "source", label: "Trouvée sur", type: "texte" },
  { cle: "salaire", label: "Salaire annoncé", type: "texte" },
  { cle: "envoi", label: "Envoyée le", type: "date" },
  { cle: "suite", label: "Prochaine action le", type: "date" },
  { cle: "action", label: "Prochaine action", type: "texte" },
  { cle: "contact", label: "Contact", type: "texte" },
  ...CHAMPS_JAPON,
  { cle: "note", label: "Notes", type: "note" },
];
export const champsPour = (c: Pick<Candidature, "pays">) => (c.pays === "japon" ? CHAMPS_CANDIDATURE : CHAMPS_CANDIDATURE.filter((x) => !CHAMPS_JAPON.includes(x)));

export type DonneesCandidatures = { liste: Candidature[] };
export const lireDonneesCandidatures = (v: unknown): DonneesCandidatures | null => {
  const { liste } = objet(v);
  return Array.isArray(liste) ? { liste: lireFiches<Candidature>(CHAMPS_CANDIDATURE, liste) } : null;
};

/** Ce qu'il y a à faire et quand, ou null */
export function suiteDe(c: Candidature): { date: string; titre: string } | null {
  if (!EN_COURS.includes(c.statut)) return null;
  const qui = c.entreprise || c.poste || "Candidature";
  if (c.suite) return { date: c.suite, titre: `${qui} : ${c.action || "prochaine action"}` };
  return c.statut === "envoyee" && c.envoi ? { date: plusJours(c.envoi, RELANCE_JOURS), titre: `${qui} : relancer` } : null;
}
