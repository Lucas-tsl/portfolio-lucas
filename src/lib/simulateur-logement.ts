// Simulateur logement (/outils/simulateur-logement) : estimation de l'APL, de la prime d'activité et du reste à vivre.
// Calcul pur, exécuté dans le navigateur : aucune donnée saisie n'est envoyée.
// Barèmes : à revoir chaque 1er avril (prime d'activité), chaque 1er octobre (aides au logement) et à chaque hausse du SMIC.

export const BAREMES_MAJ = "2026-12-25";

export type Zone = 1 | 2 | 3;
export type Mode = "seul" | "couple" | "coloc";

export type Situation = {
  zone: Zone;
  apprenti: boolean;
  salaire: number;
  salaireConjoint: number;
  moisConjoint: number; // mois travaillés par le conjoint sur les 12 derniers
  depenses: number;
  plancherRessources?: number; // ressources minimales retenues par la CAF pour une personne seule (forfait étudiant)
};

export type Logement = {
  id: string;
  nom: string;
  mode: Mode;
  loyer: number; // hors charges ; en colocation, la part de la personne
  charges: number;
  factures: number;
  part: number; // % du logement payé par la personne
  frais: number; // agence et déménagement, non remboursés
};

export type Resultat = { aide: number; prime: number; logement: number; reste: number; resteSansAide: number };

// Arrêté du 27 septembre 2019, valeurs au 1er octobre 2026
const PLAFOND: Record<Zone, { seul: number; couple: number }> = {
  1: { seul: 336.97, couple: 406.4 },
  2: { seul: 293.68, couple: 359.47 },
  3: { seul: 275.25, couple: 333.67 },
};
const FORFAIT_CHARGES = { normal: 61.29, coloc: 30.64 };
const ABATTEMENT = { seul: 5235, couple: 7501 };
const TAUX_FAMILLE = { seul: 0.0283, couple: 0.0315 };
const DEGRESSIVITE: Record<Zone, [number, number]> = { 1: [3.4, 4], 2: [2.5, 3.1], 3: [2.5, 3.1] };

// Prime d'activité au 1er avril 2026 ; seuils exprimés avec le SMIC de décembre 2026
const PRIME_FORFAIT = 638.28;
const PRIME_SEUIL_APPRENTI = 1162.8;
const BONIFICATION = { debut: 738.09, fin: 1726.38, max: 240.63 };
/** Salaire d'apprenti non compté dans les ressources : un SMIC annuel brut */
const EXONERATION_APPRENTI = 21622;

const borner = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function plafonds(l: Pick<Logement, "mode">, zone: Zone) {
  const reference = l.mode === "couple" ? PLAFOND[zone].couple : PLAFOND[zone].seul;
  return { reference, plafond: l.mode === "coloc" ? reference * 0.75 : reference };
}

/** Loyer hors charges à partir duquel l'aide au logement baisse */
export function loyerDegressif(l: Pick<Logement, "mode">, zone: Zone) {
  return plafonds(l, zone).plafond * DEGRESSIVITE[zone][0];
}

export function aideLogement(l: Logement, s: Situation): number {
  const foyer = l.mode === "couple" ? "couple" : "seul";
  const { reference, plafond } = plafonds(l, s.zone);
  const loyer = Math.min(l.loyer, plafond);
  const depense = loyer + (l.mode === "coloc" ? FORFAIT_CHARGES.coloc : FORFAIT_CHARGES.normal);

  const annuel = s.salaire * 12;
  let ressources = (s.apprenti ? Math.max(0, annuel - EXONERATION_APPRENTI) : annuel) * 0.9;
  if (foyer === "couple") ressources += s.salaireConjoint * borner(s.moisConjoint, 0, 12) * 0.9;
  else ressources = Math.max(ressources, s.plancherRessources ?? 0);

  const ratio = loyer / reference;
  const taux = TAUX_FAMILLE[foyer] + 0.0045 * borner(ratio - 0.45, 0, 0.3) + 0.0068 * Math.max(0, ratio - 0.75);
  const participation = Math.max(40.01, 0.085 * depense) + Math.max(0, ressources - ABATTEMENT[foyer]) * taux;

  const [debut, fin] = DEGRESSIVITE[s.zone].map((c) => c * plafond);
  const coefficient = 1 - borner((l.loyer - debut) / (fin - debut), 0, 1);
  // Minoration de 5 €, CRDS de 0,5 %, puis arrondi à l'euro inférieur
  return Math.floor(Math.max(0, Math.max(0, depense - participation) * coefficient - 5) * 0.995);
}

