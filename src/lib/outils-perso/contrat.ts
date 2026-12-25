// Contrat d'apprentissage et fiches de paie (/admin/outils/contrat et /admin/outils/paie).
// Montants publics, vérifiés le 25 décembre 2026. À compléter à chaque hausse du SMIC et chaque 1er janvier (taux).
import { euros } from "@/components/simulateur/euros";
import { lireChamps, lireFiches, objet, type Champ } from "./fiches";
import { moisDuRang, rang } from "./logement";

/** SMIC brut mensuel, 35 h (indy.fr, info.gouv.fr, vie-publique.fr) */
export const SMIC: readonly [string, number][] = [
  ["2024-11", 1801.8],
  ["2026-01", 1823.03],
  ["2026-06", 1867.02],
  ["2026-12", 1897.35],
];
const HEURES_MOIS = 151.67;
/** Part salariale au 1er janvier 2026 (cleiss.fr) : retraite de base 6,90 + 0,40, complémentaire 3,15 + 0,86 */
const COTISATIONS = 0.1131;
/** CSG 9,2 % et CRDS 0,5 % sur 98,25 % du brut */
const CSG_CRDS = 0.097 * 0.9825;
/** Contrats signés avant cette date : exonération jusqu'à 79 % du SMIC et pas de CSG ; ensuite 50 % */
const REFORME = "2025-03-01";
const TOLERANCE_NET = 20;

export const smicDuMois = (mois: string) => SMIC.findLast(([debut]) => debut <= mois)?.[1] ?? null;

export type Periode = { id: string; du: string; pourcentage: number };
export type Echeance = { id: string; titre: string; date: string; fait: boolean; note: string };
export type Contrat = { employeur: string; poste: string; signature: string; debut: string; fin: string; heures: number; abonnement: number; note: string };
export type DonneesContrat = { contrat: Contrat; periodes: Periode[]; echeances: Echeance[] };

export const CHAMPS_CONTRAT: Champ[] = [
  { cle: "employeur", label: "Employeur", type: "texte" },
  { cle: "poste", label: "Poste ou diplôme préparé", type: "texte" },
  { cle: "signature", label: "Signé le", type: "date" },
  { cle: "debut", label: "Début", type: "date" },
  { cle: "fin", label: "Fin", type: "date" },
  { cle: "heures", label: "Durée par semaine", type: "nombre", unite: "h", max: 60, defaut: 35 },
  { cle: "abonnement", label: "Abonnement de transport par mois", type: "nombre", unite: "€", max: 1000 },
  { cle: "note", label: "Notes", type: "note" },
];
export const CHAMPS_PERIODE: Champ[] = [
  { cle: "du", label: "À partir du", type: "date" },
  { cle: "pourcentage", label: "Part du SMIC", type: "nombre", unite: "%", max: 300, defaut: 100 },
];
export const CHAMPS_ECHEANCE: Champ[] = [
  { cle: "titre", label: "Quoi", type: "texte" },
  { cle: "date", label: "Pour le", type: "date" },
  { cle: "fait", label: "Fait", type: "case" },
  { cle: "note", label: "Notes", type: "note" },
];

export function lireDonneesContrat(v: unknown): DonneesContrat | null {
  const d = objet(v);
  if (!Array.isArray(d.periodes) || !Array.isArray(d.echeances)) return null;
  return { contrat: lireChamps<Contrat>(CHAMPS_CONTRAT, d.contrat), periodes: lireFiches<Periode>(CHAMPS_PERIODE, d.periodes), echeances: lireFiches<Echeance>(CHAMPS_ECHEANCE, d.echeances) };
}
export const CONTRAT_VIDE = lireDonneesContrat({ periodes: [], echeances: [] })!;

/** Part du SMIC à une date. Une période sans date vaut depuis le début du contrat. */
export const pourcentageLe = (periodes: Periode[], date: string) =>
  [...periodes].sort((a, b) => a.du.localeCompare(b.du)).findLast((p) => p.du <= date)?.pourcentage ?? null;

/** Brut minimum du mois. Si la part change en cours de mois, le plus petit des deux. */
export function brutMinimum({ contrat, periodes }: DonneesContrat, mois: string): number | null {
  const smic = smicDuMois(mois);
  const fin = pourcentageLe(periodes, `${mois}-31`);
  if (smic === null || fin === null) return null;
  const part = Math.min(pourcentageLe(periodes, `${mois}-01`) ?? fin, fin);
  return ((smic * part) / 100) * (Math.min(contrat.heures || 35, 35) / 35);
}

export type Paie = {
  id: string;
  mois: string;
  brut: number;
  heures: number;
  netSocial: number;
  remboursements: number;
  retenues: number;
  netAvantImpot: number;
  impot: number;
  netPaye: number;
  conges: number;
  note: string;
};
export const CHAMPS_PAIE: Champ[] = [
  { cle: "mois", label: "Mois", type: "mois" },
  { cle: "brut", label: "Salaire brut", type: "nombre", unite: "€" },
  { cle: "heures", label: "Heures payées", type: "nombre", unite: "h", max: 400, defaut: HEURES_MOIS },
  { cle: "remboursements", label: "Remboursement de transport", type: "nombre", unite: "€" },
  { cle: "retenues", label: "Retenues : mutuelle, tickets restaurant", type: "nombre", unite: "€" },
  { cle: "netSocial", label: "Montant net social", type: "nombre", unite: "€" },
  { cle: "netAvantImpot", label: "Net à payer avant impôt", type: "nombre", unite: "€" },
  { cle: "impot", label: "Impôt prélevé", type: "nombre", unite: "€" },
  { cle: "netPaye", label: "Net payé", type: "nombre", unite: "€" },
  { cle: "conges", label: "Solde de congés", type: "nombre", unite: "jours", max: 200 },
  { cle: "note", label: "Notes", type: "note" },
];
export type DonneesPaie = { fiches: Paie[] };
export const lireDonneesPaie = (v: unknown): DonneesPaie | null => {
  const { fiches } = objet(v);
  return Array.isArray(fiches) ? { fiches: lireFiches<Paie>(CHAMPS_PAIE, fiches) } : null;
};

