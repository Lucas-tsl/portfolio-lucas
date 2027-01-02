// Épargne (/admin/outils/epargne) : matelas de sécurité, projets, puis investissement, et où placer chaque part.
// Règles vérifiées le 2 janvier 2027 (sources affichées dans epargne-reperes.ts). Aucun chiffre réel ici, le dépôt est public.
import type { DonneesContrat } from "./contrat";
import { jours, lireChamps, lireFiches, objet, type Champ } from "./fiches";
import { calculer, moisDuRang, rang, type DonneesLogement } from "./logement";

/** Supports : `livret` = capital garanti et retrait libre, `sur` = capital garanti */
export const SUPPORTS = {
  livretA: { nom: "Livret A", sur: true, livret: true, plafond: 22950 },
  livretJeune: { nom: "Livret Jeune", sur: true, livret: true, plafond: 1600 },
  lep: { nom: "LEP", sur: true, livret: true, plafond: 10000 },
  ldds: { nom: "LDDS", sur: true, livret: true, plafond: 12000 },
  pel: { nom: "PEL ou CEL", sur: true, livret: false, plafond: 61200 },
  fondsEuros: { nom: "Assurance vie, fonds en euros", sur: true, livret: false, plafond: Infinity },
  courant: { nom: "Compte courant", sur: true, livret: false, plafond: Infinity },
  pea: { nom: "PEA", sur: false, livret: false, plafond: 150000 },
  actions: { nom: "Autres fonds ou actions", sur: false, livret: false, plafond: Infinity },
  crypto: { nom: "Cryptomonnaies", sur: false, livret: false, plafond: Infinity },
} as const;
export type Support = keyof typeof SUPPORTS;
type Livret = "livretA" | "livretJeune" | "lep" | "ldds";

/** Plafonds 2026 du revenu fiscal de référence pour le LEP, en métropole. Ceux de 2027 ne sont pas encore officiels. */
export const PLAFOND_LEP = { propre: 23028, commun: 35326 };
/** Part du surplus mensuel investie en actions, une fois le matelas plein et les projets servis */
export const PARTS = { aucune: 0, prudente: 0.1, equilibree: 0.25, dynamique: 0.5 };
/** Un contrat qui se termine dans ce délai compte comme un revenu incertain */
const INCERTAIN_JOURS = 365;

export type Reglages = {
  suivre: boolean;
  salaire: number;
  depenses: number;
  reste: number;
  marge: number;
  fin: string;
  matelas: "auto" | "3" | "4" | "6" | "9" | "12";
  part: keyof typeof PARTS;
  foyer: "" | "parents" | "propre" | "commun";
  rfr: number;
  naissance: number;
  tauxA: number;
  tauxLep: number;
  tauxJeune: number;
  tauxDate: string;
};
export type Compte = { id: string; support: Support; solde: number; note: string };
export type Projet = { id: string; nom: string; montant: number; date: string; fait: boolean; note: string };
export type DonneesEpargne = { reglages: Reglages; comptes: Compte[]; projets: Projet[] };

export const CHAMPS_BUDGET: Champ[] = [
  { cle: "suivre", label: "Reprendre le simulateur logement", type: "case", defaut: true },
  { cle: "fin", label: "Fin du contrat de travail (vide : CDI, ou outil Contrat)", type: "date" },
  { cle: "salaire", label: "Salaire net par mois", type: "nombre", unite: "€" },
  { cle: "depenses", label: "Dépenses par mois, sans les aides", type: "nombre", unite: "€" },
  { cle: "reste", label: "Ce qu'il reste par mois", type: "nombre", unite: "€" },
  { cle: "marge", label: "À garder pour les imprévus du mois", type: "nombre", unite: "€", defaut: 100 },
];
export const CHAMPS_CHOIX: Champ[] = [
  { cle: "matelas", label: "Matelas de sécurité", type: "choix", options: [["auto", "Automatique"], ["3", "3 mois de dépenses"], ["4", "4 mois de dépenses"], ["6", "6 mois de dépenses"], ["9", "9 mois de dépenses"], ["12", "12 mois de dépenses"]], defaut: "auto" },
  { cle: "part", label: "Part du surplus à investir", type: "choix", options: [["aucune", "Rien, tout sur livret"], ["prudente", "Prudente : 10 %"], ["equilibree", "Équilibrée : 25 %"], ["dynamique", "Dynamique : 50 %"]], defaut: "equilibree" },
  { cle: "foyer", label: "Déclaration d'impôts", type: "choix", options: [["", "À préciser"], ["propre", "Seul, à mon nom"], ["parents", "Rattaché à mes parents"], ["commun", "Commune, marié ou pacsé"]], defaut: "" },
  { cle: "rfr", label: "Revenu fiscal de référence", type: "nombre", unite: "€" },
  { cle: "naissance", label: "Naissance, 0 si inconnue", type: "nombre", unite: "année", max: 2100 },
];
export const CHAMPS_TAUX: Champ[] = [
  { cle: "tauxA", label: "Livret A et LDDS", type: "nombre", unite: "%", max: 20, defaut: 1.7 },
  { cle: "tauxLep", label: "LEP", type: "nombre", unite: "%", max: 20, defaut: 2.5 },
  { cle: "tauxJeune", label: "Livret Jeune, 0 si inconnu", type: "nombre", unite: "%", max: 20 },
  { cle: "tauxDate", label: "Taux vérifiés le", type: "date" },
];
const CHAMPS_REGLAGES = [...CHAMPS_BUDGET, ...CHAMPS_CHOIX, ...CHAMPS_TAUX];
export const CHAMPS_COMPTE: Champ[] = [
  { cle: "support", label: "Support", type: "choix", options: Object.entries(SUPPORTS).map(([cle, s]) => [cle, s.nom] as const), defaut: "livretA" },
  { cle: "solde", label: "Solde", type: "nombre", unite: "€", max: 10_000_000 },
  { cle: "note", label: "Notes", type: "note" },
];
export const CHAMPS_PROJET: Champ[] = [
  { cle: "nom", label: "Projet", type: "texte" },
  { cle: "montant", label: "Montant à réunir", type: "nombre", unite: "€", max: 1_000_000 },
  { cle: "date", label: "Pour le", type: "date" },
  { cle: "fait", label: "Payé ou abandonné", type: "case" },
  { cle: "note", label: "Notes", type: "note" },
];