const bonification = (salaire: number) =>
  borner((salaire - BONIFICATION.debut) / (BONIFICATION.fin - BONIFICATION.debut), 0, 1) * BONIFICATION.max;

/** Part de la prime d'activité qui revient à la personne (la moitié en couple) */
export function primeActivite(l: Logement, s: Situation, aide: number): number {
  if (s.salaire <= 0 || (s.apprenti && s.salaire <= PRIME_SEUIL_APPRENTI)) return 0;
  const couple = l.mode === "couple";
  const forfait = couple ? PRIME_FORFAIT * 1.5 : PRIME_FORFAIT;
  const salaires = s.salaire + (couple ? s.salaireConjoint : 0);
  const forfaitLogement = Math.min(aide, forfait * (couple ? 0.16 : 0.12));
  const prime =
    forfait + 0.5985 * salaires + bonification(s.salaire) + (couple ? bonification(s.salaireConjoint) : 0) - salaires - forfaitLogement;
  if (prime < 15) return 0;
  return couple ? prime / 2 : prime;
}

export function simuler(l: Logement, s: Situation): Resultat {
  const aide = aideLogement(l, s);
  const prime = primeActivite(l, s, aide);
  const brut = l.loyer + l.charges + l.factures;
  const part = l.part / 100;
  const logement = Math.max(0, brut - aide) * part;
  return {
    aide,
    prime,
    logement,
    reste: s.salaire + prime - logement - s.depenses,
    resteSansAide: s.salaire - brut * part - s.depenses,
  };
}

/** Lit un nombre saisi à la française (« 1 250,50 ») ; null si ce n'est pas un montant valable */
export function lireNombre(texte: string, max = 100000): number | null {
  const net = texte.replace(/[\s\u202f€%]/g, "").replace(",", ".");
  const n = Number(net);
  return net !== "" && Number.isFinite(n) && n >= 0 && n <= max ? n : null;
}

export const LOGEMENTS_MAX = 4;

export type Etat = { situation: Situation; logements: Logement[] };

/** Exemple fictif affiché à l'ouverture */
export const EXEMPLE: Etat = {
  situation: { zone: 2, apprenti: true, salaire: 1300, salaireConjoint: 1450, moisConjoint: 12, depenses: 450 },
  logements: [
    { id: "actuel", nom: "Rester à deux", mode: "couple", loyer: 700, charges: 60, factures: 100, part: 50, frais: 0 },
    { id: "studio", nom: "Studio seul", mode: "seul", loyer: 520, charges: 40, factures: 90, part: 100, frais: 300 },
    { id: "coloc", nom: "Colocation", mode: "coloc", loyer: 450, charges: 40, factures: 20, part: 100, frais: 150 },
  ],
};

const MODES: Mode[] = ["seul", "couple", "coloc"];
export const montant = (v: unknown, defaut: number, max = 100000) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max ? v : defaut;

/** Reprend une sauvegarde du navigateur : tout champ absent ou invalide retrouve une valeur sûre */
export function lireSauvegarde(brut: string | null): Etat | null {
  if (!brut) return null;
  try {
    const d = JSON.parse(brut) as { situation?: Record<string, unknown>; logements?: unknown };
    if (!d || typeof d !== "object" || !Array.isArray(d.logements) || d.logements.length === 0) return null;
    const s = d.situation ?? {};
    const e = EXEMPLE.situation;
    return {
      situation: {
        zone: s.zone === 1 || s.zone === 3 ? s.zone : 2,
        apprenti: typeof s.apprenti === "boolean" ? s.apprenti : e.apprenti,
        salaire: montant(s.salaire, e.salaire),
        salaireConjoint: montant(s.salaireConjoint, e.salaireConjoint),
        moisConjoint: montant(s.moisConjoint, e.moisConjoint, 12),
        depenses: montant(s.depenses, e.depenses),
      },
      logements: d.logements.slice(0, LOGEMENTS_MAX).map((x: Record<string, unknown> | null, i: number) => ({
        id: `l${i}`,
        nom: typeof x?.nom === "string" ? x.nom.slice(0, 40) : `Logement ${i + 1}`,
        mode: MODES.find((m) => m === x?.mode) ?? "seul",
        loyer: montant(x?.loyer, 0),
        charges: montant(x?.charges, 0),
        factures: montant(x?.factures, 0),
        part: montant(x?.part, 100, 100),
        frais: montant(x?.frais, 0),
      })),
    };
  } catch {
    return null;
  }
}
