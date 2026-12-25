import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { Candidatures } from "./candidatures";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Candidatures", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PageOutil outil="candidatures" titre="Candidatures" intro="De l'offre repérée à la réponse, avec la prochaine action à faire.">
      {({ donnees, version, aujourdhui }) => <Candidatures initial={donnees.candidatures} version={version} aujourdhui={aujourdhui} />}
    </PageOutil>
  );
}
