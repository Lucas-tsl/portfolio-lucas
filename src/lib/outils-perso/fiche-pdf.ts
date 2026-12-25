// Lecture d'une fiche de paie à partir du texte d'un PDF. Tout se passe dans le navigateur : ni le fichier ni son texte ne sont envoyés.
// Les libellés suivent le modèle officiel du bulletin de paie, avec les variantes courantes des logiciels.
import { CHAMPS_PAIE, type Paie } from "./contrat";
import { lireChamps } from "./fiches";

/** Morceau de texte placé sur la page (points PDF, y vers le haut) */
export type Morceau = { texte: string; x: number; y: number; largeur: number; hauteur: number };
type Cellule = { texte: string; x: number; fin: number };
type Ligne = Cellule[];

export type ClePaie = Exclude<keyof Paie, "id" | "note">;
export type FicheLue = {
  valeurs: Omit<Paie, "id">;
  /** Ce qui a été trouvé, avec le passage du PDF qui le montre */
  sources: Partial<Record<ClePaie, string>>;
  /** Valeurs trouvées mais dont la lecture est incertaine */
  douteux: ClePaie[];
  absence: boolean;
};

const MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
const simple = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();

/** Rassemble les morceaux d'une page en lignes, puis en cellules séparées par un vrai espace blanc */
export function enLignes(morceaux: Morceau[]): Ligne[] {
  const groupes: { y: number; hauteur: number; morceaux: Morceau[] }[] = [];
  for (const m of [...morceaux].filter((x) => x.texte.trim()).sort((a, b) => b.y - a.y)) {
    const g = groupes.at(-1);
    if (g && g.y - m.y <= Math.min(g.hauteur, m.hauteur || g.hauteur) * 0.5) g.morceaux.push(m);
    else groupes.push({ y: m.y, hauteur: m.hauteur || 8, morceaux: [m] });
  }
  return groupes.map(({ morceaux: ligne }) => {
    const cellules: Ligne = [];
    for (const m of ligne.sort((a, b) => a.x - b.x)) {
      const c = cellules.at(-1);
      const ecart = c ? m.x - c.fin : Infinity;
      const taille = m.hauteur || 8;
      if (c && ecart < taille * 0.6) {
        c.texte += (ecart > taille * 0.12 ? " " : "") + m.texte;
        c.fin = m.x + m.largeur;
      } else cellules.push({ texte: m.texte, x: m.x, fin: m.x + m.largeur });
    }
    return cellules;
  });
}

// Deux décimales au moins : un code, une date ou un numéro de Sécu n'est pas pris pour un montant
const MONTANT = /(?<![\d.,/])(?:\d{1,3}(?:[\s.]\d{3})+|\d+)[.,]\d{2,4}(?![\d/]|[.,]\d)/g;
const enNombre = (t: string) => {
  const [, entier, decimales] = t.match(/^(.*)[.,](\d+)$/)!;
  return Number(`${entier.replace(/\D/g, "")}.${decimales}`);
};
const montants = (t: string) => [...t.matchAll(MONTANT)].map((m) => enNombre(m[0]));
const aDesMots = (t: string) => /[a-z]{2,}/.test(simple(t).replace(/\b(eur|euros?)\b/g, ""));

type Trouvaille = { nombres: number[]; texte: string };

/** Montants placés à droite du libellé, jusqu'au libellé suivant */
function aDroite(ligne: Ligne, i: number, part?: (c: Cellule) => boolean): Trouvaille {
  const nombres = montants(ligne[i].texte);
  const textes = [ligne[i].texte];
  for (const c of ligne.slice(i + 1)) {
    if (aDesMots(c.texte)) break;
    if (part && !part(c)) continue;
    nombres.push(...montants(c.texte));
    textes.push(c.texte);
  }
  return { nombres, texte: textes.join(" ").replace(/\s+/g, " ").trim() };
}

/** Montant placé sous le libellé, dans les trois lignes suivantes */
function enDessous(lignes: Ligne[], l: number, i: number): Trouvaille {
  const titre = lignes[l][i];
  for (const ligne of lignes.slice(l + 1, l + 4)) {
    const c = ligne.find((x) => x.x < titre.fin + 5 && x.fin > titre.x - 5);
    if (!c) continue;
    if (aDesMots(c.texte)) break;
    const nombres = montants(c.texte);
    if (nombres.length) return { nombres, texte: `${titre.texte} ${c.texte}`.trim() };
  }
  return { nombres: [], texte: "" };
}

/** Sur une ligne « base, taux, montant », le montant est le résultat du calcul */
function choisir(nombres: number[]): { valeur: number; sur: boolean } {
  if (new Set(nombres).size === 1) return { valeur: nombres[0], sur: true };
  for (let i = 0; i + 2 < nombres.length; i++) {
    const [base, taux, montant] = nombres.slice(i);
    if (base > 0 && [1, 100].some((d) => Math.abs((base * taux) / d - montant) <= 0.02 + (base * 0.005) / d)) return { valeur: montant, sur: true };
  }
  return { valeur: nombres[0], sur: false };
}