export function lireDonneesEpargne(v: unknown): DonneesEpargne | null {
  const d = objet(v);
  if (!Array.isArray(d.comptes) || !Array.isArray(d.projets)) return null;
  return { reglages: lireChamps<Reglages>(CHAMPS_REGLAGES, d.reglages), comptes: lireFiches<Compte>(CHAMPS_COMPTE, d.comptes), projets: lireFiches<Projet>(CHAMPS_PROJET, d.projets) };
}
export const EPARGNE_VIDE = lireDonneesEpargne({ comptes: [], projets: [] })!;

/** Le Livret Jeune ferme le 31 décembre de l'année des 25 ans */
export const finLivretJeune = (annee: number) => (annee >= 1980 && Number.isInteger(annee) ? `${annee + 25}-12-31` : "");

/** Les taux des livrets peuvent changer chaque 1er février et 1er août : premier changement après la dernière vérification */
export function prochainsTaux(verifies: string): string {
  if (!verifies) return "";
  const an = Number(verifies.slice(0, 4));
  return [`${an}-02-01`, `${an}-08-01`, `${an + 1}-02-01`].find((d) => d > verifies)!;
}

export type Budget = { salaire: number; depenses: number; reste: number; suivi: boolean };
/** Budget d'un mois : celui du simulateur logement s'il est suivi et enregistré, sinon les montants saisis */
export function budgetDu(mois: string, r: Reglages, logement?: DonneesLogement, solution = ""): Budget {
  const l = r.suivre && logement ? (logement.actuel.logements.find((x) => x.id === solution) ?? logement.actuel.logements[0]) : undefined;
  if (!l || !logement) return { salaire: r.salaire, depenses: r.depenses, reste: r.reste, suivi: false };
  const { reste, resteSansAide } = calculer(l, logement.actuel, mois);
  const { salaire } = logement.actuel;
  return { salaire, depenses: salaire - resteSansAide, reste, suivi: true };
}

export const totalDe = (comptes: Compte[], garde: (s: Support) => boolean = () => true) => comptes.reduce((t, c) => t + (garde(c.support) ? c.solde : 0), 0);
/** Part du total à capital garanti, en % ; null sans épargne */
export function partSure(comptes: Compte[]): number | null {
  const total = totalDe(comptes);
  return total ? Math.round((totalDe(comptes, (s) => SUPPORTS[s].sur) / total) * 100) : null;
}

export type Lep = "oui" | "non" | "verifier";
export const droitAuLep = ({ foyer, rfr }: Pick<Reglages, "foyer" | "rfr">): Lep =>
  foyer === "parents" ? "non" : foyer === "" ? "verifier" : rfr <= PLAFOND_LEP[foyer] ? "oui" : "non";

/** Meilleure répartition de l'argent des livrets : le taux le plus haut d'abord, dans la limite des plafonds */
export function placer(comptes: Compte[], r: Reglages, avecLep: boolean) {
  const actuel = (s: Livret) => totalDe(comptes, (x) => x === s);
  const total = totalDe(comptes, (s) => SUPPORTS[s].livret);
  const jeune = actuel("livretJeune");
  // Taux inconnu : on ne touche pas au Livret Jeune, il ne peut pas rapporter moins que le Livret A
  const fige = jeune > 0 && !r.tauxJeune;
  const taux: Record<Livret, number> = { livretA: r.tauxA, ldds: r.tauxA, lep: r.tauxLep, livretJeune: Math.max(r.tauxA, r.tauxJeune) };
  // À taux égal, l'argent reste où il est
  const ordre = (["livretJeune", "lep", "livretA", "ldds"] as const)
    .filter((s) => (s === "lep" ? avecLep || actuel("lep") > 0 : s === "livretJeune" ? jeune > 0 && !fige : true))
    .sort((a, b) => taux[b] - taux[a] || actuel(b) - actuel(a));
  let reste = total - (fige ? jeune : 0);
  const cible: Record<Livret, number> = { livretA: 0, ldds: 0, lep: 0, livretJeune: fige ? jeune : 0 };
  for (const s of ordre) {
    // Les intérêts peuvent faire dépasser le plafond : ce qui y est déjà peut rester
    cible[s] = Math.min(reste, Math.max(SUPPORTS[s].plafond, actuel(s)));
    reste -= cible[s];
  }
  const interets = (montant: (s: Livret) => number) => (Object.keys(taux) as Livret[]).reduce((t, s) => t + (montant(s) * taux[s]) / 100, 0);
  return { cible, actuel: { livretA: actuel("livretA"), ldds: actuel("ldds"), lep: actuel("lep"), livretJeune: jeune }, gain: interets((s) => cible[s]) - interets(actuel), horsPlafond: reste };
}

