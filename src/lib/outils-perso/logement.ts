// Simulateur logement privé (/admin/outils/logement) : les calculs du simulateur public, étalés mois par mois.
// Le dépôt est public : aucun chiffre réel ici, l'exemple est fictif. Les vraies données sont dans D1 (stockage.ts).
import { EXEMPLE as EXEMPLE_PUBLIC, montant, simuler, type Logement, type Mode, type Zone } from "@/lib/simulateur-logement";

export type Depense = { nom: string; montant: number };
/** Factures d'un logement, par mois et pour tout le logement */
export const POSTES = [
  ["electricite", "Électricité et gaz"],
  ["internet", "Box internet"],
  ["eau", "Eau"],
  ["ordures", "Ordures ménagères"],
  ["autres", "Assurance et autres factures"],
] as const;
export type Poste = (typeof POSTES)[number][0];
/** `enPlus` : ce que la personne dépense en plus dans cette solution, par exemple des courses pour une seule personne */
export type LogementPerso = Omit<Logement, "factures"> & Record<Poste, number> & { couleur: number; mobili: number; depot: number; enPlus: number };
export type EtatPerso = {
  zone: Zone;
  apprenti: boolean;
  salaire: number;
  salaireConjoint: number;
  /** Premier mois de salaire du conjoint, « AAAA-MM » ; vide : depuis plus d'un an */
  debutConjoint: string;
  compterPrime: boolean;
  /** La CAF retient le forfait étudiant si la personne vit seule ou en colocation */
  forfaitEtudiant: boolean;
  /** Premier et dernier mois comparés, « AAAA-MM » */
  debut: string;
  fin: string;
  depenses: Depense[];
  logements: LogementPerso[];
};
export type Version = { id: string; nom: string; date: string; etat: EtatPerso };
/** `depart` : situation de référence, gardée telle quelle pendant les essais */
export type DonneesLogement = { actuel: EtatPerso; depart: EtatPerso; versions: Version[] };

export const SOLUTIONS_MAX = 6;
export const DEPENSES_MAX = 12;
export const VERSIONS_MAX = 20;
export const MOIS_MAX = 24;
export const FORFAIT_ETUDIANT = 8600;

/** Rang d'un mois « AAAA-MM », pour compter et comparer */
export const rang = (mois: string) => Number(mois.slice(0, 4)) * 12 + Number(mois.slice(5, 7)) - 1;
export const moisDuRang = (r: number) => `${Math.floor(r / 12)}-${String((r % 12) + 1).padStart(2, "0")}`;

/** Mois comparés, du début à la fin compris */
export function periode({ debut, fin }: Pick<EtatPerso, "debut" | "fin">): string[] {
  const n = Math.max(1, Math.min(MOIS_MAX, rang(fin) - rang(debut) + 1));
  return Array.from({ length: n }, (_, i) => moisDuRang(rang(debut) + i));
}

/** Mois travaillés par le conjoint dans les ressources : la CAF les revoit chaque trimestre, sur 12 mois qui s'arrêtent deux mois avant */
export function moisConjoint(debutConjoint: string, mois: string): number {
  if (!debutConjoint) return 12;
  const trimestre = Math.floor(rang(mois) / 3) * 3;
  return Math.max(0, Math.min(12, trimestre - 1 - rang(debutConjoint)));
}

export const totalFactures = (l: LogementPerso) => POSTES.reduce((t, [cle]) => t + l[cle], 0);
export const totalDepenses = (e: EtatPerso) => e.depenses.reduce((t, d) => t + d.montant, 0);

export type ResultatPerso = { brut: number; aide: number; prime: number; logement: number; depenses: number; reste: number; resteSansAide: number };

export function calculer(l: LogementPerso, e: EtatPerso, mois: string): ResultatPerso {
  const depenses = totalDepenses(e) + l.enPlus;
  const factures = totalFactures(l);
  const r = simuler({ ...l, factures }, {
    zone: e.zone,
    apprenti: e.apprenti,
    salaire: e.salaire,
    salaireConjoint: e.salaireConjoint,
    moisConjoint: moisConjoint(e.debutConjoint, mois),
    depenses,
    plancherRessources: e.forfaitEtudiant ? FORFAIT_ETUDIANT : 0,
  });
  const prime = e.compterPrime ? r.prime : 0;
  const logement = Math.max(0, r.logement - l.mobili);
  return { brut: l.loyer + l.charges + factures, aide: r.aide, prime, logement, depenses, reste: e.salaire + prime - logement - depenses, resteSansAide: r.resteSansAide };
}

/** Coût net du logement sur la période, frais d'entrée et dépenses propres à la solution compris */
export const coutTotal = (l: LogementPerso, e: EtatPerso) =>
  periode(e).reduce((t, m) => {
    const r = calculer(l, e, m);
    return t + r.logement + l.enPlus - r.prime;
  }, l.frais);

