import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { FichesPaie } from "./paie";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Fiches de paie", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PageOutil outil="paie" titre="Fiches de paie" intro="Lire une fiche en PDF ou recopier ses montants : les vérifications se font tout de suite.">
      {({ donnees, version, aujourdhui }) => <FichesPaie initial={donnees.paie} contrat={donnees.contrat} version={version} aujourdhui={aujourdhui} />}
    </PageOutil>
  );
}