export type Etape = { id: string; nom: string; montant: number; cible: number; date: string };
export type Plan = {
  budget: Budget;
  fin: string;
  incertain: boolean;
  moisMatelas: number;
  /** Épargne disponible : livrets et fonds en euros, hors compte courant et PEL */
  disponible: number;
  matelas: { cible: number; rempli: number; manque: number };
  projets: (Etape & { parMois: number })[];
  libre: number;
  mensuel: { disponible: number; matelas: number; projets: number; reserve: number; investi: number; manque: number };
};

/** Ordre suivi partout : matelas de sécurité, projets datés, puis investissement avec le seul surplus */
export function planifier(d: DonneesEpargne, aujourdhui: string, autres: { logement?: DonneesLogement; contrat?: DonneesContrat; solution?: string } = {}): Plan {
  const { reglages: r, comptes } = d;
  const mois = aujourdhui.slice(0, 7);
  const budget = budgetDu(mois, r, autres.logement, autres.solution);
  const fin = r.fin || autres.contrat?.contrat.fin || "";
  const incertain = Boolean(fin) && jours(aujourdhui, fin) <= INCERTAIN_JOURS;
  const moisMatelas = r.matelas === "auto" ? (incertain ? 6 : 3) : Number(r.matelas);

  const disponible = totalDe(comptes, (s) => SUPPORTS[s].livret || s === "fondsEuros");
  const cible = Math.round(Math.max(0, budget.depenses) * moisMatelas);
  const rempli = Math.min(disponible, cible);
  let libre = disponible - rempli;
  const projets = d.projets
    .filter((p) => !p.fait)
    .sort((a, b) => (a.date || "9").localeCompare(b.date || "9"))
    .map((p) => {
      const montant = Math.min(libre, p.montant);
      libre -= montant;
      // Sans date, on compte un an
      const restants = p.date ? Math.max(1, rang(p.date.slice(0, 7)) - rang(mois)) : 12;
      return { id: p.id, nom: p.nom || "Projet sans nom", montant, cible: p.montant, date: p.date, parMois: (p.montant - montant) / restants };
    });

  const dispo = Math.max(0, budget.reste - r.marge);
  const versMatelas = Math.min(dispo, cible - rempli);
  const besoin = projets.reduce((t, p) => t + p.parMois, 0);
  const versProjets = Math.min(dispo - versMatelas, besoin);
  const surplus = dispo - versMatelas - versProjets;
  // Rien en actions tant que le matelas n'est pas plein ou qu'un projet manque d'argent
  const investi = rempli < cible || versProjets < besoin ? 0 : Math.floor((surplus * PARTS[r.part]) / 10) * 10;
  return {
    budget, fin, incertain, moisMatelas, disponible,
    matelas: { cible, rempli, manque: cible - rempli },
    projets, libre,
    mensuel: { disponible: dispo, matelas: versMatelas, projets: versProjets, reserve: surplus - investi, investi, manque: besoin - versProjets },
  };
}

/** Total mis de côté et investi, mois par mois, de maintenant à la fin du contrat (12 mois au plus), sans intérêts */
export function avancee(d: DonneesEpargne, aujourdhui: string, autres: Parameters<typeof planifier>[2] = {}) {
  const debut = rang(aujourdhui.slice(0, 7));
  const { fin } = planifier(d, aujourdhui, autres);
  const n = Math.max(1, Math.min(12, fin && fin > aujourdhui ? rang(fin.slice(0, 7)) - debut : 12));
  let etat = d;
  let investi = 0;
  return Array.from({ length: n }, (_, i) => {
    const mois = moisDuRang(debut + i);
    const { mensuel } = planifier(etat, `${mois}-01`, autres);
    const versLivrets = mensuel.disponible - mensuel.investi;
    investi += mensuel.investi;
    etat = { ...etat, comptes: [...etat.comptes, { id: `plan-${i}`, support: "livretA", solde: versLivrets, note: "" }] };
    return { mois, versLivrets, versInvesti: mensuel.investi, livrets: totalDe(etat.comptes, (s) => SUPPORTS[s].livret || s === "fondsEuros"), investi };
  });
}
