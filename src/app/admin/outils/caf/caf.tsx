"use client";

import Link from "next/link";
import { Choix } from "@/components/simulateur/champs";
import { euros } from "@/components/simulateur/euros";
import { CAF_VIDE, CHAMPS_DEMARCHE, CHAMPS_VERSEMENT, aDeclarer, estimation, prochaineDeclaration, type DonneesCaf, type Versement } from "@/lib/outils-perso/caf";
import type { DonneesPaie } from "@/lib/outils-perso/contrat";
import { lireChamps } from "@/lib/outils-perso/fiches";
import { moisDuRang, rang, type DonneesLogement } from "@/lib/outils-perso/logement";
import { Chiffre, carte } from "../../graphiques";
import { BarreOutil, ListeFiches, appliquer, useDonnees, type Ton } from "../commun";
import { discret, h2, nomDate, nomMois } from "../textes";

/** En dessous, l'écart vient des arrondis du barème */
const ECART_NORMAL = 10;
const lienTexte = "font-medium text-emerald-700 underline dark:text-emerald-400";

export function SuiviCaf({ initial, logement, paie, version, aujourdhui }: { initial?: DonneesCaf; logement: DonneesLogement | null; paie?: DonneesPaie; version: number; aujourdhui: string }) {
  const outil = useDonnees("caf", initial, CAF_VIDE, version);
  const { donnees, modifier } = outil;
  const { suivi, versements, demarches } = donnees;
  const ceMois = aujourdhui.slice(0, 7);
  const solutions = logement?.depart.logements ?? [];
  const solution = solutions.find((l) => l.id === suivi.solution)?.id ?? solutions[0]?.id ?? "";
  const tries = [...versements].sort((a, b) => (b.mois || "9").localeCompare(a.mois || "9"));
  const total = (v: Versement) => v.aide + v.prime + v.autre;
  const dernier = tries.find((v) => v.mois);
  const douze = versements.filter((v) => v.mois > moisDuRang(rang(ceMois) - 12) && v.mois <= ceMois);
  const prochaine = prochaineDeclaration(suivi.declaration, ceMois);

  const comparer = (v: Versement): { texte: string; ton: Ton; detail: string } | null => {
    const e = estimation(logement, solution, v.mois);
    if (!e || !v.aide) return null;
    const ecart = v.aide - e.aide;
    const detail = `Aide au logement estimée ${euros(e.aide)}`;
    return Math.abs(ecart) <= ECART_NORMAL ? { texte: "Comme prévu", ton: "bon", detail } : { texte: `${ecart > 0 ? "+" : "−"} ${euros(Math.abs(ecart))}`, ton: "alerte", detail };
  };

  return (
    <div className="mt-6 space-y-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <Chiffre label="Dernier versement" valeur={dernier ? euros(total(dernier)) : "Aucun"} detail={dernier && nomMois(dernier.mois)} />
        <Chiffre label="Reçu sur 12 mois" valeur={euros(douze.reduce((t, v) => t + total(v), 0))} detail={`${douze.length} ${douze.length > 1 ? "versements" : "versement"}`} />
        <Chiffre label="Prochaine déclaration" valeur={prochaine ? nomMois(prochaine) : "À renseigner"} detail={prochaine ? "ressources du trimestre" : undefined} />
      </div>
      <BarreOutil outil={outil} />

      <section>
        <h2 className={h2}>Déclaration trimestrielle</h2>
        <div className={`${carte} mt-3 grid gap-4 p-5 lg:grid-cols-2`}>
          <Choix<string>
            label="Un mois où je dois déclarer mes ressources"
            valeur={suivi.declaration}
            options={[["", "Je ne reçois pas la prime d'activité"], ...Array.from({ length: 12 }, (_, i) => moisDuRang(rang(ceMois) + 5 - i)).concat(suivi.declaration && Math.abs(rang(suivi.declaration) - rang(ceMois) + 0.5) > 6 ? [suivi.declaration] : []).map((m): [string, string] => [m, nomMois(m)])]}
            onChange={(declaration) => modifier({ ...donnees, suivi: { ...suivi, declaration } })}
          />
          {prochaine ? (
            <div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">Montants nets sociaux à vérifier en {nomMois(prochaine)}</p>
              <ul className="mt-2 space-y-1 text-sm text-zinc-900 dark:text-zinc-100">
                {aDeclarer(prochaine, paie?.fiches ?? []).map(({ mois, montant }) => (
                  <li key={mois} className="flex justify-between gap-4"><span>{nomMois(mois)}</span><span className="tabular-nums">{montant === null ? <Link href="/admin/outils/paie" className={lienTexte}>fiche à saisir</Link> : euros(montant)}</span></li>
                ))}
              </ul>
            </div>
          ) : (
            <p className={discret}>La prime d&apos;activité demande une déclaration tous les trois mois. Choisir un mois pour être prévenu.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className={h2}>Versements</h2>
        <p className={`${discret} mb-3 mt-1`}>
          {solutions.length ? "L'aide reçue est comparée à la situation de départ du simulateur logement." : <>Pour comparer avec une estimation, remplir d&apos;abord le <Link href="/admin/outils/logement" className={lienTexte}>simulateur logement</Link>.</>}
        </p>
        {solutions.length > 1 && (
          <div className="mb-4 max-w-sm">
            <Choix<string> label="Mon logement actuel" valeur={solution} options={solutions.map((l): [string, string] => [l.id, l.nom || "Sans nom"])} onChange={(s) => modifier({ ...donnees, suivi: { ...suivi, solution: s } })} />
          </div>
        )}
        <ListeFiches
          fiches={tries}
          champs={CHAMPS_VERSEMENT}
          nouvelle={() => lireChamps(CHAMPS_VERSEMENT, versements.some((v) => v.mois === ceMois) ? {} : { mois: ceMois })}
          ajouter="Ajouter un versement"
          vide="Aucun versement pour le moment."
          aujourdhui={aujourdhui}
          apercu={(v) => {
            const c = comparer(v);
            return { titre: `${nomMois(v.mois)} : ${euros(total(v))}`, detail: c?.detail, badge: c ?? undefined };
          }}
          onChange={(c) => modifier({ ...donnees, versements: appliquer(versements, c) }, c.cle)}
        />
      </section>

      <section>
        <h2 className={h2}>Démarches</h2>
        <p className={`${discret} mb-3 mt-1`}>Un nouveau salaire, un déménagement ou une séparation se déclarent dès le changement, sur <a href="https://www.caf.fr" target="_blank" rel="noopener noreferrer" className={lienTexte}>caf.fr<span className="sr-only"> (nouvel onglet)</span></a>.</p>
        <ListeFiches
          fiches={[...demarches].sort((a, b) => Number(a.fait) - Number(b.fait) || (a.date || "9").localeCompare(b.date || "9"))}
          champs={CHAMPS_DEMARCHE}
          nouvelle={() => lireChamps(CHAMPS_DEMARCHE, {})}
          ajouter="Ajouter une démarche"
          vide="Aucune démarche pour le moment."
          aujourdhui={aujourdhui}
          apercu={(d) => ({ titre: d.titre || "Démarche", detail: nomDate(d.date), badge: d.fait ? { texte: "Fait", ton: "bon" } : d.date && d.date < aujourdhui ? { texte: "En retard", ton: "alerte" } : undefined })}
          onChange={(c) => modifier({ ...donnees, demarches: appliquer(demarches, c) }, c.cle)}
        />
      </section>
    </div>
  );
}
