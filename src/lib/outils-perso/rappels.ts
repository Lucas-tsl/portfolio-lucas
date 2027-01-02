// Ce qui demande une action, tous outils confondus : affiché en haut de /admin/outils.
import { prochaineDeclaration } from "./caf";
import { suiteDe } from "./candidatures";
import { finLivretJeune, prochainsTaux } from "./epargne";
import { jours, plusJours } from "./fiches";
import { NOMS_EPREUVE, NOMS_SEANCE, nomHeure, prochaineSeance } from "./permis";
import type { DonneesContrat } from "./contrat";
import type { ToutesDonnees } from "./outils";

export type Rappel = { date: string; titre: string; page: string };
/** Un rappel apparaît au plus ce nombre de jours à l'avance */
export const HORIZON_JOURS = 60;
const AVANT_FIN_JOURS = 90;

/** Échéances du contrat : celles saisies et celles qui découlent de ses dates */
export function echeancesContrat({ contrat, periodes, echeances }: DonneesContrat): Rappel[] {
  return [
    ...echeances.filter((e) => !e.fait && e.date).map((e) => ({ date: e.date, titre: e.titre || "Échéance", page: "contrat" })),
    ...periodes.filter((p) => p.du && p.du !== contrat.debut).map((p) => ({ date: p.du, titre: `Le salaire passe à ${String(p.pourcentage).replace(".", ",")} % du SMIC`, page: "contrat" })),
    ...(contrat.fin
      ? [
          { date: plusJours(contrat.fin, -AVANT_FIN_JOURS), titre: "Préparer la suite du contrat (fin dans trois mois)", page: "contrat" },
          { date: contrat.fin, titre: "Fin du contrat : certificat de travail, solde de tout compte, attestation France Travail", page: "contrat" },
        ]
      : []),
  ];
}

export function rappels(d: Partial<ToutesDonnees>, aujourdhui: string): Rappel[] {
  const declaration = d.caf && prochaineDeclaration(d.caf.suivi.declaration, aujourdhui.slice(0, 7));
  const calcules = d.contrat ? echeancesContrat({ ...d.contrat, echeances: [] }) : [];
  const seance = d.permis && prochaineSeance(d.permis.seances, aujourdhui);
  const taux = d.epargne && prochainsTaux(d.epargne.reglages.tauxDate);
  const jeune = d.epargne?.comptes.some((c) => c.support === "livretJeune" && c.solde > 0) && finLivretJeune(d.epargne.reglages.naissance);
  const saisis = [
    ...(d.contrat ? echeancesContrat({ ...d.contrat, periodes: [], contrat: { ...d.contrat.contrat, fin: "" } }) : []),
    ...(d.caf?.demarches ?? []).filter((x) => !x.fait && x.date).map((x) => ({ date: x.date, titre: `CAF : ${x.titre || "démarche"}`, page: "caf" })),
    ...(d.candidatures?.liste ?? []).flatMap((c) => {
      const s = suiteDe(c);
      return s ? [{ ...s, page: c.pays === "japon" ? "japon" : "candidatures" }] : [];
    }),
    ...(d.permis?.examens ?? []).filter((e) => e.date && e.resultat === "prevu").map((e) => ({ date: e.date, titre: `Permis moto : examen, ${NOMS_EPREUVE[e.epreuve].toLowerCase()}`, page: "permis" })),
    // Seulement la prochaine séance : tout le planning remplirait la liste
    ...(seance ? [{ date: seance.date, titre: `Permis moto : ${NOMS_SEANCE[seance.type].toLowerCase()}${seance.debut ? ` à ${nomHeure(seance.debut)}` : ""}`, page: "permis" }] : []),
    ...(d.toeic && d.toeic.reglages.examen >= aujourdhui ? [{ date: d.toeic.reglages.examen, titre: "Examen du TOEIC", page: "toeic" }] : []),
    ...(taux ? [{ date: taux, titre: "Épargne : vérifier les nouveaux taux des livrets", page: "epargne" }] : []),
    ...(jeune ? [{ date: jeune, titre: "Épargne : fermer le Livret Jeune et déplacer l'argent", page: "epargne" }] : []),
  ];
  return [
    // Une action saisie reste affichée en retard tant qu'elle n'est pas faite ; une date calculée disparaît une fois passée
    ...saisis,
    ...calcules.filter((r) => r.date >= aujourdhui),
    ...(declaration ? [{ date: declaration === aujourdhui.slice(0, 7) ? aujourdhui : `${declaration}-01`, titre: "Déclaration trimestrielle à la CAF", page: "caf" }] : []),
  ]
    .filter((r) => jours(aujourdhui, r.date) <= HORIZON_JOURS)
    .sort((a, b) => a.date.localeCompare(b.date));
}
