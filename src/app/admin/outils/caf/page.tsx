import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { SuiviCaf } from "./caf";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "CAF", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PageOutil outil="caf" titre="CAF" intro="Ce qui est versé, ce qui était prévu, et ce qu'il reste à déclarer.">
      {({ donnees, version, aujourdhui }) => <SuiviCaf initial={donnees.caf} logement={donnees.logement ?? null} paie={donnees.paie} version={version} aujourdhui={aujourdhui} />}
    </PageOutil>
  );
}
