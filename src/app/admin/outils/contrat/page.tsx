import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { SuiviContrat } from "./contrat";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contrat", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PageOutil outil="contrat" titre="Contrat" intro="Dates, salaire et échéances. Les fiches de paie s'appuient sur ces informations.">
      {({ donnees, version, aujourdhui }) => <SuiviContrat initial={donnees.contrat} version={version} aujourdhui={aujourdhui} />}
    </PageOutil>
  );
}
