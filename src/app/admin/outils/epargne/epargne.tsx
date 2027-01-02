"use client";

import { useState } from "react";
import { euros } from "@/components/simulateur/champs";
import type { DonneesContrat } from "@/lib/outils-perso/contrat";
import {
  CHAMPS_BUDGET, CHAMPS_CHOIX, CHAMPS_COMPTE, CHAMPS_PROJET, CHAMPS_TAUX, EPARGNE_VIDE, PARTS, PLAFOND_LEP, SUPPORTS,
  avancee, droitAuLep, finLivretJeune, partSure, placer, planifier, prochainsTaux, totalDe, type DonneesEpargne, type Plan,
} from "@/lib/outils-perso/epargne";
import { lireChamps, type Champ } from "@/lib/outils-perso/fiches";
import type { DonneesLogement } from "@/lib/outils-perso/logement";
import { Chiffre, carte } from "../../graphiques";
import { BarreOutil, Formulaire, ListeFiches, appliquer, useDonnees } from "../commun";
import { discret, h2, nomDate, nomMois } from "../textes";
import { Reperes } from "./reperes";

const texte = "text-sm leading-6 text-zinc-700 dark:text-zinc-300";
const pourcent = (n: number) => `${String(n).replace(".", ",")} %`;

type Conseil = { titre: string; detail: string };

