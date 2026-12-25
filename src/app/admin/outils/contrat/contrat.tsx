"use client";

import { euros } from "@/components/simulateur/euros";
import { CHAMPS_CONTRAT, CHAMPS_ECHEANCE, CHAMPS_PERIODE, CONTRAT_VIDE, brutMinimum, pourcentageLe, type DonneesContrat } from "@/lib/outils-perso/contrat";
import { jours, lireChamps } from "@/lib/outils-perso/fiches";
import { echeancesContrat } from "@/lib/outils-perso/rappels";
import { Chiffre, carte } from "../../graphiques";
import { BarreOutil, Formulaire, ListeFiches, appliquer, useDonnees } from "../commun";
import { discret, h2, nomDate } from "../textes";

const pour = (n: number) => `${String(n).replace(".", ",")} %`;

export function SuiviContrat({ initial, version, aujourdhui }: { initial?: DonneesContrat; version: number; aujourdhui: string }) {
  const outil = useDonnees("contrat", initial, CONTRAT_VIDE, version);
  const { donnees, modifier } = outil;
  const { contrat, periodes, echeances } = donnees;
  const minimum = brutMinimum(donnees, aujourdhui.slice(0, 7));
  const part = pourcentageLe(periodes, aujourdhui);
  const restants = contrat.fin ? jours(aujourdhui, contrat.fin) : null;
  const suivante = echeancesContrat(donnees).filter((e) => e.date >= aujourdhui).sort((a, b) => a.date.localeCompare(b.date))[0];
  const parDate = <T extends { date: string; fait: boolean }>(a: T, b: T) => Number(a.fait) - Number(b.fait) || (a.date || "9").localeCompare(b.date || "9");

  return (
    <div className="mt-6 space-y-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <Chiffre label="Fin du contrat" valeur={restants === null ? "À renseigner" : restants < 0 ? "Terminé" : `${restants} jours`} detail={contrat.fin ? `le ${nomDate(contrat.fin)}` : undefined} />
        <Chiffre label="Brut minimum ce mois-ci" valeur={minimum === null ? "À renseigner" : euros(minimum)} detail={part === null ? undefined : `${pour(part)} du SMIC`} />
        <Chiffre label="Prochaine échéance" valeur={suivante ? nomDate(suivante.date) : "Aucune"} detail={suivante?.titre} />
      </div>
      <BarreOutil outil={outil} />
      <section>
        <h2 className={h2}>Mon contrat</h2>
        <div className={`${carte} mt-3 p-5`}>
          <Formulaire champs={CHAMPS_CONTRAT} valeurs={contrat} aujourdhui={aujourdhui} onChange={(cle, v) => modifier({ ...donnees, contrat: { ...contrat, [cle]: v } }, cle)} />
        </div>
      </section>
      <section>
        <h2 className={h2}>Salaire par période</h2>
        <p className={`${discret} mb-3 mt-1`}>La part du SMIC écrite dans le contrat. Sans date, elle vaut depuis le début.</p>
        <ListeFiches
          fiches={[...periodes].sort((a, b) => b.du.localeCompare(a.du))}
          champs={CHAMPS_PERIODE}
          nouvelle={() => lireChamps(CHAMPS_PERIODE, {})}
          ajouter="Ajouter une période"
          vide="Aucune période pour le moment."
          aujourdhui={aujourdhui}
          apercu={(p) => ({ titre: `${pour(p.pourcentage)} du SMIC`, detail: p.du ? `à partir du ${nomDate(p.du)}` : "depuis le début" })}
          onChange={(c) => modifier({ ...donnees, periodes: appliquer(periodes, c) }, c.cle)}
        />
      </section>
      <section>
        <h2 className={h2}>Échéances</h2>
        <p className={`${discret} mb-3 mt-1`}>Congés à poser, entretien, documents à rendre. La fin du contrat et les changements de salaire sont rappelés tout seuls.</p>
        <ListeFiches
          fiches={[...echeances].sort(parDate)}
          champs={CHAMPS_ECHEANCE}
          nouvelle={() => lireChamps(CHAMPS_ECHEANCE, {})}
          ajouter="Ajouter une échéance"
          vide="Aucune échéance pour le moment."
          aujourdhui={aujourdhui}
          apercu={(e) => ({ titre: e.titre || "Échéance", detail: nomDate(e.date), badge: e.fait ? { texte: "Fait", ton: "bon" } : e.date && e.date < aujourdhui ? { texte: "En retard", ton: "alerte" } : undefined })}
          onChange={(c) => modifier({ ...donnees, echeances: appliquer(echeances, c) }, c.cle)}
        />
      </section>
    </div>
  );
}