/** Cotisations salariales estimées, ou null sans date de signature : la règle en dépend */
export function cotisationsEstimees(brut: number, mois: string, signature: string): number | null {
  const smic = smicDuMois(mois);
  if (smic === null || !signature) return null;
  return signature < REFORME ? Math.max(0, brut - smic * 0.79) * COTISATIONS : Math.max(0, brut - smic * 0.5) * (COTISATIONS + CSG_CRDS);
}

export type Controle = { etat: "bon" | "alerte" | "info"; texte: string };

/** Points à vérifier sur une fiche. Une alerte signale un écart à comprendre, pas forcément une erreur de l'employeur. */
export function controler(f: Paie, donnees: DonneesContrat): Controle[] {
  if (!f.mois) return [{ etat: "info", texte: "Choisir le mois pour lancer les vérifications." }];
  const r: Controle[] = [];
  const { contrat } = donnees;
  const minimum = brutMinimum(donnees, f.mois);
  const entamees = [contrat.debut, contrat.fin].some((d) => d.slice(0, 7) === f.mois);
  if (minimum === null) r.push({ etat: "info", texte: "Brut minimum inconnu : ajouter la part du SMIC dans l'outil Contrat (mois couverts : à partir de novembre 2024)." });
  else if (f.brut > 0) {
    const heures = Math.min((contrat.heures || 35) / 35, 1) * HEURES_MOIS;
    const attendu = minimum * Math.min(1, (f.heures || heures) / heures);
    if (f.brut < attendu - 1) r.push({ etat: "alerte", texte: `Brut inférieur au minimum attendu pour les heures payées : ${euros(attendu)}, soit ${euros(attendu - f.brut)} de plus.` });
    else r.push({ etat: "bon", texte: `Brut au moins égal au minimum attendu (${euros(attendu)}).` });
    if (f.heures > 0 && f.heures < heures - 0.5 && !entamees) r.push({ etat: "alerte", texte: `${String(f.heures).replace(".", ",")} h payées au lieu de ${heures.toFixed(2).replace(".", ",")} h : vérifier qu'il y a bien eu une absence.` });
  }
  if (f.brut > 0 && f.netAvantImpot > 0) {
    const cotisations = cotisationsEstimees(f.brut, f.mois, contrat.signature);
    if (cotisations === null) r.push({ etat: "info", texte: "Net non vérifié : ajouter la date de signature dans l'outil Contrat, la règle des cotisations en dépend." });
    else {
      const attendu = f.brut - cotisations + f.remboursements - f.retenues;
      const ecart = f.netAvantImpot - attendu;
      r.push(Math.abs(ecart) <= TOLERANCE_NET
        ? { etat: "bon", texte: `Net avant impôt proche de l'estimation (${euros(attendu)}).` }
        : { etat: "alerte", texte: `Net avant impôt ${ecart > 0 ? "supérieur" : "inférieur"} de ${euros(Math.abs(ecart))} à l'estimation (${euros(attendu)}). Regarder les cotisations et les retenues.` });
    }
  }
  if (f.netPaye > 0 && f.netAvantImpot > 0 && Math.abs(f.netAvantImpot - f.impot - f.netPaye) > 1)
    r.push({ etat: "alerte", texte: `Net avant impôt moins impôt donne ${euros(f.netAvantImpot - f.impot)}, pas ${euros(f.netPaye)}.` });
  if (f.impot > 0) r.push({ etat: "alerte", texte: "Impôt prélevé : le salaire d'apprenti n'est imposable qu'au-delà d'un SMIC annuel. Vérifier le cumul et le taux." });
  if (contrat.abonnement > 0 && f.brut > 0 && f.remboursements < contrat.abonnement / 2 - 0.5)
    r.push({ etat: "alerte", texte: `Transport remboursé ${euros(f.remboursements)} : l'employeur doit au moins la moitié de l'abonnement, soit ${euros(contrat.abonnement / 2)}.` });
  return r;
}

/** Mois sans fiche entre la première et la dernière saisie, et mois saisis deux fois */
export function moisIrreguliers(fiches: Paie[]): { manquants: string[]; doubles: string[] } {
  const mois = fiches.map((f) => f.mois).filter(Boolean).sort();
  if (!mois.length) return { manquants: [], doubles: [] };
  const [premier, dernier] = [rang(mois[0]), rang(mois.at(-1)!)];
  return {
    manquants: Array.from({ length: Math.min(120, dernier - premier + 1) }, (_, i) => moisDuRang(premier + i)).filter((m) => !mois.includes(m)),
    doubles: [...new Set(mois.filter((m, i) => mois.indexOf(m) !== i))],
  };
}
