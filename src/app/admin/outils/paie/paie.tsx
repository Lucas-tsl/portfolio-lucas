"use client";

import Link from "next/link";
import { CircleCheck, Info, TriangleAlert } from "lucide-react";
import { euros } from "@/components/simulateur/euros";
import { CHAMPS_PAIE, CONTRAT_VIDE, controler, moisIrreguliers, type Controle, type DonneesContrat, type DonneesPaie, type Paie } from "@/lib/outils-perso/contrat";
import { lireChamps } from "@/lib/outils-perso/fiches";
import { Chiffre } from "../../graphiques";
import { BarreOutil, ListeFiches, appliquer, useDonnees } from "../commun";
import { discret, nomMois } from "../textes";
import { ImportPdf } from "./import-pdf";

const ICONES = {
  bon: <CircleCheck aria-label="Correct" size={18} className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400" />,
  alerte: <TriangleAlert aria-label="À vérifier" size={18} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-400" />,
  info: <Info aria-label="Information" size={18} className="mt-0.5 shrink-0 text-zinc-500" />,
};
const Controles = ({ controles }: { controles: Controle[] }) => (
  <ul className="mb-5 space-y-2 text-sm leading-6 text-zinc-800 dark:text-zinc-200">
    {controles.map((c) => <li key={c.texte} className="flex gap-2">{ICONES[c.etat]}<span>{c.texte}</span></li>)}
  </ul>
);

export function FichesPaie({ initial, contrat = CONTRAT_VIDE, version, aujourdhui }: { initial?: DonneesPaie; contrat?: DonneesContrat; version: number; aujourdhui: string }) {
  const outil = useDonnees("paie", initial, { fiches: [] }, version);
  const { fiches } = outil.donnees;
  const triees = [...fiches].sort((a, b) => (a.mois && b.mois ? b.mois.localeCompare(a.mois) : a.mois ? 1 : b.mois ? -1 : 0));
  const { manquants, doubles } = moisIrreguliers(fiches);
  const annee = triees.find((f) => f.mois)?.mois.slice(0, 4) ?? aujourdhui.slice(0, 4);
  const delAnnee = fiches.filter((f) => f.mois.startsWith(annee));
  const somme = (cle: "brut" | "netPaye") => delAnnee.reduce((t, f) => t + f[cle], 0);
  const alertes = (f: Paie) => controler(f, contrat).filter((c) => c.etat === "alerte").length;
  const total = fiches.reduce((t, f) => t + alertes(f), 0);
  const incomplet = !contrat.contrat.signature || contrat.periodes.length === 0;
  // La fiche suivante reprend ce qui ne change pas d'un mois à l'autre
  const nouvelle = (): Omit<Paie, "id"> => {
    const vide = lireChamps<Omit<Paie, "id">>(CHAMPS_PAIE, {});
    const derniere = triees.find((f) => f.mois);
    return derniere ? { ...vide, heures: derniere.heures, remboursements: derniere.remboursements, retenues: derniere.retenues } : vide;
  };

  return (
    <div className="mt-6 space-y-6">
      {incomplet && (
        <p className={discret}>
          Pour vérifier le brut et le net, renseigner la date de signature et la part du SMIC dans <Link href="/admin/outils/contrat" className="font-medium text-emerald-700 underline dark:text-emerald-400">Contrat</Link>.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Chiffre label={`Brut en ${annee}`} valeur={euros(somme("brut"))} detail={`${delAnnee.length} ${delAnnee.length > 1 ? "fiches" : "fiche"}`} />
        <Chiffre label={`Net payé en ${annee}`} valeur={euros(somme("netPaye"))} />
        <Chiffre label="Points à vérifier" valeur={String(total)} detail="sur toutes les fiches" />
        <Chiffre label="Mois sans fiche" valeur={String(manquants.length)} detail={manquants.length ? manquants.slice(0, 3).map(nomMois).join(", ") : "aucun"} />
      </div>
      {doubles.length > 0 && <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Mois saisi deux fois : {doubles.map(nomMois).join(", ")}.</p>}
      <BarreOutil outil={outil} />
      <ImportPdf
        fiches={fiches}
        aujourdhui={aujourdhui}
        entete={(f) => <Controles controles={controler(f, contrat)} />}
        garder={(f) => outil.modifier({ fiches: [f, ...fiches.filter((x) => x.id !== f.id)] })}
      />
      <ListeFiches
        fiches={triees}
        champs={CHAMPS_PAIE}
        nouvelle={nouvelle}
        ajouter="Ajouter une fiche de paie"
        vide="Aucune fiche pour le moment."
        aujourdhui={aujourdhui}
        apercu={(f) => {
          const n = alertes(f);
          const verifiee = f.brut > 0 && controler(f, contrat).some((c) => c.etat === "bon");
          return {
            titre: nomMois(f.mois),
            detail: `Brut ${euros(f.brut)}, net payé ${euros(f.netPaye)}`,
            badge: n ? { texte: `${n} à vérifier`, ton: "alerte" } : verifiee ? { texte: "Rien à signaler", ton: "bon" } : { texte: "À compléter" },
          };
        }}
        entete={(f) => <Controles controles={controler(f, contrat)} />}
        onChange={(c) => outil.modifier({ fiches: appliquer(fiches, c) }, c.cle)}
      />
      <p className={discret}>
        Le net est une estimation, à 20 € près, avec les taux de 2026. Une prime, une absence ou un avantage en nature l&apos;écarte. Seul le service de paie peut confirmer une erreur.
      </p>
    </div>
  );
}