const LIBELLES: { cle: ClePaie; oui: RegExp[]; non?: RegExp }[] = [
  { cle: "brut", oui: [/^(total |montant )?(salaire|remuneration) brute?\b/, /^total (du )?brut\b/, /^brut( mensuel| total| du mois)?( ?:| \d|$)/], non: /plafond|abattu|fiscal|horaire|reference|csg/ },
  { cle: "netSocial", oui: [/^(montant )?net social\b/] },
  { cle: "netAvantImpot", oui: [/^net (a payer|paye)( au salarie)? avant (l')?(impot|pas\b|prelevement)/, /^net avant impot/] },
  { cle: "impot", oui: [/^(montant (de l')?)?(impot|ir) (sur le revenu )?.*(preleve|source)/, /^(montant du )?prelevement a la source/, /^impot sur le revenu\b/, /^(retenue )?pas\b/], non: /net|taux de|base/ },
  { cle: "netPaye", oui: [/^net (a payer|paye)( au salarie| en euros?| apres impot.*)?( ?:| \d|$)/, /^net (a payer|paye)\b/, /^montant (net )?(verse|paye|vire)\b/], non: /avant|social|imposable/ },
];

/** Colonne de l'employeur : ses montants ne sont pas retirés du salaire */
function colonneSalarie(lignes: Ligne[]): (c: Cellule) => boolean {
  const milieu = (c: Cellule) => (c.x + c.fin) / 2;
  for (const ligne of lignes) {
    const employeur = ligne.find((c) => /employeur|patronal/.test(simple(c.texte)) && !/salari/.test(simple(c.texte)));
    const salarie = ligne.find((c) => /salari/.test(simple(c.texte)) && !/employeur|patronal/.test(simple(c.texte)));
    if (employeur && salarie) return (c) => Math.abs(milieu(c) - milieu(salarie)) <= Math.abs(milieu(c) - milieu(employeur));
  }
  return () => true;
}

function lireMois(lignes: Ligne[]): { mois: string; texte: string } | null {
  const trouver = (t: string): string => {
    const s = simple(t);
    const nom = s.match(new RegExp(`\\b(${MOIS.join("|")})\\.? (20\\d\\d)\\b`));
    if (nom) return `${nom[2]}-${String(MOIS.indexOf(nom[1]) + 1).padStart(2, "0")}`;
    const date = s.match(/\b(?:\d{1,2}[/.-])?(0[1-9]|1[0-2])[/.-](20\d\d)\b/);
    return date ? `${date[2]}-${date[1]}` : "";
  };
  const textes = lignes.map((l) => l.map((c) => c.texte).join(" "));
  // La période d'abord : la date de paiement tombe parfois le mois suivant
  for (const mot of [/periode/, /bulletin|fiche de paie|paie d|mois/]) {
    for (let i = 0; i < textes.length; i++) {
      const s = simple(textes[i]);
      const m = mot.exec(s);
      if (!m) continue;
      const suite = s.slice(m.index);
      const ici = trouver(suite) || (textes[i + 1] && !/entree|embauche|anciennete|naissance|paiement/.test(simple(textes[i + 1])) ? trouver(textes[i + 1]) : "");
      if (ici) return { mois: ici, texte: `${mot.source === "periode" ? "Période" : "Bulletin"} : ${MOIS_AFFICHES[Number(ici.slice(5)) - 1]} ${ici.slice(0, 4)}` };
    }
  }
  return null;
}
const MOIS_AFFICHES = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

const arrondi = (n: number) => Math.round(n * 100) / 100;

function lireLignes(lignes: Ligne[]): FicheLue {
  const sources: FicheLue["sources"] = {};
  const douteux: ClePaie[] = [];
  const lu: Partial<Record<ClePaie, number | string>> = {};
  const noter = (cle: ClePaie, valeur: number | string, texte: string, sur = true) => {
    lu[cle] = valeur;
    sources[cle] = texte.slice(0, 140);
    if (!sur) douteux.push(cle);
  };
  const cumul = (ligne: Ligne) => ligne.some((c) => /cumul/.test(simple(c.texte)) && !montants(c.texte).length);

  const mois = lireMois(lignes);
  if (mois) noter("mois", mois.mois, mois.texte);

  const aCote = (l: number, i: number) => aDroite(lignes[l], i);
  const dessous = (l: number, i: number) => enDessous(lignes, l, i);
  for (const { cle, oui, non } of LIBELLES) {
    chercher: for (const lire of [aCote, dessous])
      for (const motif of oui)
        for (let l = 0; l < lignes.length; l++)
          for (let i = 0; i < lignes[l].length; i++) {
            const libelle = simple(lignes[l][i].texte);
            if (!motif.test(libelle) || non?.test(libelle) || /cumul/.test(libelle)) continue;
            const { nombres, texte } = lire(l, i);
            // Un montant sous un libellé, dans un tableau de cumuls, est celui de l'année
            if (!nombres.length || (lire === dessous && (cumul(lignes[l]) || (l > 0 && cumul(lignes[l - 1]))))) continue;
            const { valeur, sur } = choisir(nombres);
            noter(cle, valeur, texte, sur);
            break chercher;
          }
  }

  // Une fiche sans impôt n'affiche pas toujours la ligne
  if (lu.impot === undefined && lu.netAvantImpot !== undefined && lu.netAvantImpot === lu.netPaye) noter("impot", 0, "Net avant impôt égal au net payé");
  // Le net avant impôt, l'impôt et le net payé se vérifient entre eux
  const [avant, impot, paye] = [lu.netAvantImpot, lu.impot, lu.netPaye].map((v) => (typeof v === "number" ? v : null));
  if (avant !== null && impot !== null && paye !== null) {
    const juste = Math.abs(avant - impot - paye) <= 0.02;
    for (const cle of ["netAvantImpot", "impot", "netPaye"] as const) {
      const ou = douteux.indexOf(cle);
      if (juste && ou >= 0) douteux.splice(ou, 1);
      if (!juste && ou < 0) douteux.push(cle);
    }
  }

  const salarie = colonneSalarie(lignes);
  const additionner = (cle: "remboursements" | "retenues", oui: RegExp, non: RegExp) => {
    const lues = lignes.flatMap((ligne) => {
      const i = ligne.findIndex((c) => oui.test(simple(c.texte)) && !non.test(simple(c.texte)));
      if (i < 0) return [];
      const t = aDroite(ligne, i, cle === "retenues" ? salarie : undefined);
      return t.nombres.length ? [{ ...choisir(t.nombres), texte: t.texte }] : [];
    });
    if (lues.length) noter(cle, arrondi(lues.reduce((s, x) => s + x.valeur, 0)), lues.map((x) => x.texte).join(" + "), lues.every((x) => x.sur));
  };
  additionner("remboursements", /transport|navigo|abonnement|velo/, /versement|mobilite|taxe|contribution|cotisation|prime|cumul/);
  additionner("retenues", /mutuelle|frais de sante|complementaire sante|(titres?|tickets?|cheques?)[- ]?(restaurant|repas|dejeuner)/, /cumul|nombre|part employeur|part patronale/);

  // « Salaire de base 151,67 12,31 1 867,06 » : les heures sont la première colonne, si le calcul tombe juste
  for (const ligne of lignes) {
    const i = ligne.findIndex((c) => /^((total |nombre d')?heures (payees|remunerees|travaillees)|salaire (de base|mensuel)|horaire mensuel)/.test(simple(c.texte)));
    if (i < 0) continue;
    const { nombres, texte } = aDroite(ligne, i);
    const direct = /heures|horaire/.test(simple(ligne[i].texte));
    if (nombres[0] > 0 && nombres[0] <= 250 && (direct || (nombres.length >= 3 && choisir(nombres).sur))) {
      noter("heures", nombres[0], texte, nombres.length === 1 || !direct);
      break;
    }
  }
  const soldes = lignes.flatMap((ligne) => {
    const i = ligne.findIndex((c) => /^(solde|reste)\b/.test(simple(c.texte)) && !/compte|rtt|net|banque/.test(simple(c.texte)));
    return i < 0 ? [] : [aDroite(ligne, i)];
  }).filter((t) => t.nombres.length);
  if (soldes.length === 1 && soldes[0].nombres.length === 1 && soldes[0].nombres[0] <= 100) noter("conges", soldes[0].nombres[0], soldes[0].texte);

  const absence = lignes.some(([c]) => /^(absence|arret|entree en cours|sortie en cours|conges? sans solde)\b/.test(simple(c.texte)));
  if (absence && lu.heures !== undefined && !douteux.includes("heures")) douteux.push("heures");
  return { valeurs: lireChamps<Omit<Paie, "id">>(CHAMPS_PAIE, lu), sources, douteux, absence };
}

/** Une fiche par mois trouvé : un même PDF peut réunir plusieurs bulletins. Liste vide si aucun montant n'est reconnu. */
export function lireBulletins(pages: Morceau[][]): FicheLue[] {
  const groupes: { mois: string; lignes: Ligne[] }[] = [];
  for (const page of pages) {
    const lignes = enLignes(page);
    const mois = lireMois(lignes)?.mois ?? "";
    const g = groupes.at(-1);
    if (g && (!mois || !g.mois || g.mois === mois)) {
      g.lignes.push(...lignes);
      g.mois ||= mois;
    } else groupes.push({ mois, lignes });
  }
  return groupes.map((g) => lireLignes(g.lignes)).filter((f) => (["brut", "netAvantImpot", "netPaye", "netSocial"] as const).some((c) => f.sources[c] !== undefined));
}
