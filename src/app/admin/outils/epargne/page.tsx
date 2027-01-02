import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { Epargne } from "./epargne";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Épargne", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PageOutil outil="epargne" titre="Épargne" intro="Combien garder en sécurité, mettre de côté et investir chaque mois, et comment font d'autres personnes.">
      {({ donnees, version, aujourdhui }) => (
        <Epargne initial={donnees.epargne} version={version} aujourdhui={aujourdhui} logement={donnees.logement} contrat={donnees.contrat} solution={donnees.caf?.suivi.solution} />
      )}
    </PageOutil>
  );
}
