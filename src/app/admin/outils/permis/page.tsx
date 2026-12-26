import type { Metadata } from "next";
import { PageOutil } from "../page-outil";
import { PermisMoto } from "./permis";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Permis moto", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <PageOutil outil="permis" titre="Permis moto" intro="Les séances de conduite, les heures faites et celles qui restent, et les examens.">
      {({ donnees, version, aujourdhui }) => <PermisMoto initial={donnees.permis} version={version} aujourdhui={aujourdhui} />}
    </PageOutil>
  );
}