/** Ce qu'il faut faire, dans l'ordre, d'après les données saisies */
function conseils(d: DonneesEpargne, plan: Plan): Conseil[] {
  const { reglages: r, comptes } = d;
  const { mensuel, matelas } = plan;
  const lep = droitAuLep(r);
  const avec = placer(comptes, r, true);
  const ideal = lep === "non" ? placer(comptes, r, false) : avec;
  const liste: Conseil[] = [];

  liste.push(matelas.manque > 0
    ? { titre: `Remplir le matelas : il manque ${euros(matelas.manque)}`, detail: `Viser ${euros(matelas.cible)} sur livret avant tout investissement, soit ${plan.moisMatelas} mois de dépenses. À ${euros(mensuel.matelas)} par mois, rien d'autre ne passe avant.` }
    : { titre: `Garder ${euros(matelas.cible)} sans y toucher`, detail: `C'est le matelas de sécurité : ${plan.moisMatelas} mois de dépenses${plan.incertain ? ", car le contrat se termine dans moins d'un an" : ""}. Il est déjà rempli.` });

  const versLep = avec.cible.lep - avec.actuel.lep;
  if (lep !== "non" && versLep >= 1)
    liste.push({
      titre: lep === "oui" ? `Ouvrir un LEP et y mettre ${euros(versLep)}` : `Vérifier le droit au LEP, puis y mettre ${euros(versLep)}`,
      detail: `${lep === "oui" ? "" : `Possible seulement avec sa propre déclaration d'impôts et un revenu fiscal de référence sous ${euros(PLAFOND_LEP.propre)} (plafond 2026, personne seule). `}Même sécurité que le Livret A, à ${pourcent(r.tauxLep)} au lieu de ${pourcent(r.tauxA)} : environ ${euros(avec.gain)} de plus par an. L'argent reste disponible.`,
    });
  else if (ideal.gain >= 1)
    liste.push({ titre: "Déplacer l'argent vers le livret le mieux payé", detail: `${(["livretJeune", "lep", "livretA", "ldds"] as const).filter((s) => ideal.cible[s] > 0).map((s) => `${SUPPORTS[s].nom} : ${euros(ideal.cible[s])}`).join(", ")}. Environ ${euros(ideal.gain)} de plus par an, sans risque.` });
  if (avec.actuel.livretJeune > 0 && !r.tauxJeune)
    liste.push({ titre: "Chercher le taux du Livret Jeune", detail: `Il va de ${pourcent(r.tauxA)} à 4 % selon la banque. Le garder plein en attendant${finLivretJeune(r.naissance) ? `, jusqu'au ${nomDate(finLivretJeune(r.naissance))}` : ""}, puis noter le taux dans les réglages.` });

  const aChiffrer = plan.projets.filter((p) => !p.cible);
  if (aChiffrer.length) liste.push({ titre: `Chiffrer : ${aChiffrer.map((p) => p.nom).join(", ")}`, detail: "Sans montant, ces projets ne sont pas comptés. L'argent d'un projet à moins de 3 ans reste sur livret." });
  if (mensuel.manque >= 1) liste.push({ titre: "Revoir la date ou le montant d'un projet", detail: `Il manque ${euros(mensuel.manque)} par mois pour tout payer à temps.` });

  const versLivret = mensuel.disponible - mensuel.investi;
  if (versLivret >= 1) liste.push({ titre: `Programmer ${euros(versLivret)} par mois vers les livrets`, detail: "Virement automatique le lendemain de la paie, pour ne pas avoir à y penser." });
  if (mensuel.investi > 0)
    liste.push({
      titre: `Investir ${euros(mensuel.investi)} par mois, pas plus`,
      detail: `Dans un ${r.foyer === "parents" ? "PEA jeune (20 000 € au plus tant qu'on est rattaché à ses parents)" : "PEA"}, sur un seul ETF Monde à faibles frais, avec de l'argent inutile pendant 8 à 10 ans. L'ouvrir tôt fait courir le délai de 5 ans.${plan.incertain ? " Arrêter ces versements si le prochain contrat tarde : le PEA ne doit pas servir à payer un loyer." : ""}`,
    });
  else if (r.part !== "aucune") liste.push({ titre: "Ne rien investir pour l'instant", detail: matelas.manque > 0 ? "Le matelas de sécurité passe d'abord." : "Il ne reste pas assez une fois les projets servis." });
  if (plan.libre >= 1) liste.push({ titre: `Laisser les ${euros(plan.libre)} restants sur livret`, detail: plan.incertain ? "Réserve pour la fin du contrat. À réexaminer une fois le prochain salaire connu." : "Disponibles pour un nouveau projet, ou à investir peu à peu." });
  return liste;
}

const COULEURS = {
  matelas: "bg-emerald-700 dark:bg-emerald-500",
  projets: "bg-sky-700 dark:bg-sky-400",
  reserve: "bg-zinc-400 dark:bg-zinc-500",
  investi: "bg-amber-600 dark:bg-amber-400",
};
type Part = { cle: keyof typeof COULEURS; nom: string; montant: number };

/** Une barre découpée, avec les montants en toutes lettres dessous */
function Repartition({ titre, total, parts }: { titre: string; total: number; parts: Part[] }) {
  const visibles = parts.filter((p) => p.montant >= 1);
  return (
    <div className={`${carte} p-5`}>
      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{titre}</h3>
      <p className="titre mt-1 text-2xl text-zinc-900 dark:text-zinc-100">{euros(total)}</p>
      <div aria-hidden className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        {visibles.map((p) => <span key={p.cle} className={COULEURS[p.cle]} style={{ width: `${(p.montant / total) * 100}%` }} />)}
      </div>
      <ul className="mt-3 space-y-1.5">
        {visibles.length === 0 && <li className={discret}>Rien à répartir pour le moment.</li>}
        {visibles.map((p) => (
          <li key={p.cle} className="flex items-baseline justify-between gap-3 text-sm text-zinc-900 dark:text-zinc-100">
            <span className="flex items-baseline gap-2"><span aria-hidden className={`size-2.5 shrink-0 rounded-sm ${COULEURS[p.cle]}`} />{p.nom}</span>
            <span className="shrink-0 font-semibold tabular-nums">{euros(p.montant)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Epargne({ initial, version, aujourdhui, logement, contrat, solution }: {
  initial?: DonneesEpargne; version: number; aujourdhui: string; logement?: DonneesLogement; contrat?: DonneesContrat; solution?: string;
}) {
  const outil = useDonnees("epargne", initial, EPARGNE_VIDE, version);
  const { donnees, modifier } = outil;
  const { reglages, comptes, projets } = donnees;
  const [onglet, setOnglet] = useState<"plan" | "reperes">("plan");
  const autres = { logement, contrat, solution };
  const plan = planifier(donnees, aujourdhui, autres);
  const suite = avancee(donnees, aujourdhui, autres);
  const arrivee = suite.at(-1)!;
  const changer = (cle: string, v: unknown) => modifier({ ...donnees, reglages: { ...reglages, [cle]: v } }, `r-${cle}`);
  const perimes = prochainsTaux(reglages.tauxDate);
  const pret = comptes.length > 0 && plan.budget.depenses > 0;
  // Budget suivi : les montants viennent du simulateur, inutile de les ressaisir
  const champsBudget: Champ[] = plan.budget.suivi ? CHAMPS_BUDGET.filter((c) => !["salaire", "depenses", "reste"].includes(c.cle)) : CHAMPS_BUDGET;

  return (
    <div className="mt-6 space-y-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <Chiffre label="Épargne actuelle" valeur={euros(totalDe(comptes, (s) => s !== "courant"))} detail={partSure(comptes) === null ? undefined : `${partSure(comptes)} % à capital garanti`} />
        <Chiffre label="À mettre de côté ce mois-ci" valeur={euros(plan.mensuel.disponible)} detail={`sur ${euros(plan.budget.reste)} restants, ${euros(reglages.marge)} gardés pour les imprévus`} />
        <Chiffre label={`Fin ${nomMois(arrivee.mois)}, sans dépense imprévue`} valeur={euros(arrivee.livrets + arrivee.investi)} detail={`${euros(arrivee.livrets)} sur livrets, ${euros(arrivee.investi)} investis en plus`} />
      </div>
      <BarreOutil outil={outil} />
      <div role="group" aria-label="Partie affichée" className="flex flex-wrap gap-2">
        {([["plan", "Mon plan"], ["reperes", "Placements et exemples"]] as const).map(([cle, nom]) => (
          <button key={cle} type="button" aria-pressed={onglet === cle} onClick={() => setOnglet(cle)} className={`min-h-11 rounded-lg border px-4 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${onglet === cle ? "border-emerald-700 bg-emerald-700 text-white" : "border-zinc-400 bg-white text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"}`}>{nom}</button>
        ))}
      </div>

      {onglet === "reperes" ? <Reperes sure={partSure(comptes)} /> : (
        <>
          {perimes && perimes <= aujourdhui && (
            <p role="alert" className="rounded-lg border border-amber-600 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">Les taux des livrets ont pu changer le {nomDate(perimes)} : les vérifier dans les réglages, puis changer la date.</p>
          )}
          {pret ? (
            <>
              <section>
                <h2 className={h2}>Que faire, dans l&apos;ordre</h2>
                <ol className={`${carte} mt-3 divide-y divide-zinc-200 dark:divide-zinc-800`}>
                  {conseils(donnees, plan).map((c, i) => (
                    <li key={c.titre} className="flex gap-4 p-4">
                      <span aria-hidden className="titre w-5 shrink-0 text-lg text-emerald-700 dark:text-emerald-400">{i + 1}</span>
                      <div>
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{c.titre}</p>
                        <p className={`${texte} mt-0.5`}>{c.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className={`${discret} mt-2`}>Calcul fait à partir de règles générales, pas un conseil d&apos;un professionnel agréé. Un investissement en actions peut perdre de la valeur.</p>
              </section>
              <section>
                <h2 className={h2}>Répartition</h2>
                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                  <Repartition titre="Épargne déjà là" total={plan.disponible} parts={[
                    { cle: "matelas", nom: "Matelas de sécurité", montant: plan.matelas.rempli },
                    { cle: "projets", nom: "Projets", montant: plan.projets.reduce((t, p) => t + p.montant, 0) },
                    { cle: "reserve", nom: "Réserve sur livret", montant: plan.libre },
                  ]} />
                  <Repartition titre="Chaque mois" total={plan.mensuel.disponible} parts={[
                    { cle: "matelas", nom: "Matelas de sécurité", montant: plan.mensuel.matelas },
                    { cle: "projets", nom: "Projets", montant: plan.mensuel.projets },
                    { cle: "reserve", nom: "Réserve sur livret", montant: plan.mensuel.reserve },
                    { cle: "investi", nom: "Investi en actions", montant: plan.mensuel.investi },
                  ]} />
                </div>
                <details className="mt-3">
                  <summary className="min-h-6 cursor-pointer text-sm font-medium text-emerald-700 dark:text-emerald-400">Voir mois par mois</summary>
                  <div className={`${carte} mt-2 overflow-x-auto p-4`}>
                    <table className="w-full min-w-[30rem] text-left text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
                      <thead className="text-zinc-600 dark:text-zinc-400"><tr><th className="py-1 font-medium">Mois</th><th className="py-1 text-right font-medium">Vers livrets</th><th className="py-1 text-right font-medium">Investi</th><th className="py-1 text-right font-medium">Total livrets</th></tr></thead>
                      <tbody>
                        {suite.map((m) => <tr key={m.mois} className="border-t border-zinc-100 dark:border-zinc-800"><td className="py-1.5">{nomMois(m.mois)}</td><td className="py-1.5 text-right">{euros(m.versLivrets)}</td><td className="py-1.5 text-right">{euros(m.versInvesti)}</td><td className="py-1.5 text-right">{euros(m.livrets)}</td></tr>)}
                      </tbody>
                    </table>
                  </div>
                  <p className={`${discret} mt-2`}>Sans les intérêts ni les dépenses de projets.{plan.fin > aujourdhui && plan.incertain ? ` Arrêté avant le dernier mois du contrat (fin le ${nomDate(plan.fin)}), car le revenu suivant n'est pas connu.` : ""}</p>
                </details>
              </section>
              {plan.mensuel.investi > 0 && (
                <section className={`${carte} p-5`}>
                  <h2 className={h2}>Si la bourse chute</h2>
                  <p className={`${texte} mt-1`}>
                    Avec {euros(arrivee.investi)} investis d&apos;ici {nomMois(arrivee.mois)}, une chute comme la pire de l&apos;indice mondial (55,7 %) en laisserait {euros(arrivee.investi * 0.443)}. Il avait fallu attendre plus de 13 ans, d&apos;août 2000 à février 2014, pour retrouver le niveau de départ. Si c&apos;est trop, choisir « Prudente » ou « Rien » ci-dessous.
                  </p>
                </section>
              )}
            </>
          ) : (
            <p className={`${carte} p-5 ${texte}`}>Ajouter au moins un compte et des dépenses mensuelles pour obtenir un plan.</p>
          )}

          <section>
            <h2 className={h2}>Mes comptes</h2>
            <p className={`${discret} mb-3 mt-1`}>Le compte courant n&apos;est pas compté dans l&apos;épargne.</p>
            <ListeFiches
              fiches={comptes}
              champs={CHAMPS_COMPTE}
              nouvelle={() => lireChamps(CHAMPS_COMPTE, {})}
              ajouter="Ajouter un compte"
              vide="Aucun compte pour le moment."
              aujourdhui={aujourdhui}
              apercu={(c) => ({ titre: SUPPORTS[c.support].nom, detail: c.note, badge: { texte: euros(c.solde), ton: SUPPORTS[c.support].sur ? "bon" : "alerte" } })}
              onChange={(c) => modifier({ ...donnees, comptes: appliquer(comptes, c) }, c.cle)}
            />
          </section>
          <section>
            <h2 className={h2}>Mes projets</h2>
            <p className={`${discret} mb-3 mt-1`}>Ce qu&apos;il faudra payer dans les prochaines années. Sans date, le calcul compte un an.</p>
            <ListeFiches
              fiches={projets}
              champs={CHAMPS_PROJET}
              nouvelle={() => lireChamps(CHAMPS_PROJET, {})}
              ajouter="Ajouter un projet"
              vide="Aucun projet pour le moment."
              aujourdhui={aujourdhui}
              apercu={(p) => {
                const suivi = plan.projets.find((x) => x.id === p.id);
                return {
                  titre: p.nom || "Projet sans nom",
                  detail: [p.montant ? euros(p.montant) : "Montant à saisir", p.date ? nomDate(p.date) : "", suivi && suivi.parMois >= 1 ? `${euros(suivi.parMois)} par mois` : ""].filter(Boolean).join(", "),
                  badge: p.fait ? { texte: "Terminé" } : !p.montant ? { texte: "À chiffrer", ton: "alerte" } : suivi && suivi.montant >= suivi.cible ? { texte: "Déjà couvert", ton: "bon" } : undefined,
                };
              }}
              onChange={(c) => modifier({ ...donnees, projets: appliquer(projets, c) }, c.cle)}
            />
          </section>
          <section>
            <h2 className={h2}>Réglages</h2>
            <div className={`${carte} mt-3 space-y-6 p-5`}>
              <div>
                <h3 className="mb-3 font-semibold text-zinc-900 dark:text-zinc-100">Budget</h3>
                {plan.budget.suivi && <p className={`${texte} mb-3`}>D&apos;après le simulateur logement, pour {nomMois(aujourdhui.slice(0, 7))} : {euros(plan.budget.salaire)} de salaire, {euros(plan.budget.depenses)} de dépenses sans les aides, {euros(plan.budget.reste)} restants avec les aides.</p>}
                {reglages.suivre && !plan.budget.suivi && <p className={`${texte} mb-3`}>Rien d&apos;enregistré dans le simulateur logement : les montants saisis ici sont utilisés.</p>}
                <Formulaire champs={champsBudget} valeurs={reglages} aujourdhui={aujourdhui} onChange={changer} />
              </div>
              <div>
                <h3 className="mb-3 font-semibold text-zinc-900 dark:text-zinc-100">Choix</h3>
                <Formulaire champs={CHAMPS_CHOIX} valeurs={reglages} aujourdhui={aujourdhui} onChange={changer} />
                <p className={`${discret} mt-3`}>Matelas automatique : 6 mois si le contrat se termine dans moins d&apos;un an, 3 mois sinon. Le revenu fiscal de référence est sur le dernier avis d&apos;impôt. Part investie actuelle : {Math.round(PARTS[reglages.part] * 100)} % du surplus.</p>
              </div>
              <div>
                <h3 className="mb-3 font-semibold text-zinc-900 dark:text-zinc-100">Taux des livrets</h3>
                <Formulaire champs={CHAMPS_TAUX} valeurs={reglages} aujourdhui={aujourdhui} onChange={changer} />
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