const EXEMPLE_ETAT: EtatPerso = {
  zone: 2,
  apprenti: true,
  salaire: EXEMPLE_PUBLIC.situation.salaire,
  salaireConjoint: EXEMPLE_PUBLIC.situation.salaireConjoint,
  debutConjoint: "",
  compterPrime: true,
  forfaitEtudiant: false,
  debut: "2027-01",
  fin: "2027-12",
  depenses: [{ nom: "Courses", montant: 250 }, { nom: "Transport", montant: 50 }, { nom: "Loisirs", montant: 150 }],
  logements: EXEMPLE_PUBLIC.logements.map(({ factures, ...l }, i) => ({ ...l, electricite: factures - 20, internet: 20, eau: 0, ordures: 0, autres: 0, couleur: i, mobili: 0, depot: 0, enPlus: 0 })),
};
/** Affiché tant que rien n'est enregistré */
export const EXEMPLE_LOGEMENT: DonneesLogement = { actuel: EXEMPLE_ETAT, depart: EXEMPLE_ETAT, versions: [] };

type Objet = Record<string, unknown>;
const objet = (v: unknown): Objet => (v && typeof v === "object" && !Array.isArray(v) ? (v as Objet) : {});
const liste = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : []);
const texte = (v: unknown, defaut: string, max = 40) => (typeof v === "string" ? v.slice(0, max) : defaut);
const vrai = (v: unknown, defaut: boolean) => (typeof v === "boolean" ? v : defaut);
const mois = (v: unknown, defaut: string) => (typeof v === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(v) ? v : defaut);
const MODES: Mode[] = ["seul", "couple", "coloc"];

function lireEtat(v: unknown): EtatPerso | null {
  const d = objet(v);
  const logements = liste(d.logements, SOLUTIONS_MAX).map(objet);
  if (logements.length === 0) return null;
  const e = EXEMPLE_ETAT;
  const debut = mois(d.debut, e.debut);
  const fin = mois(d.fin, moisDuRang(rang(debut) + 11));
  return {
    zone: d.zone === 1 || d.zone === 3 ? d.zone : 2,
    apprenti: vrai(d.apprenti, e.apprenti),
    salaire: montant(d.salaire, 0),
    salaireConjoint: montant(d.salaireConjoint, 0),
    debutConjoint: mois(d.debutConjoint, ""),
    compterPrime: vrai(d.compterPrime, true),
    forfaitEtudiant: vrai(d.forfaitEtudiant, false),
    debut,
    fin: moisDuRang(Math.max(rang(debut), Math.min(rang(debut) + MOIS_MAX - 1, rang(fin)))),
    depenses: liste(d.depenses, DEPENSES_MAX).map(objet).map((x) => ({ nom: texte(x.nom, "Dépense"), montant: montant(x.montant, 0) })),
    logements: logements.map((x, i) => ({
      // L'identifiant relie une solution à celle de départ : gardé s'il est simple et unique
      id: typeof x.id === "string" && /^[a-z0-9-]{1,40}$/.test(x.id) && !logements.slice(0, i).some((y) => y.id === x.id) ? x.id : `l-${i}`,
      nom: texte(x.nom, `Solution ${i + 1}`),
      mode: MODES.find((m) => m === x.mode) ?? "seul",
      couleur: Math.floor(montant(x.couleur, i, SOLUTIONS_MAX - 1)),
      loyer: montant(x.loyer, 0),
      charges: montant(x.charges, 0),
      electricite: montant(x.electricite, 0),
      internet: montant(x.internet, 0),
      eau: montant(x.eau, 0),
      ordures: montant(x.ordures, 0),
      // Données d'avant le détail des factures : un seul montant
      autres: montant(x.autres, montant(x.factures, 0)),
      part: montant(x.part, 100, 100),
      mobili: montant(x.mobili, 0),
      frais: montant(x.frais, 0),
      depot: montant(x.depot, 0),
      enPlus: montant(x.enPlus, 0),
    })),
  };
}

/** Contrôle ce qui arrive du navigateur, d'un fichier importé ou de la base. Null si ce ne sont pas des données de cet outil. */
export function lireDonneesLogement(v: unknown): DonneesLogement | null {
  const d = objet(v);
  const actuel = lireEtat(d.actuel);
  if (!actuel) return null;
  return {
    actuel,
    depart: lireEtat(d.depart) ?? actuel,
    versions: liste(d.versions, VERSIONS_MAX).map(objet).flatMap((x, i) => {
      const etat = lireEtat(x.etat);
      return etat ? [{ id: `v-${i}`, nom: texte(x.nom, `Version ${i + 1}`, 60), date: texte(x.date, "", 30), etat }] : [];
    }),
  };
}
