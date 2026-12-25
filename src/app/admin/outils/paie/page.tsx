import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { FichesPaie } from "./paie";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Fiches de paie", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PageOutil outil="paie" titre="Fiches de paie" intro="Recopier les montants d'une fiche : les vérifications se font tout de suite. Aucun PDF n'est envoyé.">
      {({ donnees, version, aujourdhui }) => <FichesPaie initial={donnees.paie} contrat={donnees.contrat} version={version} aujourdhui={aujourdhui} />}
    </PageOutil>
  );
}
