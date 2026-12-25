import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { SimulateurPrive } from "./simulateur";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Simulateur logement privé", robots: { index: false, follow: false } };

export default function LogementPersoPage() {
  return (
    <PageOutil outil="logement" titre="Simulateur logement" intro="Mes chiffres, mois par mois. Le simulateur public garde ses propres données dans le navigateur.">
      {({ donnees, version, aujourdhui }) => <SimulateurPrive initial={donnees.logement ?? null} version={version} annee={Number(aujourdhui.slice(0, 4))} />}
    </PageOutil>
  );
}
